import { and, desc, eq, sql } from 'drizzle-orm';
import type { Transaction } from '$lib/db';
import {
	eventPupitres,
	events as eventsTable,
	eventResponses,
	profiles,
	documents,
	notificationReads,
	notifications
} from '$lib/db/schema';
import type { MemberEventPageItem, OverviewPageData } from '$lib/member/types';
import { MemberQueryError } from './errors';

export async function getOverviewPage(
	tx: Transaction,
	profileId: string
): Promise<OverviewPageData> {
	const profileRows = await tx
		.select({
			role: profiles.role,
			account_status: profiles.account_status
		})
		.from(profiles)
		.where(eq(profiles.id, profileId))
		.limit(1);

	if (!profileRows[0]) {
		throw new MemberQueryError('PROFILE_NOT_FOUND', 'Profil introuvable.');
	}

	if (profileRows[0].account_status !== 'active') {
		throw new MemberQueryError('ACCOUNT_INACTIVE', 'Compte non actif.');
	}

	const eventRows = await tx
		.select({
			id: eventsTable.id,
			title: eventsTable.title,
			description: eventsTable.description,
			eventDate: sql<string>`to_char(${eventsTable.event_date}, 'YYYY-MM-DD')`.as('eventDate'),
			eventType: eventsTable.event_type,
			visibility: eventsTable.visibility,
			isPoll: eventsTable.is_poll,
			cancelledAt: eventsTable.cancelled_at,
			createdBy: eventsTable.created_by,
			location: eventsTable.location
		})
		.from(eventsTable)
		// A-08 / A-22 : le filtre de date précède le LIMIT, sinon dix événements
		// passés masquent les prochains. La date de référence est celle de Paris,
		// calculée par `app.today_paris()` (Q14), jamais une constante figée.
		.where(
			sql`${eventsTable.cancelled_at} IS NULL AND ${eventsTable.event_date} >= app.today_paris()`
		)
		.orderBy(eventsTable.event_date)
		.limit(10);

	// A-25 : notifications et documents sont chargés même sans événement visible.
	const eventIds = eventRows.map((row) => row.id);

	const eventPupitreRows = eventIds.length
		? await tx
				.select({
					eventId: eventPupitres.event_id,
					pupitreId: eventPupitres.pupitre_id
				})
				.from(eventPupitres)
				.where(sql`${eventPupitres.event_id} IN (${sql.join(eventIds, sql`,`)})`)
		: [];
	const eventPupitreMap = new Map<string, string[]>();
	for (const row of eventPupitreRows) {
		const ids = eventPupitreMap.get(row.eventId) ?? [];
		ids.push(row.pupitreId);
		eventPupitreMap.set(row.eventId, ids);
	}

	const myResponseRows = eventIds.length
		? await tx
				.select({
					eventId: eventResponses.event_id,
					status: eventResponses.status
				})
				.from(eventResponses)
				.where(
					and(
						sql`${eventResponses.event_id} IN (${sql.join(eventIds, sql`,`)})`,
						eq(eventResponses.profile_id, profileId)
					)
				)
		: [];

	const myResponseMap = new Map<string, string>();
	for (const row of myResponseRows) {
		myResponseMap.set(row.eventId, row.status);
	}

	// Agrégats de réponse par événement via app.event_response_counts (A-13)
	// La fonction SQL est SECURITY DEFINER et calcule les totaux sans exposer
	// les lignes individuelles de event_responses (soumises au RLS).
	const summaryMap = new Map<string, { present: number; absent: number; total: number }>();
	for (const eventId of eventIds) {
		const countsResult = await tx.execute(sql`select * from app.event_response_counts(${eventId})`);

		let present = 0;
		let absent = 0;

	for (const c of countsResult.rows as Array<{ status: string; total: string }>) {
    if (c.status === 'present') present = Number(c.total ?? 0);
    else if (c.status === 'absent') absent = Number(c.total ?? 0);
	}
		summaryMap.set(eventId, { present, absent, total: present + absent });
	}

	const events: MemberEventPageItem[] = eventRows.map((row) => {
		const pupitreIds = (eventPupitreMap.get(row.id) ?? []).filter(
			(id): id is string => typeof id === 'string'
		);

		const myResponse = myResponseMap.get(row.id) ?? null;
		const summary = summaryMap.get(row.id) ?? { present: 0, absent: 0, total: 0 };

		return {
			id: row.id,
			title: row.title,
			description: row.description ?? '',
			date: row.eventDate,
			type: row.eventType,
			visibility: row.visibility,
			isPoll: row.isPoll,
			status: row.cancelledAt ? 'cancelled' : 'active',
			pupitreIds: pupitreIds as unknown as MemberEventPageItem['pupitreIds'],
			createdBy: row.createdBy,
			location: row.location,
			myResponse: myResponse as MemberEventPageItem['myResponse'],
			responseSummary: summary
		};
	});

	const notificationRows = await tx
		.select({
			id: notifications.id,
			title: notifications.title,
			body: notifications.body,
			created_at: notifications.created_at
		})
		.from(notifications)
		.orderBy(desc(notifications.created_at))
		.limit(3);

	const notificationIds = notificationRows.map((row) => row.id);

	const readRows = notificationIds.length
		? await tx
				.select({
					notificationId: notificationReads.notification_id
				})
				.from(notificationReads)
				.where(
					and(
						sql`${notificationReads.notification_id} IN (${sql.join(notificationIds, sql`,`)})`,
						eq(notificationReads.profile_id, profileId)
					)
				)
		: [];

	const readSet = new Set(
		(readRows as { notificationId: string }[])
			.map((row: { notificationId: string }) => row.notificationId)
			.filter((id: string): id is string => typeof id === 'string')
	);

	const notificationsData = notificationRows.map((row) => ({
		id: row.id,
		title: row.title,
		body: row.body,
		createdAt: toDateTimeString(row.created_at),
		audience: 'all' as const,
		audienceIds: [],
		sentBy: '',
		readBy: readSet.has(row.id) ? [profileId] : []
	}));

	const documentsResult = await tx.execute(
		sql`select count(*) as cnt from ${documents} where is_active = true`
	);
	const documentsCount = Number(
		(documentsResult as unknown as { rows: [{ cnt: string }] }).rows?.[0]?.cnt ?? 0
	);

	return { events, notifications: notificationsData, documentsCount };
}

function toDateTimeString(value: Date | string | null): string {
	if (!value) return '';
	return typeof value === 'string' ? value : new Date(value).toISOString();
}
