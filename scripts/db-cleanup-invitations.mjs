// Nettoyage des jetons d'invitation sur la branche Neon `test`.
//
// Décision Q2 (2026-12-01) : le TTL d'invitation est de 1 heure partout. Les
// jetons déjà émis avec l'ancien TTL de 7 jours sont supprimés pour ne pas
// laisser traîner de liens à durée de vie plus longue que la règle métier.
//
// Par défaut, le script affiche seulement les lignes concernées (lecture seule).
// `--apply` exécute le DELETE dans une transaction.
//
// Garde-fou : refuse toute cible autre que la branche `test`.
//
// Usage : node scripts/db-cleanup-invitations.mjs [--apply]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apply = process.argv.includes('--apply');

function readEnv(file) {
	const raw = fs.readFileSync(file, 'utf8');
	const values = {};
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

function assertTestTarget(url) {
	const parsed = new URL(url);
	if (parsed.hostname.includes('ep-ancient-morning')) {
		throw new Error('Refus : la chaîne pointe vers la branche production.');
	}
	if (!parsed.hostname.includes('ep-spring-sunset')) {
		throw new Error(`Refus : hôte inattendu (${parsed.hostname}).`);
	}
	if (parsed.pathname !== '/neondb') {
		throw new Error(`Refus : base inattendue (${parsed.pathname}).`);
	}
	return `${parsed.hostname}${parsed.pathname}`;
}

const env = readEnv(path.join(root, '.env'));
const target = assertTestTarget(env.DATABASE_URL);
console.log(`Cible : ${target} (branche test)`);

const client = new pg.Client({
	connectionString: env.DATABASE_URL,
	ssl: { rejectUnauthorized: true }
});

try {
	await client.connect();

	const before = await client.query(`
		select id, email, expires_at
		from public.invitations
		where expires_at > now() + interval '1 hour'
		order by expires_at desc
	`);
	console.log(`Jetons dont l'expiration dépasse 1 h : ${before.rowCount}`);
	for (const row of before.rows) {
		console.log(`  ${row.email} expire ${row.expires_at.toISOString()}`);
	}

	if (!apply) {
		console.log('\nMode lecture seule. Relancer avec --apply pour supprimer.');
	} else if (before.rowCount > 0) {
		await client.query('begin');
		const deleted = await client.query(`
			delete from public.invitations
			where expires_at > now() + interval '1 hour'
		`);
		await client.query('commit');
		console.log(`\nJetons supprimés : ${deleted.rowCount}`);
	} else {
		console.log('\nAucune suppression nécessaire.');
	}

	const after = await client.query(`
		select count(*)::int as total,
		       count(*) filter (where expires_at > now() + interval '1 hour')::int as trop_longs
		from public.invitations
	`);
	console.log('État final :', after.rows[0]);
} finally {
	await client.end().catch(() => {});
}
