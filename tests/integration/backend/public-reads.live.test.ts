import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from 'pg';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '$lib/db/schema';
import { buildPgClientConfig } from '$lib/server/pg-tls';
import { getPublicArticle, listPublicArticles, listPublicEvents } from '$lib/server/data/public';

/**
 * Vérification d'intégration des lectures publiques sur la branche Neon `test`.
 *
 * Désactivée par défaut (aucun accès réseau en CI). Pour l'exécuter :
 *
 *   $env:RUN_LIVE_DB = '1'; pnpm exec vitest run tests/integration/backend
 *
 * Lecture seule. Garde-fou : refuse toute cible autre que la branche `test`.
 */

function readEnv(file: string): Record<string, string> {
	const raw = fs.readFileSync(file, 'utf8');
	const values: Record<string, string> = {};
	for (const line of raw.split(/\r?\n/)) {
		const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
		if (!match) continue;
		let value = match[2].trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		values[match[1]] = value;
	}
	return values;
}

const enabled = process.env.RUN_LIVE_DB === '1';

describe.skipIf(!enabled)('lectures publiques — intégration Neon test', () => {
	let client: Client;
	let db: NodePgDatabase<typeof schema>;

	beforeAll(async () => {
		const root = path.resolve(process.cwd());
		const env = readEnv(path.join(root, '.env'));
		const url = env.DATABASE_URL_APP;
		if (!url) throw new Error('DATABASE_URL_APP absente de .env.');

		const parsed = new URL(url);
		if (parsed.hostname.includes('ep-ancient-morning')) {
			throw new Error('Refus : la chaîne pointe vers la branche production.');
		}
		if (!parsed.hostname.includes('ep-spring-sunset') || parsed.pathname !== '/neondb') {
			throw new Error(`Refus : cible inattendue (${parsed.hostname}${parsed.pathname}).`);
		}

		client = new Client(buildPgClientConfig(url));
		await client.connect();
		db = drizzle(client, { schema });
	});

	afterAll(async () => {
		await client?.end().catch(() => {});
	});

	it('listPublicEvents ne renvoie que des événements actifs et à venir', async () => {
		const events = await listPublicEvents(db, { lang: 'fr' });
		expect(events.length).toBeGreaterThan(0);

		const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
		for (const event of events) {
			expect(event.state).toBe('actif');
			expect(event.eventDate >= today).toBe(true);
			expect(event.title.length).toBeGreaterThan(0);
		}
	});

	it('listPublicArticles sert le repli fr et un auteur via la vue', async () => {
		const articles = await listPublicArticles(db, { lang: 'en' });
		expect(articles.length).toBeGreaterThan(0);

		for (const article of articles) {
			expect(article.title.length).toBeGreaterThan(0);
			expect(article.author.firstName.length).toBeGreaterThan(0);
			expect(article.author.lastName.length).toBeGreaterThan(0);
			// Une valeur vide ne doit jamais être servie : soit null, soit non vide.
			for (const value of [article.category, article.imageUrl, article.imageAlt]) {
				expect(value === null || value.trim().length > 0).toBe(true);
			}
		}
	});

	it('getPublicArticle renvoie le détail d’un article publié', async () => {
		const [first] = await listPublicArticles(db, { lang: 'fr' });
		const article = await getPublicArticle(db, { lang: 'br', slug: first.slug });

		expect(article).not.toBeNull();
		expect(article?.id).toBe(first.id);
		expect(article?.content.length).toBeGreaterThan(0);
	});

	it('getPublicArticle renvoie null pour un slug inconnu', async () => {
		await expect(
			getPublicArticle(db, { lang: 'fr', slug: 'article-qui-nexiste-pas' })
		).resolves.toBeNull();
	});
});
