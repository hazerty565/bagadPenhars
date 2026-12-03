// Preuve d'application des migrations sur Neon `test` (lecture seule).
import fs from 'node:fs';
import pg from 'pg';

const raw = fs.readFileSync(
	'C:\\Users\\hazer\\Desktop\\bagadpenhars\\bagadPenhars\\.env',
	'utf8'
);
function get(k) {
	const m = raw.match(new RegExp('^' + k + '\\s*=\\s*(.*)$', 'm'));
	let v = m[1].trim();
	if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
		v = v.slice(1, -1);
	}
	return v;
}
const url = get('DATABASE_URL');
const h = new URL(url).hostname;
if (h.includes('ep-ancient-morning')) throw new Error('production refusee');
if (!h.includes('ep-spring-sunset')) throw new Error('hote inattendu: ' + h);
const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();
console.log('Cible:', h, '/neondb (branche test)');

const journal = JSON.parse(
	fs.readFileSync(
		'C:\\Users\\hazer\\Desktop\\bagadpenhars\\bagadPenhars\\drizzle\\meta\\_journal.json',
		'utf8'
	)
);
const mig = await c.query(
	'select hash, created_at from drizzle.__drizzle_migrations order by created_at'
);
console.log('Entrees journal drizzle/ :', journal.entries.length);
console.log('Migrations appliquees en base:', mig.rows.length);
for (const entry of journal.entries) {
	console.log(` - ${entry.tag} (idx ${entry.idx})`);
}
console.log('Correspondance 1:1 journal/base :', mig.rows.length === journal.entries.length ? 'OUI' : 'NON');
const cols = await c.query(
	"select column_name from information_schema.columns where table_schema='public' and table_name='articles' order by ordinal_position"
);
console.log('articles.colonnes:', cols.rows.map((r) => r.column_name).join(', '));
const views = await c.query("select viewname from pg_views where schemaname='app' order by 1");
console.log('vues app:', views.rows.map((r) => r.viewname).join(', '));
const idx = await c.query(
	"select indexname, indexdef from pg_indexes where tablename='profile_pupitres' order by 1"
);
for (const r of idx.rows) console.log('index profile_pupitres:', r.indexname);
const cons = await c.query(
	"select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid='public.storage_usage'::regclass order by 1"
);
for (const r of cons.rows) console.log('contrainte storage_usage:', r.conname);
await c.end();
