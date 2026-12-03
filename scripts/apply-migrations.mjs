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

const env = readEnv(path.join(root, '.env'));
const connectionString = env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL est absente de .env.');
}

const target = assertTestTarget(connectionString);
console.log(`Cible : ${target.host}${target.database} (branche test)`);

const client = new pg.Client({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

try {
  await client.connect();
  
  // Get all SQL migration files in order
  const drizzleDir = path.join(root, 'drizzle');
  const sqlFiles = fs.readdirSync(drizzleDir)
    .filter(f => f.endsWith('.sql'))
    .sort();
  
  console.log('\nFichiers de migration trouvés:');
  sqlFiles.forEach(f => console.log('  -', f));
  
  // Check which are already applied
  const applied = await client.query('select hash from drizzle.__drizzle_migrations');
  const appliedHashes = new Set(applied.rows.map(r => r.hash));
  
  // Simple hash function for SQL content (matching drizzle's approach)
  const crypto = await import('node:crypto');
  function hashContent(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
  }
  
  for (const sqlFile of sqlFiles) {
    const sqlPath = path.join(drizzleDir, sqlFile);
    const content = fs.readFileSync(sqlPath, 'utf8');
    const hash = hashContent(content);
    
    if (appliedHashes.has(hash)) {
      console.log(`\n⏭  Déjà appliqué : ${sqlFile}`);
      continue;
    }
    
    console.log(`\n▶ Application de ${sqlFile}...`);
    try {
      await client.query(content);
      // Record the migration
      await client.query(
        'insert into drizzle.__drizzle_migrations (hash, created_at) values ($1, $2)',
        [hash, Date.now()]
      );
      console.log(`✅ ${sqlFile} appliqué avec succès`);
      appliedHashes.add(hash);
    } catch (err) {
      console.error(`❌ Échec sur ${sqlFile}:`, err.message);
      throw err;
    }
  }
  
  const finalCount = await client.query('select count(*)::int as total from drizzle.__drizzle_migrations');
  console.log(`\n📊 Total migrations enregistrées : ${finalCount.rows[0].total}`);
  
} finally {
  await client.end().catch(() => {});
}