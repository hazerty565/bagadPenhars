import { error } from '@sveltejs/kit';
import { isLang, type Lang } from '$lib/i18n';
import type { PublicArticle } from '$lib/types';
import type { PageServerLoad } from './$types';
import { articles } from '$lib/db/schema';
import { sql } from 'drizzle-orm';

export const load: PageServerLoad = async ({ locals, params }) => {
	const lang: Lang = isLang(params.lang) ? params.lang : 'fr';

	if (!locals.db) {
		throw error(503, 'Base de données indisponible.');
	}

	const rows = await locals.db
		.select({
			id: articles.id,
			title: articles.title,
			slug: articles.slug,
			excerpt: articles.excerpt,
			content: articles.content,
			publishedAt: sql<string>`to_char(COALESCE(${articles.published_at}, ${articles.created_at}) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`.as(
				'publishedAt'
			),
			authorFirstName:
				sql<string>`(SELECT pa.first_name FROM app.public_authors pa WHERE pa.id = ${articles.author_id})`.as(
					'authorFirstName'
				),
			authorLastName:
				sql<string>`(SELECT pa.last_name FROM app.public_authors pa WHERE pa.id = ${articles.author_id})`.as(
					'authorLastName'
				),
			category: articles.category,
			imageUrl: articles.image_url,
			imageAlt: articles.image_alt
		})
		.from(articles)
		.where(sql`${articles.slug} = ${params.slug} AND ${articles.is_published} = true`)
		.limit(1);

	if (rows.length === 0) {
		throw error(404, 'Article introuvable');
	}

	const row = rows[0];
	const article: PublicArticle = {
		id: row.id,
		title: row.title,
		slug: row.slug,
		excerpt: row.excerpt ?? '',
		date: row.publishedAt ?? '',
		category: row.category ?? null,
		imageUrl: row.imageUrl ?? null,
		imageAlt: row.imageAlt ?? null,
		content: row.content ?? ''
	};

	// Articles liés (4 derniers publiés, excluant l'actuel)
	const relatedRows = await locals.db
		.select({
			id: articles.id,
			title: articles.title,
			slug: articles.slug,
			excerpt: articles.excerpt,
			publishedAt: sql<string>`to_char(COALESCE(${articles.published_at}, ${articles.created_at}) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`.as(
				'publishedAt'
			),
			authorFirstName:
				sql<string>`(SELECT pa.first_name FROM app.public_authors pa WHERE pa.id = ${articles.author_id})`.as(
					'authorFirstName'
				),
			authorLastName:
				sql<string>`(SELECT pa.last_name FROM app.public_authors pa WHERE pa.id = ${articles.author_id})`.as(
					'authorLastName'
				),
			category: articles.category,
			imageUrl: articles.image_url,
			imageAlt: articles.image_alt
		})
		.from(articles)
		.where(sql`${articles.slug} != ${params.slug} AND ${articles.is_published} = true`)
		.orderBy(sql`${articles.published_at} DESC NULLS LAST`)
		.limit(4);

	const related: PublicArticle[] = relatedRows.map((r) => ({
		id: r.id,
		title: r.title,
		slug: r.slug,
		excerpt: r.excerpt ?? '',
		date: r.publishedAt ?? '',
		category: r.category ?? null,
		imageUrl: r.imageUrl ?? null,
		imageAlt: r.imageAlt ?? null,
		content: ''
	}));

	return { lang, article, related };
};
