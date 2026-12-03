import { error } from '@sveltejs/kit';
import { isLang, type Lang } from '$lib/i18n';
import type { PublicArticle } from '$lib/types';
import type { PageServerLoad } from './$types';
import { listPublicArticles } from '$lib/server/data/public';

export const load: PageServerLoad = async ({ locals, params }) => {
	const lang: Lang = isLang(params.lang) ? params.lang : 'fr';

	if (!locals.db) {
		throw error(503, 'Base de données indisponible.');
	}

	const publicArticles = await listPublicArticles(locals.db, { lang });

	const articlesData: PublicArticle[] = publicArticles.map((row) => ({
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

	return { lang, articles: articlesData };
};
