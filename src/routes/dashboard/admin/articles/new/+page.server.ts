import { requireAuth, requireRole } from '$lib/server/member/queries/common';
import { runQuery } from '$lib/server/member/queries/common';
import type { AuthLocals } from '$lib/server/member/queries/common';
import type { PageServerLoad } from './$types';

/**
 * Création d'article — formulaire (étape 69 - F6).
 *
 * Section : articleForm. Rôle minimum : secretaire.
 */
export const load: PageServerLoad = async ({ locals }) => {
	requireAuth(locals as unknown as AuthLocals);
	requireRole(locals as unknown as Pick<AuthLocals, 'profile'>, 'secretaire');

	const profileId = locals.profile!.id;
	const db = locals.db!;

	const data = await runQuery(db, profileId, async (tx) => {
		// Relire le rôle et le statut dans la transaction (défense en profondeur)
		const { profiles } = await import('$lib/db/schema');
		const { eq } = await import('drizzle-orm');

		const profileRows = await tx
			.select({
				role: profiles.role,
				account_status: profiles.account_status
			})
			.from(profiles)
			.where(eq(profiles.id, profileId))
			.limit(1);

		if (!profileRows[0]) {
			throw new Error('Profil introuvable.');
		}

		if (profileRows[0].account_status !== 'active') {
			throw new Error('Compte non actif.');
		}

		return { article: null };
	});

	return { memberPage: { section: 'articleForm', data } };
};
