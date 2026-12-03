import type { RequestHandler } from './$types';
import { error, json } from '@sveltejs/kit';
import { resolveBucket, type R2BucketName, type R2Bindings } from '$lib/server/blobs';
import {
	inspectImageUpload,
	inspectPdfUpload,
	reserveStorage,
	finalizeUpload
} from '$lib/server/storage';
import { uploadObject, deleteObject } from '$lib/server/blobs';
import { withUserContext } from '$lib/db';
import { eq } from 'drizzle-orm';
import { profiles } from '$lib/db/schema';

const MAX_BYTES = 500 * 1024; // Q15 : 500 Ko multipart

type UploadKind = 'avatar' | 'document' | 'albumPhoto';

function keyFor(kind: UploadKind, profileId: string, albumId: string | null): string {
	const uuid = crypto.randomUUID();
	if (kind === 'avatar') return `private/profiles/${profileId}/avatar.webp`;
	if (kind === 'albumPhoto') return `public/albums/${albumId ?? 'root'}/${uuid}.webp`;
	return `documents/${profileId}/${uuid}.pdf`;
}

export const POST: RequestHandler = async ({ request, platform, locals }) => {
	// Guard : session + compte actif (profil résolu par hooks.server.ts)
	const profile = locals.profile;
	if (!profile) {
		error(401, 'Non authentifié.');
	}
	if (profile.account_status !== 'active') {
		error(403, 'Compte inactif.');
	}

	// Guard : bindings R2 présents
	const env = platform?.env as { R2_PUBLIC?: unknown; R2_PRIVATE?: unknown } | undefined;
	if (!env?.R2_PUBLIC || !env?.R2_PRIVATE) {
		error(503, 'Stockage objet indisponible (R2 non configuré).');
	}
	const r2Bindings = env as R2Bindings;

	// Guard : base de données disponible
	const db = locals.db;
	if (!db) {
		error(503, 'Base de données indisponible.');
	}

	const formData = await request.formData();
	const kind = formData.get('kind') as string | null;
	const file = formData.get('file') as File | null;
	const title = formData.get('title') as string | null;
	const description = formData.get('description') as string | null;
	const pupitreId = formData.get('pupitreId') as string | null;
	const albumId = formData.get('albumId') as string | null;

	if (!kind || !['avatar', 'document', 'albumPhoto'].includes(kind)) {
		error(400, 'kind invalide.');
	}
	if (!file) {
		error(400, 'Fichier manquant.');
	}
	if (file.size > MAX_BYTES) {
		error(413, 'Fichier trop volumineux (max 500 Ko).');
	}

	let bucket: R2BucketName;
	let key: string;
	const profileId = profile.id;

	switch (kind) {
		case 'avatar':
			bucket = 'private';
			key = `private/profiles/${profileId}/avatar.webp`;
			break;
		case 'albumPhoto':
			bucket = 'public';
			key = `public/albums/${albumId ?? 'root'}/${crypto.randomUUID()}.webp`;
			break;
		default:
			bucket = 'private';
			key = `documents/${profileId}/${crypto.randomUUID()}.pdf`;
			break;
	}

	// Validation du contenu
	const arrayBuffer = await file.arrayBuffer();
	const blob = new Blob([arrayBuffer], { type: file.type });

	if (kind === 'avatar' || kind === 'albumPhoto') {
		await inspectImageUpload(blob, file.type);
	} else {
		await inspectPdfUpload(blob, file.type);
	}

	const bucketClient = resolveBucket(r2Bindings, bucket);

	try {
		// 1. Réserver le quota (transaction RLS)
		await withUserContext(db, profileId, async (tx) => {
			await reserveStorage(tx, file.size);
		});

		// 2. Uploader l'objet R2
		await bucketClient.put(key, arrayBuffer, {
			httpMetadata: { contentType: kind === 'avatar' || kind === 'albumPhoto' ? 'image/webp' : 'application/pdf' }
		});

		// 3. Confirmer le quota et écrire la ligne métier
		await withUserContext(db, profileId, async (tx) => {
			const rows = await tx
				.select({ id: profiles.id, account_status: profiles.account_status })
				.from(profiles)
				.where(eq(profiles.id, profileId))
				.limit(1);
			if (rows.length === 0 || rows[0].account_status !== 'active') {
				throw new Error('Profil inactif.');
			}
			await finalizeUpload(tx, file.size, file.size, bucket);
		});

		return json({
			success: true,
			data: {
				fileKey: key,
				sizeBytes: file.size,
				bucket,
				url: bucket === 'public' ? `/api/files/${key}` : undefined
			}
		});
	} catch (err) {
		// Rollback : supprimer l'objet R2 s'il a été uploadé
		try {
			await deleteObject(r2Bindings, bucket, key);
		} catch {
			// Ignorer si l'objet n'existe pas
		}
		error(500, `Échec de l'upload : ${err instanceof Error ? err.message : String(err)}`);
	}
};
