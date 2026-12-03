import { describe, expect, it } from 'vitest';
import { SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { Executor } from '$lib/db';
import {
	getPublicArticle,
	listPublicArticles,
	listPublicEvents,
	normalizePublicLang
} from '$lib/server/data/public';

/**
 * Lectures publiques — étape 115 (`equipe/CONTRAT_API.md` §11.2).
 *
 * Ces tests n'ouvrent aucune connexion : ils inspectent le SQL construit par
 * Drizzle à partir d'un exécuteur factice. Ils verrouillent les règles du
 * contrat :
 * 1. repli `fr` (`COALESCE(NULLIF(col_lang, ''), col_fr)`) pour `en` / `br` ;
 * 2. un article non publié n'est jamais retourné ;
 * 3. l'auteur est lu via `app.public_authors`, jamais via `public.profiles` ;
 * 4. une colonne nullable vide n'est jamais affichée (`null`).
 */

interface Captured {
	fields?: Record<string, unknown>;
	where?: SQL;
	orderBy?: SQL[];
}

function createFakeExecutor(rows: unknown[]) {
	const captured: Captured = {};
	const dialect = new PgDialect();

	const chain = {
		from() {
			return chain;
		},
		where(condition: SQL) {
			captured.where = condition;
			return chain;
		},
		orderBy(...conditions: SQL[]) {
			captured.orderBy = conditions;
			return chain;
		},
		limit() {
			return chain;
		},
		then(resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) {
			return Promise.resolve(rows).then(resolve, reject);
		}
	};

	const db = {
		select(fields: Record<string, unknown>) {
			captured.fields = fields;
			return chain;
		}
	} as unknown as Executor;

	return { db, captured, dialect };
}

function sqlText(dialect: PgDialect, value: unknown): string {
	if (value instanceof SQL) return dialect.sqlToQuery(value).sql;
	if (value instanceof SQL.Aliased) return dialect.sqlToQuery(value.sql).sql;
	return '';
}

const articleRow = {
	id: '11111111-1111-4111-8111-000000000001',
	title: 'Titre',
	slug: 'titre',
	publishedAt: '2026-11-08T12:00:00Z',
	authorFirstName: 'Anna',
	authorLastName: 'Ker',
	category: 'Concours',
	imageUrl: '/IMG_0877.webp',
	imageAlt: 'Sonneurs sur scène',
	content: '# Contenu'
};

describe('normalizePublicLang', () => {
	it('accepte fr, en, br', () => {
		expect(normalizePublicLang('fr')).toBe('fr');
		expect(normalizePublicLang('en')).toBe('en');
		expect(normalizePublicLang('br')).toBe('br');
	});

	it('retombe sur fr pour une valeur inconnue', () => {
		expect(normalizePublicLang('de')).toBe('fr');
		expect(normalizePublicLang(undefined)).toBe('fr');
		expect(normalizePublicLang(42)).toBe('fr');
	});
});

describe('listPublicArticles — repli fr', () => {
	it('applique COALESCE(NULLIF(...), fr) pour en', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await listPublicArticles(db, { lang: 'en' });

		const title = sqlText(dialect, captured.fields?.title);
		expect(title).toContain('COALESCE(NULLIF(');
		expect(title).toContain('title_en');
	});

	it('applique COALESCE(NULLIF(...), fr) pour br', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await listPublicArticles(db, { lang: 'br' });

		const title = sqlText(dialect, captured.fields?.title);
		expect(title).toContain('COALESCE(NULLIF(');
		expect(title).toContain('title_br');
	});

	it('sert directement la colonne fr pour fr', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await listPublicArticles(db, { lang: 'fr' });

		const title = sqlText(dialect, captured.fields?.title);
		expect(title).not.toContain('COALESCE');
		expect(title).toContain('title');
	});

	it('filtre sur is_published = true et trie par date décroissante', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await listPublicArticles(db, { lang: 'fr' });

		expect(sqlText(dialect, captured.where)).toContain('is_published');
		expect(sqlText(dialect, captured.orderBy?.[0])).toContain('desc nulls last');
	});
});

describe('getPublicArticle — brouillon invisible', () => {
	it('renvoie null quand aucune ligne ne correspond', async () => {
		const { db } = createFakeExecutor([]);
		await expect(getPublicArticle(db, { lang: 'fr', slug: 'brouillon' })).resolves.toBeNull();
	});

	it('filtre sur le slug et sur is_published = true', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await getPublicArticle(db, { lang: 'fr', slug: 'brouillon' });

		const where = sqlText(dialect, captured.where);
		expect(where).toContain('slug');
		expect(where).toContain('is_published');
	});
});

describe('auteur public — vue app.public_authors', () => {
	it('lit le prénom et le nom via la vue, jamais via profiles', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await listPublicArticles(db, { lang: 'fr' });

		const firstName = sqlText(dialect, captured.fields?.authorFirstName);
		const lastName = sqlText(dialect, captured.fields?.authorLastName);
		expect(firstName).toContain('app.public_authors');
		expect(lastName).toContain('app.public_authors');
		expect(firstName).not.toContain('public.profiles');
		expect(lastName).not.toContain('public.profiles');
	});

	it('expose l’auteur sous la forme { firstName, lastName }', async () => {
		const { db } = createFakeExecutor([articleRow]);
		const [article] = await listPublicArticles(db, { lang: 'fr' });

		expect(article.author).toEqual({ firstName: 'Anna', lastName: 'Ker' });
	});
});

describe('colonnes nullables — jamais de valeur vide affichée', () => {
	it('ramène une catégorie ou une image vide à null', async () => {
		const { db } = createFakeExecutor([
			{ ...articleRow, category: '', imageUrl: null, imageAlt: '   ' }
		]);
		const [article] = await listPublicArticles(db, { lang: 'fr' });

		expect(article.category).toBeNull();
		expect(article.imageUrl).toBeNull();
		expect(article.imageAlt).toBeNull();
	});

	it('conserve une catégorie et une image renseignées', async () => {
		const { db } = createFakeExecutor([articleRow]);
		const [article] = await listPublicArticles(db, { lang: 'fr' });

		expect(article.category).toBe('Concours');
		expect(article.imageUrl).toBe('/IMG_0877.webp');
		expect(article.imageAlt).toBe('Sonneurs sur scène');
	});
});

describe('getPublicArticle — détail', () => {
	it('retourne le contenu Markdown et les champs du résumé', async () => {
		const { db } = createFakeExecutor([articleRow]);
		const article = await getPublicArticle(db, { lang: 'fr', slug: 'titre' });

		expect(article).not.toBeNull();
		expect(article?.content).toBe('# Contenu');
		expect(article?.slug).toBe('titre');
		expect(article?.author).toEqual({ firstName: 'Anna', lastName: 'Ker' });
	});
});

describe('listPublicEvents — état actif uniquement', () => {
	const eventRow = {
		id: '22222222-2222-4222-8222-000000000001',
		title: 'Concert',
		description: null,
		eventDate: '2026-12-12',
		eventType: 'concert',
		isPoll: false,
		state: 'actif'
	};

	it('filtre les événements publics, non annulés et à venir', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await listPublicEvents(db, { lang: 'fr' });

		const where = sqlText(dialect, captured.where);
		expect(where).toContain('visibility');
		expect(where).toContain('cancelled_at');
		expect(where).toContain('app.today_paris');
	});

	it('calcule l’état et trie par date croissante', async () => {
		const { db, captured, dialect } = createFakeExecutor([]);
		await listPublicEvents(db, { lang: 'fr' });

		expect(sqlText(dialect, captured.fields?.state)).toContain('actif');
		expect(captured.orderBy).toHaveLength(1);
	});

	it('renvoie la forme PublicEvent', async () => {
		const { db } = createFakeExecutor([eventRow]);
		const [event] = await listPublicEvents(db, { lang: 'fr' });

		expect(event).toEqual(eventRow);
	});

	it('ramène une description vide à null', async () => {
		const { db } = createFakeExecutor([{ ...eventRow, description: '' }]);
		const [event] = await listPublicEvents(db, { lang: 'fr' });

		expect(event.description).toBeNull();
	});
});
