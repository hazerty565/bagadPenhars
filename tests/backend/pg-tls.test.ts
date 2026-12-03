import { describe, expect, it } from 'vitest';
import { buildPgClientConfig } from '$lib/server/pg-tls';

/**
 * Configuration TLS des connexions PostgreSQL (Q13, étape 117).
 *
 * `pg` analyse `connectionString` après les options de `new Client()` : un
 * `sslmode` dans l'URL écraserait silencieusement `ssl`. `buildPgClientConfig`
 * retire donc `sslmode` / `channel_binding` puis impose la vérification de la
 * chaîne et du nom d'hôte. Ces tests verrouillent ce comportement.
 */

describe('buildPgClientConfig', () => {
	it('retire sslmode et impose la vérification du certificat', () => {
		const config = buildPgClientConfig(
			'postgresql://user:pass@ep-test.neon.tech/neondb?sslmode=require&channel_binding=require'
		);

		expect(config.connectionString).not.toContain('sslmode');
		expect(config.connectionString).not.toContain('channel_binding');
		expect(config.ssl).toEqual({ rejectUnauthorized: true });
	});

	it('désactive le TLS uniquement pour sslmode=disable', () => {
		const config = buildPgClientConfig(
			'postgresql://user:pass@localhost:5432/bagad?sslmode=disable'
		);

		expect(config.ssl).toBe(false);
	});

	it('applique la vérification par défaut sans sslmode', () => {
		const config = buildPgClientConfig('postgresql://user:pass@ep-test.neon.tech/neondb');

		expect(config.ssl).toEqual({ rejectUnauthorized: true });
	});

	it('conserve la chaîne brute non standard', () => {
		const config = buildPgClientConfig('not-a-url');

		expect(config.connectionString).toBe('not-a-url');
		expect(config.ssl).toEqual({ rejectUnauthorized: true });
	});
});
