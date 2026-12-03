# Journal des mises à jour — dépendances

> Ce fichier conserve les audits datés et n'est pas la source de l'état
> courant des dépendances. Pour les versions présentes, consulter
> `package.json` et `pnpm-lock.yaml`; pour le choix technique actif, consulter
> `equipe/PLAN.md` et les décisions non résolues de `docs/questions.md`.

> Rôle : **MAINTENEUR**. Ce fichier consigne les audits de versions, la compatibilité des paquets
> et l'état des verrouillages. Je ne modifie jamais le code métier, `equipe/PLAN.md` ni
> `equipe/CONTRAT_API.md` : je signale, le Chef renvoie l'arbitrage à l'architecte.

## Audit des dépendances du Plan - 2026-11-18

**Périmètre** : table des packages du `equipe/PLAN.md` du 2026-11-18 (§7.1 conservés, §7.2 déclarés
absents, §7.3 proposés, §7.4 écartés), confrontée à `package.json`, `pnpm-lock.yaml`,
`package-lock.json` et au registre npm (`npm view … dist-tags.latest`, `time.modified`,
`peerDependencies`) le 2026-11-18.

**Hors périmètre, conformément à mon rôle** : aucun audit de sécurité (CVE, `pnpm audit`) — c'est le
rôle de l'agent sécurité ; aucune installation, aucun `pnpm add`, aucun `pnpm install` (phase 3) ;
aucune modification de `package.json`, des lockfiles ou du code.

**Environnement constaté** : Node `22.16.0`, npm `10.9.2`, pnpm `12.18.0` (conforme au champ
`packageManager`), registre npm joignable. `node_modules/` est **absent** : aucun contrôle
`npm run check/build/test` n'était possible pendant cet audit, et le build ne pourra être vérifié
qu'après l'installation de la phase 3.

### Méthode de lecture des versions du plan

La colonne « Version » du §7.1 du plan reprend le **plancher de la plage** de `package.json`
(`^0.39.0` → « 0.39 »), pas la version réellement verrouillée dans `pnpm-lock.yaml` (0.39.3) ni la
dernière publiée (0.45.4). Deux conséquences : le plan paraît plus ancien qu'il ne l'est pour les
patchs, et plus récent qu'il ne l'est pour tout ce qui a dérivé entre la majeure et le plancher
(`better-auth`, `pg`, `resend` sont annoncés sans aucun numéro). Je donne ci-dessous les trois
valeurs à chaque fois.

---

### §7.1 — Packages conservés

| Package demandé                | Version plan                    | Dernière version stable                                                                       | Statut                                                                       | Action requise                                                                                                                                                                                                                                            |
| :----------------------------- | :------------------------------ | :-------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `svelte`                       | `5`                             | 5.58.0 (verrouillé 5.56.0 ; max de la majeure 5 = 5.58.0)                                     | Obsolète (mineure dans la majeure)                                           | Mettre à jour le verrou vers 5.58.0 à l'étape 48 ; livrer le plan en « 5.58 »                                                                                                                                                                             |
| `@sveltejs/kit`                | `2`                             | 3.3.1 → **majeure 3 installée nulle part** ; max de la majeure 2 = 2.70.4 (verrouillé 2.61.1) | Obsolète (mineure) **+ majeure 3 disponible**                                | Verrou vers 2.70.4 en session ; **ajouter SvelteKit 3 aux majeures différées du §2.1** (§2.1 ne cite que Tailwind 4, Zod 4, Svelte 6)                                                                                                                     |
| `@sveltejs/vite-plugin-svelte` | `non précisé` (`^7.0.0`)        | 7.3.1 (verrouillé 7.1.2)                                                                      | Obsolète (mineure)                                                           | Verrou vers 7.3.1 ; préciser « 7.3 » au plan                                                                                                                                                                                                              |
| `vite`                         | `8`                             | 8.3.8 (verrouillé 8.0.14)                                                                     | Obsolète (mineure)                                                           | Verrou vers 8.3.8 (compatible avec Kit 2.70.4 et plugin 7.3.1 : `vite ^8`)                                                                                                                                                                                |
| `@sveltejs/adapter-cloudflare` | `non précisé` (`^7.0.0`)        | 8.0.3 (impose `@sveltejs/kit ^3`) ; max de la majeure 7 = 7.2.10 = **verrouillé**             | À jour dans sa majeure ; majeure 8 indisponible **en l'état**                | Conserver 7.2.10 ; la 8 est interdite tant que Kit reste en 2 (peer `@sveltejs/kit ^3.0.0-next.0`)                                                                                                                                                        |
| `typescript`                   | `6`                             | 7.0.2 ; max de la majeure 6 = 6.0.3 = **verrouillé**                                          | À jour dans sa majeure ; majeure 7 disponible                                | Conserver 6.0.3 en session ; noter TS 7 (portage natif) comme majeure hors session                                                                                                                                                                        |
| `svelte-check`                 | `4.4`                           | 4.7.8 (verrouillé 4.4.8)                                                                      | Obsolète (mineure)                                                           | Verrou vers 4.7.8 ; `npm run check` reste la garde                                                                                                                                                                                                        |
| `@types/node`                  | `22`                            | 26.6.6 ; max de la majeure 22 = 22.20.5 (verrouillé 22.19.19)                                 | Obsolète (patch)                                                             | Verrou vers 22.20.5. **Ne pas monter en 26** : la CI épingle Node 22 (`.github/workflows/ci.yml`)                                                                                                                                                         |
| `tailwindcss`                  | `3.4`                           | 4.3.5 ; max de la majeure 3 = 3.4.19 = **verrouillé**                                         | À jour dans sa majeure ; majeure 4 déjà différée par le plan                 | Conserver ; aucun changement                                                                                                                                                                                                                              |
| `postcss`                      | `non précisé` (`^8.4.32`)       | 8.5.33 (verrouillé 8.5.15)                                                                    | Obsolète (patch)                                                             | Verrou vers 8.5.33 à l'étape 48                                                                                                                                                                                                                           |
| `autoprefixer`                 | `non précisé` (`^10.4.16`)      | 10.6.2 (verrouillé 10.5.0)                                                                    | Obsolète (mineure)                                                           | Verrou vers 10.6.2                                                                                                                                                                                                                                        |
| `better-auth`                  | `non précisé` (`^1.0.0`)        | 1.7.25 (verrouillé 1.7.18)                                                                    | Obsolète (patch) **et plage beaucoup trop large**                            | 1. Verrou vers 1.7.25 ; 2. **resserrer la plage** (`^1.7.25`) : `^1.0.0` accepte n'importe quelle 1.x future, y compris une 1.8 qui relèverait encore ses peers ; 3. le plan doit citer « better-auth 1.7 »                                               |
| `@better-auth/infra`           | `non précisé` (`^0.4.27`)       | 0.4.31                                                                                        | Obsolète (patch) **+ paquet non utilisé + peer non satisfait**               | **Arbitrage architecte requis** : le paquet n'est importé nulle part dans `src/` (voir détails). Soit le retirer (supprime le conflit `zod`), soit le monter en 0.4.31 et justifier son usage                                                             |
| `drizzle-orm`                  | `0.39`                          | 0.45.4 (verrouillé 0.39.3)                                                                    | **Incompatible**                                                             | **Mettre à jour le plan en `0.45.x`** : `better-auth` 1.7 exige `drizzle-orm ^0.45.2` (voir détails). Ne pas lancer la phase 3 sur 0.39                                                                                                                   |
| `drizzle-kit`                  | `0.30`                          | 0.31.11 (verrouillé 0.30.6)                                                                   | **Incompatible**                                                             | **Mettre à jour le plan en `0.31.x`** : `better-auth` 1.7 exige `drizzle-kit >=0.31.4`. Générer une migration d'essai avant de toucher `drizzle/`                                                                                                         |
| `pg`                           | `non précisé` (`^8.13.1`)       | 8.23.1 = **verrouillé**                                                                       | À jour                                                                       | Conserver ; driver conservé côté serveur uniquement                                                                                                                                                                                                       |
| `@types/pg`                    | `non précisé` (`^8.11.10`)      | 8.23.1 = **verrouillé**                                                                       | À jour                                                                       | Conserver                                                                                                                                                                                                                                                 |
| `zod`                          | `3.24`                          | 4.6.7 ; max de la majeure 3 = 3.25.76 = **verrouillé**                                        | À jour dans sa majeure ; majeure 4 déjà différée par le plan                 | **Ne pas monter en 4 pendant la session** (15 fichiers importent l'API Zod 3) et **ne pas ajouter d'`override`** pour forcer une seule version (voir détails)                                                                                             |
| `resend`                       | `non précisé` (`^4.0.0`)        | 6.38.1 ; max de la majeure 4 = 4.8.0 = **verrouillé**                                         | Obsolète (2 majeures de retard, publiées le 2025-08-06/07)                   | Proposer la montée en **6.38.1** à l'étape 48 : sans risque pour notre usage (`emails.send` html/text) et retire `@react-email/render` + React 19.3.1 du graphe. Décision architecte/client (majeure)                                                     |
| `@lucide/svelte`               | `1.71`                          | 1.75.0 (verrouillé **1.71.0**, épinglé sans `^`)                                              | Obsolète (mineure), **figé volontairement**                                  | Conserver 1.71.0 pendant la session (épinglage documenté au journal + exception `minimumReleaseAgeExclude`). 1.75.0 est publié **le jour de l'audit** → aucune adoption immédiate ; si montée, revalider `ssr.noExternal` et redémarrer le serveur de dev |
| `leaflet`                      | `non précisé` (`^1.9.4`)        | 1.9.4 = **verrouillé** (`latest` ; `2.0.0-beta.4` existe mais reste en beta)                  | À jour                                                                       | Conserver ; ne pas toucher à la 2.0 beta. Toujours confirmé utilisé (`Map.svelte`, page Contact, import dynamique dans `onMount`) → §7.1 « à confirmer à l'étape 46 » est tranchable : **il reste utilisé**                                               |
| `@types/leaflet`               | `non précisé` (`^1.9.22`)       | 1.9.22 = **verrouillé**                                                                       | À jour                                                                       | Conserver                                                                                                                                                                                                                                                 |
| `vitest`                       | `4`                             | 5.1.1 ; max de la majeure 4 = 4.1.12 (verrouillé 4.1.7)                                       | Obsolète (patch) ; majeure 5 disponible                                      | Verrou vers 4.1.12. **Garder la 4 en session** : `@vitest/browser-playwright` 4 et `vitest-browser-svelte` 2.2.1 partent avec elle, et l'étape 45 repose sur cette chaîne                                                                                 |
| `@vitest/browser-playwright`   | `non précisé` (`^4.1.3`)        | 5.1.1 ; max de la majeure 4 = 4.1.12 (verrouillé 4.1.7)                                       | Obsolète (patch) ; majeure 5 disponible                                      | Verrou vers 4.1.12, en lockstep avec `vitest`                                                                                                                                                                                                             |
| `vitest-browser-svelte`        | `2.1`                           | 3.1.0 ; max de la majeure 2 = **2.2.1**                                                       | Obsolète (mineure) ; majeure 3 disponible                                    | Verrou vers 2.2.1 (peer `vitest ^4`, donc la majeure 3 est liée à Vitest 5)                                                                                                                                                                               |
| `playwright`                   | `1.59`                          | 1.65.1 (verrouillé **1.60.0**)                                                                | Obsolète (mineure). Le plan annonce 1.59 alors que le verrou est déjà 1.60.0 | Verrou vers 1.65.1 **seulement** avec `@vitest/browser-playwright` compatible ; sinon conserver 1.60.0 et corriger le plan (« 1.60 »)                                                                                                                     |
| `wrangler`                     | `non précisé` (`^4.40.0`)       | 4.164.0 (verrouillé 4.158.0)                                                                  | Obsolète (mineure)                                                           | Verrou vers 4.164.0 ; `adapter-cloudflare` 7.2.10 exige `wrangler ^4.118.0` → OK                                                                                                                                                                          |
| `@cloudflare/workers-types`    | `non précisé` (`^4.20241205.0`) | 5.20261118.1 ; max de la majeure 4 = 4.20260702.1 = **verrouillé**                            | À jour dans sa majeure ; majeure 5 disponible                                | Conserver 4.x en session (la 5 est une rupture de typage Workers) ; à traiter avec la majeure adaptateur/Kit                                                                                                                                              |
| `prettier`                     | `non précisé` (`^3.8.1`)        | 3.10.1 (verrouillé 3.8.3)                                                                     | Obsolète (mineure)                                                           | Verrou vers 3.10.1                                                                                                                                                                                                                                        |
| `prettier-plugin-svelte`       | `non précisé` (`^3.5.1`)        | 4.2.0 ; max de la majeure 3 = 3.5.2 = **verrouillé**                                          | À jour dans sa majeure ; majeure 4 disponible                                | Conserver 3.5.2 (la 4.2.0 change le contrat de plugin) ; noter comme majeure hors session                                                                                                                                                                 |
| `eslint`                       | `non précisé` (`^10.2.0`)       | 10.15.0 (verrouillé 10.4.1)                                                                   | Obsolète (mineure)                                                           | Verrou vers 10.15.0 ; vérifier `npm run lint` (Prettier + ESLint sur tout le dépôt)                                                                                                                                                                       |
| `@eslint/js`                   | `non précisé` (`^10.0.1`)       | 10.0.1 = **verrouillé**                                                                       | À jour                                                                       | Conserver                                                                                                                                                                                                                                                 |
| `@eslint/compat`               | `non précisé` (`^2.0.4`)        | 2.1.1 (verrouillé 2.1.0)                                                                      | Obsolète (patch)                                                             | Verrou vers 2.1.1                                                                                                                                                                                                                                         |
| `typescript-eslint`            | `non précisé` (`^8.58.1`)       | 8.73.0 (verrouillé 8.60.0)                                                                    | Obsolète (mineure)                                                           | Verrou vers 8.73.0                                                                                                                                                                                                                                        |
| `eslint-plugin-svelte`         | `non précisé` (`^3.17.0`)       | 3.24.1 (verrouillé 3.19.0)                                                                    | Obsolète (mineure)                                                           | Verrou vers 3.24.1                                                                                                                                                                                                                                        |
| `eslint-config-prettier`       | `non précisé` (`^10.1.8`)       | 10.1.8 = **verrouillé**                                                                       | À jour                                                                       | Conserver                                                                                                                                                                                                                                                 |
| `globals`                      | `non précisé` (`^17.4.0`)       | 17.14.0 (verrouillé 17.6.0)                                                                   | Obsolète (mineure)                                                           | Verrou vers 17.14.0                                                                                                                                                                                                                                       |

### §7.2 — Déclarés mais absents

| Package demandé                 | Version plan                  | Dernière version stable               | Statut                 | Action requise                                                                                                                          |
| :------------------------------ | :---------------------------- | :------------------------------------ | :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| `svelte-i18n`                   | `absent`                      | — (non interrogé : paquet non retenu) | Absent — conforme      | Rien. Q-2026-11-09-01 reste ouverte ; `AGENTS.md` §0 le cite à tort. Aucun import sous `src/` (vérifié)                                 |
| Bibliothèque d'animation tierce | `Écartée` (Q-2026-11-17-01 A) | —                                     | **Écartée — conforme** | Aucune bibliothèque tierce n'est installée ou importée; les animations restent en CSS/Svelte. La référence d'`AGENTS.md` a été retirée. |

### §7.3 — Proposé pour cette session

| Package demandé | Version plan  | Dernière version stable                                                | Statut                            | Action requise                                                                                              |
| :-------------- | :------------ | :--------------------------------------------------------------------- | :-------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| `image-size`    | `non précisé` | **2.1.0** (publié le 2026-11-06 ; `legacy` = 1.2.1, à ne pas utiliser) | **À jour — validé techniquement** | **Installer `image-size@2.1.0` exactement** (§7.3 à préciser). Voir les conditions d'usage dans les détails |

### §7.4 — Volontairement écartés

| Package demandé            | Version plan   | Dernière version stable | Statut            | Action requise                                                                                |
| :------------------------- | :------------- | :---------------------- | :---------------- | :-------------------------------------------------------------------------------------------- |
| `sharp`                    | Écarté         | —                       | Écarté — conforme | Aucun changement : binaire natif, incompatible Workers. Absent de `package.json`              |
| SDK serveur OneSignal      | Écarté         | —                       | Écarté — conforme | Aucun changement : `fetch` suffit. Absent de `package.json`                                   |
| `@neondatabase/serverless` | Interdit       | —                       | Écarté — conforme | Aucun changement. Absent de `package.json` (et `pg` reste le driver)                          |
| Cloudflare Images          | Écarté         | —                       | Écarté — conforme | Aucun changement                                                                              |
| `@milkdown/kit`            | Différé        | —                       | Écarté — conforme | Aucun changement pour la session                                                              |
| `marked` / `markdown-it`   | Non nécessaire | —                       | Écarté — conforme | Aucun changement : l'extraction de `MarkdownView.svelte` (étape 38) ne crée pas de dépendance |

---

## Détails & Breaking Changes majeurs

### 1. `drizzle-orm` 0.39 / `drizzle-kit` 0.30 — INCOMPATIBLE avec `better-auth` 1.x (bloquant pour le plan)

C'est le seul point qui justifie à lui seul un `PLAN À ACTUALISER`.

Preuves relevées au registre le 2026-11-18 :

| Version de `better-auth`                    | peer `drizzle-orm`                     | peer `drizzle-kit`                 |
| :------------------------------------------ | :------------------------------------- | :--------------------------------- |
| 1.5.0 / 1.6.0                               | `>=0.41.0`                             | `>=0.31.4`                         |
| **1.7.0 → 1.7.25** (dont 1.7.18 verrouillé) | **`^0.45.2 \|\| >=1.0.0-rc.1 <2.0.0`** | **`>=0.31.4 \|\| >=1.0.0-beta.1`** |

Le projet verrouille `drizzle-orm@0.39.3` et `drizzle-kit@0.30.6`. L'écart n'est donc pas nouveau
(il date de `better-auth` 1.5) et il est **silencieux** : les deux peers sont marqués `optional`, et
`pnpm-lock.yaml` montre que pnpm les a câblés quand même —
`better-auth@1.7.18(…)(drizzle-kit@0.30.6)(drizzle-orm@0.39.3(…))`. Aucune erreur d'installation,
donc aucun signal.

Pourquoi c'est sérieux malgré le silence : `src/lib/server/auth.ts` importe précisément
`drizzleAdapter` de `better-auth/adapters/drizzle`, c'est-à-dire l'intégration couverte par ce peer,
sur la surface la plus sensible du projet (identité, sessions, invitations).

**Action demandée à l'architecte** : porter le §7.1 à `drizzle-orm 0.45.4` + `drizzle-kit 0.31.11`
et le traiter comme la première tâche de l'étape 48 (avant tout autre travail backend), avec la
garde `npm run check && npm run build && npm run test`.

**Précautions de montée 0.39 → 0.45** (0.x : chaque mineure peut casser, la 0.40.0 n'apporte aucune
rupture côté `pg`, mais les 0.44/0.45 en listent plusieurs) :

- points de contact réels du dépôt : `drizzle-orm/node-postgres` (`drizzle`, `NodePgDatabase`),
  `drizzle-orm/pg-core`, opérateurs `and/asc/desc/eq/ne/inArray/sql`, `db.transaction(...)`
  (`src/lib/server/db/index.ts`, `src/lib/server/member/invitations.ts`) et un `db.execute(...)`
  dans `hooks.server.ts` ;
- la 0.45 **retravaille les types de `db.execute`** : c'est le point de rupture le plus probable ici
  (typage de retour, plus de `{ rows }` implicite selon l'appel) ;
- la 0.45 touche aussi les codecs `pg` (`timestamp`/`json`/`bytea`) : à vérifier sur les colonnes
  `timestamp` du schéma et sur les paramètres `json` passés en `sql` brut ;
- `drizzle-kit` 0.31 peut réécrire les snapshots de `drizzle/meta/`. **Ne pas lancer `db:generate`
  sur le dépôt tel quel** : d'abord une migration d'essai sur une copie, pour prouver qu'aucune
  migration appliquée n'est modifiée (règle absolue du projet). C'est la migration additive de
  l'étape 38 qui sera la première concernée ;
- ne pas sauter à la 1.0.0 (`1.0.0-rc.5` publiée le 2026-10-21) : hors périmètre, et `better-auth`
  l'accepte seulement en `>=1.0.0-rc.1 <2.0.0`.

### 2. `@better-auth/infra` — paquet déclaré, jamais importé, et à l'origine du conflit `zod`

- Déclaré `^0.4.27` (verrouillé 0.4.27, dernière 0.4.31), **aucun import dans tout le code** :
  recherche sur `src/`, `scripts/`, `tests/`, `.github/` → zéro occurrence hors `docs/journal.md`
  et `equipe/PLAN.md`.
- Ses peers : `zod >=4.1.12`, `better-auth >=1.4.0`, `@better-auth/core >=1.4.0` (les peers
  `expo-*` / `react-native-*` sont bien `optional`). Le `zod >=4.1.12` **n'est pas satisfait** : le
  verrou l'a câblé sur `zod@3.25.76`.
- C'est exactement le conflit 3/4 déjà documenté au `docs/journal.md` (2026-11-17) et qui explique
  que `package-lock.json` n'ait jamais été régénéré.

**Action demandée** : décision de l'architecte (je ne remplace ni ne retire un paquet choisi par
lui). Trois issues, par ordre de propreté :

1. **le retirer** (aucun import à corriger) : le peer non satisfait disparaît, le graphe maigrit ;
   `zod@4.6.7` reste présent malgré tout, car il vient de `better-call` (dépendance de
   `@better-auth/core`) — voir §3 ;
2. le monter en `0.4.31` et documenter l'usage prévu (alors `zod` 4 devient une vraie dette à
   planifier) ;
3. le laisser tel quel : acceptable fonctionnellement, mais la dette reste invisible à chaque
   installation.

### 3. `zod` 3 vs 4 — deux versions coexistent volontairement, ne pas « corriger »

État réel du graphe : `zod@3.25.76` à la racine (15 fichiers `src/` importent l'API Zod 3) **et**
`zod@4.6.7` installé de façon transitive, exigé par `better-call@1.4.5` (via `@better-auth/core`),
qui utilise l'API `z.looseObject`.

La coexistence est déjà **neutralisée dans `vite.config.ts`** :
`ssr.noExternal: ['better-auth', '@better-auth/core', 'zod', '@lucide/svelte']`, avec un commentaire
qui explique que sans cela le bundle SSR laisse `import * as z from 'zod'` et que Node résout la 3 à
la racine → build cassé.

**Consignes de maintenance à conserver absolument** :

- ne **pas** monter `zod` en 4 pendant la session (majeure hors périmètre, 15 fichiers à migrer) ;
- ne **pas** ajouter de `pnpm.overrides` / `resolutions` forçant une seule version de `zod` : cela
  casserait l'un ou l'autre des deux consommateurs ;
- toute modification de `better-auth`, `@better-auth/core` ou `@better-auth/infra` doit être suivie
  d'une relecture de cette liste `ssr.noExternal`, puis d'un `npm run build` (c'est le seul contrôle
  qui attrape cette classe de régression).

### 4. `better-auth` — plage `^1.0.0` trop large

Le verrou est 1.7.18, la dernière 1.7.25, mais `package.json` déclare `^1.0.0` : la prochaine 1.8
serait adoptée automatiquement, avec un risque de nouveau relèvement de peers (comme celui de
`drizzle-orm`, apparu en 1.5 puis durci en 1.7) sans aucune revue. À resserrer sur `^1.7.25` et à
citer avec un numéro au plan.

### 5. `image-size@2.1.0` — validé pour les Workers, avec conditions d'usage

Vérifications faites le 2026-11-18 (métadonnées + contenu publié) :

- **0 dépendance runtime, 0 peer**, licence MIT, `sideEffects: false`, ~98 Ko décompressé (21
  décodeurs d'en-tête embarqués : jpg, png, webp mais aussi heif, jxl, psd, svg…) ;
- entrée racine (`dist/esm/index.js` → `lookup.js` → `types/index.js`) : **aucun import de module
  Node** (`node:fs`, `Buffer`, …), uniquement des parseurs sur `Uint8Array` → compatible Workers ;
  le seul sous-chemin Node-spécifique est `image-size/fromFile`, **à ne jamais importer** côté Worker ;
- double distribution CJS/ESM avec `exports`, donc bundlable par esbuild (l'adaptateur Cloudflare
  bundle le serveur ; aucun `node_modules` n'est nécessaire à l'exécution) ;
- API : `imageSize(input: Uint8Array)` renvoie `{ width, height, type }` et **lève une `TypeError`
  sur un format non reconnu** → correspondance naturelle avec le `415 unsupported_type` attendu aux
  étapes 42 et 49 ; elle ne lit que l'en-tête, donc le contrôle 6000×6000 se fait **avant** l'écriture R2
  (pas de buffer complet à garder en mémoire).

**Action** : installer `image-size@2.1.0` **en version exacte** (`--save-exact`) et l'écrire tel quel
au §7.3. La `legacy` 1.2.1 ne doit pas être retenue (API et distribution différentes).

### 6. `resend` 4 → 6 (majeure, proposée)

Changements réels entre 4.8.0 et 6.38.1 : la 5.0.0 rend `@react-email/render` **optionnel** (rupture
uniquement pour ceux qui envoient du JSX React) ; la 6.0.0 renomme `inlineContentId` en `contentId`
sur les pièces jointes. **Aucun impact sur notre usage** : `src/lib/server/email.ts` n'utilise que
`new Resend(apiKey)` et `emails.send({ from, to, subject, html, text, replyTo })`.

Bénéfice concret : la 4.x traîne `@react-email/render` et donc **React/React-DOM 19.3.1** dans le
verrou ; la 6.x ne dépend plus que de `postal-mime` et `standardwebhooks`. Gain de graphe et de
surface pour un paquet de build serveur.

**Action** : arbitrage (majeure). Recommandation : l'inclure à l'étape 48, avec un envoi de
vérification (contact + invitation) avant l'étape 47.

### 7. `@lucide/svelte` 1.71.0 — épinglage à conserver, mais à justifier au plan

`1.71.0` est épinglé **sans `^`** dans `package.json`, avec une exception
`minimumReleaseAgeExclude` dans `pnpm-workspace.yaml`. Deux remarques :

- la dernière est **1.75.0, publiée le 2026-11-18** (le jour de cet audit) : aucune adoption
  immédiate, conformément à la logique de quarantaine qui a motivé l'épinglage ;
- l'exception `minimumReleaseAgeExclude` est **inerte** en l'état : `minimumReleaseAge` n'est défini
  ni dans `.npmrc` (`engine-strict=true` seulement), ni dans `pnpm-workspace.yaml`, ni dans un
  `.npmrc` utilisateur (`pnpm config get minimumReleaseAge` → `undefined`). Elle ne protège donc de
  rien aujourd'hui ; à garder comme garde-fou si une quarantaine est activée un jour, mais à ne pas
  considérer comme une protection active.

Si la montée en 1.75.0 est décidée : garder `@lucide/svelte` dans `ssr.noExternal` (composants
`.svelte` publiés → sinon `Unknown file extension ".svelte"` au SSR) et redémarrer le serveur de dev.

### 8. `leaflet` 1.9.4 — à jour, SSR déjà correct, et toujours utilisé

`1.9.4` est bien la dernière **stable** (la 2.0 reste en `beta.4`). La carte est SSR-safe par
construction : `Map.svelte` importe la CSS en statique et **charge `leaflet` dynamiquement dans
`onMount`** (`await import('leaflet')`), donc jamais côté serveur. Conséquence pour le plan : la
mention « Conservé, **à confirmer** à l'étape 46 s'il reste utilisé » peut être tranchée —
`MapPanel` est importé par la page Contact (`+page.svelte`), le paquet reste nécessaire.

### 9. Majeures disponibles mais **hors session** — à ajouter au §2.1 du plan

Le §2.1 ne diffère explicitement que « Tailwind 4, Zod 4, Svelte 6 ». La veille au 2026-11-18 en
révèle d'autres, toutes à acter comme dette différée pour éviter qu'elles ne soient « découvertes »
en cours de session :

| Paquet                                                             | Verrouillé            | Majeure disponible        | Contrainte de compatibilité                                                                       |
| :----------------------------------------------------------------- | :-------------------- | :------------------------ | :------------------------------------------------------------------------------------------------ |
| `@sveltejs/kit`                                                    | 2.61.1                | **3.3.1**                 | peer `svelte ^5.57.1`, `vite ^8.0.12` → entraîne un lot Svelte/Kit/adaptateur                     |
| `@sveltejs/adapter-cloudflare`                                     | 7.2.10                | **8.0.3**                 | exige `@sveltejs/kit ^3.0.0-next.0` → **interdit** tant que Kit reste en 2                        |
| `typescript`                                                       | 6.0.3                 | **7.0.2**                 | portage natif ; sortir de 6 en pleine session ferait bouger `svelte-check` et `typescript-eslint` |
| `vitest` (+ `@vitest/browser-playwright`, `vitest-browser-svelte`) | 4.1.7 / 4.1.7 / 2.1.1 | **5.1.1 / 5.1.1 / 3.1.0** | chaîne solidaire ; l'étape 45 repose dessus                                                       |
| `@cloudflare/workers-types`                                        | 4.20260702.1          | **5.20261118.1**          | rupture de typage Workers ; à coupler avec la majeure adaptateur                                  |
| `prettier-plugin-svelte`                                           | 3.5.2                 | **4.2.0**                 | nouveau contrat de plugin (peer `prettier ^3` inchangé)                                           |
| `resend`                                                           | 4.8.0                 | **6.38.1**                | sans risque pour notre usage (voir §6)                                                            |

### 10. Compatibilité SSR / SvelteKit des paquets sensibles présents

| Paquet                       | Vérification                                                                               | Verdict                                                                                      |
| :--------------------------- | :----------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- |
| `better-auth` 1.7.18         | peers `svelte ^5`, `@sveltejs/kit ^2`, `drizzle-orm ^0.45.2`                               | Svelte/Kit : **OK**. `drizzle-orm` : **non satisfait** (§1). Nécessite `ssr.noExternal` (§3) |
| `@better-auth/infra` 0.4.27  | peer `zod >=4.1.12`                                                                        | **Non satisfait** et paquet non importé (§2)                                                 |
| `@lucide/svelte` 1.71.0      | peer `svelte ^5`                                                                           | OK ; **doit rester dans `ssr.noExternal`** (composants `.svelte`)                            |
| `leaflet` 1.9.4              | import dynamique dans `onMount` ; CSS statique                                             | OK, aucun rendu serveur de Leaflet                                                           |
| `pg` 8.23.1                  | aucun import hors `src/lib/server/**` (2 fichiers), `@types/pg` aligné                     | OK ; ne jamais importer côté client                                                          |
| `drizzle-orm` 0.39.3         | `node-postgres` + `@cloudflare/workers-types` en peer optionnel                            | OK techniquement, mais à monter (§1)                                                         |
| `resend` 4.8.0               | `engines: node >= 20` (Node 22 OK) ; import serveur uniquement (`src/lib/server/email.ts`) | OK                                                                                           |
| `zod` 3.25.76                | double résolution avec `zod@4.6.7` transitif                                               | OK **grâce** à `ssr.noExternal` ; ne pas toucher (§3)                                        |
| `image-size` 2.1.0 (à venir) | entrée racine sans module Node ; `engines: node >= 18` inopérant sous workerd              | OK, sous réserve de n'importer que la racine                                                 |

---

## État des verrouillages (à traiter en phase 3 / étape 48)

1. **`node_modules/` absent.** Aucune vérification de build n'est possible en l'état. La phase 3 doit
   commencer par une hydratation **`pnpm install --frozen-lockfile`** (c'est ce que fait la CI) et non
   par un `pnpm install` libre.
2. **`pnpm-lock.yaml` est en retard sur ses propres plages** (verrouillé vs plage de `package.json`) :
   `@sveltejs/kit` 2.61.1 pour `^2.57.0` (max permis 2.70.4), `svelte` 5.56.0 pour `^5.55.2` (5.58.0),
   `vite` 8.0.14 pour `^8.0.7` (8.3.8), `eslint` 10.4.1 pour `^10.2.0` (10.15.0), entre autres. Un
   `pnpm install` **sans** `--frozen-lockfile` re-résoudrait tout cela d'un coup : c'est le scénario
   à éviter en phase 3, parce qu'on ne saurait plus si une casse vient de `image-size` ou de la
   trentaine de montées simultanées.
3. **`package-lock.json` est matériellement faux, pas seulement en retard** : son entrée racine
   déclare encore `lucide-svelte@^1.0.1` (paquet **déprécié**, remplacé par `@lucide/svelte`), et
   n'a jamais connu `@better-auth/infra`, `leaflet` ni `@types/leaflet`. Un `npm install` sur ce
   dépôt installerait le mauvais paquet d'icônes et casserait le build. **Non régénéré à ce stade**,
   comme demandé ; à supprimer (ou à laisser explicitement hors jeu) avant toute commande npm — la CI
   n'utilise que pnpm, donc aucun impact CI tant que personne ne lance npm.
4. **`.npmrc` : `engine-strict=true`.** Toute dépendance dont `engines` ne couvre pas Node 22 fait
   échouer l'installation. Vérifié pour les paquets concernés : `image-size` (`>=18`), `resend 6`
   (`>=20`), `pg` (`>=16`) → OK.

---

## ⚠️ Signalements à renvoyer à l'architecte (je ne modifie pas `equipe/PLAN.md`)

1. §7.1 : `drizzle-orm` **0.39 → 0.45.4** et `drizzle-kit` **0.30 → 0.31.11** — **obligatoire**
   (peers `better-auth` 1.7), à planifier avant tout travail backend.
2. §7.1 : citer des versions **réelles** et non le plancher de plage — `better-auth 1.7.25`,
   `pg 8.23.1`, `resend 4.8.0` (ou 6.38.1), `playwright 1.60.0` (le plan dit 1.59 alors que le verrou
   est déjà 1.60.0).
3. §7.1 : resserrer la plage `better-auth` de `^1.0.0` à `^1.7.25`.
4. §7.1 : statuer sur `@better-auth/infra` (retirer / monter en 0.4.31 / assumer) — paquet non
   importé, seul responsable du peer `zod` non satisfait.
5. §7.2 : bibliothèque d'animation tierce « écartée » — **confirmé conforme** (aucun import, non installée). `svelte-i18n`
   « en attente de Q-09-01 » — confirmé absent.
6. §7.3 : préciser `image-size` **2.1.0** (version exacte) et la règle « importer la racine, jamais
   `image-size/fromFile` ».
7. §7.1 : `leaflet` — retirer le « à confirmer à l'étape 46 » : il reste utilisé par la page Contact.
8. §2.1 : compléter la liste des majeures différées (SvelteKit 3 / adapter-cloudflare 8 /
   TypeScript 7 / Vitest 5 / workers-types 5 / prettier-plugin-svelte 4), aujourd'hui limitée à
   Tailwind 4, Zod 4, Svelte 6.
9. §8 : la ligne de risque « `pnpm-lock.yaml` désynchronisé (antécédent E1) » doit aussi mentionner
   que **`package-lock.json` est un artefact npm périmé** (référence `lucide-svelte`) qui ne doit
   jamais servir de base d'installation.
10. Décision `resend` : rester en 4.8.0 (majeure 6 reportée) ou monter à l'étape 48.

---

## Statut de l'audit

**STATUT : PLAN À ACTUALISER**

Motif unique et non négociable : le §7.1 conserve `drizzle-orm 0.39` + `drizzle-kit 0.30` alors que
`better-auth` 1.7 (déjà verrouillé en 1.7.18) déclare `drizzle-orm ^0.45.2` et `drizzle-kit >=0.31.4`.
Tant que le plan n'est pas aligné, la phase 3 installerait un environnement dont l'adaptateur
d'authentification est hors du périmètre de support de son propre fournisseur. Les autres points
(@better-auth/infra, plage `^1.0.0`, versions imprécises, majeures différées non listées) sont des
actualisations à faire dans la même passe, sans bloquer davantage.

### La phase d'installation (phase 3) peut-elle être lancée ?

**OUI pour `image-size@2.1.0` seul, NON pour la remise à niveau générale.**

- **Sans risque de casser le build, sous trois conditions** :
  1. hydrater d'abord à l'identique : `pnpm install --frozen-lockfile` (ne rien re-résoudre) ;
  2. installer ensuite **uniquement** `image-size` en version exacte ; le diff attendu du
     `pnpm-lock.yaml` est **une seule entrée** (le paquet n'a aucune dépendance), donc toute autre
     ligne modifiée dans le diff est un signal à examiner avant de continuer ;
  3. enchaîner `npm run check && npm run build && npm run test` (build obligatoire : c'est le seul
     contrôle qui attrape la régression `zod` 3/4 via `ssr.noExternal`).
- **À ne pas faire en phase 3** : `pnpm update` global, `npm install`, et tout `pnpm add` d'un paquet
  supplémentaire — le `node_modules` actuel n'existe pas, le verrou est en retard sur ses plages, et
  un `pnpm install` libre ferait bouger une trentaine de paquets en même temps.

### Conflits de `peerDependencies` connus (état exact)

| Conflit                                                                                                                 | Gravité              | Effet aujourd'hui                                                                                                           | Traitement                                                                                                                          |
| :---------------------------------------------------------------------------------------------------------------------- | :------------------- | :-------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| `zod` 3/4 : `@better-auth/infra` exige `zod >=4.1.12`, le projet utilise `zod 3.25.76` (et `better-call` exige `zod 4`) | Moyen                | **Silencieux** : peers `optional`, double résolution dans le verrou, neutralisée par `ssr.noExternal` dans `vite.config.ts` | Ne pas forcer d'`override` ; trancher le sort de `@better-auth/infra` ; revalider `ssr.noExternal` à chaque montée de `better-auth` |
| `drizzle-orm` / `drizzle-kit` : `better-auth` 1.7 exige `^0.45.2` / `>=0.31.4`, le projet a 0.39.3 / 0.30.6             | **Élevé**            | Silencieux aussi (`optional`), mais l'adaptateur Drizzle de Better Auth tourne hors support                                 | Monter en 0.45.x / 0.31.x (plan à actualiser)                                                                                       |
| `@better-auth/infra` → `better-auth >=1.4.0`, `@better-auth/core >=1.4.0`                                               | Faible               | Satisfait (1.7.18)                                                                                                          | Aucun                                                                                                                               |
| `@lucide/svelte` → `svelte ^5` ; `resend` → `@react-email/render` (optionnel en 4.x, absent en 6.x)                     | Aucun                | Satisfait                                                                                                                   | Aucun                                                                                                                               |
| `adapter-cloudflare 8.0.3` → `@sveltejs/kit ^3`                                                                         | Aucun (non installé) | Interdit la montée de l'adaptateur tant que Kit reste en 2                                                                  | Ne pas monter                                                                                                                       |

**Aucun audit de sécurité n'a été réalisé ici** (rôle de l'agent sécurité) : les alertes Dependabot
citées au §2.1/§8 du plan ne sont pas traitées dans ce document, et les montées proposées ci-dessus
ne valent pas correctif de vulnérabilité — elles sont motivées par la fraîcheur des versions, la
compatibilité des peers et le poids du graphe.

## Contre-vérification du 2026-11-18 (plan actualisé : étapes 50 et 51)

**Périmètre** : re-vérification **ciblée** des 6 points demandés sur `equipe/PLAN.md` tel qu'actualisé
par l'architecte (vague 0, §2.1.1, §2.2, §3.1, §7, annexe A). **Aucune installation, aucune commande
de résolution** : relevés `npm view` / `registry.npmjs.org` / `unpkg`, lecture du verrou, du code et
des notes de version. Seul ce fichier a été écrit.

### Synthèse des 6 points

| #   | Point contrôlé                                                                                                     | Verdict                                                         |
| :-- | :----------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------- |
| 1   | `drizzle-orm` 0.45.4 / `drizzle-kit` 0.31.11 face aux peers de `better-auth` 1.7.18, et absence d'autre contrainte | **CONFORME**                                                    |
| 2   | `better-auth` resserré à `~1.7.18` au lieu de `^1.7.25`                                                            | **ACCEPTABLE** — aucune version ≥ 1.7.19 n'est requise          |
| 3   | Séquence de l'étape 50 techniquement sûre                                                                          | **SÛRE**, avec 2 critères à corriger et 1 fausse alerte du plan |
| 4   | Retrait de `@better-auth/infra`, `ssr.noExternal` à 4 entrées                                                      | **CONFIRMÉ**                                                    |
| 5   | `image-size` 2.1.0, `leaflet` 1.9.4, `@types/leaflet` 1.9.22                                                       | **CONFIRMÉ**                                                    |
| 6   | Aucune version annoncée contredite, numérotation cohérente                                                         | **CONFORME**                                                    |

### 1. Peers Drizzle : conformes, et l'écart était bien silencieux

Peers mesurés de `better-auth@1.7.18` (tous deux `optional: true` dans `peerDependenciesMeta`, ce qui
explique l'absence de tout échec avec le verrou actuel) :

| Peer          | Plage exigée                       | Version proposée par le plan | Verdict                                        |
| :------------ | :--------------------------------- | :--------------------------- | :--------------------------------------------- |
| `drizzle-orm` | `^0.45.2 \|\| >=1.0.0-rc.1 <2.0.0` | **0.45.4**                   | Satisfait (caret sur 0.x = `>=0.45.2 <0.46.0`) |
| `drizzle-kit` | `>=0.31.4 \|\| >=1.0.0-beta.1`     | **0.31.11**                  | Satisfait                                      |

Aucune autre dépendance du projet ne contraint Drizzle négativement :

- `drizzle-orm@0.45.4` : **ni `dependencies` ni `engines`** ; peers `pg >=8` (8.23.1 ✓), `@types/pg *` ✓,
  `@cloudflare/workers-types >=4` (4.20260702.1 ✓), `kysely` optionnel (0.29.8 dans l'arbre ✓).
- `drizzle-kit@0.31.11` : **ni `peerDependencies` ni `engines`** (`tsx ^4.21.0` et `esbuild ^0.25.4`
  exigent `node >=18` : compatible `.npmrc engine-strict=true` + Node 22.16.0, identique à la CI).
- `@better-auth/infra@0.4.27` ne déclare **pas** Drizzle en peer (ses peers sont `zod`, `better-auth`,
  `@better-auth/core`, `expo-*`, `react-native`) ; `drizzle-zod` est absent du verrou.
- `@better-auth/drizzle-adapter@1.7.18` est une dépendance interne de `better-auth`, donc soumise à la
  même contrainte : elle est satisfaite par la montée prévue.

Conséquence attendue sur le verrou : les longues lignes de résolution de peers (`better-auth@1.7.18(...)`)
sont réécrites avec `drizzle-orm@0.45.4` / `drizzle-kit@0.31.11`. C'est la même entrée, pas un paquet de
plus.

### 2. `~1.7.18` au lieu de `^1.7.25` : divergence acceptable

- Les notes de version **1.7.19 → 1.7.25** ont été relues : **aucune ne se présente comme une release de
  sécurité**. Les correctifs sont orientés OAuth-provider, `admin/create-user`, SCIM, MCP/DPoP, adaptateurs
  Prisma/Mongo, CORS (`Access-Control-Expose-Headers`) et divers.
- Deux correctifs concernent notre runtime sans être nécessaires au plan : 1.7.21 (« requests hanging on
  Cloudflare Workers when the request that started schema validation ended before validation finished »)
  et 1.7.22 (« module-scope auth instances on Cloudflare Workers logging a schema validation error on
  every cold start »). `createAuth` est instancié **par requête** (`src/hooks.server.ts`) : aucun des deux
  ne nous atteint aujourd'hui.
- Un seul changement de comportement notable (1.7.21) : « if you rely on `update` changing every row that
  matches a non-unique filter, use `updateMany` ». Le détail publié porte sur `@better-auth/prisma-adapter`,
  et notre code n'appelle jamais l'adaptateur interne avec un filtre non unique : sans effet.
- **`~1.7.18` = `>=1.7.18 <1.8.0` : la plage ne fige pas 1.7.18**, elle autorise 1.7.19 → 1.7.25 et n'exclut
  que 1.8.x. La formulation du §2.2 (« `^1.x` laisserait adopter une 1.8 ») est donc exacte. **Aucune
  version ≥ 1.7.19 n'est nécessaire.**

### 3. Étape 50 : séquence sûre — 1 fausse alerte et 2 critères à corriger

**(a) Fausse alerte : `db.execute` ne casse pas.** La signature relevée est **identique** en 0.39.3 et en
0.45.4 (`pg-core/db.d.ts`) :
`execute<TRow extends Record<string, unknown> = Record<string, unknown>>(query: SQLWrapper | string): PgRaw<…>`.
Le type par défaut reste `Record<string, unknown>`, `QueryResult.rows` reste accessible : `src/hooks.server.ts:27-31`
compile sans retouche. Le plan (l.133) présente cela comme « la rupture la plus probable de la 0.45 » — à
requalifier, sinon le backend cherchera une casse inexistante. Amélioration facultative, non bloquante :
`db.execute<{ profile_id: string | null }>(…)` pour supprimer le cast.

**(b) Critère inatteignable : le diff du verrou dépassera largement les deux paquets.** `drizzle-kit@0.30.6`
dépend de `gel ^2.0.0`, `esbuild ^0.19.7`, `esbuild-register ^3.5.0` ; `0.31.11` dépend de `esbuild ^0.25.4`
et `tsx ^4.21.0` et abandonne `gel`/`esbuild-register`. Le verrou contient aujourd'hui `gel@2.2.1`,
`esbuild-register@3.6.0(esbuild@0.19.12)` et trois `esbuild` (0.18.20 / **0.19.12** / 0.28.2). L'étape 50 va
donc **retirer** le sous-arbre `gel` + `esbuild-register`, **ajouter** `esbuild@0.25.x`, `tsx` et ses
dépendances, et **réécrire** toutes les lignes de résolution de peers qui mentionnent
`vite@8.0.14(…)(esbuild@0.19.12)` (le peer `esbuild` de `vite` est `^0.27.0 || ^0.28.0` : la disparition de
0.19.12 change le peer retenu). Le `git diff --stat` sera volumineux mais purement mécanique : **la formule
correcte est celle de la ligne 132** (« leur sous-arbre et leurs entrées de peer »), c'est la ligne 137 qui
est fausse.

**(c) `drizzle/meta` est déjà désynchronisé, indépendamment de 0.31.** `_journal.json` déclare **6** entrées
(idx 0 → 5, `0005_bureau_title`) alors que `drizzle/meta/` ne contient que **5** instantanés (`0000` → `0004`) :
`0005_bureau_title.sql` (fonction `app.set_profile_bureau_title` + `GRANT`/`REVOKE`) **n'a pas d'instantané**,
alors que la convention du dépôt était de dupliquer le précédent (0001/0002/0003 sont identiques à l'octet près).
La « génération d'essai sur copie » de la ligne 135 peut donc produire un diff **antérieur à la montée** :
nul = rien à faire ; non nul sur 0005 = préexistant, à documenter dans `docs/journal.md`, **pas** à corriger
dans l'étape 50. Second point du même ordre : `metaFolder`, `strict` et `breakOnError` de `drizzle.config.ts`
sont **absents du type `Config` en 0.30.6 comme en 0.31.11** (donc `satisfies Config` est déjà une erreur de
propriétés excédentaires, invisible car `drizzle.config.ts` est hors du périmètre de `svelte-check`) :
`npm run check` ne détectera **aucune** rupture de configuration, seule l'exécution de `db:generate` fait foi,
et **aucune régression n'est imputable à 0.31 sur ce point**.

Le reste de la séquence est sain :

- **Migration initiale déjà appliquée** : `migrate()` de `drizzle-orm/node-postgres/migrator` est toujours
  exporté en 0.45.4, s'appuie sur `drizzle.__drizzle_migrations` et sur un journal `version: "7"` — format
  inchangé en 0.31 (le changement de format d'instantanés est une nouveauté 1.0.0-beta). `scripts/db-migrate.mjs`
  n'utilise que `migrate()` et `client.query()` : rien à adapter (mais il n'est couvert ni par `check` ni par `build`).
- **API `node-postgres`** : `drizzle(client, { schema })`, `NodePgDatabase`, `db.transaction`, `withUserContext`
  → inchangés ; sous-chemins `.` et `./migrator` toujours exportés.
- **Précision d'exécution** : `drizzle-kit` est une **devDependency**. Écrire `pnpm add -E drizzle-orm@0.45.4`
  puis `pnpm add -E -D drizzle-kit@0.31.11` (sans `-D`, le paquet risque d'être enregistré en `dependencies`).

### 4. Étape 51 — retrait de `@better-auth/infra` : confirmé

- Le paquet n'est référencé que par lui-même : **3 occurrences** dans `pnpm-lock.yaml` (importateur l.169,
  entrée de paquet l.312, entrée de résolution de peers l.2943). `better-auth`, `@better-auth/core`,
  `better-call` et `@better-auth/utils` ne le déclarent pas.
- Ses dépendances **exclusives** — `@xmldom/xmldom@0.9.12` et `libphonenumber-js@1.13.15` — quitteront le
  verrou avec lui (les autres, `jose`, `@noble/hashes`, `@better-auth/utils`, `@better-fetch/fetch`,
  `better-call`, sont partagées avec `better-auth` et restent). Le critère « uniquement les entrées attendues »
  doit donc les inclure explicitement.
- `ssr.noExternal` à **4 entrées reste exact** : le `zod` 4 vient de `better-auth` lui-même
  (`dependencies: zod ^4.5.4`) et de `better-call` (`peer zod ^4.0.0`, optionnel) → 4.6.7 reste dans l'arbre,
  consommé par `@better-auth/core` 1.7.18 ; `@better-auth/utils` et `@lucide/svelte` inchangés. Aucune entrée à
  retirer, **aucun `override` à ajouter**.
- Le peer non satisfait `zod >=4.1.12` d'`@better-auth/infra` disparaît bien avec lui : c'en est la seule source.

### 5. `image-size` / `leaflet` : confirmés

- `image-size@2.1.0` = `latest`, MIT, **0 dépendance, 0 peer**, aucun `engines` ; le point d'entrée racine ne
  charge aucun module Node (`./fromFile` est le seul sous-chemin Node, interdit). L'épinglage exact reste justifié.
- `leaflet@1.9.4` = `latest` (2.0 toujours en beta) et `@types/leaflet@1.9.22` = `latest` : cohérents, déjà au verrou.

### 6. Versions et numérotation : conformes

- Contrôle ligne à ligne du §7.1 contre `package.json` + `pnpm-lock.yaml` : **aucune contradiction**. Les seules
  divergences sont les montées **prévues** (0.39.3 → 0.45.4, 0.30.6 → 0.31.11) et les mouvements des étapes 50/51.
  Les peers annoncés au §2.2 sont exactement ceux mesurés.
- Numérotation : 50/51 physiquement avant l'étape 36, expliqué l.124 (« vague 0 »), §3.1 avec la ligne « 0 »,
  étapes 42/48/49 qui dépendent de 50/51, annexe A qui précise que 36 → 49 ne bougent pas : cohérent, aucun
  renvoi orphelin.

### Corrections minimales à porter au plan

1. **l.137** (critère « Testable » de l'étape 50) : remplacer « `git diff --stat pnpm-lock.yaml` reste limité aux
   deux paquets » par « … aux deux paquets **et à leur sous-arbre** (retrait de `gel` et `esbuild-register`, ajout
   de `esbuild@0.25.x`, `tsx`, et réécriture des peers qui citent `esbuild@0.19.12`) ».
2. **l.133** (étape 50, point 3) : retirer `db.execute` de la liste des ruptures attendues de la 0.45 (signature
   identique en 0.39.3 et 0.45.4) et y substituer l'alerte réelle : `drizzle/meta` contient 6 entrées de journal
   pour 5 instantanés (0005 absent) — préexistant, non imputable à 0.31.
3. **l.148 + l.152** (étape 51, point 3 et critère) : « verrou inchangé, aucun paquet ne bouge » est faux — le
   `specifier` de l'importateur doit passer de `^1.0.0` à `~1.7.18`, sinon le prochain
   `pnpm install --frozen-lockfile` (CI comprise) échoue en `ERR_PNPM_OUTDATED_LOCKFILE`. Formulation attendue :
   « une ligne de verrou change (le `specifier` de l'importateur), aucun paquet ne bouge ».

Non bloquant, à titre d'exécution : `pnpm add -E -D drizzle-kit@0.31.11` (conserver la devDependency) ; prévoir que
le diff de l'étape 51 inclut `@xmldom/xmldom` et `libphonenumber-js`.

## Statut de la contre-vérification du 2026-11-18

`STATUT : PLAN À ACTUALISER`

Motif : les **dépendances** sont désormais conformes (points 1, 2, 4, 5 validés sans réserve), mais **deux
critères d'acceptation du plan sont factuellement inatteignables** et feraient échouer les étapes 50 et 51 à
tort — dont un qui casse la CI (`--frozen-lockfile`). Ce sont des corrections de formulation, pas des décisions
de packages : aucune réouverture du choix technique n'est nécessaire.

Liste exacte et minimale des points restants :

1. **l.137** — diff du verrou : inclure le sous-arbre (`gel`, `esbuild-register`, `esbuild`, `tsx`).
2. **l.148 + l.152** — « verrou inchangé » → une ligne de `specifier` change, rafraîchissement du verrou obligatoire.
3. **l.133** — requalifier `db.execute` (aucune rupture) et y substituer l'alerte `drizzle/meta` (instantané 0005 absent).

Ces trois lignes ajustées, la vague 0 peut être exécutée par le mainteneur sans autre réserve.

---

# Phase 3 — exécution des étapes 50, 51 et 52 (installation) — 2026-11-19

**Périmètre** : hydratation à l'identique, contrôle de référence, montée ciblée `drizzle-orm`/`drizzle-kit`,
resserrement du `specifier` `better-auth`, retrait d'`@better-auth/infra`, ajout d'`image-size` et installation
de `svelte-i18n` (version choisie par le mainteneur). Point de contrôle n°1 validé par le client le 2026-11-19.
**Aucun code métier touché** : seuls `package.json`, `pnpm-lock.yaml` et ce fichier changent dans mon périmètre.

**Environnement** : Node `22.16.0`, pnpm `12.18.0` (conforme à `packageManager`), `node_modules/` absent au départ.

## 1. Contrôle de référence (arbre hydraté, avant toute modification)

`pnpm install --frozen-lockfile` réussit (verrou inchangé, SHA-256 du verrou avant travaux :
`6202D4EE…D883B1`). Contrôles immédiatement après, sur cet arbre :

| Contrôle        | Résultat de référence                                 | Détail                                                                                                                                                                                                                                                                                                                                                        |
| :-------------- | :---------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run check` | **OK** — 0 erreur, **20 avertissements** (4 fichiers) | Avertissements `state_referenced_locally` préexistants (ProfilePage, dashboard/+layout)                                                                                                                                                                                                                                                                       |
| `npm run build` | **OK**                                                | `✓ built in 21.53s`, `adapter-cloudflare ✔ done`                                                                                                                                                                                                                                                                                                              |
| `npm run test`  | **ÉCHEC PRÉEXISTANT** (exit 1)                        | 3 suites vides → `Error: No test suite found in file …` (`tests/guards.test.ts`, `tests/i18n.test.ts`, `tests/invitation.test.ts`, à remplir aux étapes 45/52/53) **et** `Error: browserType.launch: Executable doesn't exist at … chromium_headless_shell-1223 …` (navigateur Playwright non téléchargé). En revanche **40 tests passent dans 18 fichiers**. |

Cette signature d'échec est **identique à chaque palier** (après Drizzle, après l'étape 51, après `svelte-i18n`) :
elle n'est imputable à aucune des installations. `npm run test` ne peut donc pas servir de garde de non-régression
tant que l'étape 45 (suites vides) et le téléchargement du navigateur Playwright ne sont pas faits — point signalé
au Chef, hors de mon périmètre.

## 2. Étape 50 — montée ciblée Drizzle

Commandes : `pnpm add -E drizzle-orm@0.45.4`, `pnpm add -E -D drizzle-kit@0.31.11` (devDependency conservée),
`better-auth` passé de `^1.0.0` à `~1.7.18` puis `pnpm install --lockfile-only`.

**Vérifications** : `pnpm why drizzle-orm` → **0.45.4** (unique) ; `pnpm why drizzle-kit` → **0.31.11** (unique) ;
la résolution de `better-auth@1.7.18` est désormais `(drizzle-kit@0.31.11)(drizzle-orm@0.45.4)` : les peers ne sont
plus « silencieusement » hors périmètre de support. `pnpm peers check` ne signale plus qu'**un** conflit,
**préexistant et volontairement différé** (§2.1.1) : `wrangler@4.158.0` veut `@cloudflare/workers-types ^5`, nous
sommes en 4 (`4.20260702.1`) — aucune version concernée n'a bougé.

**Diff du verrou — conforme, trois écarts d'anticipation à connaître** :

| Attendu au plan                                  | Constaté                                                                                        | Lecture                                                                                                                                                                                                                                                                                                                                                                                                                         |
| :----------------------------------------------- | :---------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| retrait de `gel`                                 | `gel@2.2.1` **reste**                                                                           | `gel` est un **peer optionnel de `drizzle-orm` 0.45** (et l'était déjà de `drizzle-kit` 0.30). Seule sa résolution change : `gel@2.2.1` → `gel@2.2.1(supports-color@10.2.2)`. La ligne « retrait de `gel` » du plan est inexacte, sans conséquence.                                                                                                                                                                             |
| ajout de `esbuild ^0.25.4`                       | `esbuild@0.25.12` ajouté                                                                        | Conforme. `drizzle-kit@0.31.11` déclare aussi `@esbuild-kit/esm-loader@2.6.5` → les entrées `@esbuild-kit/*` **restent** (elles ne disparaissent pas avec `esbuild-register`).                                                                                                                                                                                                                                                  |
| retrait d'`esbuild-register` / `esbuild@0.19.12` | conformes                                                                                       | `esbuild-register@3.6.0(esbuild@0.19.12)` retiré. **Effet de bord mécanique** : toutes les chaînes de peer de `vite`, `@sveltejs/kit`, `@sveltejs/vite-plugin-svelte`, `@sveltejs/adapter-cloudflare`, `vitest`, `@vitest/browser*`, `vitefu` réécrivent `esbuild@0.19.12` → `esbuild@0.28.2` (version déjà présente au verrou, portée par `vite`). **Ce sont des réécritures de lignes de peers, pas des montées de version.** |
| —                                                | `supports-color@10.2.2` apparaît dans les chaînes de peers `eslint`/`typescript-eslint`/`debug` | Conséquence mécanique de `gel@2.2.1(supports-color@10.2.2)`. **Aucune version de `eslint`, `typescript-eslint` ou `debug` ne change.**                                                                                                                                                                                                                                                                                          |

Aucun autre paquet direct (`svelte`, `@sveltejs/kit`, `vite`, `zod`, `better-auth`, `pg`, `resend`, `leaflet`…)
ne bouge. Aucune modification sous `drizzle/`, aucun `override`/`resolution`, `vite.config.ts` intact.

## 3. Étape 51 — hygiène du verrou

| Action                                              | Diff du verrou                                                                                                                                                                                                                                 | Contrôle                                                                                                                                                                       |
| :-------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Retrait `@better-auth/infra` (`pnpm remove`)        | **−3 paquets** : `@better-auth/infra@0.4.27`, `@xmldom/xmldom@0.9.12`, `libphonenumber-js@1.13.15` (ses seules dépendances exclusives) ; la variante `better-call@1.4.5(zod@3.25.76)` disparaît, seule subsiste `better-call@1.4.5(zod@4.6.7)` | `grep better-auth/infra` sur `src/`, `scripts/`, `tests/`, `.github/` : **aucune occurrence**, comme l'annonçait le plan. `ssr.noExternal` non touché (les 4 entrées restent). |
| `image-size` exact (`pnpm add -E image-size@2.1.0`) | **+1 entrée**, 0 dépendance, 0 peer                                                                                                                                                                                                            | `pnpm why image-size` → `2.1.0` unique, en `dependencies`.                                                                                                                     |
| `better-auth` `~1.7.18`                             | 1 ligne d'importateur (`specifier: ^1.0.0` → `~1.7.18`), **aucun paquet ne bouge** (1.7.18 satisfait déjà la plage)                                                                                                                            | `pnpm install --frozen-lockfile` réussit ⇒ la CI ne cassera pas en `ERR_PNPM_OUTDATED_LOCKFILE`.                                                                               |

**Reste à trancher par le Chef (hors de la consigne reçue)** : le point 4 de l'étape 51 (« mise hors jeu de
`package-lock.json` ») n'a **pas** été exécuté ; `package-lock.json` est toujours présent. Je ne l'ai pas supprimé
de ma propre initiative.

## 4. Étape 52 — audit et installation de `svelte-i18n`

| Package demandé | Version plan                         | Dernière version stable                                                                                              | Statut                                   | Action retenue                                         |
| :-------------- | :----------------------------------- | :------------------------------------------------------------------------------------------------------------------- | :--------------------------------------- | :----------------------------------------------------- |
| `svelte-i18n`   | **non prescrite** (choix mainteneur) | **4.0.1** (`dist-tags.latest`, publiée le **2024-10-21** ; `next` = 3.5.0-alpha.0 obsolète, `alpha` = 4.0.0-alpha.1) | **Compatible et utilisable sur Workers** | **Installé en `dependencies`, version exacte `4.0.1`** |

### Preuves de compatibilité (tarball 4.0.1 inspecté)

- **Peer** : `svelte: ^3 || ^4 || ^5` → Svelte 5.56.0 **satisfait** (le paquet déclare explicitement `^5`). Aucun
  peer non satisfait après installation (seul reste le conflit `wrangler`/`workers-types` antérieur).
- **Entrée runtime** : `exports` ne mappe que `dist/runtime.js` (+ types). Le `bin`/`dist/cli.js` (qui importe
  `fs`, `path`, `svelte/compiler`, `cli-color`, `sade`, `tiny-glob`, `estree-walker`) n'est **jamais** chargé par
  un import applicatif.
- **`dist/runtime.js` (18 280 o, 4,6 Ko gzip)** : `import` uniquement `svelte/store`, `deepmerge`,
  `intl-messageformat`. **Aucun `node:`**, aucun `fs`, aucun `Buffer`, aucun `process`, aucun `require`. Les seuls
  globaux navigateur (`document.documentElement.setAttribute`, `window.setTimeout`, `navigator.language`) sont
  **tous** derrière `typeof window !== "undefined"` (vérifié ligne par ligne) : le rendu SSR sur Cloudflare Workers
  ne peut pas les atteindre.
- **Dépendances runtime réelles** : `intl-messageformat@10.7.18` + `@formatjs/*` (API `Intl` standard, disponible
  dans l'isolate Workers), `deepmerge` (JS pur). Poids mesuré : `runtime.js` 18,3 Ko (4,6 Ko gzip) +
  `intl-messageformat` dist 18,2 Ko + `deepmerge` 4,0 Ko. **Le bundle applicatif ne change pas encore** : aucun
  fichier de `src/` n'importe le paquet à ce stade (c'est l'objet de l'étape 53) ; la mesure d'écart de bundle
  reste donc à faire à l'étape 53, comme le prévoit le plan.
- **Transitives « CLI »** : `cli-color`, `sade`, `tiny-glob`, `estree-walker`, `esbuild ^0.19.2` sont installées
  (51 paquets au total) mais restent hors du graphe importé. **Effet à connaître : `esbuild@0.19.12` revient dans
  le verrou** (unique dépendance de ce type, portée par `svelte-i18n`, à ne pas confondre avec la 0.25.12 de
  `drizzle-kit`). Les chaînes de peers de `vite` **ne** sont **pas** réécrites par ce retour (elles restent sur
  `esbuild@0.28.2`).

### Justification du choix de version

**Version exacte `4.0.1`, sans plage.** Motifs : (1) c'est la `latest` publiée, aucune version 4.x ultérieure
n'existe ; (2) le paquet est **dormant depuis le 2024-10-21** — une plage `^4` n'apporterait rien aujourd'hui mais
laisserait entrer une 4.x publiée dans deux ans sans revue, alors que la compatibilité Workers que je viens de
vérifier (absence de `node:` dans `runtime.js`, garde `typeof window`) est précisément ce qui pourrait dériver ;
(3) cohérence avec la doctrine des étapes 50/51 (`image-size` exact, `@lucide/svelte` épinglé) et avec l'absence de
`minimumReleaseAge` en session.

### Risques consignés (aucun bloquant)

1. **Paquet dormant** : dernière publication il y a ~2 ans, un seul mainteneur, pas de support Svelte 6 déclaré
   (peer plafonné à `^5`). Sans effet en session (Svelte 6 est une majeure **différée**, §2.1.1) ; à réévaluer si
   une montée de Svelte est un jour envisagée.
2. **Stores globaux** : `svelte-i18n` expose des stores `svelte/store` (`$locale`, `$t`, `$d`, `$n`). Le risque
   d'état partagé entre requêtes dans un même isolate Workers est **déjà cadré** par le plan (§8 et étape 52
   point 7 : accesseur non réactif à locale explicite pour les deux accès serveur). Ce n'est pas un défaut du
   paquet mais un point de mise en œuvre pour le frontend.
3. **Transitives CLI inutiles au runtime** (~51 paquets, dont `es5-ext`/`memoizee`/`cli-color`) : elles alourdissent
   `node_modules` et le verrou, pas le bundle. Aucune action possible sans `override` (interdit) ; à accepter.

## 5. Contrôles de fin de phase

| Contrôle                         | Après Drizzle (étape 50)                                                      | Après étape 51              | Après `svelte-i18n`                      |
| :------------------------------- | :---------------------------------------------------------------------------- | :-------------------------- | :--------------------------------------- |
| `npm run check`                  | 0 erreur, 20 avertissements                                                   | 0 erreur, 20 avertissements | 0 erreur, 20 avertissements              |
| `npm run build`                  | OK (`✓ built in 22.90s`, adapter-cloudflare ✔)                                | OK (`19.78s`)               | OK (`19.67s`)                            |
| `npm run test`                   | même échec préexistant (3 suites vides + Playwright absent, 40 tests passent) | idem                        | idem                                     |
| `pnpm install --frozen-lockfile` | —                                                                             | —                           | **OK** (`Lockfile is up to date`, 66 ms) |

## 6. Diff global du verrou, résumé par paquet (base `HEAD` → final)

**Directs**

| Paquet               | Avant              | Après                  | Nature                              |
| :------------------- | :----------------- | :--------------------- | :---------------------------------- |
| `drizzle-orm`        | `^0.39.0` → 0.39.3 | `0.45.4`               | montée ciblée (étape 50)            |
| `drizzle-kit`        | `^0.30.0` → 0.30.6 | `0.31.11`              | montée ciblée (étape 50)            |
| `better-auth`        | `^1.0.0` → 1.7.18  | `~1.7.18` → **1.7.18** | resserrement, **version inchangée** |
| `@better-auth/infra` | `^0.4.27` → 0.4.27 | **retiré**             | étape 51                            |
| `image-size`         | absent             | **`2.1.0`** exact      | étape 51                            |
| `svelte-i18n`        | absent             | **`4.0.1`** exact      | étape 52                            |

**Retirés (6)** : `@better-auth/infra@0.4.27`, `@xmldom/xmldom@0.9.12`, `libphonenumber-js@1.13.15` (exclusifs
d'infra), `drizzle-orm@0.39.3`, `drizzle-kit@0.30.6`, `esbuild-register@3.6.0`.

**Ajoutés (58, tous attribuables)** : sous-arbre Drizzle (`drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`,
`esbuild@0.25.12` + ses 25 binaires de plateforme, `tsx@4.23.15`) ; `image-size@2.1.0` ; sous-arbre `svelte-i18n`
(51 paquets : `svelte-i18n@4.0.1`, `intl-messageformat@10.7.18` + 5 `@formatjs/*`, `deepmerge`… `cli-color` +
`es5-ext`/`memoizee`/`timers-ext`/`d`/`ext`/`type`/`esniff`/`event-emitter`/`is-promise`/`next-tick`/`lru-queue`/
`es6-*`, `sade`, `tiny-glob` + `globalyzer`/`globrex`, `estree-walker`, `esbuild@0.19.12` + ses 20 binaires).

**Réécritures de lignes de peers uniquement (aucune version de paquet ne change)** : chaînes `vite` /
`@sveltejs/kit` / `@sveltejs/vite-plugin-svelte` / `@sveltejs/adapter-cloudflare` / `vitest` / `@vitest/browser*` /
`vitefu` (`esbuild@0.19.12` → `esbuild@0.28.2`, ajout de `tsx@4.23.15`) ; chaînes `eslint` /
`typescript-eslint` / `debug` / `gel` (ajout du peer `supports-color@10.2.2`) ; importateurs `better-auth`,
`drizzle-orm`, `image-size`, `svelte-i18n`.

**Aucune ligne hors de ces périmètres** : aucun `override`/`resolution`, aucune entrée `drizzle/`, `vite.config.ts`
et tout `src/` intacts (`git status` : `package.json`, `pnpm-lock.yaml` et ce fichier uniquement).

## Statut de la phase 3

`STATUT : VALIDÉ` — étapes 50, 51 et installation de l'étape 52 exécutées ; verrou cohérent avec `package.json`
(`--frozen-lockfile` passe) ; aucune régression détectable (`check`/`build` identiques, `test` inchangé dans son
échec préexistant).

Points renvoyés au Chef : (1) `package-lock.json` non supprimé (point 4 de l'étape 51) ; (2) `npm run test` échoue
**avant et après** pour deux causes préexistantes (suites vides à remplir, navigateur Playwright non installé) ;
(3) `gel`, `@esbuild-kit/*` et `esbuild@0.19.12` subsistent dans le verrou — attendus, mais la formulation de
l'étape 50 du plan doit être corrigée sur ce point.

---

# Contrôle d'exécution des étapes 50 et 51 — 2026-11-21

**Mandat reçu** : exécuter les étapes 50 puis 51 sur la branche `dev`. **Périmètre d'écriture** : `package.json`,
`pnpm-lock.yaml`, suppression de `package-lock.json`, ce fichier. Aucun `src/`, aucun `drizzle/`, aucun fichier
d'équipe. Branche `main` jamais touchée, `production` jamais contactée (aucune commande base de données lancée).

## 1. Constat d'entrée : les étapes 50 et 51 sont déjà appliquées et **commitées**

L'arbre était **propre** (`git status --porcelain` vide) au début de l'intervention, sur `dev`, HEAD `17a015a`.
`package.json` et `pnpm-lock.yaml` contiennent **déjà** l'état cible des phases 3 des 2026-11-18/19 :

| Point                | État constaté (HEAD)                                          | Verdict                            |
| :------------------- | :------------------------------------------------------------ | :--------------------------------- |
| `drizzle-orm`        | `0.45.4` exact, en `dependencies`                             | conforme à l'étape 50              |
| `drizzle-kit`        | `0.31.11` exact, **en `devDependencies`**                     | conforme (devDependency conservée) |
| `better-auth`        | `~1.7.18`, résolu **1.7.18**, `specifier` du verrou `~1.7.18` | conforme à l'étape 51.3            |
| `@better-auth/infra` | **absent** de `package.json` **et** du verrou (0 occurrence)  | conforme à l'étape 51.1            |
| `image-size`         | `2.1.0` exact, **une seule** entrée de paquet                 | conforme à l'étape 51.2            |

Conséquence : **aucun `pnpm add` n'a été exécuté**. Les commandes prescrites (`pnpm add -E drizzle-orm@0.45.4
drizzle-kit@0.31.11`) auraient été soit sans effet sur les versions, soit **régressives** (`drizzle-kit` serait
passé en `dependencies`), et elles re-résoudraient le verrou sans nécessité. Le verrou est déjà cohérent :
`pnpm install --frozen-lockfile` répond `Lockfile is up to date, resolution step is skipped` (589 ms, puis 70 ms
en fin d'intervention).

## 2. Contrôle de référence sur l'arbre hydraté (étalon)

| Contrôle                         | Résultat           | Sortie brute (extrait)                                                 |
| :------------------------------- | :----------------- | :--------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` | **OK**             | `Lockfile is up to date, resolution step is skipped` / `Done in 589ms` |
| `npm run check`                  | **ÉCHEC (exit 1)** | `svelte-check found 1 error and 20 warnings in 5 files`                |
| `npm run build`                  | **OK**             | `✓ built in 22.93s` / `adapter-cloudflare ✔ done`                      |
| `npm run test`                   | **ÉCHEC (exit 1)** | `Test Files 2 failed \| 19 passed (22)` / `Tests 56 passed (56)`       |

**L'erreur de `check` est unique et nommée** :

```
src/lib/server/storage.ts:174:34
Error: Type 'StorageFunctionRow' does not satisfy the constraint 'Record<string, unknown>'.
  Index signature for type 'string' is missing in type 'StorageFunctionRow'.
	const result = await tx.execute<StorageFunctionRow>(query);
```

Ce n'est **pas** une régression d'installation : c'est la contrainte `db.execute<TRow extends Record<string, unknown>>`
de `drizzle-orm` 0.45, appliquée à un type de retour écrit **sans index signature**. L'analyse du 2026-11-18 avait
écarté à juste titre la rupture de _signature_ de `db.execute` ; ce qui casse ici est la **contrainte générique**
sur le type fourni par l'appelant, dans un fichier (`storage.ts`, quotas R2) **postérieur** à cette analyse.
**Correction attendue du développeur backend, hors de mon périmètre** : soit `type StorageFunctionRow = { … } &
Record<string, unknown>`, soit un `execute` non générique suivi d'un cast local. **Aucun `as any` global, aucun
`override`** — la doctrine de l'étape 50 reste applicable.

Les 20 avertissements sont les `state_referenced_locally` déjà connus (formulaires membre, `ProfilePage`,
`dashboard/+layout`) : **aucun changement**.

**Échec de `test` — deux causes préexistantes, inchangées** :
`No test suite found in file …/tests/i18n.test.ts` et `…/tests/invitation.test.ts` (suites vides) ;
`browserType.launch: Executable doesn't exist at …\ms-playwright\chromium_headless_shell-…` (navigateur Playwright
non téléchargé). **56 tests passent** dans 19 fichiers. `tests/guards.test.ts` n'est plus vide (il l'était le
2026-11-19) : le périmètre des suites vides s'est réduit à deux fichiers.

**Décision appliquée** : la base n'étant **pas verte** (`check` et `test` rouges), je n'ai lancé **aucune montée de
paquet** ni touché `package.json`/`pnpm-lock.yaml` — conformément à la consigne « si quelque chose échoue déjà, tu
t'arrêtes et tu rapportes ». Je n'ai **rien réparé**.

## 3. Étape 50, point 5 — génération d'essai sur copie de `drizzle/`

Procédure : copie intégrale de `drizzle/` dans un dossier de travail temporaire, configuration pointant sur cette
copie (`out` et `metaFolder` sur la copie, `schema` sur le schéma réel), puis
`drizzle-kit@0.31.11 generate`. **Le dossier `drizzle/` réel n'a jamais été la cible.**

Sortie : `29 tables` … `No schema changes, nothing to migrate 😴` (exit 0).

Comparaison SHA‑256 fichier par fichier entre `drizzle/` et la copie après génération :

| Fichier                                 | Résultat                                                                        |
| :-------------------------------------- | :------------------------------------------------------------------------------ |
| `0000` → `0005` (`.sql`)                | **identiques à l'octet**                                                        |
| `meta/0000` → `meta/0004_snapshot.json` | **identiques à l'octet**                                                        |
| `meta/_journal.json`                    | **identique** (entrée `idx: 5` inchangée, `0005_snapshot.json` toujours absent) |
| fichiers créés                          | **aucun**                                                                       |

**Diff nul ⇒ OK pour la règle de lecture du plan.** La 0.31 ne réécrit **aucune** migration appliquée, ne crée pas
l'instantané manquant de `0005` et ne retouche pas l'ordre des tags. Le piège préexistant (`6` entrées de journal
pour `5` instantanés) est donc **confirmé préexistant et laissé tel quel**. `git status drizzle/` : **vide**.
Dossier de travail supprimé après mesure.

## 4. Étape 51 — contrôle par contenu du verrou, et seul geste restant

| Critère du mandat                                                                           | Constat dans `pnpm-lock.yaml`                                                                  | Verdict                                                                                                                                                                    |
| :------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gel` retiré / `esbuild-register` retiré                                                    | `esbuild-register` : **0** occurrence. `gel@2.2.1` : **présent** (10 lignes)                   | `gel` subsiste — **peer optionnel de `drizzle-orm` 0.45**, résolu `gel@2.2.1(supports-color@10.2.2)` ; écart d'anticipation déjà documenté le 2026-11-19, sans conséquence |
| `esbuild@0.25.x` ajouté                                                                     | `esbuild@0.25.` : 2 lignes (0.25.12)                                                           | conforme                                                                                                                                                                   |
| `tsx ^4.21.0` ajouté                                                                        | `tsx@` : 41 lignes, résolu `tsx@4.23.15`                                                       | conforme                                                                                                                                                                   |
| `esbuild@0.19.12` retiré                                                                    | **2 occurrences restantes**                                                                    | **écart** : la 0.19.12 est revenue avec le sous-arbre CLI de `svelte-i18n` (déjà signalé le 2026-11-19). Les chaînes de peers de `vite` restent sur `esbuild@0.28.2`       |
| peers de `better-auth` réécrits                                                             | `better-auth@1.7.18(…)(drizzle-kit@0.31.11)(drizzle-orm@0.45.4(…))`                            | conforme                                                                                                                                                                   |
| `@xmldom/xmldom`, `libphonenumber-js` disparus                                              | **0** occurrence                                                                               | conforme                                                                                                                                                                   |
| `jose`, `@noble/hashes`, `@better-fetch/fetch`, `better-call`, `@better-auth/utils` restent | 22 / 2 / 22 / 22 / 22 lignes                                                                   | conforme                                                                                                                                                                   |
| une seule entrée `image-size`                                                               | 3 lignes = importateur + paquet + instantané, **un seul paquet**                               | conforme                                                                                                                                                                   |
| `specifier` `better-auth` = `~1.7.18`, version résolue inchangée                            | `specifier: ~1.7.18` / `version: 1.7.18(…)`                                                    | conforme                                                                                                                                                                   |
| aucune autre version de paquet direct                                                       | `svelte@5.56.0`, `@sveltejs/kit@2.61.1`, `vite@8.0.14`, `zod@3.25.76`, `pg@8.23.1` — inchangés | conforme                                                                                                                                                                   |

Résolutions vérifiées : `pnpm why drizzle-orm` → **0.45.4 (1 version)** ; `pnpm why drizzle-kit` → **0.31.11
(1 version)** ; `pnpm why image-size` → **2.1.0 (1 version)**.

**Seul geste restant de l'étape 51** : le point 4, `package-lock.json`. Le fichier a été **supprimé**
(`git status` : ` D package-lock.json`, suppression non indexée). La CI n'utilise que pnpm : **aucun impact CI**;
`pnpm install --frozen-lockfile` a été rejoué **après** la suppression et réussit (`Lockfile is up to date`).
`pnpm-lock.yaml` n'a **pas** été modifié par cette intervention (aucune ligne à relire : rien n'a été écrit).

## 5. Signalements (je ne décide pas, je ne corrige pas)

1. **`src/lib/server/storage.ts:174` — erreur bloquante de `npm run check`** (voir §2). Correctif = développeur
   backend. Tant qu'elle est présente, la garde `check` de toutes les étapes suivantes est rouge, et la ligne de
   base « verte » exigée par l'étape 50 **n'existe pas**.
2. **`svelte-i18n@4.0.1` est installé, alors que le plan du 2026-11-20 l'interdit.** `package.json` (l.64) et le
   verrou le portent en `dependencies` exacte ; **aucun fichier de `src/`, `tests/`, `scripts/` ne l'importe**
   (`src/lib/i18n/` utilise les dictionnaires typés maison, `store.ts` est vide). Il s'agit du reliquat de
   l'étape 52 de la révision du 2026-11-18, **supprimée** par la décision client du 2026-11-20 (« `svelte-i18n` il
   ne faut pas y toucher »). Le §7.2 du plan le déclare « Absent — conforme ». **Je ne l'ai pas retiré de ma propre
   initiative** : ce retrait n'est prescrit par aucune des étapes 50/51 du plan en vigueur. Il relève d'une décision
   (**retirer le paquet**, ce qui supprimerait aussi `esbuild@0.19.12` et ~51 paquets CLI, ou **amender le plan**
   pour l'assumer). Tant qu'il est là, il constitue une contradiction plan/verrou que la CI ne voit pas mais que
   tout audit ultérieur verra.
3. **`AGENTS.md` §2 nomme `app.current_user_id`** alors que le plan et `docs/database.md` imposent
   `app.profile_id` (Q‑A9). Hors de mon périmètre d'écriture ; rappelé pour mémoire, le document est en cours de
   correction par le Chef.
4. **Le critère « base verte » de l'étape 50 est inatteignable en l'état** (points 1 et 2 de `test`). Le plan doit
   dire explicitement que `npm run test` est un **échec préexistant toléré** tant que les suites vides et le
   navigateur Playwright ne sont pas traités — sinon aucun agent ne pourra jamais déclarer l'étape 50 valide.

## 6. Note d'honnêteté sur les fichiers modifiés

`docs/database.md` et `docs/questions.md` apparaissent modifiés dans `git status` **sans que je les aie touchés** :
ils ont été écrits **en parallèle** par un autre agent (correction Q‑A9 / `app.profile_id`, datée du 2026-11-21).
Mon intervention ne porte que sur : ` D package-lock.json` et la présente section de ce fichier.

## Statut du contrôle d'exécution

`STATUT : ÉTAPES 50 ET 51 DÉJÀ APPLIQUÉES — CONTRÔLE FAIT, UN GESTE RESTANT EXÉCUTÉ`

- packages : **conformes** (0.45.4 / 0.31.11 / `~1.7.18` / `image-size 2.1.0` / infra absent) ;
- verrou : **cohérent et inchangé** (`--frozen-lockfile` OK) ;
- `drizzle/` : **intact**, génération d'essai **à diff nul** ;
- `build` : **vert** ; `check` : **rouge sur une erreur de code appelant** (dev backend) ; `test` : **rouge
  préexistant** (2 suites vides + Playwright) ;
- `package-lock.json` : **supprimé** ;
- point ouvert pour le Chef/architecte : **sort de `svelte-i18n`**.

---

# Audit des dépendances du Plan - 2026-12-01

**Périmètre** : table des packages du `equipe/PLAN.md` (révision 2026-11-30 + décisions client 2026-12-01), §7.1 à §7.4, confrontée à `package.json`, `pnpm-lock.yaml` et au registre npm (`pnpm view … dist-tags.latest`, `time.modified`, `peerDependencies`) le 2026-12-01.

**Hors périmètre, conformément à mon rôle** : aucun audit de sécurité (CVE, `pnpm audit`) — c'est le rôle de l'agent sécurité ; aucune installation, aucun `pnpm add`, aucun `pnpm install` (phase 3) ; aucune modification de `package.json`, des lockfiles ou du code.

**Environnement constaté** : Node `22.16.0`, pnpm `12.18.0` (conforme au champ `packageManager`), registre npm joignable. `node_modules/` est **présent** (hydraté le 2026-11-21) : `npm run check`/`build`/`test` sont exécutables.

### Méthode de lecture des versions du plan

La colonne « Version plan » du §7.1 du plan (révision 2026-11-30) cite encore pour certains paquets le **plancher de la plage** de l'ancien `package.json` (`^0.39.0` → « 0.39 »), pas la version réellement verrouillée dans `pnpm-lock.yaml` (0.45.4) ni la dernière publiée. Je donne ci-dessous les trois valeurs à chaque fois : version annoncée au plan, version réellement installée (lockfile), dernière version stable publiée.

---

### §7.1 — Packages conservés

| Package demandé                | Version plan      | Version installée (lock) | Dernière version stable | Statut                             | Action requise                                                                                                                                             |
| :----------------------------- | :---------------- | :----------------------- | :---------------------- | :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `svelte`                       | `5`               | 5.56.0                   | 5.59.2                  | Obsolète (mineure dans la majeure) | Verrou vers 5.59.2 à l'étape 48 ; livrer le plan en « 5.59 »                                                                                               |
| `@sveltejs/kit`                | `2`               | 2.61.1                   | 3.4.1 (majeure 3 dispo) | Obsolète (mineure) + majeure 3     | Verrou vers 2.70.4 en session ; **majeure 3 déjà listée au §2.1.1** (conforme)                                                                             |
| `@sveltejs/vite-plugin-svelte` | `non précisé`     | 7.1.2                    | 7.3.2                   | Obsolète (mineure)                 | Verrou vers 7.3.2 ; préciser « 7.3 » au plan                                                                                                               |
| `vite`                         | `8`               | 8.0.14                   | 8.4.0                   | Obsolète (mineure)                 | Verrou vers 8.4.0 (compatible Kit 2.70.4 + plugin 7.3.2 : `vite ^8`)                                                                                       |
| `@sveltejs/adapter-cloudflare` | `non précisé`     | 7.2.10                   | 9.0.1 (impose Kit 3)    | À jour dans sa majeure             | Conserver 7.2.10 ; la 9 est interdite tant que Kit reste en 2 (peer `@sveltejs/kit ^3`)                                                                    |
| `typescript`                   | `6`               | 6.0.3                    | 7.0.2                   | À jour dans sa majeure             | Conserver 6.0.3 en session ; noter TS 7 comme majeure hors session (déjà au §2.1.1)                                                                        |
| `svelte-check`                 | `4.4`             | 4.4.8                    | 4.7.9                   | Obsolète (mineure)                 | Verrou vers 4.7.9 ; `npm run check` reste la garde                                                                                                         |
| `@types/node`                  | `22`              | 22.19.19                 | 26.6.6 (majeure 26)     | Obsolète (patch)                   | Verrou vers 22.20.5. **Ne pas monter en 26** : la CI épingle Node 22                                                                                       |
| `tailwindcss`                  | `3.4`             | 3.4.19                   | 4.3.5                   | À jour dans sa majeure             | Conserver ; majeure 4 déjà différée par le plan                                                                                                            |
| `postcss`                      | `non précisé`     | 8.5.15                   | 8.5.34                  | Obsolète (patch)                   | Verrou vers 8.5.34 à l'étape 48                                                                                                                            |
| `autoprefixer`                 | `non précisé`     | 10.5.0                   | 10.7.1                  | Obsolète (mineure)                 | Verrou vers 10.7.1                                                                                                                                         |
| `better-auth`                  | `non précisé`     | 1.7.18                   | 1.7.29                  | Obsolète (patch)                   | Verrou déjà sur 1.7.18 ; plage `~1.7.18` correcte (autorise 1.7.19–1.7.29, exclut 1.8). **Plan doit citer « better-auth 1.7 »**                            |
| `drizzle-orm`                  | `0.39` (obsolète) | **0.45.4**               | **0.45.4**              | **CONFORME**                       | Plan à actualiser : citer **0.45.4** (aligné sur peers `better-auth` 1.7). Déjà installé.                                                                  |
| `drizzle-kit`                  | `0.30` (obsolète) | **0.31.11**              | **0.31.11**             | **CONFORME**                       | Plan à actualiser : citer **0.31.11** (aligné sur peers `better-auth` 1.7). Déjà installé.                                                                 |
| `pg`                           | `non précisé`     | 8.23.1                   | 8.23.1                  | À jour                             | Conserver                                                                                                                                                  |
| `@types/pg`                    | `non précisé`     | 8.23.1                   | 8.23.1                  | À jour                             | Conserver                                                                                                                                                  |
| `zod`                          | `3.24`            | 3.25.76                  | 4.6.7 (majeure 4)       | À jour dans sa majeure             | **Ne pas monter en 4** (15 fichiers importent l'API Zod 3) ; coexistence 3/4 neutralisée par `ssr.noExternal` (déjà documenté)                             |
| `resend`                       | `non précisé`     | 4.8.0                    | 6.41.0                  | Obsolète (2 majeures)              | Majeure 6 différée (§2.1.1, §7.1) ; conserver 4.8.0 en session                                                                                             |
| `@lucide/svelte`               | `1.71`            | **1.71.0** (épinglé)     | 1.85.0                  | Obsolète (mineure), figé volont.   | Conserver 1.71.0 pendant la session (épinglage documenté). 1.85.0 publié récemment → quarantaine. Si montée : revalider `ssr.noExternal` + redémarrer dev. |
| `leaflet`                      | `non précisé`     | 1.9.4                    | 1.9.4                   | À jour                             | Conserver ; 2.0 reste en beta. **Toujours utilisé** (page Contact) → mention « à confirmer étape 46 » à retirer du plan.                                   |
| `@types/leaflet`               | `non précisé`     | 1.9.22                   | 1.9.22                  | À jour                             | Conserver                                                                                                                                                  |
| `vitest`                       | `4`               | 4.1.7                    | 5.1.2                   | Obsolète (patch) ; majeure 5 dispo | Verrou vers 4.1.12. **Garder la 4 en session** : chaîne solidaire avec `@vitest/browser-playwright` 4 et `vitest-browser-svelte` 2.                        |
| `@vitest/browser-playwright`   | `non précisé`     | 4.1.7                    | 5.1.2                   | Obsolète (patch) ; majeure 5 dispo | Verrou vers 4.1.12, en lockstep avec `vitest`                                                                                                              |
| `vitest-browser-svelte`        | `2.1`             | 2.1.1                    | 3.1.0                   | Obsolète (mineure) ; majeure 3     | Verrou vers 2.2.1 (peer `vitest ^4`, donc majeure 3 liée à Vitest 5)                                                                                       |
| `playwright`                   | `1.59`            | 1.60.0                   | 1.65.1                  | Obsolète (mineure)                 | Verrou vers 1.65.1 **seulement** avec `@vitest/browser-playwright` compatible ; sinon conserver 1.60.0 et corriger le plan (« 1.60 »)                      |
| `wrangler`                     | `non précisé`     | 4.158.0                  | 4.170.0                 | Obsolète (mineure)                 | Verrou vers 4.170.0 ; `adapter-cloudflare` 7.2.10 exige `wrangler ^4.118.0` → OK                                                                           |
| `@cloudflare/workers-types`    | `non précisé`     | 4.20260702.1             | 5.20261129.1            | À jour dans sa majeure             | Conserver 4.x en session (la 5 est rupture typage Workers) ; à traiter avec la majeure adaptateur/Kit (déjà au §2.1.1)                                     |
| `prettier`                     | `non précisé`     | 3.8.3                    | 3.10.1                  | Obsolète (mineure)                 | Verrou vers 3.10.1                                                                                                                                         |
| `prettier-plugin-svelte`       | `non précisé`     | 3.5.2                    | 4.2.0                   | À jour dans sa majeure             | Conserver 3.5.2 (la 4.2.0 change le contrat de plugin) ; majeure 4 déjà au §2.1.1                                                                          |
| `eslint`                       | `non précisé`     | 10.4.1                   | 10.16.0                 | Obsolète (mineure)                 | Verrou vers 10.16.0 ; vérifier `npm run lint`                                                                                                              |
| `@eslint/js`                   | `non précisé`     | 10.0.1                   | 10.0.1                  | À jour                             | Conserver                                                                                                                                                  |
| `@eslint/compat`               | `non précisé`     | 2.1.0                    | 2.1.1                   | Obsolète (patch)                   | Verrou vers 2.1.1                                                                                                                                          |
| `typescript-eslint`            | `non précisé`     | 8.60.0                   | 8.74.0                  | Obsolète (mineure)                 | Verrou vers 8.74.0                                                                                                                                         |
| `eslint-plugin-svelte`         | `non précisé`     | 3.19.0                   | 3.24.1                  | Obsolète (mineure)                 | Verrou vers 3.24.1                                                                                                                                         |
| `eslint-config-prettier`       | `non précisé`     | 10.1.8                   | 10.1.8                  | À jour                             | Conserver                                                                                                                                                  |
| `globals`                      | `non précisé`     | 17.6.0                   | 17.14.0                 | Obsolète (mineure)                 | Verrou vers 17.14.0                                                                                                                                        |

---

### §7.2 — Déclarés mais absents

| Package demandé                 | Version plan                  | Dernière version stable | Statut                 | Action requise                                                                                                                                                                         |
| :------------------------------ | :---------------------------- | :---------------------- | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `svelte-i18n`                   | `absent` (selon plan)         | 4.0.1                   | **PRÉSENT** en 4.0.1   | **ÉCART MAJEUR** : le plan déclare « absent — conforme » mais le paquet **est installé** (`dependencies`, version exacte 4.0.1). Soit le retirer, soit amender le plan pour l'assumer. |
| Bibliothèque d'animation tierce | `Écartée` (Q-2026-11-17-01 A) | —                       | **Écartée — conforme** | Aucune bibliothèque tierce n'est installée ou importée ; animations en CSS/Svelte.                                                                                                     |

---

### §7.3 — Proposé pour cette session

| Package demandé | Version plan  | Dernière version stable | Statut                 | Action requise                                                                                                           |
| :-------------- | :------------ | :---------------------- | :--------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `image-size`    | `non précisé` | **2.3.0** (2026-11-30)  | **Obsolète (mineure)** | Nous avons 2.1.0 exact. Mineure 2.3.0 disponible (publiée 2026-11-30). À monter à l'étape 48 si validé par l'architecte. |

---

### §7.4 — Volontairement écartés

| Package demandé            | Version plan   | Dernière version stable | Statut            | Action requise                                                                                |
| :------------------------- | :------------- | :---------------------- | :---------------- | :-------------------------------------------------------------------------------------------- |
| `sharp`                    | Écarté         | —                       | Écarté — conforme | Aucun changement : binaire natif, incompatible Workers. Absent de `package.json`              |
| SDK serveur OneSignal      | Écarté         | —                       | Écarté — conforme | Aucun changement : `fetch` suffit. Absent de `package.json`                                   |
| `@neondatabase/serverless` | Interdit       | —                       | Écarté — conforme | Aucun changement. Absent de `package.json` (et `pg` reste le driver)                          |
| Cloudflare Images          | Écarté         | —                       | Écarté — conforme | Aucun changement                                                                              |
| `@milkdown/kit`            | Différé        | —                       | Écarté — conforme | Aucun changement pour la session                                                              |
| `marked` / `markdown-it`   | Non nécessaire | —                       | Écarté — conforme | Aucun changement : l'extraction de `MarkdownView.svelte` (étape 38) ne crée pas de dépendance |

---

### Détails & Breaking Changes majeurs

#### 1. `drizzle-orm` 0.45.4 / `drizzle-kit` 0.31.11 — **CONFORMES** aux peers de `better-auth` 1.7.29

Preuves relevées au registre le 2026-12-01 pour `better-auth@1.7.29` (latest) :

| Peer          | Plage exigée                       | Version installée | Verdict                                        |
| :------------ | :--------------------------------- | :---------------- | :--------------------------------------------- |
| `drizzle-orm` | `^0.45.2 \|\| >=1.0.0-rc.1 <2.0.0` | **0.45.4**        | Satisfait (caret sur 0.x = `>=0.45.2 <0.46.0`) |
| `drizzle-kit` | `>=0.31.4 \|\| >=1.0.0-beta.1`     | **0.31.11**       | Satisfait                                      |

Les versions installées sont **exactement celles exigées**. L'alignement opéré lors de la phase 3 (2026-11-19) reste valide. Aucune action requise.

**Date de publication** : `drizzle-orm@0.45.4` (2026-11-20), `drizzle-kit@0.31.11` (2026-11-20), `better-auth@1.7.29` (2026-11-28) — tous maintenus activement.

#### 2. `@better-auth/infra` — **RETIRÉ** (confirmé)

- Absent de `package.json` et de `pnpm-lock.yaml` (0 occurrence).
- Le conflit `zod >=4.1.12` non satisfait qu'il apportait a disparu.
- `ssr.noExternal` à 4 entrées (`better-auth`, `@better-auth/core`, `zod`, `@lucide/svelte`) reste exact : `zod@4.6.7` vient de `better-auth` (`dependencies: zod ^4.5.4`) et `better-call` (`peer zod ^4.0.0`, optionnel) → consommé par `@better-auth/core` 1.7.18.

#### 3. `zod` 3 vs 4 — coexistence volontaire, ne pas « corriger »

État inchangé : `zod@3.25.76` à la racine (15 fichiers `src/` importent l'API Zod 3) **et** `zod@4.6.7` transitif (exigé par `better-call@1.4.5` via `@better-auth/core`). Neutralisé par `ssr.noExternal` dans `vite.config.ts`. **Consignes inchangées** : ne pas monter en 4, ne pas ajouter d'`override`, revalider `ssr.noExternal` à chaque montée de `better-auth`.

#### 4. `better-auth` — plage `~1.7.18` correcte

Verrou : 1.7.18. Latest : 1.7.29 (2026-11-28). Plage `~1.7.18` = `>=1.7.18 <1.8.0` : autorise les patchs 1.7.19–1.7.29, exclut 1.8.x. **Aucune version ≥ 1.7.19 n'est requise** (notes de version 1.7.19→1.7.29 relues : correctifs OAuth-provider, admin, SCIM, MCP/DPoP, Prisma/Mongo, CORS ; deux correctifs Workers 1.7.21/1.7.22 n'atteignent pas notre instanciation par requête). Le plan doit citer « better-auth 1.7 ».

#### 5. `image-size@2.1.0` → mineure 2.3.0 disponible (2026-11-30)

- `image-size@2.3.0` publiée le 2026-11-30 (6 jours avant cet audit).
- Vérifications 2.1.0 toujours valides : 0 dépendance, 0 peer, entrée racine sans module Node, compatible Workers.
- **Action** : arbitrage architecte/client pour montée mineure à l'étape 48 (sans risque, mais à valider).

#### 6. `resend` 4.8.0 → majeure 6.41.0 disponible

- Majeure 6 (publiée 2025-08) : rend `@react-email/render` optionnel, renomme `inlineContentId` → `contentId`.
- **Aucun impact sur notre usage** : `src/lib/server/email.ts` n'utilise que `emails.send({ from, to, subject, html, text, replyTo })`.
- Bénéfice : retire React/React-DOM 19.3.1 du graphe (gain de surface).
- **Majeure différée** (§2.1.1, §7.1) : conserver 4.8.0 en session.

#### 7. `@lucide/svelte` 1.71.0 — épinglage à conserver

- Latest : 1.85.0 (publié récemment). Épinglage sans `^` dans `package.json` + exception `minimumReleaseAgeExclude` inerte (pas de `minimumReleaseAge` défini).
- **Conserver 1.71.0** pendant la session (quarantaine). Si montée décidée : garder dans `ssr.noExternal` et redémarrer le serveur de dev.

#### 8. `leaflet` 1.9.4 — à jour, toujours utilisé

- Latest stable : 1.9.4 (2.0.0-beta.4 existe). Page Contact (`MapPanel` importé) utilise encore le paquet.
- **Action plan** : retirer la mention « Conservé, **à confirmer à l'étape 46** » du §7.1 — il reste utilisé.

#### 9. Majeures disponibles mais **hors session** — déjà listées au §2.1.1 (conforme)

| Paquet                                                             | Verrouillé            | Majeure disponible        | Contrainte                                                          |
| :----------------------------------------------------------------- | :-------------------- | :------------------------ | :------------------------------------------------------------------ |
| `@sveltejs/kit`                                                    | 2.61.1                | **3.4.1**                 | peer `svelte ^5.57.1` + `vite ^8.0.12` → lot Svelte/Kit/adaptateur  |
| `@sveltejs/adapter-cloudflare`                                     | 7.2.10                | **9.0.1**                 | exige `@sveltejs/kit ^3` → **interdite** tant que Kit reste en 2    |
| `typescript`                                                       | 6.0.3                 | **7.0.2**                 | portage natif ; ferait bouger `svelte-check` et `typescript-eslint` |
| `vitest` (+ `@vitest/browser-playwright`, `vitest-browser-svelte`) | 4.1.7 / 4.1.7 / 2.1.1 | **5.1.2 / 5.1.2 / 3.1.0** | chaîne solidaire ; étape 45 repose dessus                           |
| `@cloudflare/workers-types`                                        | 4.20260702.1          | **5.20261129.1**          | rupture typage Workers ; à coupler avec la majeure adaptateur       |
| `prettier-plugin-svelte`                                           | 3.5.2                 | **4.2.0**                 | nouveau contrat de plugin                                           |
| `resend`                                                           | 4.8.0                 | **6.41.0**                | sans risque pour notre usage                                        |

#### 10. Compatibilité SSR / SvelteKit des paquets sensibles

| Paquet                      | Vérification                                                       | Verdict                                                               |
| :-------------------------- | :----------------------------------------------------------------- | :-------------------------------------------------------------------- |
| `better-auth` 1.7.18/1.7.29 | peers `svelte ^4/^5`, `@sveltejs/kit ^2/^3`, `drizzle-orm ^0.45.2` | Svelte/Kit : **OK**. `drizzle-orm` : **satisfait** (0.45.4 installé). |
| `@lucide/svelte` 1.71.0     | peer `svelte ^5`                                                   | OK ; doit rester dans `ssr.noExternal`                                |
| `leaflet` 1.9.4             | import dynamique dans `onMount` ; CSS statique                     | OK, aucun rendu serveur                                               |
| `pg` 8.23.1                 | aucun import hors `src/lib/server/**`                              | OK                                                                    |
| `drizzle-orm` 0.45.4        | `node-postgres` + `@cloudflare/workers-types` en peer optionnel    | OK                                                                    |
| `resend` 4.8.0              | `engines: node >= 20` (Node 22 OK) ; import serveur uniquement     | OK                                                                    |
| `zod` 3.25.76 / 4.6.7       | double résolution                                                  | OK grâce à `ssr.noExternal`                                           |
| `image-size` 2.1.0          | entrée racine sans module Node                                     | OK, importer la racine uniquement                                     |

---

### État des verrouillages

1. **`pnpm-lock.yaml` est à jour par rapport à `package.json`** : `pnpm install --frozen-lockfile` répond `Lockfile is up to date, resolution step is skipped` (testé le 2026-11-21 et confirmé). Les versions verrouillées correspondent exactement aux spécificateurs de `package.json`.

2. **`package-lock.json` a été supprimé** (2026-11-21) : l'artefact npm périmé (référence `lucide-svelte` déprécié) ne sert plus de base d'installation. La CI n'utilise que pnpm.

3. **`.npmrc` : `engine-strict=true`** — vérifié pour les paquets concernés : `image-size` (`engines` absent), `resend 6` (`>=20`), `pg` (`>=16`) → OK.

---

### `pnpm audit` — 66 vulnérabilités trouvées (hors périmètre de cet audit)

| Sévérité | Nombre | Principaux paquets concernés (transitifs)                                                                                                 |
| :------- | :----- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| Critical | 3      | `@sveltejs/kit` (<3.0.0 : XSS, redirection, prototype pollution — corrigé en 3.x, nous sommes en 2.x)                                     |
| High     | 27     | `@sveltejs/kit` (<2.70.4 : URIError, collision `query.batch`, protocol-relative import), `vite` (8.0.0–8.1.5), `minimatch` (via `eslint`) |
| Moderate | 28     | `minimatch` (DoS via `eslint`), `basic-ftp` (via `lighthouse`/`@lhci/cli`), `cookie` (via `better-auth`/`lighthouse`)                     |
| Low      | 8      | `tmp`, `postcss-selector-parser`, `devalue` (via `svelte`/`@lucide/svelte`/`better-auth`), `vite` (custom middleware)                     |

**Note** : Ces vulnérabilités sont sur des **dépendances transitives**. La mise à niveau de `@sveltejs/kit` vers 2.70.4 (mineure dans la majeure 2) corrige 4 vulnérabilités High. La montée vers 3.x (majeure) en corrige d'autres mais est hors session. L'agent sécurité doit traiter ce rapport.

---

### ⚠️ Signalements à renvoyer à l'architecte (je ne modifie pas `equipe/PLAN.md`)

1. **§7.1 : versions du plan obsolètes** — Le plan cite encore `drizzle-orm 0.39`, `drizzle-kit 0.30`, `better-auth` sans version, `playwright 1.59` (alors que le verrou est 1.60.0), `@lucide/svelte 1.71` (plan dit 1.71, verrou 1.71.0 exact), etc. **Le plan doit refléter les versions RÉELLES installées** (0.45.4 / 0.31.11 / `~1.7.18` / 1.60.0 / 1.71.0 exact).

2. **§7.1 : resserrer la plage `better-auth`** — Le plan ne cite pas de version ; `package.json` a `~1.7.18` (correct). Le plan doit citer « better-auth 1.7 ».

3. **§7.2 : `svelte-i18n` déclaré absent mais PRÉSENT** — **Écart majeur**. Le plan dit « Absent — conforme » mais le paquet est installé en `dependencies` version exacte 4.0.1 (installé lors de l'ancienne étape 52, révision 2026-11-18, puis **non retiré** malgré la décision client 2026-11-20 « `svelte-i18n` il ne faut pas y toucher »). Deux issues : **(a) retirer le paquet** (supprime aussi `esbuild@0.19.12` et ~51 paquets CLI transitifs), ou **(b) amender le plan** pour l'assumer (et documenter pourquoi il est là alors qu'aucun fichier `src/` ne l'importe — `src/lib/i18n/` utilise les dictionnaires typés maison). **Arbitrage requis**.

4. **§7.3 : `image-size` mineure 2.3.0 disponible** — Préciser si montée à l'étape 48 (sans risque technique, mais à valider).

5. **§7.1 : `leaflet` — retirer « à confirmer à l'étape 46 »** — Il reste utilisé (page Contact).

6. **§2.1.1 : liste des majeures différées complète** — Déjà conforme (SvelteKit 3, adapter-cloudflare 8/9, TypeScript 7, Vitest 5, workers-types 5, prettier-plugin-svelte 4, resend 6 toutes listées).

7. **`pnpm audit` : 66 vulnérabilités** — À transmettre à l'agent sécurité. La montée de `@sveltejs/kit` vers 2.70.4 (mineure, en session) en corrige 4 (High). Les 3 Critical nécessitent Kit 3.x (hors session).

8. **`npm run check` : erreur bloquante préexistante** — `src/lib/server/storage.ts:174` : `StorageFunctionRow` ne satisfait pas `Record<string, unknown>` (contrainte générique `db.execute<TRow>` de Drizzle 0.45). **Correctif = développeur backend** (hors de mon périmètre). Tant que cette erreur existe, la garde `check` est rouge.

---

### Statut de l'audit

**STATUT : PLAN À ACTUALISER**

**Motifs** :

1. Le §7.1 cite des versions **obsolètes** (plancher de plage) au lieu des versions **réellement installées et verrouillées** (0.45.4 / 0.31.11 / `~1.7.18` / 1.60.0 / 1.71.0 exact).
2. **Écart majeur §7.2** : `svelte-i18n` déclaré « absent — conforme » mais **installé** en 4.0.1 exact. Arbitrage architecte requis (retirer vs amender le plan).
3. §7.3 : `image-size` 2.3.0 disponible (mineure) — à trancher pour l'étape 48.
4. §7.1 : mention « à confirmer étape 46 » pour `leaflet` à retirer (toujours utilisé).

Les points de compatibilité technique (peers Drizzle/Better Auth, zod 3/4, `@better-auth/infra` retiré, `ssr.noExternal`) sont **tous conformes et validés**. Aucune décision de remplacement de paquet n'est nécessaire.

### La phase d'installation (phase 3) peut-elle être lancée ?

**L'environnement est déjà installé et verrouillé** (phase 3 exécutée le 2026-11-19, contrôle 2026-11-21). `pnpm install --frozen-lockfile` passe. **Aucune installation n'est requise** avant la phase développement.

**Prochaine action attendue du Chef** : transmission des 3 points ci-dessus à l'architecte pour mise à jour du `PLAN.md` (§7.1, §7.2, §7.3), puis feu vert pour la phase développement.

---

## Contre-vérification des points critiques (2026-12-01)

| #   | Point contrôlé                                                                      | Verdict                                      |
| :-- | :---------------------------------------------------------------------------------- | :------------------------------------------- |
| 1   | `drizzle-orm` 0.45.4 / `drizzle-kit` 0.31.11 face aux peers de `better-auth` 1.7.29 | **CONFORME**                                 |
| 2   | `@better-auth/infra` absent, `ssr.noExternal` à 4 entrées                           | **CONFIRMÉ**                                 |
| 3   | `image-size` 2.1.0 installé, 2.3.0 disponible (mineure)                             | **CONSTATÉ** — arbitrage pour montée mineure |
| 4   | `svelte-i18n` 4.0.1 installé malgré déclaration « absent » au plan                  | **ÉCART MAJEUR CONFIRMÉ** — arbitrage requis |
| 5   | `pnpm-lock.yaml` cohérent avec `package.json` (`--frozen-lockfile` OK)              | **CONFORME**                                 |
| 6   | Aucune version annoncée contredite, numérotation cohérente                          | **CONFORME** (hors §7.1 versions obsolètes)  |

---

_Fin de l'audit 2026-12-01 — Mainteneur_

---

## Retrait de `svelte-i18n` - 2026-12-01

**Décision** : Option A validée par le client (2026-11-20) — `svelte-i18n` abandonné, dictionnaires typés conservés (`src/lib/i18n/` fr/en/br). Plan §7.2 mis à jour : « À RETIRER (Option A) ».

**Action effectuée** :

1. `pnpm remove svelte-i18n` — paquet retiré + 44 dépendances transitives (dont `esbuild@0.19.12`)
2. `pnpm install --frozen-lockfile` — lockfile régénéré proprement

**État avant** :

- `dependencies` : `svelte-i18n@4.0.1`
- `pnpm-lock.yaml` : entrées pour svelte-i18n et ses ~51 transitifs

**État après** :

- `dependencies` : `svelte-i18n` **absent**
- `pnpm-lock.yaml` : régénéré sans svelte-i18n ni ses transitifs
- `package.json` : conforme (voir ci-dessus)

**Vérifications** :

- Aucun import de `svelte-i18n` dans `src/` (confirmé par grep avant retrait)
- Projet utilise exclusivement les dictionnaires typés `src/lib/i18n/`
- `pnpm install --frozen-lockfile` : succès, lockfile à jour

**Résultat** : ✅ **SUCCÈS** — paquet retiré, lockfile propre, zéro impact sur le code métier.

---

_Fin de l'intervention 2026-12-01 — Mainteneur_

---

# Audit et installation ciblée — `image-size` 2.3.0 et `@sveltejs/kit` 2.70.4 — 2026-12-02

**Périmètre** : étapes **119** (`image-size` 2.1.0 → 2.3.0, décision **A3.2**) et **120**
(`@sveltejs/kit` 2.61.1 → 2.70.4, décision **B2**) du `equipe/PLAN.md`. Point de contrôle n°1 validé par
le client le 2026-12-02 : l'installation est autorisée.

**Hors périmètre, conformément à mon rôle** : aucun code métier, aucun fichier de `equipe/`, aucun
`src/`, aucun `drizzle/`. **Aucun audit de sécurité** (les **66 vulnérabilités transitives** restent un
**risque accepté** de la décision B2) : `pnpm audit` n'a pas été lancé, aucun `--fix`, aucune autre
dépendance touchée.

**Environnement** : Node `22.16.0`, pnpm `12.18.0` (conforme à `packageManager`), `node_modules/`
hydraté, branche `dev`, registre npm joignable.

**État d'entrée (non produit par moi)** : l'arbre de travail contenait **déjà** des modifications
d'autres agents (retrait de `svelte-i18n` de `package.json`/`pnpm-lock.yaml`, migrations `0009`–`0012`,
nombreux fichiers `src/`). Le diff final de `package.json` affiche donc aussi la suppression de
`svelte-i18n` ; **mes deux seules lignes** sont `image-size` et `@sveltejs/kit`. Le retrait de
`svelte-i18n` n'est ni de mon fait ni de mon périmètre.

## Audit des dépendances du Plan - 2026-12-02

| Package demandé | Version plan                        | Version installée avant    | Dernière version stable                                                         | Statut                                                  | Action requise                                        |
| :-------------- | :---------------------------------- | :------------------------- | :------------------------------------------------------------------------------ | :------------------------------------------------------ | :---------------------------------------------------- |
| `image-size`    | **2.3.0** (A3.2, validé 2026-12-02) | `2.1.0` exact              | **2.3.0** (`dist-tags.latest`, publiée le **2026-11-30** ; aucune 2.x au-delà)  | **À jour** — aucune 2.x plus récente                    | **Installé `2.3.0` exact** (étape 119)                |
| `@sveltejs/kit` | **2.70.4** (B2, validé 2026-12-02)  | `2.61.1` (plage `^2.57.0`) | `latest` = **3.4.1** ; **max de la majeure 2 = 2.70.4** (`dist-tags.version-2`) | **À jour dans la majeure 2** ; majeure 3 différée en V2 | **Installé `2.70.4` exact** (étape 120), 3.x interdit |

Les deux cibles validées par le client sont **exactement** les dernières versions disponibles de leur
ligne : aucune 2.x de `image-size` au-delà de 2.3.0, et `2.70.4` est la **dernière 2.x** de Kit
(le `dist-tags.latest` de Kit est déjà 3.4.1, non installable — décision B2).

### Détails & Breaking Changes majeurs

#### 1. `image-size` 2.1.0 → 2.3.0 — API racine inchangée, seule la contrainte Node change

- **Import racine conservé** : `index.d.ts` de 2.3.0 est **identique** à celui de 2.1.0
  (`export { disableTypes, imageSize, imageSize as default }`), donc `import { imageSize } from 'image-size'`
  reste correct. `imageSize(input: Uint8Array)` renvoie `{ width, height, type }` et lève une `TypeError`
  sur un format non reconnu.
- **Vérifié à l'exécution** (Node 22.16.0, paquet installé) : PNG 1×1 → `{"height":1,"width":1,"type":"png"}` ;
  8 octets arbitraires → `TypeError: unsupported file type`. Correspondance intacte avec le `415 unsupported_type`
  attendu par `src/lib/server/storage.ts` (qui attrape toute exception).
- **0 dépendance, 0 peer**, MIT, `sideEffects: false`, double distribution CJS/ESM avec `exports`.
- **Seule vraie rupture de contrainte** : `engines.node` passe de `>=18` à **`>=22`**. Node 22.16.0 et la CI
  GitHub (`node-version: 22`) satisfont la contrainte, mais `.npmrc` porte `engine-strict=true` : tout
  environnement de build en Node < 22 **refusera l'installation** (voir signalement n°1).
- **Compatibilité Workers inchangée** : le chemin racine ne charge **aucun** module Node — `node:fs`/`node:path`
  n'apparaissent que dans `dist/esm/fromFile.js` (sous-chemin `image-size/fromFile`, toujours **interdit**) ;
  le reste n'utilise que `DataView`, `Uint8Array` et `TextDecoder`.
- **Notes de release 2.2.0 / 2.3.0** (relues) : refonte EXIF/orientation (le champ `orientation?` était **déjà**
  déclaré en 2.1.0), support **JPEG-XR** et **avif-sequence**, corrections HEIF (`clap`), JPEG (marqueurs SOF)
  et TGA (image IDs / colour maps). **Aucune rupture d'API** pour l'usage du projet.
- **Une amélioration de comportement à connaître** : une image **tronquée** lève désormais
  `TypeError("Invalid <type>, input is truncated")` au lieu de laisser remonter un `RangeError`.
  `storage.ts` attrapant toute exception pour produire un 415, **aucun changement fonctionnel**.
- **Impact bundle aujourd'hui : nul.** `image-size` n'est **pas encore dans le bundle serveur** : seul un
  `import type { StorageUsage }` cite `$lib/server/storage`, et `inspectImageUpload` n'est appelé par aucune
  route (l'usage réel arrive aux étapes 42/49). Vérifié : aucune occurrence du code du paquet dans
  `.svelte-kit/output/server`.

#### 2. `@sveltejs/kit` 2.61.1 → 2.70.4 — mineure 2.x, aucune « Major Changes » déclarée

- **Aucune « Major Changes »** entre 2.61.1 et 2.70.4 : le changelog de la 2.70.4 (tag `@sveltejs/kit@2.70.4`)
  ne contient que des sections _Minor_ et _Patch_ sur cette plage.
- **Peers de 2.70.4 confrontés à l'installation** :

| Peer de `@sveltejs/kit@2.70.4`                               | Exigé                                           | Installé | Verdict |
| :----------------------------------------------------------- | :---------------------------------------------- | :------- | :------ |
| `svelte`                                                     | `^4.0.0 \|\| ^5.0.0-next.0`                     | `5.56.0` | OK      |
| `vite`                                                       | `^5.0.3 \|\| ^6 \|\| ^7.0.0-beta.0 \|\| ^8.0.0` | `8.0.14` | OK      |
| `typescript`                                                 | `^5.3.3 \|\| ^6.0.0` (optionnel)                | `6.0.3`  | OK      |
| `@sveltejs/vite-plugin-svelte`                               | `^3 \|\| ^4-next \|\| ^5 \|\| ^6-next \|\| ^7`  | `7.1.2`  | OK      |
| `@opentelemetry/api`                                         | `^1.0.0` (optionnel)                            | `1.10.0` | OK      |
| `@sveltejs/adapter-cloudflare@7.2.10` → peer `@sveltejs/kit` | `^2.0.0`                                        | `2.70.4` | OK      |

- **Aucune dépendance runtime nouvelle** : les plages déclarées par 2.70.4 sont **identiques** à celles de
  2.61.1 (`sirv`, `acorn`, `kleur`, `cookie`, `mrmime`, `devalue`, `esm-env`, `magic-string`, `@types/cookie`,
  `set-cookie-parser`, `@standard-schema/spec`, `@sveltejs/acorn-typescript`). Seule `set-cookie-parser` a été
  re-résolue de `3.1.0` à `3.2.2`, **dans la plage `^3.0.0` de Kit** (voir signalement n°5).
- **Correctifs de la 2.70.4** (ceux qui motivent B2) : échappement des en-têtes `cache-control` dans le HTML
  prérendu, traversée de chemin au preview des pages prérendues sous Windows, résolution de route serveur qui
  pouvait charger du code d'une autre origine pour un chemin commençant par `//`, self-fetch serveur qui
  suivait les redirections, et `400` (au lieu d'une exception) quand `reroute` réécrit un chemin malformé.
- **Changement de comportement à surveiller** : **2.70.0 active la protection CSRF dans les builds dont
  `NODE_ENV` n'est pas `production`** (elle était auparavant désactivée dans ce cas). Nos formulaires utilisent
  des actions serveur : si un test local (`vite build` + `wrangler dev`, ou preview) présente une origine
  différente, un `403` de vérification d'origine peut apparaître. `pnpm run build` est vert ; à confirmer aux
  tests d'intégration.
- **Ajouts sans effet sur le code actuel** : CSP acceptant `ws:`/`wss:`/`trusted-types-eval` (2.66.0),
  `prerender.handleInvalidUrl` (2.67.0), variables d'environnement explicites (2.63.0, opt-in),
  retrait de `types: ['node']` du `tsconfig.json` généré (2.66.0). Aucun n'est requis par le projet.

## Installation et verrouillage

Commandes exécutées (pnpm uniquement, **jamais** npm ni yarn) :

1. `pnpm add -E image-size@2.3.0` → `Packages: +1 -1`, `dependencies: image-size 2.1.0 → 2.3.0`.
2. `pnpm add -D -E @sveltejs/kit@2.70.4` → `Packages: +3 -4`,
   `devDependencies: @sveltejs/kit 2.61.1 → 2.70.4` (devDependency conservée, version épinglée).

**Diff du verrou** (comparé à l'état d'entrée, donc **hors** retrait de `svelte-i18n` imputable à un autre
agent) — **41 lignes**, toutes attribuables :

| Paquet                                                  | Avant                       | Après                        | Nature                                                                            |
| :------------------------------------------------------ | :-------------------------- | :--------------------------- | :-------------------------------------------------------------------------------- |
| `image-size`                                            | `2.1.0` (`engines >=18`)    | **`2.3.0`** (`engines >=22`) | `specifier` + `version` + entrée de paquet + instantané (4 lignes remplacées)     |
| `@sveltejs/kit`                                         | `^2.57.0` → `2.61.1`        | **`2.70.4`** exact           | `specifier` + `version` + entrée de paquet (3 lignes remplacées)                  |
| `set-cookie-parser`                                     | `3.1.0`                     | `3.2.2`                      | transitif de Kit, re-résolu dans la plage `^3.0.0` (2 lignes)                     |
| `better-auth@1.7.18(…)`, `adapter-cloudflare@7.2.10(…)` | chaînes citant Kit `2.61.1` | mêmes versions               | **réécriture de lignes de peers uniquement** (aucune version de paquet ne change) |

**Aucun autre paquet ne bouge** : `svelte@5.56.0`, `vite@8.0.14`, `vite-plugin-svelte@7.1.2`,
`adapter-cloudflare@7.2.10`, `drizzle-orm@0.45.4`, `better-auth@1.7.18`, `zod@3.25.76`, `wrangler@4.158.0`,
`@cloudflare/workers-types@4.20260702.1` sont inchangés. Aucun `override`/`resolution`, aucun fichier
`drizzle/`, `vite.config.ts` intact.

### Vérifications

| Contrôle                         | Résultat                                                                                                                                                                        |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm install --frozen-lockfile` | **OK** — `Lockfile is up to date, resolution step is skipped` (84 ms) ⇒ la CI ne cassera pas en `ERR_PNPM_OUTDATED_LOCKFILE`                                                    |
| `pnpm why image-size`            | **1 seule version** : `2.3.0`, en `dependencies`                                                                                                                                |
| `pnpm why @sveltejs/kit`         | **1 seule version** : `2.70.4`, en `devDependencies` (aussi consommée par `adapter-cloudflare` et `better-auth`)                                                                |
| `pnpm peers check`               | **1 seul conflit**, préexistant et volontairement différé (§2.1.1) : `wrangler@4.158.0` veut `@cloudflare/workers-types ^5`, installé `4.20260702.1`. **Aucun conflit nouveau** |
| Lockfiles                        | **`pnpm-lock.yaml` seul** : ni `package-lock.json`, ni `yarn.lock` (aucun doublon)                                                                                              |
| SHA-256 du verrou final          | `E578ACAB3D069D7994C93222252476F31BA558DB11B31D5B12F3B644D9F7BD1C`                                                                                                              |

## Contrôles de fin de tâche

| Contrôle         | Avant installation                                        | Après installation                                        | Comparaison ligne à ligne                                           |
| :--------------- | :-------------------------------------------------------- | :-------------------------------------------------------- | :------------------------------------------------------------------ |
| `pnpm run check` | **23 erreurs / 20 avertissements** (9 fichiers)           | **23 erreurs / 20 avertissements** (9 fichiers)           | **Aucune différence** (ni erreur, ni avertissement, ni emplacement) |
| `pnpm run build` | **OK** — `✓ built in 22.68s`, `adapter-cloudflare ✔ done` | **OK** — `✓ built in 22.27s`, `adapter-cloudflare ✔ done` | **Aucune différence**                                               |

**Répartition exacte des 23 erreurs préexistantes** (toutes dans `src/routes/**`, conformes à l'attendu) :

- `src/routes/(public)/[lang=lang]/+page.server.ts` : 4 (l. 70, 71, 72, 80)
- `src/routes/(public)/[lang=lang]/articles/+page.server.ts` : 4 (l. 29, 30, 31, 38)
- `src/routes/(public)/[lang=lang]/articles/[slug]/+page.server.ts` : 8 (l. 30, 31, 32, 54, 71, 72, 73, 81)
- `src/routes/(public)/[lang=lang]/agenda/+page.svelte` : 7 (l. 18, 19, 138, 166, 183, 194, 212)

Les 20 avertissements sont les `state_referenced_locally` déjà connus (`ArticleFormPage`, `EventFormPage`,
`ProfilePage`, `+layout.svelte`, `dashboard/+layout.svelte`) : **inchangés**. **Aucune erreur nouvelle** hors
de `src/routes/**`.

## Statut de l'audit et de l'installation

`STATUT : VALIDÉ`

- `image-size@2.3.0` et `@sveltejs/kit@2.70.4` installés **en versions exactes**, un seul exemplaire de chaque ;
- verrou cohérent avec `package.json` (`--frozen-lockfile` OK), aucun conflit de peers nouveau, aucun doublon
  de lockfile ;
- `pnpm run check` : **23 erreurs préexistantes, toutes dans `src/routes/**`\*\*, identiques avant/après ;
- `pnpm run build` : **succès**.

### Signalements au Chef (je ne décide pas, je ne corrige pas)

1. **`image-size` 2.3.0 exige `engines.node >= 22`** (2.1.0 : `>=18`) et `.npmrc` porte `engine-strict=true`.
   Node local 22.16.0 et CI GitHub (`node-version: 22`) sont conformes, mais l'environnement de build
   **Cloudflare Pages** doit être vérifié (variable `NODE_VERSION` ≥ 22) avant le premier déploiement ;
   sinon `pnpm install` échouera en `ERR_PNPM_UNSUPPORTED_ENGINE`.
2. **`@sveltejs/kit` est désormais épinglé sans `^`** (`"2.70.4"`) : plus aucune montée automatique de patch,
   ce qui est cohérent avec l'objectif B2 (rester en 2.x maîtrisé) mais impose de rejouer l'audit à la prochaine
   vague de maintenance. Le §7.1 du plan annonce encore `2.61.1` ; le tableau de gouvernance §5 cite bien
   `2.70.4` — actualisation du §7.1 à faire par l'architecte.
3. **`svelte-i18n` a été retiré** de `package.json` et `pnpm-lock.yaml` **avant** mon intervention (autre
   agent, arbre de travail non commité). Je ne l'ai pas touché ; le diff global de `package.json` le montre
   et pourrait être confondu avec mon lot.
4. **`set-cookie-parser` 3.1.0 → 3.2.2** : effet de bord **transitif** de la montée de Kit (plage `^3.0.0`),
   pas une décision de ma part. Je ne l'ai pas épinglé pour ne pas élargir le périmètre.
5. **Aucune dépendance supplémentaire n'est nécessaire.** Si un besoin apparaissait (ex. outil de test
   d'image), il devrait passer par l'architecte puis le client avant toute installation.
6. **Changement de comportement Kit 2.70.0 (CSRF actif hors `NODE_ENV=production`)** : à surveiller lors des
   tests d'intégration locaux (`wrangler dev`, preview) ; `build` et `check` sont verts, mais un `403` d'origine
   en test local ne serait pas imputable aux deux paquets installés ici.

_Fin de l'intervention 2026-12-02 — Mainteneur_

---

## Mise à jour ciblée — `image-size` 2.1.0 → 2.3.0 — 2026-12-02

**Décision client** : A3.2 du 2026-12-02 (déjà validée). **Étape plan** : 48 (§7.3 de `equipe/PLAN.md`).

**Paquet unique modifié** : `image-size` (mineure, aucune autre dépendance touchée).

| Champ | Valeur |
| :--- | :--- |
| `package.json` | `image-size` passé de `2.1.0` à `2.3.0` (`dependencies`) |
| `pnpm-lock.yaml` | Régénéré, `image-size@2.3.0` unique, `pnpm install --frozen-lockfile` OK |
| `pnpm run build` | **OK** (`✓ built`, `adapter-cloudflare ✔ done`) |
| `pnpm run check` | **ÉCHEC** — 23 erreurs **préexistantes** dans `src/routes/**` (types `PublicArticle`, champs `upcoming`/`past` de l'agenda, index `a.types[...]`) ; **aucune n'est liée à `image-size`** ; aucun fichier de `src/` ni de `drizzle/` modifié |

**Détails techniques** :
- `image-size@2.3.0` publiée le 2026-11-30 ; 0 dépendance, 0 peer, licence MIT, `sideEffects: false` ; import racine inchangé (`imageSize(input: Uint8Array) → { width, height, type }`) ; compatible Workers (aucun module Node sur le point d'entrée racine ; `image-size/fromFile` interdit) ; `engines.node >= 22` (conforme à Node 22.16.0 et à `.npmrc engine-strict=true`).
- Aucun remplacement de package décidé par le mainteneur : seul `image-size` a été monté, à la version exacte validée par le client.

**Statut** : Installation réussie, lockfile cohérent avec `package.json`, build vert. Le rouge de `check` est préexistant, hors périmètre (code métier) et non imputable à `image-size`.

— Mainteneur
