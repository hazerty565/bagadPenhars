import { requireAuth, requireRole, runQuery } from '$lib/server/member/queries/common';
import type { AuthLocals } from '$lib/server/member/queries/common';
import type { PageServerLoad } from './$types';

/**
 * Administration des notifications (étape 69 - F6).
 *
 * Section : notifications. Rôle minimum : secretaire.
 * Affiche toutes les notifications (sans filtre RLS par audience, car l'admin
 * voit tout). Note : la query actuelle filtre par RLS — pour une vraie vue
 * admin, il faudrait une query dédiée. Pour l'instant, on réutilise la même
 * query avec le rôle secretaire (la RLS laisse passer secretaire/admin).
 */
export const load: PageServerLoad = async ({ locals }) => {
	requireAuth(locals as unknown as AuthLocals);
	requireRole(locals as unknown as Pick<AuthLocals, 'profile'>, 'secretaire');

	const profileId = locals.profile!.id;
	const db = locals.db!;

	const data = await runQuery(db, profileId, async (tx) => {
		const { notifications, notificationPupitres, notificationProfiles, notificationReads, pupitres, profiles } = await import('$lib/db/schema');
		const { desc, eq } = await import('drizzle-orm');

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

		const actorRole = profileRows[0].role;

		// Notifications visibles pour ce profil (RLS appliqué), triées récentes d'abord
		const notificationRows = await tx
			.select({
				id: notifications.id,
				title: notifications.title,
				body: notifications.body,
				audience: notifications.audience,
				sent_by: notifications.sent_by,
				created_at: notifications.created_at
			})
			.from(notifications)
			.orderBy(desc(notifications.created_at));

		const notificationIds = notificationRows.map((row) => row.id);

		// Cibles pupitres : notification_id -> slug de pupitre
		const pupitreTargetRows = await tx
			.select({
				notificationId: notificationPupitres.notification_id,
				pupitreId: pupitres.slug
			})
			.from(notificationPupitres)
			.innerJoin(pupitres, eq(notificationPupitres.pupitre_id, pupitres.id));

		const pupitreTargets = new Map<string, string[]>();
		for (const row of pupitreTargetRows) {
			const list = pupitreTargets.get(row.notificationId) ?? [];
			list.push(row.pupitreId);
			pupitreTargets.set(row.notificationId, list);
		}

		// Cibles profils : notification_id -> IDs de profils
		const profileTargetRows = await tx
			.select({
				notificationId: notificationProfiles.notification_id,
				profileId: notificationProfiles.profile_id
			})
			.from(notificationProfiles);

		const profileTargets = new Map<string, string[]>();
		for (const row of profileTargetRows) {
			const list = profileTargets.get(row.notificationId) ?? [];
			list.push(row.profileId);
			profileTargets.set(row.notificationId, list);
		}

		// Lectures du profil courant sur ces notifications
		const readRows = notificationIds.length
			? await tx
					.select({
						notificationId: notificationReads.notification_id
					})
					.from(notificationReads)
					.where(eq(notificationReads.profile_id, profileId))
			: [];

		const readSet = new Set(
			readRows.map((row) => row.notificationId).filter((id): id is string => typeof id === 'string')
		);

		const notificationsData = notificationRows.map((row) => {
			let audienceIds: string[];
			if (row.audience === 'pupitre') {
				audienceIds = pupitreTargets.get(row.id) ?? [];
			} else if (row.audience === 'profiles') {
				audienceIds = profileTargets.get(row.id) ?? [];
			} else {
				audienceIds = [];
			}

			return {
				id: row.id,
				title: row.title,
				body: row.body,
				createdAt: row.created_at ? row.created_at.toISOString() : '',
				audience: row.audience,
				audienceIds,
				sentBy: row.sent_by,
				readBy: readSet.has(row.id) ? [profileId] : []
			};
		});

		interface RecipientItem {
			id: string;
			firstName: string;
			lastName: string;
			avatar: number;
			avatarUrl: string | null;
			pupitres: Array<{ pupitreId: string }>;
			level: 'skolaj' | 'bagadig' | 'bagad';
			bureauPosition: string | null;
		}

		interface PupitreItem {
			id: string;
			name: string;
		}

		let recipients: RecipientItem[] | undefined;
		let pagePupitres: PupitreItem[] | undefined;

		if (actorRole === 'secretaire' || actorRole === 'admin') {
			const recipientRows = await tx
				.select({
					id: profiles.id,
					first_name: profiles.first_name,
					last_name: profiles.last_name,
					avatar_url: profiles.avatar_url,
					avatar: profiles.avatar,
					musician_level: profiles.musician_level
				})
				.from(profiles)
				.where(eq(profiles.account_status, 'active'));

			recipients = recipientRows.map((row) => ({
				id: row.id,
				firstName: row.first_name,
				lastName: row.last_name,
				avatar: row.avatar ?? 1,
				avatarUrl: row.avatar_url ?? null,
				pupitres: [],
				level: (row.musician_level ?? 'skolaj') as 'skolaj' | 'bagadig' | 'bagad',
				bureauPosition: null
			}));

			const allPupitreRows = await tx
				.select({
					id: pupitres.id,
					name: pupitres.name,
					slug: pupitres.slug
				})
				.from(pupitres);

			pagePupitres = allPupitreRows.map((row) => ({
				id: row.slug,
				name: row.name
			}));
		}

		return {
			notifications: notificationsData,
			...(recipients ? { recipients } : {}),
			...(pagePupitres ? { pupitres: pagePupitres } : {})
		};
	});

	return { memberPage: { section: 'notifications', data } };
};
