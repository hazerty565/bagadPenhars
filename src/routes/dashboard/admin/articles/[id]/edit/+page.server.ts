import { error } from '@sveltejs/kit';
import { requireAuth, requireRole } from '$lib/server/member/queries/common';
import { runQuery } from '$lib/server/member/queries/common';
import type { AuthLocals } from '$lib/server/member/queries/common';
import type { PageServerLoad } from './$types';

/**
 * Édition d'article — formulaire (étape 69 - F6).
 *
 * Section : articleForm. Rôle minimum : secretaire.
 */
export const load: PageServerLoad = async ({ locals, params }) => {
	requireAuth(locals as unknown as AuthLocals);
	requireRole(locals as unknown as Pick<AuthLocals, 'profile'>, 'secretaire');

	const profileId = locals.profile!.id;
	const articleId = params.id ?? '';
	const db = locals.db!;

	const data = await runQuery(db, profileId, async (tx) => {
		const { articles, profiles } = await import('$lib/db/schema');
		const { eq, sql } = await import('drizzle-orm');

		// Relire le rôle et le statut dans la transaction (défense en profondeur)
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

		const articleRows = await tx
			.select({
				id: articles.id,
				title: articles.title,
				slug: articles.slug,
				excerpt: articles.excerpt,
				contentMarkdown: articles.content,
				status: sql<string>`CASE WHEN ${articles.is_published} THEN 'published' ELSE 'draft' END`.as(
					'status'
				),
				authorId: articles.author_id,
				publishedAt: sql<string>`to_char(${articles.published_at}, 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`.as(
					'publishedAt'
				),
				updatedAt: sql<string>`to_char(${articles.updated_at}, 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`.as(
					'updatedAt'
				)
			})
			.from(articles)
			.where(eq(articles.id, articleId))
			.limit(1);

		if (!articleRows[0]) {
			return { article: null };
		}

		const row = articleRows[0];
		const article = {
			id: row.id,
			title: row.title,
			slug: row.slug,
			excerpt: row.excerpt,
			contentMarkdown: row.contentMarkdown,
			status: (row.status as 'draft' | 'published') ?? 'draft',
			authorId: row.authorId,
			publishedAt: row.publishedAt ?? null,
			updatedAt: row.updatedAt
		};

		return { article };
	});

	if (!data.article) {
		throw error(404, 'Article introuvable.');
	}

	return { memberPage: { section: 'articleForm', data } };
};
