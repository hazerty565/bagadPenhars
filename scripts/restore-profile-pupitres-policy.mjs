// Restaure la policy `profile_pupitres_select` de la migration 0002 sur la
// branche Neon `test`, et vérifie l'état des deux fonctions de la 0011.
//
// Contexte : la première version de la migration 0011 avait remplacé cette
// policy par une version restrictive (membres = lignes propres uniquement),
// dont l'impact a été mesuré comme une régression fonctionnelle. La policy est
// gelée dans l'attente de l'arbitrage du Chef ; ce script remet donc en place la
// definition de 0002, sans toucher aux fonctions.
//
// Idempotent. Garde-fou : refuse toute cible autre que la branche `test`.
//
// Usage : node scripts/restore-profile-pupitres-policy.mjs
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
}

const env = readEnv(path.join(root, '.env'));
assertTestTarget(env.DATABASE_URL);

const client = new pg.Client({
	connectionString: env.DATABASE_URL,
	ssl: { rejectUnauthorized: true }
});

try {
	await client.connect();

	await client.query(`
		drop policy if exists profile_pupitres_select on public.profile_pupitres;
		create policy profile_pupitres_select on public.profile_pupitres
			for select to bagad_app
			using (profile_id = app.current_profile_id() or app.is_active());
	`);

	const policy = await client.query(`
		select polname, pg_get_expr(polqual, polrelid) as using_expr
		from pg_policy where polrelid = 'public.profile_pupitres'::regclass and polname = 'profile_pupitres_select'
	`);
	console.log('Policy restaurée :', policy.rows[0]);

	const funcs = await client.query(`
		select p.proname, p.prosecdef, pg_get_function_identity_arguments(p.oid) as args,
		       p.proacl::text as acl
		from pg_proc p join pg_namespace n on n.oid = p.pronamespace
		where n.nspname = 'app' and p.proname in ('is_chef_of', 'today_paris')
		order by p.proname
	`);
	console.log('Fonctions :');
	for (const row of funcs.rows)
		console.log(`  ${row.proname}(${row.args}) secdef=${row.prosecdef} acl=${row.acl}`);
} finally {
	await client.end().catch(() => {});
}
