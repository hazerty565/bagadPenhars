// Vérifie ce qu'un visiteur anonyme (rôle `bagad_app`, aucune session) peut lire
// réellement pour les pages publiques, après le branchement des loaders sur Neon.
//
// Contrôles :
//   - événements `public` à venir et articles `is_published` visibles ;
//   - auteurs lus uniquement via `app.public_authors` ;
//   - la vue n'expose que `id`, `first_name`, `last_name` ;
//   - `public.profiles` reste illisible directement (policy `profiles_select`).
//
// Lecture seule. Garde-fou : refuse toute cible autre que la branche `test`.
//
// Usage : node scripts/verify-public-reads.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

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
console.log(`Cible : ${target} (branche test)\n`);

const client = new pg.Client({
	connectionString: env.DATABASE_URL_APP,
	ssl: { rejectUnauthorized: true }
});

const results = [];
function check(label, ok, detail = '') {
	results.push({ label, ok });
	console.log(`${ok ? 'OK  ' : 'ECHEC'} ${label}${detail ? ` — ${detail}` : ''}`);
}

try {
	await client.connect();
	const who = await client.query('select current_user as u, app.current_profile_id() as profile');
	console.log('Rôle applicatif :', who.rows[0], '\n');

	const events = await client.query(
		`select count(*)::int as n
		 from public.events
		 where visibility = 'public' and cancelled_at is null and event_date >= app.today_paris()`
	);
	check(
		'événements publics à venir visibles',
		events.rows[0].n > 0,
		`${events.rows[0].n} ligne(s)`
	);

	const articles = await client.query(
		`select count(*)::int as n from public.articles where is_published = true`
	);
	check('articles publiés visibles', articles.rows[0].n > 0, `${articles.rows[0].n} ligne(s)`);

	// Auteurs via la vue : c'est la seule surface publique autorisée.
	const authors = await client.query(`select count(*)::int as n from app.public_authors`);
	check(
		'auteurs lisibles via app.public_authors',
		authors.rows[0].n > 0,
		`${authors.rows[0].n} auteur(s)`
	);

	const columns = await client.query(
		`select column_name
		 from information_schema.columns
		 where table_schema = 'app' and table_name = 'public_authors'
		 order by ordinal_position`
	);
	const names = columns.rows.map((row) => row.column_name);
	check(
		'app.public_authors expose exactement id, first_name, last_name',
		JSON.stringify(names) === JSON.stringify(['id', 'first_name', 'last_name']),
		names.join(', ')
	);

	// Une colonne sensible ne doit pas exister dans la vue.
	let forbiddenColumn = false;
	let forbiddenCode = '';
	try {
		await client.query('select email from app.public_authors limit 1');
	} catch (err) {
		forbiddenColumn = true;
		forbiddenCode = err.code;
	}
	check(
		'app.public_authors refuse la colonne email',
		forbiddenColumn,
		forbiddenCode || 'colonne acceptée !'
	);

	// Lecture directe de `profiles` : aucune ligne visible sans session.
	const profiles = await client.query('select count(*)::int as n from public.profiles');
	check(
		'public.profiles illisible directement (0 ligne)',
		profiles.rows[0].n === 0,
		`${profiles.rows[0].n} ligne(s)`
	);

	// La jointure historique des loaders ne doit plus rien voir.
	const oldJoin = await client.query(
		`select count(*)::int as n
		 from public.articles a
		 join public.profiles p on a.author_id = p.id
		 where a.is_published = true`
	);
	check(
		'jointure directe articles/profiles = 0 ligne',
		oldJoin.rows[0].n === 0,
		`${oldJoin.rows[0].n} ligne(s)`
	);
} finally {
	await client.end().catch(() => {});
}

const failed = results.filter((result) => !result.ok).length;
console.log(`\n${results.length - failed}/${results.length} contrôles OK`);
process.exitCode = failed === 0 ? 0 : 1;
