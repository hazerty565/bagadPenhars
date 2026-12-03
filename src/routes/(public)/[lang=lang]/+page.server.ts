import { error } from '@sveltejs/kit';
import { getDict, isLang, type Lang } from '$lib/i18n';
import { homeGallery } from '$lib/data/site';
import { PUPITRES } from '$lib/data/pupitres';
import type { PublicEvent, PublicArticle, PublicPhoto, EventState } from '$lib/types';
import type { PageServerLoad } from './$types';
import { events as eventsTable } from '$lib/db/schema';
import { sql } from 'drizzle-orm';
import { listPublicArticles } from '$lib/server/data/public';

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

	const publicEvents = await locals.db
		.select({
			id: eventsTable.id,
			title: eventsTable.title,
			description: eventsTable.description,
			eventDate: sql<string>`to_char(${eventsTable.event_date}, 'YYYY-MM-DD')`.as('eventDate'),
			eventType: eventsTable.event_type,
			isPoll: eventsTable.is_poll,
			cancelledAt: eventsTable.cancelled_at,
			location: eventsTable.location,
			state: sql<EventState>`
				case
					when ${eventsTable.cancelled_at} is not null then 'annule'
					when ${eventsTable.event_date} < app.today_paris() then 'clos'
					else 'actif'
				end
			`.as('state')
		})
		.from(eventsTable)
		.where(
			sql`${eventsTable.visibility} = 'public' AND ${eventsTable.cancelled_at} IS NULL AND ${eventsTable.event_date} >= app.today_paris()`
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
		state: row.state,
		location: row.location
	}));

	const publicArticles = await listPublicArticles(locals.db, { lang });

	const latestArticles: PublicArticle[] = publicArticles.map((row) => ({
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

	return {
		lang,
		nextPublicEvents,
		latestArticles,
		galleryPhotos,
		pupitres: PUPITRES
	};
};
