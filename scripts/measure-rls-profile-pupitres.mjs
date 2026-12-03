// Mesure de l'impact de la policy `profile_pupitres_select` (migration 0011)
// sur la branche Neon `test`, en lecture seule.
//
// Méthode :
//  - « avant » = connexion propriétaire (`DATABASE_URL`), RLS contournée, ce qui
//    reproduit exactement la policy 0002 (`profile_id = current OR is_active()`)
//    pour un profil actif : toutes les lignes sont lisibles.
//  - « après » = connexion applicative (`DATABASE_URL_APP`, rôle `bagad_app`)
//    avec `set_config('app.profile_id', …)` dans une transaction annulée.
//
// Aucune modification de policy, de donnée ou de privilège.
//
// Usage : node scripts/measure-rls-profile-pupitres.mjs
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
}

const env = readEnv(path.join(root, '.env'));
assertTestTarget(env.DATABASE_URL);
assertTestTarget(env.DATABASE_URL_APP);

const CASES = [
	{ label: 'membre simple (p06 Maël)', profileId: '11111111-1111-4111-8111-000000000006' },
	{ label: 'chef de pupitre (p03 Bleuenn)', profileId: '11111111-1111-4111-8111-000000000003' },
	{ label: 'secrétaire (p02 Rozenn)', profileId: '11111111-1111-4111-8111-000000000002' }
];

const QUERIES = {
	toutesLesLignes: `select count(*)::int as n from public.profile_pupitres`,
	lignesPropres: `select count(*)::int as n from public.profile_pupitres where profile_id = app.current_profile_id()`,
	// Requête exacte de `queries/pupitre.ts` (section members), pour chaque pupitre du profil
	membresDuPupitre: `
		select count(*)::int as n
		from app.member_directory md
		inner join public.profile_pupitres pp on pp.profile_id = md.id
		where pp.pupitre_id = any ($1::uuid[])
	`,
	// Bandeaux « pupitre · chef » de `queries/pupitre.ts`
	bandeauxPupitres: `
		select count(*)::int as n
		from public.profile_pupitres pp
		inner join public.pupitres p on p.id = pp.pupitre_id
	`
};

async function measure(client, profileId, withContext) {
	const out = {};
	await client.query('begin');
	try {
		if (withContext) {
			await client.query(`select set_config('app.profile_id', $1, true)`, [profileId]);
		}
		const ownPupitres = await client.query(
			`select array_agg(pupitre_id) as ids from public.profile_pupitres where profile_id = $1`,
			[profileId]
		);
		const ids = ownPupitres.rows[0].ids ?? [];
		for (const [key, sql] of Object.entries(QUERIES)) {
			const res = await client.query(sql, key === 'membresDuPupitre' ? [ids] : []);
			out[key] = res.rows[0].n;
		}
		out.pupitresDuProfil = ids.length;
	} finally {
		await client.query('rollback');
	}
	return out;
}

const owner = new pg.Client({
	connectionString: env.DATABASE_URL,
	ssl: { rejectUnauthorized: false }
});
const app = new pg.Client({
	connectionString: env.DATABASE_URL_APP,
	ssl: { rejectUnauthorized: false }
});

try {
	await owner.connect();
	await app.connect();

	const me = await app.query('select current_user, session_user');
	console.log('Rôle applicatif :', me.rows[0]);

	for (const c of CASES) {
		const before = await measure(owner, c.profileId, true);
		const after = await measure(app, c.profileId, true);
		console.log(`\n=== ${c.label} (${c.profileId}) ===`);
		console.log(`  pupitres du profil       : ${before.pupitresDuProfil}`);
		for (const key of Object.keys(QUERIES)) {
			console.log(`  ${key.padEnd(24)}: avant=${before[key]}  après=${after[key]}`);
		}
	}
} finally {
	await owner.end().catch(() => {});
	await app.end().catch(() => {});
}
