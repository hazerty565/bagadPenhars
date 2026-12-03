// Réparation ciblée des affectations `profile_pupitres` sur Neon `test`.
//
// Contexte : la migration 0009 (dans sa version initialement appliquée) contenait
// un DELETE dont le prédicat ne restreignait pas `is_chef = true`, ce qui a
// supprimé toutes les lignes de `profile_pupitres`. Ce script restaure les
// affectations attendues :
//   - celles du jeu de démonstration `scripts/seed-fixtures.json` ;
//   - l'affectation déduite de l'invitation acceptée par le profil réel de test
//     (pupitre de l'invitation acceptée, `is_chef = false`).
//
// Idempotent : `ON CONFLICT (profile_id, pupitre_id) DO NOTHING`.
// Garde-fou : refuse toute cible autre que la branche Neon `test`.
//
// Usage : node scripts/repair-profile-pupitres.mjs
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
	const host = parsed.hostname;
	if (host.includes('ep-ancient-morning')) {
		throw new Error('Refus : la chaîne pointe vers la branche production.');
	}
	if (!host.includes('ep-spring-sunset')) {
		throw new Error(`Refus : hôte inattendu (${host}).`);
	}
	if (parsed.pathname !== '/neondb') {
		throw new Error(`Refus : base inattendue (${parsed.pathname}).`);
	}
	return { host, database: parsed.pathname };
}

function uuid(group, index) {
	const g = group.repeat(8);
	const idx = String(index).padStart(12, '0');
	return `${g}-${g.slice(0, 4)}-4${g.slice(0, 3)}-8${g.slice(0, 3)}-${idx}`;
}

const PROFILE_GROUP = '1';
const PUPITRE_GROUP = '3';
const PUPITRE_SLUGS = { bombarde: 1, cornemuse: 2, 'caisse-claire': 3, percussion: 4 };

const env = readEnv(path.join(root, '.env'));
if (!env.DATABASE_URL) throw new Error('DATABASE_URL absente de .env.');
const target = assertTestTarget(env.DATABASE_URL);
console.log(`Cible : ${target.host}${target.database} (branche test)`);

const fixture = JSON.parse(fs.readFileSync(path.join(root, 'scripts/seed-fixtures.json'), 'utf8'));

const expected = [];
for (const profile of fixture.profiles) {
	const profileId = uuid(PROFILE_GROUP, Number(profile.id.slice(1)));
	for (const assignment of profile.pupitres) {
		expected.push({
			profileId,
			pupitreId: uuid(PUPITRE_GROUP, PUPITRE_SLUGS[assignment.pupitreId]),
			isChef: assignment.isChef === true,
			source: 'fixtures'
		});
	}
}

const client = new pg.Client({
	connectionString: env.DATABASE_URL,
	ssl: { rejectUnauthorized: false }
});

try {
	await client.connect();

	// Affectation déduite de l'invitation acceptée par le profil de test réel.
	const accepted = await client.query(`
		select p.id as profile_id, ip.pupitre_id
		from public.invitations i
		join public.profiles p on lower(p.email) = lower(i.email)
		join public.invitation_pupitres ip on ip.invitation_id = i.id
		where i.accepted_at is not null
	`);
	for (const row of accepted.rows) {
		if (row.profile_id.startsWith('11111111-1111-4111-8111-')) continue;
		expected.push({
			profileId: row.profile_id,
			pupitreId: row.pupitre_id,
			isChef: false,
			source: 'invitation acceptée'
		});
	}

	const before = await client.query('select count(*)::int as n from public.profile_pupitres');
	console.log(`Lignes avant réparation : ${before.rows[0].n}`);

	let inserted = 0;
	for (const row of expected) {
		const res = await client.query(
			`insert into public.profile_pupitres (profile_id, pupitre_id, is_chef)
			 values ($1, $2, $3)
			 on conflict (profile_id, pupitre_id) do nothing
			 returning id`,
			[row.profileId, row.pupitreId, row.isChef]
		);
		if (res.rowCount > 0) inserted += 1;
	}

	const after = await client.query(
		`select
			count(*)::int as total,
			count(*) filter (where is_chef)::int as chefs
		 from public.profile_pupitres`
	);
	const dupes = await client.query(`
		select pupitre_id, count(*)::int as n
		from public.profile_pupitres where is_chef
		group by pupitre_id having count(*) > 1
	`);

	console.log(`Lignes insérées : ${inserted}`);
	console.log(`Lignes après réparation : ${after.rows[0].total} (chefs : ${after.rows[0].chefs})`);
	console.log(`Pupitres avec plusieurs chefs : ${dupes.rows.length}`);
} finally {
	await client.end().catch(() => {});
}
