import { error } from '@sveltejs/kit';
import { isLang, type Lang } from '$lib/i18n';
import type { PublicEvent, EventState } from '$lib/types';
import type { PageServerLoad } from './$types';
import { events as eventsTable } from '$lib/db/schema';
import { sql } from 'drizzle-orm';

export const load: PageServerLoad = async ({ locals, params }) => {
	const lang: Lang = isLang(params.lang) ? params.lang : 'fr';

	if (!locals.db) {
		throw error(503, 'Base de données indisponible.');
	}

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
			sql`${eventsTable.visibility} = 'public' AND ${eventsTable.cancelled_at} IS NULL`
		)
		.orderBy(eventsTable.event_date);

	const events: PublicEvent[] = publicEvents.map((row) => ({
		id: row.id,
		title: row.title,
		description: row.description ?? '',
		eventDate: row.eventDate,
		eventType: row.eventType,
		isPoll: row.isPoll,
		state: row.state,
		location: row.location
	}));

	return { lang, events };
};
