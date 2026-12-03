import { json } from '@sveltejs/kit';
import { withUserContext } from '$lib/db';
import { MemberCommandError, runMemberCommand } from '$lib/server/member/commands';
import { sendInvitationEmail } from '$lib/server/email';
import type { RequestHandler } from './$types';

interface InvitationOutcome {
	email?: string;
	inviteUrl?: string;
}

function isInvitationOutcome(value: unknown): value is InvitationOutcome {
	return typeof value === 'object' && value !== null;
}

function statusOf(error: unknown): { status: number; code: string; message: string } {
	if (error instanceof MemberCommandError) {
		return { status: error.status, code: error.code, message: error.message };
	}
	if (typeof error === 'object' && error !== null && 'code' in error) {
		if (error.code === '42501') {
			return {
				status: 403,
				code: 'forbidden',
				message: 'Action non autorisée par la base de données.'
			};
		}
		if (error.code === '23505') {
			return { status: 409, code: 'conflict', message: 'Cet enregistrement existe déjà.' };
		}
	}
	return { status: 500, code: 'server_error', message: 'Erreur.' };
}

function errorEnvelope(code: string, message: string, status: number): Response {
	return json({ success: false, error: { code, message, status } }, { status });
}

async function readJsonLimited(request: Request, maxBytes: number): Promise<unknown> {
	const contentLength = request.headers.get('content-length');
	if (contentLength !== null) {
		const declared = Number.parseInt(contentLength, 10);
		if (!Number.isFinite(declared) || declared > maxBytes) {
			throw new Error('payload_too_large');
		}
	}

	const body = request.body;
	if (!body) {
		throw new Error('invalid_body');
	}

	const reader = body.getReader();
	const chunks: Uint8Array[] = [];
	let received = 0;
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		if (value) {
			received += value.length;
			if (received > maxBytes) {
				throw new Error('payload_too_large');
			}
			chunks.push(value);
		}
	}

	const bytes = new Uint8Array(received);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.length;
	}
	return JSON.parse(new TextDecoder().decode(bytes));
}

export const POST: RequestHandler = async ({ locals, request, url }) => {
	if (!locals.session || !locals.profile) {
		return errorEnvelope('not_authenticated', 'Session requise.', 401);
	}
	if (locals.profile.account_status !== 'active') {
		return errorEnvelope('account_inactive', 'Compte inactif.', 403);
	}
	if (!locals.db) {
		return errorEnvelope('storage_unavailable', 'Base de données indisponible.', 503);
	}

	let body: unknown;
	try {
		body = await readJsonLimited(request, 1024 * 1024);
	} catch (error) {
		if ((error as Error)?.message === 'payload_too_large') {
			return errorEnvelope('payload_too_large', 'Corps de requête trop volumineux (max 1 Mo).', 413);
		}
		return errorEnvelope('invalid_body', 'Requête illisible.', 400);
	}

	const record = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};
	const action = typeof record.action === 'string' ? record.action : '';
	if (!action) {
		return errorEnvelope('invalid_body', 'Action manquante.', 400);
	}

	const profileId = locals.profile.id;

	try {
		const result = await withUserContext(locals.db, profileId, async (tx) => {
			return runMemberCommand(tx, { profileId, origin: url.origin }, action, record.payload ?? {});
		});

		if (
			(action === 'invitation.create' || action === 'invitation.resend') &&
			isInvitationOutcome(result) &&
			result.email &&
			result.inviteUrl
		) {
			const { email, inviteUrl } = result;
			try {
				await sendInvitationEmail(email, inviteUrl);
			} catch (error) {
				console.error("Envoi de l'e-mail d'invitation impossible :", error);
			}
		}

		return json({ success: true, data: result ?? null });
	} catch (error) {
		const { status, code, message } = statusOf(error);
		if (status >= 500) console.error(`Commande membre « ${action} » en échec :`, error);
		return errorEnvelope(code, message, status);
	}
};
