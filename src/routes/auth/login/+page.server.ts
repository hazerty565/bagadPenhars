import { fail, redirect } from '@sveltejs/kit';
import { loginSchema } from './schema';
import type { Actions, PageServerLoad } from './$types';

/**
 * Message unique pour toutes les erreurs d'identification.
 *
 * Il ne doit jamais permettre de distinguer une adresse inconnue d'un mot de
 * passe erroné.
 */
const GENERIC_ERROR = 'Adresse e-mail ou mot de passe invalide.';

/**
 * Better Auth refuse la connexion d'un compte dont l'adresse n'est pas encore
 * confirmée (`requireEmailVerification`). Le code d'erreur est stable, on le
 * reconnaît sans dépendre du type interne de la bibliothèque.
 */
function isEmailNotVerified(error: unknown): boolean {
	if (typeof error !== 'object' || error === null) return false;

	const candidate = error as { body?: { code?: unknown }; code?: unknown };
	return (candidate.body?.code ?? candidate.code) === 'EMAIL_NOT_VERIFIED';
}

/**
 * Valide qu'une destination de redirection est un chemin relatif interne.
 * Rejette les URLs absolues, les protocoles externes et les chemins de sortie.
 */
function isSafeRedirectTo(to: string | null): to is string {
	if (!to || typeof to !== 'string') return false;
	if (!to.startsWith('/')) return false;
	if (to.startsWith('//')) return false;
	// Autoriser uniquement les chemins internes du site
	const allowedPrefixes = ['/', '/dashboard', '/auth', '/(public)'];
	return allowedPrefixes.some((prefix) => to.startsWith(prefix));
}

/**
 * Chargement de la page de connexion.
 * Redirige selon l'état réel du compte lu dans `profiles`.
 */
export const load: PageServerLoad = async ({ locals, url }) => {
	if (locals.accountStatus === 'active' && locals.role) {
		const redirectTo = url.searchParams.get('redirectTo');
		const safe = isSafeRedirectTo(redirectTo) ? redirectTo : '/dashboard';
		throw redirect(303, safe);
	}
	if (locals.accountStatus === 'pending') {
		throw redirect(303, '/auth/pending');
	}
	return {};
};

/**
 * Action de connexion.
 * Valide les identifiants via Better Auth et établit la session.
 */
export const actions: Actions = {
	login: async ({ request, locals, url }) => {
		const formData = await request.formData();
		const email = String(formData.get('email') ?? '');
		const password = String(formData.get('password') ?? '');

		const validation = loginSchema.safeParse({ email, password });
		if (!validation.success) {
			return fail(400, { error: GENERIC_ERROR, email });
		}

		if (!locals.auth) {
			return fail(503, {
				error: 'Le service de connexion est momentanément indisponible.',
				email
			});
		}

		try {
			await locals.auth.api.signInEmail({
				body: {
					email: validation.data.email,
					password: validation.data.password
				},
				headers: request.headers
			});
		} catch (error) {
			// Better Auth vérifie le mot de passe avant de signaler une adresse
			// non confirmée : ce message n'ouvre donc pas d'énumération de comptes.
			if (isEmailNotVerified(error)) {
				return fail(403, {
					error:
						'Votre adresse e-mail n’est pas encore confirmée. Ouvrez le lien reçu par invitation, puis reconnectez-vous.',
					email: validation.data.email
				});
			}

			return fail(401, { error: GENERIC_ERROR, email: validation.data.email });
		}

		// La session (cookie) est posée par le plugin Better Auth pour SvelteKit
		// avant la redirection. Le statut du compte est contrôlé par le layout
		// du tableau de bord, qui renvoie les comptes non actifs vers /auth/pending.
		const redirectTo = url.searchParams.get('redirectTo');
		const safe = isSafeRedirectTo(redirectTo) ? redirectTo : '/dashboard';
		throw redirect(303, safe);
	}
};
