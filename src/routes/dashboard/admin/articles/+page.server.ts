import { requireAuth, requireRole, runQuery } from '$lib/server/member/queries/common';
import type { AuthLocals } from '$lib/server/member/queries/common';
import type { PageServerLoad } from './$types';

/**
 * Liste des articles (étape 69 - F6).
 *
 * Section : adminArticles. Rôle minimum : secretaire.
 */
export const load: PageServerLoad = async ({ locals }) => {
	requireAuth(locals as unknown as AuthLocals);
	requireRole(locals as unknown as Pick<AuthLocals, 'profile'>, 'secretaire');

	const profileId = locals.profile!.id;
	const db = locals.db!;

	const data = await runQuery(db, profileId, async (tx) => {
		const { articles, profiles, profilePupitres, pupitres, bureauPositions } = await import('$lib/db/schema');
		const { asc, eq, sql } = await import('drizzle-orm');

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
			.orderBy(asc(articles.title));

		const articlesData = articleRows.map((row) => ({
			id: row.id,
			title: row.title,
			slug: row.slug,
			excerpt: row.excerpt,
			contentMarkdown: row.contentMarkdown,
			status: (row.status as 'draft' | 'published') ?? 'draft',
			authorId: row.authorId,
			publishedAt: row.publishedAt ?? null,
			updatedAt: row.updatedAt
		}));

		const authorRows = await tx
			.select({
				id: profiles.id,
				first_name: profiles.first_name,
				last_name: profiles.last_name,
				avatar_url: profiles.avatar_url,
				avatar: profiles.avatar,
				musician_level: profiles.musician_level,
				bureau_title: bureauPositions.title,
				pupitre_slug: pupitres.slug
			})
			.from(articles)
			.innerJoin(profiles, eq(articles.author_id, profiles.id))
			.leftJoin(bureauPositions, eq(profiles.bureau_position_id, bureauPositions.id))
			.leftJoin(profilePupitres, eq(profilePupitres.profile_id, profiles.id))
			.leftJoin(pupitres, eq(profilePupitres.pupitre_id, pupitres.id));

		interface AuthorRow {
			id: string;
			firstName: string;
			lastName: string;
			avatar: number;
			avatarUrl: string | null;
			pupitres: Array<{ pupitreId: string }>;
			level: 'skolaj' | 'bagadig' | 'bagad';
			bureauPosition: string | null;
		}

		const authorsById = new Map<string, AuthorRow>();
		for (const row of authorRows) {
			let author = authorsById.get(row.id);
			if (!author) {
				author = {
					id: row.id,
					firstName: row.first_name,
					lastName: row.last_name,
					avatar: row.avatar ?? 1,
					avatarUrl: row.avatar_url ?? null,
					pupitres: [],
					level: (row.musician_level ?? 'skolaj') as 'skolaj' | 'bagadig' | 'bagad',
					bureauPosition: row.bureau_title ?? null
				};
				authorsById.set(row.id, author);
			}
			if (row.pupitre_slug && !author.pupitres.some((p) => p.pupitreId === row.pupitre_slug)) {
				author.pupitres.push({
					pupitreId: row.pupitre_slug
				});
			}
		}

		const authors = Array.from(authorsById.values()).sort(
			(a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName)
		);

		return { articles: articlesData, authors };
	});

	return { memberPage: { section: 'adminArticles', data } };
};
