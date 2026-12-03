import { error } from '@sveltejs/kit';
import { isLang, type Lang } from '$lib/i18n';
import type { PublicArticle } from '$lib/types';
import type { PageServerLoad } from './$types';
import { getPublicArticle, listPublicArticles } from '$lib/server/data/public';

export const load: PageServerLoad = async ({ locals, params }) => {
	const lang: Lang = isLang(params.lang) ? params.lang : 'fr';

	if (!locals.db) {
		throw error(503, 'Base de données indisponible.');
	}

	const article = await getPublicArticle(locals.db, { lang, slug: params.slug });

	if (!article) {
		throw error(404, 'Article introuvable');
	}

	const articleData: PublicArticle = {
		id: article.id,
		title: article.title,
		slug: article.slug,
		excerpt: '',
		author: article.author,
		publishedAt: article.publishedAt ?? '',
		category: article.category ?? null,
		imageUrl: article.imageUrl ?? null,
		imageAlt: article.imageAlt ?? null,
		content: article.content ?? ''
	};

	// Articles liés (4 derniers publiés, excluant l'actuel)
	const allArticles = await listPublicArticles(locals.db, { lang });
	const related: PublicArticle[] = allArticles
		.filter((a) => a.slug !== params.slug)
		.slice(0, 4)
		.map((row) => ({
			id: row.id,
			title: row.title,
			slug: row.slug,
			excerpt: '',
			author: row.author,
			publishedAt: row.publishedAt ?? '',
			category: row.category ?? null,
			imageUrl: row.imageUrl ?? null,
			imageAlt: row.imageAlt ?? null,
			content: ''
		}));

	return { lang, article: articleData, related };
};
