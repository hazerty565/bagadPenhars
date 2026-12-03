/**
 * Configuration TLS des connexions PostgreSQL du serveur (Q13, SEC).
 *
 * `pg` analyse `connectionString` **après** les options passées à
 * `new Client()` : un `sslmode` présent dans l'URL écrase donc silencieusement
 * l'option `ssl`. Constat vérifié sur Neon `test` : avec `sslmode=require` dans
 * l'URL, un `checkServerIdentity` forcé en erreur était ignoré et la connexion
 * aboutissait — la vérification du certificat était inopérante.
 *
 * On retire donc `sslmode` et `channel_binding` de l'URL, puis on décide du TLS
 * ici, de façon déterministe :
 * - `sslmode=disable` (Postgres local sans TLS) → pas de TLS ;
 * - sinon → TLS avec vérification de la chaîne **et** du nom d'hôte.
 *
 * Contre-épreuve effectuée avec la configuration produite : nom d'hôte TLS
 * erroné → connexion refusée.
 *
 * Ce module est réservé au serveur.
 */
export interface PgClientConfig {
	connectionString: string;
	ssl: { rejectUnauthorized: true } | false;
}

export function buildPgClientConfig(connectionString: string): PgClientConfig {
	let sslMode: string | null = null;
	let sanitized = connectionString;

	try {
		const parsed = new URL(connectionString);
		sslMode = parsed.searchParams.get('sslmode');
		parsed.searchParams.delete('sslmode');
		parsed.searchParams.delete('channel_binding');
		sanitized = parsed.toString();
	} catch {
		// Chaîne non standard : on la conserve et on applique le TLS par défaut.
	}

	return {
		connectionString: sanitized,
		ssl: sslMode === 'disable' ? false : { rejectUnauthorized: true }
	};
}
