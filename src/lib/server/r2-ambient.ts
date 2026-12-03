/**
 * Contexte ambiant des bindings R2.
 *
 * Les endpoints `+server.ts` (comme `POST /api/member/upload`) reçoivent
 * `platform.env` avec les bindings `R2_PUBLIC` / `R2_PRIVATE`. Les actions
 * SvelteKit (`POST /api/member/action`) n'y ont pas accès. Ce module permet
 * de diffuser les bindings vers les modules métier qui en ont besoin
 * (ex. suppression d'objet R2 lors de l'anonymisation d'un compte).
 *
 * Initialisé une fois par le serveur au démarrage / première requête.
 */

import type { R2Bindings } from './blobs';

let r2Bindings: R2Bindings | null = null;

export function setR2Bindings(bindings: R2Bindings): void {
	r2Bindings = bindings;
}

export function getR2Bindings(): R2Bindings | null {
	return r2Bindings;
}
