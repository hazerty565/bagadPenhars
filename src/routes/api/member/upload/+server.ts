import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { resolveBucket, type R2BucketName, type R2Bindings } from '$lib/server/blobs';
import {
	inspectImageUpload,
	inspectPdfUpload,
	reserveStorage,
	finalizeUpload
} from '$lib/server/storage';
import { deleteObject } from '$lib/server/blobs';
import { withUserContext } from '$lib/db';
import { eq } from 'drizzle-orm';
import { profiles, documents, media } from '$lib/db/schema';
import { setR2Bindings } from '$lib/server/r2-ambient';

type UploadKind = 'avatar' | 'document' | 'albumPhoto';

function keyFor(kind: UploadKind, profileId: string, documentId: string | null, albumId: string | null, ext: string): string {
	const uuid = crypto.randomUUID();
	if (kind === 'avatar') return `profiles/${profileId}/avatar.${ext}`;
	if (kind === 'albumPhoto') return `albums/${albumId ?? 'root'}/${uuid}.${ext}`;
	return `documents/${documentId}/${uuid}.${ext}`;
}

function errorEnvelope(code: string, message: string, status: number): Response {
	return json({ success: false, error: { code, message, status } }, { status });
}

export const POST: RequestHandler = async ({ request, platform, locals }) => {
	// Guard : session + compte actif (profil résolu par hooks.server.ts)
	const profile = locals.profile;
	if (!profile) {
		return errorEnvelope('not_authenticated', 'Non authentifié.', 401);
	}
	if (profile.account_status !== 'active') {
		return errorEnvelope('account_inactive', 'Compte inactif.', 403);
	}

	// Guard : bindings R2 présents
	const env = platform?.env as { R2_PUBLIC?: unknown; R2_PRIVATE?: unknown } | undefined;
	if (!env?.R2_PUBLIC || !env?.R2_PRIVATE) {
		return errorEnvelope('storage_unavailable', 'Stockage objet indisponible (R2 non configuré).', 503);
	}
	const r2Bindings = env as R2Bindings;
	setR2Bindings(r2Bindings);

	// Guard : base de données disponible
	const db = locals.db;
	if (!db) {
		return errorEnvelope('storage_unavailable', 'Base de données indisponible.', 503);
	}

	const formData = await request.formData();
	const kind = formData.get('kind') as string | null;
	const file = formData.get('file') as File | null;
	const title = formData.get('title') as string | null;
	const description = formData.get('description') as string | null;
	const pupitreId = formData.get('pupitreId') as string | null;
	const albumId = formData.get('albumId') as string | null;

	if (!kind || !['avatar', 'document', 'albumPhoto'].includes(kind)) {
		return errorEnvelope('invalid_body', 'kind invalide.', 400);
	}
	if (!file) {
		return errorEnvelope('invalid_body', 'Fichier manquant.', 400);
	}

	const profileId = profile.id;
	let bucket: R2BucketName;
	let key: string;
	let mimeType: string;
	let ext: string;
	let documentId: string | null = null;

	// Contrôle de taille et de type MIME réel avant toute écriture R2.
	if (kind === 'avatar' || kind === 'albumPhoto') {
		const inspection = await inspectImageUpload(file, file.type);
		mimeType = inspection.mimeType;
		ext = inspection.extension;
		bucket = kind === 'avatar' ? 'private' : 'public';
		key = keyFor(kind as UploadKind, profileId, null, albumId, ext);
	} else {
		const inspection = await inspectPdfUpload(file, file.type);
		mimeType = inspection.mimeType;
		ext = 'pdf';
		bucket = 'private';
		key = keyFor(kind as UploadKind, profileId, null, null, ext);
	}

	try {
		// Toute l'écriture métier dans une seule transaction RLS.
		const result = await withUserContext(db, profileId, async (tx) => {
			// 1. Réserver le quota
			await reserveStorage(tx, file.size);

			// 2. Pour un document : insérer la ligne métier d'abord pour disposer de l'id
			if (kind === 'document') {
				const [docRow] = await tx
					.insert(documents)
					.values({
						title: title ?? file.name,
						description: description ?? null,
						file_key: key,
						file_name: file.name,
						bucket,
						mime_type: mimeType,
						size: file.size,
						uploaded_by: profileId,
						pupitre_id: pupitreId ?? null,
						is_active: true
					})
					.returning({ id: documents.id });
				documentId = docRow.id;
				// Régénérer la clé avec le documentId généré
				key = keyFor(kind as UploadKind, profileId, documentId, null, ext);
				await tx.update(documents).set({ file_key: key }).where(eq(documents.id, documentId));
			}

			// 3. Uploader l'objet R2 (stream depuis le File, pas de chargement mémoire intégral)
			const bucketClient = resolveBucket(r2Bindings, bucket);
			await bucketClient.put(key, file, {
				httpMetadata: { contentType: mimeType }
			});

			// 4. Pour une photo d'album : insérer la ligne media
			if (kind === 'albumPhoto') {
				const mediaValues: typeof media.$inferInsert = {
					title: title ?? file.name,
					description: description ?? null,
					file_key: key,
					public_url: null,
					alt: '',
					caption: '',
					position: 0,
					bucket,
					mime_type: mimeType,
					size: file.size,
					album_id: albumId ?? null,
					uploaded_by: profileId
				};
				await tx.insert(media).values(mediaValues);
			}

			// 5. Pour un avatar : mettre à jour profiles.avatar_url
			if (kind === 'avatar') {
				await tx
					.update(profiles)
					.set({ avatar_url: `/api/files/private/profiles/${profileId}/avatar.${ext}` })
					.where(eq(profiles.id, profileId));
			}

			// 6. Confirmer le quota (taille réellement écrite)
			await finalizeUpload(tx, file.size, file.size, bucket);

			return { key, bucket, mimeType, size: file.size };
		});

		return json({
			success: true,
			data: {
				fileKey: result.key,
				sizeBytes: result.size,
				bucket: result.bucket,
				url: result.bucket === 'public' ? `/api/files/public/${result.key}` : undefined
			}
		});
	} catch {
		// Rollback de la transaction : supprimer l'objet R2 s'il a été uploadé
		try {
			await deleteObject(r2Bindings, bucket, key);
		} catch {
			// Ignorer si l'objet n'existe pas
		}
		return errorEnvelope('upload_failed', 'Échec de l\'upload.', 500);
	}
};
