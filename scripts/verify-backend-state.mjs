// Vérification de l'état backend sur la branche Neon `test` (lecture seule).
//
// Contrôle les objets livrés le 2026-12-01 :
//   - index unique partiel « un chef par pupitre » et intégrité des affectations ;
//   - contrainte singleton `storage_usage` (test d'insertion annulé) ;
//   - fonctions `app.is_chef_of` et `app.today_paris` avec le rôle `bagad_app` ;
//   - données publiques seedées (0012) : événements `public`, articles publiés ;
//   - invitations : aucune expiration au-delà de 1 heure.
//
// Garde-fou : refuse toute cible autre que la branche `test`.
// Usage : node scripts/verify-backend-state.mjs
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

const owner = new pg.Client({
	connectionString: env.DATABASE_URL,
	ssl: { rejectUnauthorized: true }
});
const app = new pg.Client({
	connectionString: env.DATABASE_URL_APP,
	ssl: { rejectUnauthorized: true }
});

const results = [];
function check(label, ok, detail = '') {
	results.push({ label, ok, detail });
	console.log(`${ok ? 'OK  ' : 'ÉCHEC'} ${label}${detail ? ` — ${detail}` : ''}`);
}

try {
	await owner.connect();
	await app.connect();

	// 1. Affectations et index unique partiel
	const aff = await owner.query(`
		select
			count(*)::int as total,
			count(*) filter (where is_chef)::int as chefs,
			(select count(*)::int from (
				select pupitre_id from public.profile_pupitres where is_chef
				group by pupitre_id having count(*) > 1
			) d) as doublons
		from public.profile_pupitres
	`);
	const a = aff.rows[0];
	check(
		'affectations profile_pupitres cohérentes',
		a.doublons === 0 && a.chefs === 4,
		`${a.total} lignes, ${a.chefs} chefs, ${a.doublons} pupitre(s) multi-chefs`
	);

	const idx = await owner.query(`
		select indexdef from pg_indexes
		where tablename = 'profile_pupitres' and indexname = 'profile_pupitres_one_chef_per_pupitre'
	`);
	check(
		'index unique partiel un chef par pupitre',
		idx.rowCount === 1 && idx.rows[0].indexdef.includes('UNIQUE'),
		idx.rows[0]?.indexdef ?? 'absent'
	);

	// 2. Contrainte singleton storage_usage (insertion annulée)
	const sing = await owner.query(`
		select conname from pg_constraint
		where conrelid = 'public.storage_usage'::regclass
		  and conname = 'storage_usage_singleton_check'
	`);
	let rejected = false;
	let sqlstate = '';
	await owner.query('begin');
	try {
		await owner.query(
			`insert into public.storage_usage (id) values ('00000000-0000-0000-0000-000000000002')`
		);
	} catch (err) {
		rejected = true;
		sqlstate = err.code;
	} finally {
		await owner.query('rollback');
	}
	check(
		'contrainte singleton storage_usage',
		sing.rowCount === 1 && rejected && sqlstate === '23514',
		`CHECK présente, insertion d’un second identifiant refusée (${sqlstate || 'non refusée'})`
	);

	// 3. Fonctions app.* avec le rôle applicatif
	await app.query('begin');
	try {
		const today = await app.query('select app.today_paris()::text as d');
		const paris = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
		check('app.today_paris() renvoie la date de Paris', today.rows[0].d === paris, today.rows[0].d);

		await app.query(
			`select set_config('app.profile_id', '11111111-1111-4111-8111-000000000003', true)`
		);
		const chef = await app.query(
			`select app.is_chef_of('33333333-3333-4333-8333-000000000001') as bombarde,
			        app.is_chef_of('33333333-3333-4333-8333-000000000003') as caisse`
		);
		check(
			'app.is_chef_of vrai pour le chef de pupitre',
			chef.rows[0].bombarde === true && chef.rows[0].caisse === false,
			JSON.stringify(chef.rows[0])
		);

		await app.query(
			`select set_config('app.profile_id', '11111111-1111-4111-8111-000000000006', true)`
		);
		const member = await app.query(
			`select app.is_chef_of('33333333-3333-4333-8333-000000000001') as bombarde`
		);
		check('app.is_chef_of faux pour un membre simple', member.rows[0].bombarde === false);
	} finally {
		await app.query('rollback');
	}

	// 4. Données publiques seedées
	const pub = await owner.query(`
		select
			(select count(*)::int from public.events where visibility = 'public') as events_public,
			(select count(*)::int from public.events where visibility = 'public' and cancelled_at is null) as events_public_actifs,
			(select count(*)::int from public.articles where is_published) as articles_publies,
			(select count(*)::int from public.articles where is_published and published_at is not null) as articles_date
	`);
	const p = pub.rows[0];
	check(
		'événements publics seedés',
		p.events_public > 0,
		`${p.events_public} publics, ${p.events_public_actifs} actifs, ${p.events_public - p.events_public_actifs} annulé(s)`
	);
	check(
		'articles publiés seedés',
		p.articles_publies > 0 && p.articles_publies === p.articles_date,
		`${p.articles_publies} publiés, ${p.articles_date} datés`
	);

	// 5. Invitations : TTL ≤ 1 h
	const inv = await owner.query(`
		select count(*)::int as total,
		       count(*) filter (where expires_at > now() + interval '1 hour')::int as trop_longs
		from public.invitations
	`);
	check(
		'aucun jeton d’invitation au-delà de 1 h',
		inv.rows[0].trop_longs === 0,
		`${inv.rows[0].total} invitations, ${inv.rows[0].trop_longs} hors TTL`
	);

	// 6. Policy profile_pupitres_select : état gelé (0002)
	const pol = await owner.query(`
		select pg_get_expr(polqual, polrelid) as expr from pg_policy
		where polrelid = 'public.profile_pupitres'::regclass and polname = 'profile_pupitres_select'
	`);
	check(
		'policy profile_pupitres_select = définition 0002 (gelée)',
		(pol.rows[0]?.expr ?? '').includes('is_active()'),
		pol.rows[0]?.expr ?? 'absente'
	);
} finally {
	await owner.end().catch(() => {});
	await app.end().catch(() => {});
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} contrôles OK`);
process.exitCode = failed === 0 ? 0 : 1;
