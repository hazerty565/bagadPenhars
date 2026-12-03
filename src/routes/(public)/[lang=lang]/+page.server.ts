import { error } from '@sveltejs/kit';
import { getDict, isLang, type Lang } from '$lib/i18n';
import { homeGallery } from '$lib/data/site';
import { PUPITRES } from '$lib/data/pupitres';
import type { PublicEvent, PublicArticle, PublicPhoto } from '$lib/types';
import type { PageServerLoad } from './$types';
import { events as eventsTable } from '$lib/db/schema';
import { articles } from '$lib/db/schema';
import { eq, sql } from 'drizzle-orm';

export const load: PageServerLoad = async ({ locals, params }) => {
	const lang: Lang = isLang(params.lang) ? params.lang : 'fr';
	const t = getDict(lang);

	if (!locals.db) {
		throw error(503, 'Base de données indisponible.');
	}

	const galleryPhotos: PublicPhoto[] = homeGallery.map((photo, index) => ({
		id: photo.id,
		caption: t.gallery.captions[index] ?? photo.alt,
		sortOrder: index,
		thumbnailUrl: photo.src,
		fullUrl: photo.src
	}));

	const today = new Date().toISOString().slice(0, 10);
	const publicEvents = await locals.db
		.select({
			id: eventsTable.id,
			title: eventsTable.title,
			description: eventsTable.description,
			eventDate: sql<string>`to_char(${eventsTable.event_date}, 'YYYY-MM-DD')`.as('eventDate'),
			eventType: eventsTable.event_type,
			isPoll: eventsTable.is_poll,
			cancelledAt: eventsTable.cancelled_at,
			location: eventsTable.location
		})
		.from(eventsTable)
		.where(
			sql`${eventsTable.visibility} = 'public' AND ${eventsTable.cancelled_at} IS NULL AND ${eventsTable.event_date} >= ${today}`
		)
		.orderBy(eventsTable.event_date)
		.limit(2);

	const nextPublicEvents: PublicEvent[] = publicEvents.map((row) => ({
		id: row.id,
		title: row.title,
		description: row.description ?? '',
		eventDate: row.eventDate,
		eventType: row.eventType,
		isPoll: row.isPoll,
		state: row.cancelledAt ? 'annule' : 'actif',
		location: row.location
	}));

	const publicArticles = await locals.db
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
		.where(eq(articles.is_published, true))
		.orderBy(sql`${articles.published_at} DESC NULLS LAST`)
		.limit(3);

	const latestArticles: PublicArticle[] = publicArticles.map((row) => ({
		id: row.id,
		title: row.title,
		slug: row.slug,
		excerpt: row.excerpt ?? '',
		date: row.publishedAt ?? '',
		category: row.category ?? null,
		imageUrl: row.imageUrl ?? null,
		imageAlt: row.imageAlt ?? null,
		content: ''
	}));

	return {
		lang,
		nextPublicEvents,
		latestArticles,
		galleryPhotos,
		pupitres: PUPITRES
	};
};
