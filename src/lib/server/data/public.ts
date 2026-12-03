import { eq, sql } from 'drizzle-orm';
import type { Executor } from '$lib/db';
import { articles, events as eventsTable } from '$lib/db/schema';
import { isLang, type Lang } from '$lib/i18n';
import type { EventState, EventType } from '$lib/types';

/**
 * Lectures publiques (site vitrine) — contrat `equipe/CONTRAT_API.md` §11.2.
 *
 * Ces fonctions ne requièrent aucune session et n'ouvrent aucune transaction
 * portant un contexte RLS : elles s'exécutent avec le rôle applicatif
 * `bagad_app`, dont les policies ne laissent voir que les événements
 * `visibility = 'public'` et les articles `is_published = true`.
 *
 * Multilinguisme (décision client A1, 2026-12-02) : seules les colonnes
 * françaises de `articles` sont publiées aujourd'hui. Les colonnes de stockage
 * `title_en` / `title_br` / `excerpt_en` / `excerpt_br` / `content_en` /
 * `content_br` (migration `0013`) sont nullables et servent uniquement de
 * support aux traductions futures : le repli
 * `COALESCE(NULLIF(colonne_langue, ''), colonne_fr)` garantit qu'aucune valeur
 * vide n'est jamais servie. Aucune traduction n'est inventée.
 *
 * L'identité de l'auteur est lue **exclusivement** via la vue
 * `app.public_authors` (id, first_name, last_name) : la policy
 * `profiles_select` (migration `0002`) interdit toute lecture anonyme directe
 * de `public.profiles`.
 */

/** Événement public (`PublicEvent` du contrat §3). */
export interface PublicEvent {
	id: string;
	title: string;
	description: string | null;
	/** Date civile `YYYY-MM-DD`. */
	eventDate: string;
	eventType: EventType;
	isPoll: boolean;
	state: EventState;
}

/** Auteur public d'un article, tel qu'exposé par `app.public_authors`. */
export interface PublicAuthor {
	firstName: string;
	lastName: string;
}

/** Résumé d'article public (`PublicArticleSummary` du contrat §3). */
export interface PublicArticleSummary {
	id: string;
	title: string;
	slug: string;
	/** Horodatage ISO 8601 UTC. */
	publishedAt: string;
	author: PublicAuthor;
	/** `null` = non renseigné : la catégorie n'est pas affichée. */
	category: string | null;
	/** `null` = pas d'illustration : aucun bloc image n'est rendu. */
	imageUrl: string | null;
	imageAlt: string | null;
}

/** Article public complet (`PublicArticle` du contrat §3), contenu Markdown. */
export interface PublicArticle extends PublicArticleSummary {
	content: string;
}

/**
 * Valide une langue reçue d'une URL. Une valeur non supportée retombe sur le
 * français : aucune chaîne arbitraire n'atteint le SQL.
 */
export function normalizePublicLang(value: unknown): Lang {
	return typeof value === 'string' && isLang(value) ? value : 'fr';
}

/** Ramène une chaîne vide ou blanche à `null` (jamais de valeur vide servie). */
function emptyToNull(value: string | null | undefined): string | null {
	return value && value.trim().length > 0 ? value : null;
}

/**
 * Expressions de repli fr pour les colonnes éditoriales d'un article.
 *
 * `lang = 'fr'` sert directement les colonnes de référence ; `en` / `br`
 * appliquent `COALESCE(NULLIF(colonne_langue, ''), colonne_fr)`.
 */
function articleTextExpressions(lang: Lang) {
	switch (lang) {
		case 'en':
			return {
				title: sql<string>`COALESCE(NULLIF(${articles.title_en}, ''), ${articles.title})`,
				content: sql<string>`COALESCE(NULLIF(${articles.content_en}, ''), ${articles.content})`
			};
		case 'br':
			return {
				title: sql<string>`COALESCE(NULLIF(${articles.title_br}, ''), ${articles.title})`,
				content: sql<string>`COALESCE(NULLIF(${articles.content_br}, ''), ${articles.content})`
			};
		default:
			return {
				title: sql<string>`${articles.title}`,
				content: sql<string>`${articles.content}`
			};
	}
}

/** Colonnes d'article communes à la liste et au détail. */
function articleSelection(lang: Lang, withContent: boolean) {
	const text = articleTextExpressions(lang);

	return {
		id: articles.id,
		title: text.title.as('title'),
		slug: articles.slug,
		// `published_at` est nullable : une publication sans date explicite est
		// datée par `created_at`, jamais par une chaîne vide.
		publishedAt:
			sql<string>`to_char(COALESCE(${articles.published_at}, ${articles.created_at}) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`.as(
				'publishedAt'
			),
		// Auteur lu via la vue publique uniquement : jamais de jointure directe
		// sur `public.profiles` (policy `profiles_select`).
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
		imageAlt: articles.image_alt,
		...(withContent ? { content: text.content.as('content') } : {})
	};
}

interface ArticleRow {
	id: string;
	title: string;
	slug: string;
	publishedAt: string;
	authorFirstName: string;
	authorLastName: string;
	category: string | null;
	imageUrl: string | null;
	imageAlt: string | null;
	content?: string;
}

function toArticleSummary(row: ArticleRow): PublicArticleSummary {
	return {
		id: row.id,
		title: row.title,
		slug: row.slug,
		publishedAt: row.publishedAt,
		author: { firstName: row.authorFirstName, lastName: row.authorLastName },
		category: emptyToNull(row.category),
		imageUrl: emptyToNull(row.imageUrl),
		imageAlt: emptyToNull(row.imageAlt)
	};
}

/**
 * Événements publics à venir (contrat §11.2 `listPublicEvents`).
 *
 * Seuls `visibility = 'public'`, non annulés et non passés sont retournés
 * (`state = 'actif'`), triés par date croissante. La date de référence est
 * celle de Paris (`app.today_paris()`), jamais l'horloge du Worker.
 *
 * Les colonnes i18n des événements n'existent pas encore (la migration `0013`
 * ne couvre que les articles) : les colonnes françaises sont servies pour
 * toutes les langues, sans traduction inventée.
 */
export async function listPublicEvents(
	db: Executor,
	params: { lang: Lang | string }
): Promise<PublicEvent[]> {
	normalizePublicLang(params.lang);

	const rows = await db
		.select({
			id: eventsTable.id,
			title: eventsTable.title,
			description: eventsTable.description,
			eventDate: sql<string>`to_char(${eventsTable.event_date}, 'YYYY-MM-DD')`.as('eventDate'),
			eventType: eventsTable.event_type,
			isPoll: eventsTable.is_poll,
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
			sql`${eventsTable.visibility} = 'public'
				and ${eventsTable.cancelled_at} is null
				and ${eventsTable.event_date} >= app.today_paris()`
		)
		.orderBy(eventsTable.event_date);

	return rows.map((row) => ({
		id: row.id,
		title: row.title,
		description: emptyToNull(row.description),
		eventDate: row.eventDate,
		eventType: row.eventType,
		isPoll: row.isPoll,
		state: row.state
	}));
}

/**
 * Détail d'un article publié (contrat §11.2 `getPublicArticle`).
 *
 * Retourne `null` si l'article est absent ou non publié : un brouillon n'est
 * jamais récupérable par un appel direct. L'auteur vient de
 * `app.public_authors`, jamais d'une jointure publique sur `profiles`.
 */
export async function getPublicArticle(
	db: Executor,
	params: { lang: Lang | string; slug: string }
): Promise<PublicArticle | null> {
	const lang = normalizePublicLang(params.lang);

	const rows = (await db
		.select(articleSelection(lang, true))
		.from(articles)
		.where(sql`${articles.slug} = ${params.slug} and ${articles.is_published} = true`)
		.limit(1)) as ArticleRow[];

	const row = rows[0];
	if (!row) return null;

	return {
		...toArticleSummary(row),
		content: row.content ?? ''
	};
}

/**
 * Liste des articles publiés (contrat §11.2 `listPublicArticles`), triés par
 * date de publication décroissante.
 */
export async function listPublicArticles(
	db: Executor,
	params: { lang: Lang | string }
): Promise<PublicArticleSummary[]> {
	const lang = normalizePublicLang(params.lang);

	const rows = (await db
		.select(articleSelection(lang, false))
		.from(articles)
		.where(eq(articles.is_published, true))
		.orderBy(sql`${articles.published_at} desc nulls last`)) as ArticleRow[];

	return rows.map(toArticleSummary);
}
