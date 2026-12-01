# Plan d'implémentation — Site Bagad Penhars

> Rôle : **ARCHITECTE**. Je n'écris que dans `equipe/PLAN.md`, `equipe/CONTRAT_API.md` et `docs/questions.md` ; je ne code pas et je ne lance aucune commande. Ce plan fait foi pour le développeur backend, le développeur frontend, le testeur et le mainteneur.
>
> **Version révisée le 2026-11-25** après les arbitrages client et l'état actuel des documents de référence. Établie après lecture de `AGENTS.md`, `docs/brief.md`, `docs/journal.md`, `docs/Spec.md`, `docs/architecture.md`, `docs/database.md`, `docs/pwa.md`, `docs/media.md`, `docs/event.md`, `docs/roadmap.md`, `docs/questions.md`, ainsi que de l'état réel des routes, des chargements publics et des commandes serveur de l'espace adhérents. Les sections 1 à 10 du plan du 2026-11-08 sont remplacées par le présent document ; **l'annexe A conserve les étapes 1 à 35 avec leur état au 2026-11-17**.
>
> **Révision du 2026-11-18 (2ᵉ passe) — audit des dépendances du mainteneur.** Prise en compte de `docs/mises-a-jour.md` (statut `PLAN À ACTUALISER`) : §2.1 (majeures différées complétées), §2.2 (quatre décisions de packages), §3 (**nouvelles étapes 50 et 51**, préalables bloquantes), §4 (règle de verrouillage), §7 (versions réelles constatées, `drizzle-orm`/`drizzle-kit` alignés sur les peers de `better-auth` 1.7, `@better-auth/infra` retiré, `image-size` 2.1.0 épinglé, `resend` 6 différé), §8 (défauts de verrouillage et ruptures Drizzle) et annexe A. Aucune étape existante n'est supprimée ni renumérotée ; **aucun élargissement de périmètre** : le design public et l'espace adhérents restent figés à 98 %.
>
> **Révision du 2026-11-25 — statut i18n clarifié et intégration de l'audit RLS backend.** Le paquet `svelte-i18n` est conservé dans les dépendances. Les traductions publiques `fr`, `en` et `br` sont fournies par les dictionnaires typés de `src/lib/i18n/`, qui restent le mécanisme utilisé par les composants. Aucune migration des traductions ni modification de l'interface n'est prévue dans ce plan. Les étapes de durcissement RLS restent inchangées. La partie « icônes » de la révision du 2026-11-18 est conservée (`@lucide/svelte` 1.71.0, aucun remplacement — voir `docs/questions.md` D-2026-11-18-08).
>
> **Révision du 2026-11-20 (2ᵉ volet) — plan de durcissement RLS issu de l'audit backend (lecture seule).** L'audit a été conduit sur la branche Neon `test` (6 migrations appliquées, 29 tables, rôle `bagad_app` sans `SUPERUSER`/`BYPASSRLS`) ; **aucun fichier n'a été modifié, aucune migration générée, aucune écriture en base, `production` n'a jamais été contactée**. Les décisions client Q-A1 à Q-A9 (2026-11-20) sont appliquées **sans réinterprétation** et portées par les **nouvelles étapes 52 à 57** (§3) ; la section **§9 « Audit RLS du 2026-11-20 »** est le livrable que le client valide. Aucun endpoint HTTP n'est ajouté ni renommé par ce volet : la création atomique d'événement passe par une **fonction SQL** `app.create_event(...)`, décrite dans le plan. En revanche `equipe/CONTRAT_API.md` est **aligné sur les nouvelles règles** — §11 (`withUserContext` → `app.profile_id` seul, `createEvent`/`updateEvent`/`deleteEvent`), §12.1 (gestion, création `interne`, suppression), §12.2 (présences nominatives), §12.3 (`bureauPosition`, `isChef`), §12.4 (préalable des fonctions de quota) et §12.8 (nouvelle, contexte RLS), plus §4 et §13. **La forme des échanges HTTP ne change pas.**
>
> **Révision du 2026-11-25 (2ᵉ volet) — chargement ciblé de l'espace privé (étapes 58 à 73, §10).** À la demande du client, `buildMemberSnapshot` et les réponses « instantané complet » (`GET /api/member`, retours de mutation) sont remplacés par **une lecture serveur par page**, avec des DTO ne contenant que les champs utiles. **Aucune évolution de schéma, aucune migration, aucun package, aucune modification d'écran** : les guards serveur, `withUserContext(..., profileId)` et le contexte RLS `app.profile_id` restent la règle pour **chaque** lecture. Cette révision est additive : elle ne renumérote ni ne supprime les étapes 1 à 57. Les points non tranchés (exposition d'`isChef`, droits d'écriture `tests/**`) sont consignés dans `docs/questions.md` (2026-11-25) et rappelés en §10.5.
>
> **Révision du 2026-11-30 — intégration de l'audit statique client (`equipe/AUDIT_REPORT_client.md`, constats A-01 à A-38 et D-01 à D-09, verdict global REFUSÉ pour une mise en production V1 en l'état) et de la précision client sur la configuration Wrangler à deux fichiers (Q-2026-11-30-01).** Cette révision est **additive** : elle ne renumérote ni ne supprime aucune étape existante ; elle marque l'état réel des étapes 50 à 73 (d'après `equipe/HISTORIQUE.md`, `equipe/INTEGRATION.md`, `equipe/REVUE.md` et `docs/journal.md`) et ajoute le **chantier « Audit client 2026-11-30 — corrections » en §11 (étapes 74 à 113)**, chaque étape étant rattachée aux IDs de l'audit (A-xx / D-xx), croisée avec les défauts ouverts R-009 à R-014 (`equipe/REVUE.md`) et I-027 à I-030 (`equipe/INTEGRATION.md`), et classée P1 (bloquant avant production) / P2 / P3. Les arbitrages réservés au client sont consignés dans `docs/questions.md` (section 2026-11-30) : **aucune règle métier n'y est tranchée par l'architecte**. `equipe/CONTRAT_API.md` est mis à jour uniquement là où l'audit impose un changement de contrat (voir sa note de révision du 2026-11-30).
>
> **Conflit de priorité :** en cas de contradiction entre ce plan et `AGENTS.md`, `AGENTS.md` prévaut et l'écart est signalé dans `docs/questions.md`. Aucune règle métier n'est inventée : tout point non tranché est une question ouverte (§0, §6, §9.7 et §11.6).

## 0. Questions ouvertes (tête de plan)

**État au 2026-11-25.** Les dictionnaires typés `fr`/`en`/`br` restent le mécanisme de traduction public ; le paquet `svelte-i18n` est conservé dans les dépendances et n'entraîne aucune étape de migration. Les décisions client des étapes d'invitation, de profil et d'articles sont appliquées dans `Spec.md`, le schéma Drizzle et l'implémentation. Les décisions du **durcissement RLS** sont tranchées par les décisions client **Q-A1 à Q-A9 du 2026-11-20**, appliquées au §3 et détaillées au **§9** ; elles ne bloquent aucune étape. **Restent ouvertes** des questions de périmètre RLS qui n'ont **pas** été tranchées par le client et qui ne doivent pas être décidées par un agent : elles sont consignées dans `docs/questions.md` (section 2026-11-20) et rappelées en §9.7. Aucune d'elles ne bloque le démarrage des étapes 52 à 57.

| Question              | Sujet                                                                                                      | Décision client                                                                                        | Effet sur le plan                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Profil photo          | Palette illustrée puis photo personnelle après branchement R2                                              | La photo réelle est utilisée si disponible ; sinon le portrait illustré est conservé (`Spec.md` §4.3). | Étape 49 ; aucun changement de palette nécessaire.                                              |
| Articles publics      | Colonnes `category`, `image_url`, `image_alt` ajoutées de façon additive                                   | Les champs sont facultatifs ; les valeurs absentes ne sont pas affichées.                              | Migration incluse à l'étape 38 ; modèle courant dans `src/lib/db/schema.ts`.                    |
| Traductions publiques | Le paquet `svelte-i18n` est conservé ; les dictionnaires typés `fr`/`en`/`br` restent le mécanisme utilisé | Aucune migration des traductions n'est prévue par ce plan.                                             | Les chaînes restent centralisées dans `src/lib/i18n/`; aucun nouvel ajout ou retrait de paquet. |

**Clarification du 2026-11-18 sur les icônes (à ne pas rouvrir).** La demande « installation de lucide-svelte pour les icons » est **déjà satisfaite** et ne déclenche **aucune installation, aucune migration** : `@lucide/svelte` **1.71.0** est installé (`dependencies`, épinglé) et importé dans la vingtaine de composants et routes qui en ont besoin, et il figure dans `ssr.noExternal` ; `lucide-svelte` est l'**ancien nom déprécié** (remplacé le 2026-11-10), présent **uniquement** dans `src/autre/` (maquette hors build et hors tests) et dans `package-lock.json` (artefact npm périmé mis hors jeu par l'étape 51). Décision consignée dans `docs/questions.md` (D-2026-11-18-08) pour qu'un audit ultérieur ne rouvre pas le point.

**Gouvernance documentaire — écart levé le 2026-11-25.** `AGENTS.md` §2 nomme désormais `set_config('app.profile_id', '...', true)` et déclare `app.current_user_id` / `app.user_id` invalides (Q-A9). `docs/database.md` avait été corrigé le 2026-11-21. Aucun écart de nom de contexte ne subsiste ; le `grep` de l'étape 57 doit désormais être **vert**.

**État des étapes 50–73 au 2026-11-30 (d'après `equipe/HISTORIQUE.md`, `equipe/INTEGRATION.md`, `equipe/REVUE.md`, `docs/journal.md`) :**

| Étape | Description                                                            | État réel                                                                                                                             |
| ----- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 50    | Mise à niveau `drizzle-orm` 0.45.4 / `drizzle-kit` 0.31.11             | **LIVRÉE** (appliquée le 2026-11-19, `package-lock.json` supprimé)                                                                    |
| 51    | Retrait `@better-auth/infra`, `image-size` 2.1.0 exact                 | **LIVRÉE** (appliquée le 2026-11-19)                                                                                                  |
| 52    | Migration `0006_rls_hardening` (événements)                            | **LIVRÉE** (appliquée sur Neon `test`, 48/48 assertions)                                                                              |
| 53    | Migration `0006` (présences/annuaire/hygiène)                          | **LIVRÉE** (incluse dans `0006` unique)                                                                                               |
| 54    | Application `0006` sur Neon `test` + matrice SQL par rôle              | **LIVRÉE** (48/48 assertions conformes, `test` uniquement)                                                                            |
| 55    | Alignement backend (`commands.ts`, `permissions.ts`, `snapshot.ts`)    | **LIVRÉE** (commit `9b29982` ; **écart signalé** : `snapshot.ts` transmet `isChef` pour sec/admin)                                    |
| 56    | Migration `0008_storage_quota_functions`                               | **LIVRÉE** (appliquée sur Neon `test`, 9 migrations)                                                                                  |
| 57    | Matrice de tests par rôle (`tests/member-queries.test.ts`)             | **PARTIELLE** (fichier existe, mais assertions triviales R-011 ; `tests/i18n.test.ts` et `tests/invitation.test.ts` non remplis)       |
| 58–72 | Chargement ciblé espace privé (lectures par page, retrait snapshot)    | **LIVRÉES** (étapes 58–72 impliquées et compilent ; `pnpm run check`/`build` OK)                                                      |
| 73    | Tests des DTO, comptages, refus de rôle                                | **PLANIFIÉE** (attribuée au Testeur par décision Chef Q-2026-11-25-02 ; non démarrée)                                                 |

## 1. Besoin (2 phrases max)

Le client demande de reprendre le projet à son état réel et de le mener jusqu'en production : le design public (98 %) et l'espace adhérents (98 %) sont figés, il reste à brancher les données réelles, à verrouiller les autorisations, à tester et à déployer, sans refonte graphique. Les 2 % restants sont réservés aux correctifs fonctionnels et d'accessibilité strictement nécessaires.

## 2. Décisions techniques

### 2.1 Périmètre exact de la session

**Dans le périmètre** (chaque ligne est couverte par une étape du §3) :

| Élément                                                                                                              | Pourquoi il entre dans la session                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agenda, actualités et galerie publics branchés sur Neon                                                              | Les trois dernières sources publiques provisoires (`src/lib/data/agenda.ts`, `articles.ts`, `site.ts → homeGallery`) ; sans elles le site public affiche encore des données de démonstration.                                                                                                                                                                        |
| `GET /api/files/[...key]` et téléversements réels (documents PDF, photos d'album, puis photo de profil à l'étape 49) | Le fichier de route est vide et `document.create` n'écrit qu'une ligne de métadonnées (`size: 0`, aucun objet R2) : aucune pièce jointe n'est réellement stockée ni servie.                                                                                                                                                                                          |
| Quota 8 Go / alerte 7 Go / blocage 8 Go sur les téléversements                                                       | Le schéma est en `bigint` et les seuils existent, mais aucun upload ne les fait varier.                                                                                                                                                                                                                                                                              |
| Durcissement serveur **et RLS** des règles de gestion d'événements                                                   | Écarts mesurés par l'audit du 2026-11-20 : un chef peut créer un événement `public`/`pupitre`, la branche `created_by` de `app.can_manage_event` le maintient gestionnaire après élargissement, et un chef non gestionnaire lit les présences nominatives d'un événement multi-pupitres. Les décisions Q-A1 à Q-A4 sont appliquées en base **et** côté backend (§9). |
| Envoi OneSignal côté serveur et journal d'envoi                                                                      | `notification.send` écrit en base mais n'envoie rien ; les préférences existent et ne sont pas appliquées.                                                                                                                                                                                                                                                           |
| Tests d'autorisation, de RLS et du parcours d'invitation                                                             | `tests/guards.test.ts`, `tests/i18n.test.ts` et `tests/invitation.test.ts` sont vides ; aucune preuve automatique des refus.                                                                                                                                                                                                                                         |
| Suppression des routes historiques `src/routes/public/...`, sitemap réel, correctifs d'accessibilité et de mobile    | Le site public actuel vit sous `(public)` ; l'ancienne arborescence répond encore. Sitemap vide.                                                                                                                                                                                                                                                                     |
| Mise en production Cloudflare Pages (Hyperdrive `bagad-prod` → Neon `production`)                                    | Dernière étape du roadmap, jamais exécutée.                                                                                                                                                                                                                                                                                                                          |
| Assainissement des dépendances signalées par Dependabot                                                              | 57 alertes dont 2 critiques, listées comme reste à faire au journal du 2026-11-15.                                                                                                                                                                                                                                                                                   |
| Alignement des dépendances sur leurs peers (`drizzle-orm`/`drizzle-kit` vs `better-auth` 1.7) et hygiène du verrou   | Écart silencieux constaté par l'audit du 2026-11-18 : l'adaptateur d'authentification tournait hors du périmètre de support de son fournisseur. Préalable bloquant aux étapes backend (étapes 50 et 51), sans aucun effet sur l'interface.                                                                                                                           |
| **Durcissement RLS et correction backend issus de l'audit du 2026-11-20** (étapes 52 à 57)                           | Décisions client Q-A1 à Q-A9 appliquées en base et dans le code : gestion d'événement dérivée du pupitre, création atomique, présences nominatives, `bureauPosition`, `is_chef`, quota R2. Le contrat HTTP n'est pas modifié (§9).                                                                                                                                   |
| **Corrections issues de l'audit client 2026-11-30** (étapes 74 à 113, §11)                                           | Constats A-01 à A-38 et D-01 à D-09, verdict REFUSÉ pour production V1 ; plan d'action par horizon immédiat/moyen terme/long terme.                                                                                                                                                                                                                                  |

**Hors périmètre de cette session** (et pourquoi) :

| Élément                                                                                                       | Raison de l'exclusion                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Refonte graphique publique ou privée                                                                          | Design figé à 98 % (public et espace adhérents) ; seuls les correctifs nécessaires sont admis.                                                                                                                                                                                            |
| Paiement, cotisation en ligne, inscription libre, annuaire public des membres                                 | Hors périmètre absolu du `docs/brief.md`.                                                                                                                                                                                                                                                 |
| Éditeur d'articles Milkdown                                                                                   | Fonctionnel aujourd'hui avec un formulaire Markdown ; paquet non installé, mise à niveau différée (§7).                                                                                                                                                                                   |
| Champs `phone`/`address` dans le profil adhérent                                                              | Colonnes présentes, mais aucun champ correspondant dans l'interface livrée : les ajouter serait une modification d'écran non demandée.                                                                                                                                                    |
| Rappels planifiés J-3 (Scheduled Worker)                                                                      | Décision Q-2026-11-08-07 déjà prise, mais elle dépend d'un envoi OneSignal stabilisé : planifiée après l'étape 44, hors de cette session.                                                                                                                                                 |
| Lecteur audio                                                                                                 | Aucune piste fournie (Q-2026-11-09-03) ; l'état vide honnête est conservé.                                                                                                                                                                                                                |
| Contenus éditoriaux à valider (accueil, Formation, Bagad, partenaires, mentions légales)                      | Dépendent de Q-2026-11-09-02, Q-2026-11-10-01 à -06, -08 et Q-2026-11-11-01 : validation du bureau, pas du code.                                                                                                                                                                          |
| Montées de version **majeures**                                                                               | Risque de régression élevé sans valeur fonctionnelle ; traitées comme dette différée (§2.1.1 et §8), jamais comme étape de cette session.                                                                                                                                                 |
| Montées de version **mineures/patch** constatées par l'audit du 2026-11-18 (hors paquets des étapes 50 et 51) | Elles sont réelles mais un `pnpm install` libre en ferait bouger une trentaine d'un coup : le diff du verrou deviendrait inattribuable. Traitées par lots ultérieurs, après l'étape 47 (§8).                                                                                              |
| Migration des traductions vers `svelte-i18n`                                                                  | **Hors périmètre de ce plan.** Le paquet reste conservé ; les dictionnaires typés `fr`/`en`/`br` demeurent le mécanisme utilisé par le site public. Aucune migration de traduction n'est prévue.                                                                                          |
| **Icônes** : installation de `lucide-svelte` ou migration du paquet d'icônes                                  | **Sans objet — déjà satisfait.** `@lucide/svelte` 1.71.0 est installé et utilisé ; `lucide-svelte` est l'ancien nom déprécié (2026-11-10) et n'existe que dans `src/autre/`. Décision client du 2026-11-18 : aucune installation, aucune migration (`docs/questions.md` D-2026-11-18-08). |

#### 2.1.1 Majeures disponibles mais **hors session** (constat du 2026-11-18)

Sept majeures sont publiées et **volontairement différées** : aucune n'apporte de valeur fonctionnelle sur un design figé à 98 %, et chacune entraîne un lot solidaire de paquets. Elles sont consignées ici pour ne pas être « découvertes » en cours de session. À ces sept s'ajoutent les trois déjà différées (Tailwind 4, Zod 4, Svelte 6).

| Paquet                                                             | Verrouillé le 2026-11-18 | Majeure disponible        | Contrainte qui interdit la montée en session                                                                                                               |
| ------------------------------------------------------------------ | ------------------------ | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@sveltejs/kit`                                                    | 2.61.1                   | **3.3.1**                 | peer `svelte ^5.57.1` + `vite ^8.0.12` : entraîne un lot Svelte/Kit/adaptateur, hors périmètre.                                                            |
| `@sveltejs/adapter-cloudflare`                                     | 7.2.10                   | **8.0.3**                 | exige `@sveltejs/kit ^3.0.0-next.0` : **interdite** tant que Kit reste en 2.                                                                               |
| `typescript`                                                       | 6.0.3                    | **7.0.2**                 | portage natif ; ferait bouger `svelte-check` et `typescript-eslint` en pleine session.                                                                     |
| `vitest` (+ `@vitest/browser-playwright`, `vitest-browser-svelte`) | 4.1.7 / 4.1.7 / 2.1.1    | **5.1.1 / 5.1.1 / 3.1.0** | chaîne solidaire ; l'étape 45 repose dessus.                                                                                                               |
| `@cloudflare/workers-types`                                        | 4.20260702.1             | **5.20261118.1**          | rupture de typage Workers, à coupler avec la majeure de l'adaptateur.                                                                                      |
| `prettier-plugin-svelte`                                           | 3.5.2                    | **4.2.0**                 | nouveau contrat de plugin ; réécrirait le formatage de tout le dépôt.                                                                                      |
| `resend`                                                           | 4.8.0                    | **6.38.1**                | majeure sans impact sur notre usage, mais sans valeur fonctionnelle : **différée** (§7.1), le gain de graphe ne justifie pas un diff de verrou en session. |

### 2.2 Table des décisions

| Choix                                                                                                                                    | Raison                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Langage : **TypeScript** (SvelteKit 5, runes uniquement)                                                                                 | Stack figée par `AGENTS.md` ; `$state`, `$derived`, `$effect`, `$props` ; interdits `export let`, `$:`, `on:click`, stores legacy pour l'état local.                                                                                                                                                                                                                                                                                                                              |
| Structure des dossiers : routes SvelteKit par groupes (`(public)/[lang=lang]`, `dashboard`, `auth`, `api`)                               | Arborescence déjà en place et cohérente avec `docs/architecture.md` ; `(public)` porte les pages localisées, `dashboard` l'espace adhérents en français.                                                                                                                                                                                                                                                                                                                          |
| Base de données : **Neon PostgreSQL** + **Drizzle ORM** + `pg` / `drizzle-orm/node-postgres` via **Cloudflare Hyperdrive**               | Décision Q-2026-11-08-01 ; `neon-serverless` est exclu au-dessus d'Hyperdrive. Les lectures privées ne passent jamais par un cache de requêtes partagé.                                                                                                                                                                                                                                                                                                                           |
| Framework : **SvelteKit 2 + adapter-cloudflare**, Better Auth pour l'identité, R2 pour les objets                                        | Stack cible du brief ; Better Auth ne porte que l'identité et la session, jamais le rôle métier.                                                                                                                                                                                                                                                                                                                                                                                  |
| **Surface unique de mutation de l'espace adhérents : `POST /api/member/action`** (`{ action, payload }` → `{ snapshot, result }`)        | Déjà implémentée et utilisée par tous les services client. Une commande = une transaction RLS + retour d'un instantané cohérent ; évite les actions de formulaire dispersées par page.                                                                                                                                                                                                                                                                                            |
| **Instantané serveur (`MemberSnapshot`) comme unique source de vérité côté client**                                                      | La lecture est faite sous RLS dans `buildMemberSnapshot` ; le client n'infère jamais un droit et ne reçoit jamais un identifiant de profil en entrée.                                                                                                                                                                                                                                                                                                                             |
| **Autorisations vérifiées deux fois** : fonctions pures `src/lib/member/permissions.ts` + politiques RLS                                 | Défense en profondeur (`AGENTS.md` §2, `docs/database.md` §2). Masquer un bouton n'est jamais une protection.                                                                                                                                                                                                                                                                                                                                                                     |
| **Rôles lus uniquement dans `profiles.role`** (ENUM `app_role`), statut dans `profiles.account_status`                                   | Règle de sécurité ; testé par les guards.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Contexte RLS : `withUserContext(profileId, cb)` → transaction + `set_config('app.profile_id', ..., true)`                                | Le contexte est local à la transaction et ne fuit pas sur une connexion Hyperdrive réutilisée.                                                                                                                                                                                                                                                                                                                                                                                    |
| Stockage : buckets figés `R2_PUBLIC` / `R2_PRIVATE`, aucun objet privé servi par URL publique, **aucune URL signée**                     | Décision Q-2026-11-08-04 ; les objets privés passent par `GET /api/files/private/...` après guard.                                                                                                                                                                                                                                                                                                                                                                                |
| Images : original stocké dans R2, variantes produites **à la diffusion** par Cloudflare Image Resizing (400×400, 2000×2000)              | Décision Q-2026-11-08-03 ; `sharp` est un binaire natif, inutilisable sur Workers. Aucune conversion WebP côté serveur.                                                                                                                                                                                                                                                                                                                                                           |
| Validation de taille d'image : lecture d'en-tête (paquet pur JS, §7) plutôt qu'un décodeur natif                                         | Les contrôles 15 Mo / 6000×6000 / PDF 20 Mo doivent être faits côté serveur, avant écriture R2.                                                                                                                                                                                                                                                                                                                                                                                   |
| i18n public : dictionnaires typés `fr`/`en`/`br` dans `src/lib/i18n/`                                                                    | Le paquet `svelte-i18n` est conservé dans les dépendances ; les dictionnaires restent le mécanisme utilisé. Le type `Dictionary` vérifie la complétude à la compilation ; locale portée par `[lang=lang]`, repli `fr`. Aucune chaîne localisée en dur dans un composant public ; espace adhérents et authentification en français.                                                                                                                                                |
| **Droit de gestion d'un événement : dérive du pupitre, jamais du créateur**                                                              | Décisions Q-A1/Q-A2/Q-A4 (2026-11-20) : la branche `OR e.created_by = app.current_profile_id()` de `app.can_manage_event` est **retirée**. Un chef ne gère (modifie, supprime) que les événements **mono-pupitre** d'un pupitre qu'il dirige ; perdre le statut de chef fait perdre le droit.                                                                                                                                                                                     |
| **Création d'événement : fonction SQL `SECURITY DEFINER` `app.create_event(..., p_pupitre_ids uuid[])`**                                 | `events_insert` puis `event_pupitres_insert` ne peuvent plus fonctionner séparément sans la branche créateur. La fonction insère l'événement **et** ses pupitres dans la même transaction (`search_path` fixé, `REVOKE PUBLIC`, `GRANT EXECUTE` à `bagad_app`) ; `events_insert` est réservé à la secrétaire et à l'admin. Chef : exactement 1 pupitre qu'il dirige et `visibility = 'interne'` ; secrétaire/admin : 0 à N pupitres et toutes visibilités (0 = événement global). |
| **Présences nominatives tranchées en base et côté backend**                                                                              | Q-A3 (2026-11-20) : un chef ne lit les présences nominatives que pour les événements **mono-pupitre de son pupitre** ; multi-pupitres et sans pupitre : secrétaire/admin seulement. Corrigé dans `app.can_view_presence` / `event_responses_select` **et** dans `src/lib/member/permissions.ts` (le `.some(...)` actuel accorde trop).                                                                                                                                            |
| **Tables Better Auth hors RLS : risque accepté et documenté**                                                                            | Q-A6 (2026-11-20) : `user`, `session`, `account`, `verification` restent hors RLS, **sans** rôle `bagad_auth`. Conditions opposables écrites en §9.6 (connexion `bagad_app` serveur uniquement, aucune connexion Neon depuis le navigateur, identifiants jamais exposés, sessions/comptes/jetons jamais renvoyés par une API, tables métier toujours sous RLS).                                                                                                                   |
| Migrations : **`0006_rls_hardening` puis `0007_storage_quota_functions`**, additives, jamais de réécriture de `0000`–`0005`              | Q-A7 (2026-11-20). `production` n'est touchée qu'après validation explicite, toujours après `test`.                                                                                                                                                                                                                                                                                                                                                                               |
| Locale : **segment `[lang=lang]` uniquement**, repli `fr`, **aucune détection navigateur**, aucun cookie de langue                       | Décision d'architecture §2.3.1 : la même URL doit produire le même HTML au serveur et dans le navigateur. `getLocaleFromNavigator` / `Accept-Language` feraient diverger le rendu SSR (Cloudflare Workers) et l'hydratation → flash de langue, contenu indexé dans une langue et affiché dans une autre, `hreflang` faux.                                                                                                                                                         |
| Icônes : **`@lucide/svelte` 1.71.0 conservé, `lucide-svelte` non installé**                                                              | État déjà conforme : le bon paquet est installé et importé, l'ancien nom est déprécié depuis le 2026-11-10 et ne subsiste que dans `src/autre/` (maquette hors build). Décision client du 2026-11-18 : aucune installation, aucune migration.                                                                                                                                                                                                                                     |
| Notifications : OneSignal appelé **uniquement côté serveur** via `fetch`, audience résolue en base                                       | Aucun paquet nécessaire ; la clé REST ne quitte jamais le serveur ; un `playerId` client n'est jamais accepté.                                                                                                                                                                                                                                                                                                                                                                    |
| Tests : **Vitest** (`npm run test`), tests d'autorisation et de RLS en base de test                                                      | Chaîne déjà installée (`vitest`, Playwright) ; les fichiers vides existent et doivent être remplis.                                                                                                                                                                                                                                                                                                                                                                               |
| Packages : **aucune installation par les développeurs** ; l'architecte propose, le mainteneur vérifie et installe, le client valide (§7) | Gouvernance `AGENTS.md` §5 et « Gouvernance des packages ». Les **seules** installations de la session sont portées par les étapes 50 et 51, exécutées par le mainteneur, avec diff de verrou contrôlé.                                                                                                                                                                                                                                                                           |
| Migrations : **additives uniquement**, `drizzle/` + `drizzle/meta/`, jamais de modification d'une migration appliquée                    | Règle absolue ; les colonnes éditoriales de l'article (Q-2026-11-17-04, option A tranchée le 2026-11-18) suivent ce chemin.                                                                                                                                                                                                                                                                                                                                                       |
| Animations                                                                                                                               | Transitions CSS/Svelte existantes ; respecter `prefers-reduced-motion` et éviter toute dépendance d'animation supplémentaire.                                                                                                                                                                                                                                                                                                                                                     |
| Photo de profil : **palette 1–12 conservée, photo réelle en fin de session seulement**                                                   | Q-2026-11-17-03 en deux temps : l'étape 43 ne touche à aucun écran, l'étape 49 branche le téléversement une fois R2 opérationnel, avec repli palette quand `avatarUrl` est vide.                                                                                                                                                                                                                                                                                                  |
| Déploiement : Preview = Hyperdrive `bagad-dev` → Neon `test` ; Production = `bagad-prod` → Neon `production`                             | Décisions Q-2026-11-14-01 ; secrets séparés par environnement, `.env` local limité au développement.                                                                                                                                                                                                                                                                                                                                                                              |
| ORM et migrations : **`drizzle-orm` 0.45.4 + `drizzle-kit` 0.31.11** (montée préalable, étape 50)                                        | Ce sont les versions exigées par les peers de `better-auth` 1.7 (`drizzle-orm ^0.45.2`, `drizzle-kit >=0.31.4`) ; l'adaptateur utilisé dans `src/lib/server/auth.ts` est précisément celui couvert par ce peer. Les peers sont `optional`, donc l'écart était **silencieux** : le corriger est un préalable, pas un confort (audit du 2026-11-18, §1).                                                                                                                            |
| `@better-auth/infra` : **retiré** de `package.json` (étape 51)                                                                           | Aucun import dans `src/`, `scripts/`, `tests/`, `.github/` ; c'est la **seule** source du peer `zod >=4.1.12` non satisfait. Le retirer fait maigrir le graphe sans toucher une ligne de code. Le `zod` 4 transitif reste présent (via `better-call`) : il reste neutralisé par `ssr.noExternal`, **sans aucun `override`**.                                                                                                                                                      |
| `image-size` : **2.1.0 exact**, import de la racine uniquement (étape 51)                                                                | Seule API compatible Workers : la racine ne charge aucun module Node, contrairement au sous-chemin `image-size/fromFile` qui est interdit. Version épinglée pour que la compatibilité Workers ne dérive pas silencieusement.                                                                                                                                                                                                                                                      |
| `resend` : **4.8.0 conservé**, majeure 6 **différée**                                                                                    | `emails.send({ from, to, subject, html, text, replyTo })` est identique en 4 et 6 ; le seul gain (retrait de React du graphe) ne vaut pas une majeure en session. Reporté avec les sept majeures du §2.1.1.                                                                                                                                                                                                                                                                       |

### 2.3 Lots backend / frontend et points de jonction

Le backend ne touche pas aux composants ; le frontend ne construit jamais une clé R2, un rôle ou une permission. Les points de jonction sont contractuels (voir `equipe/CONTRAT_API.md`).

| #      | Jonction            | Backend fournit                                                                                                                         | Frontend consomme                                                                              | Interdit                                                                                           |
| ------ | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **J1** | Instantané adhérent | `GET /api/member` → `{ snapshot }` ; `POST /api/member/action` → `{ snapshot, result }`                                                 | Le store applique le snapshot reçu                                                             | Recalculer un droit, envoyer `profileId` comme acteur                                              |
| **J2** | Chargements publics | Objets de page de forme figée (`PublicAgendaEvent`, `PublicArticle`, `PublicAlbum`, `PublicPhoto`)                                      | Composants inchangés                                                                           | Changer la forme sans modifier le contrat                                                          |
| **J3** | Fichiers            | URLs `avatarUrl`, `downloadUrl` construites côté serveur                                                                                | Affichage et téléchargement par ces URLs                                                       | Composer une clé R2 ou une URL `r2.dev` côté client                                                |
| **J4** | Téléversements      | `POST /api/member/upload` (multipart) → `{ snapshot, result }`                                                                          | Envoi du `FormData`, application du snapshot                                                   | Envoyer un chemin de stockage ou une taille déclarée                                               |
| **J5** | Erreurs             | Codes stables (`forbidden`, `event_locked`, `quota_exceeded`, …) + statut HTTP                                                          | Traduction en messages d'interface                                                             | Afficher un message brut du serveur                                                                |
| **J6** | i18n                | Aucun texte localisé renvoyé par le serveur (sauf e-mails et quelques libellés serveur explicites) ; `+layout.server.ts` renvoie `lang` | Tous les libellés publics viennent des dictionnaires typés `src/lib/i18n/` via `getDict(lang)` | Chaîne française en dur dans un composant public ; détection de langue côté client                 |
| **J7** | SEO                 | Loads exposent les données nécessaires (slug, date, `lang`) ; `lang` est déjà renvoyé par `+layout.server.ts`                           | `sitemap.xml` et métadonnées générés depuis ces données, `<svelte:head>` par page              | Sitemap listant une page privée ou un brouillon ; `hreflang` calculé depuis autre chose que `lang` |

### 2.3.1 i18n : dictionnaires typés conservés

Les points suivants décrivent le mécanisme de traduction actuellement utilisé. Le paquet `svelte-i18n` est conservé dans les dépendances; aucune migration des composants vers ce paquet n'est prévue dans ce plan.

| Point                          | Décision                                                                                         | Conséquence opposable                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| **Mécanisme utilisé**          | **Dictionnaires typés** (`src/lib/i18n/fr.ts`, `en.ts`, `br.ts`, `types.ts`)                     | Le paquet `svelte-i18n` reste dans les dépendances; aucune migration de traduction n'est prévue ici               |
| **Type de référence**          | Le type `Dictionary` (`types.ts`) décrit la forme de `fr` et type `en`/`br`                      | La complétude `fr`/`en`/`br` reste garantie à la compilation : une clé oubliée dans `en.ts` casse `npm run check` |
| **Accès**                      | `getDict(lang)` + prop `t: Dictionary` dans les composants publics                               | Aucune chaîne localisée en dur ; aucune détection navigateur                                                      |
| **Source de la locale**        | **Segment de route `[lang=lang]`** (`src/params/lang.ts`), repli **`fr`**                        | Une seule URL par langue, partageable, indexable ; `canonical` et `hreflang` calculables sans ambiguïté           |
| **Détection navigateur**       | **Interdite** (`getLocaleFromNavigator`, `Accept-Language`, cookie de langue)                    | SSR sur Workers et hydratation rendent **la même langue pour la même URL**                                        |
| **`%lang%` de `src/app.html`** | **Conservé tel quel** (`transformPageChunk` dans `hooks.server.ts`)                              | Le `lang` est présent dans le HTML brut, avant hydratation                                                        |

## 3. Étapes backend (dev-backend)

### Étape 36 : Schéma Drizzle et migrations initiales

- **Livrable** : `drizzle/0000_initial.sql` + `drizzle/meta/0000_snapshot.json` (schéma complet : tables, ENUMs, FK, index, RLS de base)
- **Testable** : `drizzle-kit generate` produit la migration ; `drizzle-kit migrate` sur Neon `test` applique sans erreur
- **Dépend de** : Rien

### Étape 37 : Better Auth — configuration, hooks, adaptateur Drizzle

- **Livrable** : `src/lib/server/auth.ts`, `src/hooks.server.ts`, tables Better Auth créées
- **Testable** : Connexion locale → Neon `test` ; inscription/connexion manuelle fonctionnelle
- **Dépend de** : Étape 36

### Étape 38 : Données publiques sur Neon — agenda, articles, albums, site

- **Livrable** : Migrations additives pour colonnes éditoriales articles (`category`, `image_url`, `image_alt`) ; `src/lib/data/agenda.ts`, `articles.ts`, `site.ts` lisent Neon (`visibility = 'public'`, `is_published = true`) ; loaders publics alignés
- **Testable** : Page d'accueil, agenda public, articles, médias affichent les données Neon ; modification admin → visible publiquement
- **Dépend de** : Étape 36

### Étape 39 : Invitations — création, envoi, acceptation, activation

- **Livrable** : `invitations` + `invitation_pupitres` ; TTL **1 h** (brief §3) ; jeton empreinté SHA-256 ; e-mail Resend ; activation manuelle secrétariat/admin ; renvoi invalide l'ancien
- **Testable** : Invitation envoyée → lien valide 1 h → mot de passe défini → compte `pending` → activation admin → `active` → connexion OK
- **Dépend de** : Étape 37 ; Q-2026-11-08-06 (mécanisme Better Auth)

### Étape 40 : Uploads R2 — documents PDF (chef/secrétaire/admin)

- **Livrable** : `POST /api/member/upload` (`kind = "document"`) ; réservation quota → upload `bagad-private/documents/{id}/{uuid}.pdf` → confirmation quota ; `DocumentSummary` avec `downloadUrl` ; guarda pupitre
- **Testable** : Chef dépose PDF pour son pupitre → téléchargeable par membres ; quota mis à jour ; refus si > 20 Mo ou non-PDF
- **Dépend de** : Étape 36 (quota), bindings R2 actifs (Q-2026-11-30-01 : `wrangler.local.jsonc` pour local/test)

### Étape 41 : Uploads R2 — photos d'album (secrétaire/admin)

- **Livrable** : `POST /api/member/upload` (`kind = "albumPhoto"`) ; validation 15 Mo / 6000×6000 / JPG/PNG/WebP → WebP ≤ 2000×2000 q82, métadonnées strippées ; `bagad-public/albums/{albumId}/` ou `bagad-private/albums/` selon `isPublic` ; Image Resizing pour variantes
- **Testable** : Upload image → objet R2 + ligne `media` ; variantes 400×400 et 2000×2000 accessibles ; quota mis à jour
- **Dépend de** : Étape 40

### Étape 42 : Uploads R2 — photo de profil (membre, étape 49)

- **Livrable** : `POST /api/member/upload` (`kind = "avatar"`) + `profile.avatar.remove` ; clé `private/profiles/{profileId}/avatar.{ext}` ; repli palette si `avatarUrl` null ; quota
- **Testable** : Membre upload → photo servie via `/api/files/private/...` ; suppression → palette réaffichée ; quota mis à jour
- **Dépend de** : Étape 41 ; Q-2026-11-17-03 (palette d'abord)

### Étape 43 : Notifications OneSignal — envoi réel, abonnements, journal

- **Livrable** : `sendPushNotification` côté serveur (fetch OneSignal REST, clé serveur) ; `resolveAudience` (rôle + pupitres) ; `push_subscriptions` (enregistrement/suppression client → serveur) ; `notification_log` ; préférences respectées
- **Testable** : Secrétaire envoie → membres ciblés reçoivent push ; chef envoie → son pupitre ; admin → global ; journal rempli ; échecs OneSignal tracés
- **Dépend de** : Étape 36 (schéma `push_subscriptions`), secrets OneSignal serveur

### Étape 44 : Suppression de compte — demande, traitement admin, anonymisation

- **Livrable** : `POST /dashboard/profil?/requestDeletion` → `account_status = 'suspended'` + `account_deletion_requests` ; admin traite → suppression données personnelles, avatar, pupitres ; `event_responses.profile_id = NULL` ; clôture + notification
- **Testable** : Membre demande → compte suspendu immédiatement ; admin valide → données supprimées/anonymisées ; réponses conservées sans `profile_id`
- **Dépend de** : Étape 36 (table `account_deletion_requests`), Q-2026-11-06-03 (processus)

### Étape 45 : Routes publiques — nettoyage, sitemap, accessibilité, mobile

- **Livrable** : Suppression `src/routes/public/` (vestige) ; `sitemap.xml` génère URLs publiques réelles + variants `fr/en/br` ; `robots.txt` exclut `/dashboard`, `/auth`, `/api` ; corrections overflow nav desktop (Q-2026-11-10-10) ; `prefers-reduced-motion` ; focus visible ; labels/contrastes
- **Testable** : `pnpm run build` sans route `public/` ; sitemap XML valide avec URLs canoniques ; Lighthouse accessibilité ≥ 90 ; pas de scroll horizontal 1024–1380 px
- **Dépend de** : Étape 38 (données publiques réelles)

### Étape 46 : Mise en production — Hyperdrive `bagad-prod`, Neon `production`, secrets

- **Livrable** : Configuration Cloudflare Production (Hyperdrive `bagad-prod` → Neon `production`, secrets Resend/Turnstile/OneSignal/R2) ; déploiement Pages branche `production` ; vérification guards/RLS sur `production`
- **Testable** : Site accessible sur domaine production ; espace adhérents fonctionnel ; RLS efficace ; logs sans erreur critique
- **Dépend de** : Étapes 36–45 ; **Q-2026-11-30-01** : déploiement V1 avec ou sans R2 activé en production (arbitrage client requis)

### Étape 47 : Assainissement dépendances (Dependabot, verrou)

- **Livrable** : `pnpm audit` → 0 critique/élevé ; `pnpm update --latest` par lots (mineures/patch) après étape 46 ; `pnpm-lock.yaml` propre ; `package-lock.json` absent
- **Testable** : `pnpm audit` vert ; `pnpm install --frozen-lockfile` reproductible
- **Dépend de** : Étape 46

### Étape 48 : Vague 0 — alignement `drizzle-orm`/`drizzle-kit` sur peers `better-auth` 1.7

- **Livrable** : `drizzle-orm` 0.45.4, `drizzle-kit` 0.31.11 ; adaptateur Better Auth compatible ; `db.execute` inchangé ; `better-auth` ~1.7.18
- **Testable** : `pnpm install --frozen-lockfile` OK ; `npm run check` 0 erreur ; adaptateur charge sans avertissement peer
- **Dépend de** : Rien (préalable bloquant, exécuté par le mainteneur)

### Étape 49 : Retrait `@better-auth/infra` ; `image-size` 2.1.0 exact

- **Livrable** : `@better-auth/infra` retiré de `package.json` ; `image-size` 2.1.0 (import racine uniquement) ; `zod` 4 transitif neutralisé par `ssr.noExternal`
- **Testable** : `pnpm install --frozen-lockfile` OK ; aucun import `@better-auth/infra` dans `src/` ; `image-size` charge sans module Node
- **Dépend de** : Étape 48 (exécutée par le mainteneur)

### Étape 50 : Migration `0006_rls_hardening` — lot événements (C1–C4, Q-A1/A2/A4)

- **Livrable** : `drizzle/0006_rls_hardening.sql` — retrait branche `created_by` de `can_manage_event` ; `events_insert` réservé secrétariat/admin ; `app.create_event(..., p_pupitre_ids uuid[])` SECURITY DEFINER (chef : 1 pupitre dirigé + `visibility = 'interne'` ; secrétariat/admin : 0–N pupitres, toutes visibilités) ; `events_update` bornée (`USING` + `WITH CHECK` + trigger) ; `events_delete` mono-pupitre dirigé uniquement
- **Testable** : Matrice SQL par rôle (étape 54) : création chef `interne`+1 pupitre acceptée, autres refusées ; update/delete bornés
- **Dépend de** : Q-A1 à Q-A4 (décisions client 2026-11-20) ; **corrections E01/M02 de `equipe/SECURITE.md` appliquées AVANT l'étape 54** (rôle dans `can_view_presence`, `p_location` dans `create_event`)

### Étape 51 : Migration `0006_rls_hardening` — lot présences/annuaire/hygiène (C5, C6, C8, P8)

- **Livrable** : (même migration `0006`) `can_view_presence` : chef mono-pupitre uniquement + **contrôle rôle `chef_pupitre`** (E01) ; `event_responses_select` alignée ; `app.member_directory` sans `is_chef`, avec `bureau_title` ; `REVOKE DELETE invitations` ; `DROP TABLE playing_with_neon` ; instantanés `drizzle/meta/0006_snapshot.json` + `0005`
- **Testable** : Matrice 48/48 : présence nominative chef mono-pupitre OK, multi-pupitres refusé ; annuaire sans `isChef` ni données privées
- **Dépend de** : Étape 50 (migration unique)

### Étape 52 : Application `0006` sur Neon `test` + matrice SQL par rôle

- **Livrable** : `drizzle-kit migrate` sur `test` ; 48 assertions par rôle (création, lecture, update, delete événements ; présences ; annuaire ; invitations ; quota)
- **Testable** : Journal migration + 48/48 assertions conformes ; `production` non touchée
- **Dépend de** : Étapes 50–51 (E01/M02 corrigés dans `0006` avant application)

### Étape 53 : Alignement backend — `commands.ts`, `permissions.ts`, `snapshot.ts`

- **Livrable** : `event.create` → `app.create_event(...)` pour tous rôles ; `permissions.ts` : `pupitreIds.length === 1 && isChefOf(...)` ; `snapshot.ts` : `isChef` masqué (sauf profil courant + sec/admin pour écran admin pupitres) ; `storage.ts` → `0008` fonctions quota
- **Testable** : `npm run check` 0 erreur ; `npm run build` OK ; **écart connu** : `snapshot.ts:155,164,210` transmet `isChef` réel pour sec/admin (arbitrage client au point de contrôle 2)
- **Dépend de** : Étape 52

### Étape 54 : Migration `0008_storage_quota_functions`

- **Livrable** : `drizzle/0008_storage_quota_functions.sql` — `reserve_storage_bytes`, `finalize_storage_upload` (3 args : réservé, réel, bucket), `release_storage_bytes` ; SECURITY DEFINER, `search_path`, `REVOKE PUBLIC`, `GRANT bagad_app` ; retour `TABLE(ok, pub, priv, res, quota, alert_at, block_at)`
- **Testable** : Preuves SQL P1-T8 (seuil, réservation, bucket invalide, compteur absent, libération) ; 9 migrations sur `test`
- **Dépend de** : Q-2026-11-08-02 (modèle quota)

### Étape 55 : Matrice de tests automatisée par rôle + revue croisée

- **Livrable** : `tests/member-queries.test.ts` (clés DTO, comptage requêtes, refus rôle, contexte RLS, absence snapshot) ; `tests/i18n.test.ts` (parité clés `fr`/`en`/`br` — intégrée étape 45) ; `tests/invitation.test.ts` (parcours invitation 1 h, usage unique, adresse concordante, révocation — intégrée étape 39) ; attribution Testeur (décision Chef Q-2026-11-25-02)
- **Testable** : `npm run test` vert ; couverture critères étape 55 (pas d'assertions triviales)
- **Dépend de** : Étapes 53–54 ; décision Chef sur `tests/**` (Q-2026-11-25-02)

### Étape 56 : Chargement ciblé — infrastructure requêtes (B1–B2)

- **Livrable** : `queries/common.ts` (guards, `runQuery`) ; `queries/shell.ts` (`getMemberShell`) ; `queries/agenda.ts` (`listAgendaEvents`) ; `queries/events.ts` (`getEventDetail`, `getEventForEdit`, `getPageContext`) ; types DTO `SessionProfile`, `MemberShell`, `MemberPageEnvelope`, `PageSection`, `MemberEventPageItem`, `AgendaPageData`, `EventDetailPageData`, `EventFormPageData`, `EventPageContext`, `DirectoryProfile`
- **Testable** : Compilation TypeScript OK ; fonctions exportées typées
- **Dépend de** : Étape 53 (alignement backend)

### Étape 57 : Chargement ciblé — requêtes annuaire, pupitre, documents, notifications (B3–B4)

- **Livrable** : `queries/errors.ts` (`MemberQueryError`) ; `queries/directory.ts` (`listDirectoryProfiles`) ; `queries/pupitre.ts` (`getPupitrePage`) ; `queries/documents.ts` (`listDocumentsPage`) ; `queries/notifications.ts` (`listNotificationsPage`)
- **Testable** : Compilation OK ; DTO conformes §3.1 `equipe/CONTRAT_API.md`
- **Dépend de** : Étape 56

### Étape 58 : Chargement ciblé — requêtes articles, média, invitations, settings, admin (B5)

- **Livrable** : `queries/articles.ts`, `queries/media.ts`, `queries/invitations.ts`, `queries/settings.ts`, `queries/adminMembers.ts`, `queries/adminOverview.ts`
- **Testable** : Compilation OK ; DTO conformes
- **Dépend de** : Étape 57

### Étape 59 : Chargement ciblé — profil, contexte minRole (B6)

- **Livrable** : `queries/profile.ts` (`getProfilePage`) ; `queries/context.ts` (`getPageContext` avec `minRole`)
- **Testable** : Compilation OK
- **Dépend de** : Étape 58

### Étape 60 : Frontend — store par sections, layout socle (F2)

- **Livrable** : `store.svelte.ts` (`MemberStore` par sections, `applyShell`/`applyPage`/`clearPage`, `invalidateAll`) ; `+layout.server.ts` réduit au socle (`getMemberShell`) ; `+layout.svelte` migré sur `memberShell`
- **Testable** : Navigation dashboard sans rechargement complet ; `console.log` store montre sections chargées à la demande
- **Dépend de** : Étapes 56–59

### Étape 61 : Frontend — routes agenda (F3)

- **Livrable** : 6 routes `dashboard/agenda` adaptées (`+page.server.ts` → queries ciblées) ; `queries/overview.ts` créé
- **Testable** : Agenda, détail, création, édition chargent DTO ciblés ; `myResponse`/`responseSummary` consommés
- **Dépend de** : Étape 60

### Étape 62 : Frontend — routes pupitre, documents, membres (F4)

- **Livrable** : 6 routes `dashboard/pupitre*`, `dashboard/documents`, `dashboard/membres` adaptées
- **Testable** : Pages chargent DTO ciblés ; `isChef` seulement dans projections autorisées
- **Dépend de** : Étape 60

### Étape 63 : Frontend — routes notifications, profil, sécurité (F5)

- **Livrable** : 3 routes `dashboard/notifications`, `dashboard/profil`, `dashboard/securite` adaptées
- **Testable** : Pages chargent DTO ciblés ; boîte notifications sans dépendance `member.profiles` global
- **Dépend de** : Étape 60

### Étape 64 : Frontend — routes administration (F6)

- **Livrable** : 7 routes `dashboard/admin*` adaptées (agenda, membres, invitations, articles, notifications, média, settings)
- **Testable** : Pages chargent DTO ciblés ; `AdminOverviewPage` consomme `counts`/`storage` du DTO, pas sections manquantes
- **Dépend de** : Étape 60

### Étape 65 : Frontend — suppression snapshot, mutation sans instantané (F7)

- **Livrable** : `GET /api/member` supprimé ; `POST /api/member/action` retourne `{ success, data: CommandResult }` sans snapshot ; `runMemberCommand` sans lecture globale ; `grep MemberSnapshot` → 0 occurrence
- **Testable** : `npm run check` 0 erreur ; `npm run build` OK ; aucun import `MemberSnapshot` dans `src/`
- **Dépend de** : Étape 60

### Étape 66 : Backend — suppression `snapshot.ts`, nettoyage (B7)

- **Livrable** : `snapshot.ts` supprimé ; interface `MemberSnapshot` retirée de `types.ts` ; `README.md` nettoyé ; `grep` → 0 occurrence
- **Testable** : `npm run check` 0 erreur ; `npm run build` OK
- **Dépend de** : Étape 65

### Étape 67 : Correction agrégats `tx.execute()` → `.rows` (2026-11-28)

- **Livrable** : `overview.ts`, `agenda.ts`, `events.ts` parcourent `.rows` du résultat Drizzle `node-postgres`
- **Testable** : `pnpm run check` 0 erreur ; `pnpm run build` OK ; 500 `/dashboard` corrigé statiquement
- **Dépend de** : Étapes 56–66

### Étape 68 : Test DTO, comptages, refus rôle (étape 73 du plan initial — renumérotée 68)

- **Livrable** : `tests/member-queries.test.ts` complet (clés DTO réelles, comptage requêtes par page, refus de rôle effectifs, contexte RLS vérifié, absence snapshot prouvée) ; `tests/i18n.test.ts` (parité `fr`/`en`/`br`) ; `tests/invitation.test.ts` (parcours 1 h)
- **Testable** : `npm run test` vert ; aucune assertion triviale (`expect(true).toBe(true)`) ; couverture critères §10 étape 73
- **Dépend de** : Étapes 56–67 ; attribution Testeur (décision Chef Q-2026-11-25-02)

---

## 4. Règle de verrouillage des dépendances (2026-11-18)

Aucune montée de version mineure/patch n'est installée par les développeurs. Le mainteneur exécute les mises à jour **par lots distincts** après l'étape 47, chaque lot produisant un `pnpm-lock.yaml` committable et une entrée `docs/mises-a-jour.md`. Les majeures du §2.1.1 restent différées indéfiniment. Le verrou `pnpm-lock.yaml` est la seule référence ; `package-lock.json` ne doit jamais réapparaître.

---

## 5. Packages (table de gouvernance)

| Package                    | Usage                  | Raison                                                                      | Alternative        | Statut                      |
| -------------------------- | ---------------------- | --------------------------------------------------------------------------- | ------------------ | --------------------------- |
| `@sveltejs/kit`            | Framework              | SvelteKit 2.61.1 (majeure 3 différée)                                       | —                  | Verrouillé 2.61.1           |
| `@sveltejs/adapter-cloudflare` | Déploiement          | 7.2.10 (majeure 8 requiert Kit 3)                                           | —                  | Verrouillé 7.2.10           |
| `better-auth`              | Authentification       | 1.7.x (peer Drizzle ^0.45.2)                                                | —                  | ~1.7.18                     |
| `drizzle-orm`              | ORM                    | 0.45.4 (peer Better Auth)                                                   | —                  | **0.45.4 (étape 48)**       |
| `drizzle-kit`              | Migrations             | 0.31.11 (peer Better Auth)                                                  | —                  | **0.31.11 (étape 48)**      |
| `pg` + `drizzle-orm/node-postgres` | Driver DB        | Hyperdrive + Neon (décision Q-2026-11-08-01)                                | `neon-serverless`  | Installé                    |
| `@lucide/svelte`           | Icônes                 | 1.71.0 installé, utilisé ; `lucide-svelte` déprécié                         | —                  | **Installé, conservé**      |
| `svelte-i18n`              | i18n (inactif)         | Conservé dans deps ; dictionnaires typés `fr`/`en`/`br` restent le mécanisme | —                  | **Conservé, non câblé**     |
| `resend`                   | E-mails                | 4.8.0 (majeure 6 différée)                                                  | —                  | 4.8.0                       |
| `image-size`               | Validation images      | 2.1.0 exact (import racine, compatible Workers)                             | `sharp` (natif)    | **2.1.0 exact (étape 49)**  |
| `leaflet`                  | Carte contact          | Confirmé par mainteneur                                                     | —                  | Installé                    |
| `zod`                      | Validation             | 3.x via `better-call` ; 4 transitif neutralisé                              | —                  | Transitif, non direct       |
| `@better-auth/infra`       | —                      | **Retiré** (seule source peer `zod` >=4.1.12 non satisfait)                 | —                  | **Retiré (étape 49)**       |
| `@vitest/browser-playwright` | Tests E2E           | Chaîne solidaire Vitest 4 (majeure 5 différée)                              | —                  | Verrouillé 4.1.7            |
| `@cloudflare/workers-types` | Types Workers        | 4.20260702.1 (majeure 5 couplée à adaptateur)                               | —                  | Verrouillé                  |
| `prettier-plugin-svelte`   | Formatage              | 3.5.2 (majeure 4 différée)                                                  | —                  | Verrouillé                  |
| `sharp`                    | —                      | **Interdit** (binaire natif, inutilisable sur Workers)                      | `image-size` + Image Resizing | **Non installé**     |

---

## 6. Étapes frontend (dev-frontend)

> Les étapes frontend 36 à 47 correspondent aux livrables publics et d'authentification de l'annexe A (étapes 1 à 35). Elles sont **réalisées** pour l'essentiel (design figé à 98 %) ; les correctifs restants sont couverts par les étapes 45 (nettoyage routes publiques, sitemap, accessibilité) et les étapes 60–67 (chargement ciblé, déjà livrées). Voir l'annexe A pour l'historique détaillé.

---

## 7. Migrations — calendrier et règles

| #    | Nom                                                    | Branche | Statut           | Règle                           |
| ---- | ------------------------------------------------------ | ------- | ---------------- | ------------------------------- |
| 0000 | `handy_alex_wilder` (schéma initial)                   | test    | Appliquée        | Additive, jamais modifiée       |
| 0001 | `backend_member_model`                                 | test    | Appliquée        | Additive, jamais modifiée       |
| 0002 | `rls_policies`                                         | test    | Appliquée        | Additive, jamais modifiée       |
| 0003 | `auth_profile_lookup`                                  | test    | Appliquée        | Additive, jamais modifiée       |
| 0004 | (non utilisée / réservée)                              | —       | —                | —                               |
| 0005 | `bureau_title`                                         | test    | Appliquée        | Additive, jamais modifiée       |
| 0006 | `rls_hardening` (événements + présences + annuaire)    | test    | **Appliquée**    | Additive, **E01/M02 corrigés**  |
| 0007 | `events_delete_policy_fix`                             | test    | **Appliquée**    | Additive, corrige `events_delete` via `can_manage_event` |
| 0008 | `storage_quota_functions`                              | test    | **Appliquée**    | Additive, 3 fonctions quota     |
| 0009 | `unique_chef_per_pupitre` (A-17)                       | test    | **PLANIFIÉE**    | Additive, index unique partiel  |
| 0010 | `storage_usage_singleton` (A-18)                       | test    | **PLANIFIÉE**    | Additive, clé constante + contrainte |
| 0011 | `articles_editorial_columns` (catégorie, image, alt)   | test    | **PLANIFIÉE**    | Additive, 3 colonnes nullables  |
| 0012 | `media_album_caption_sort_date` (légendes, ordre, date) | test   | **PLANIFIÉE**    | Additive, colonnes manquantes   |

**Rappel absolu** : une migration appliquée n'est **jamais** modifiée. Toute correction passe par une nouvelle migration additive. `production` n'est touchée qu'après validation explicite du client, toujours après `test`.

---

## 8. Majeures différées et dette de verrouillage

### 8.1 Majeures hors session (rappel §2.1.1)

| Paquet                          | Actuel | Majeure | Pourquoi différée                                                           |
| ------------------------------- | ------ | ------- | --------------------------------------------------------------------------- |
| `@sveltejs/kit`                 | 2.61.1 | 3.3.1   | Lot Svelte/Kit/adaptateur, hors périmètre design figé                       |
| `@sveltejs/adapter-cloudflare`  | 7.2.10 | 8.0.3   | Exige Kit 3                                                                 |
| `typescript`                    | 6.0.3  | 7.0.2   | Portage natif, ferait bouger `svelte-check`/`typescript-eslint`             |
| `vitest` (+ navigateur)         | 4.1.7  | 5.1.1   | Chaîne solidaire, étape 45/68 repose dessus                                 |
| `@cloudflare/workers-types`     | 4.20260702.1 | 5.20261118.1 | Rupture typage Workers, couplée à adaptateur majeure                    |
| `prettier-plugin-svelte`        | 3.5.2  | 4.2.0   | Réécrirait formatage tout le dépôt                                          |
| `resend`                        | 4.8.0  | 6.38.1  | Sans valeur fonctionnelle, gain graphe seulement                            |
| **Déjà différées** : `tailwindcss` 3 → 4, `zod` 3 → 4, `svelte` 5 → 6               |        |         |                                                                             |

### 8.2 Défauts de verrouillage constatés (audit 2026-11-18, contre-vérification itération 3)

1. `db.execute` a une signature identique en 0.39.3 et 0.45.4 — fausse alerte initiale.
2. Le diff du verrou dépassera `drizzle-orm`/`drizzle-kit` : `drizzle-kit` 0.31.11 abandonne `gel`/`esbuild-register`, ajoute `esbuild ^0.25.4` + `tsx`, réécrit les peers de `vite`.
3. Le `specifier` de l'importateur `better-auth` doit passer de `^1.0.0` à `~1.7.18`, sinon `pnpm install --frozen-lockfile` échoue en `ERR_PNPM_OUTDATED_LOCKFILE`.
4. Piège `drizzle/meta/` : 6 entrées de journal pour 5 instantanés (`0005_bureau_title.sql` sans snapshot) → diff préexistant possible lors de la génération d'essai.

### 8.3 Règle de tri pour `drizzle/meta/` (correctif itération 4)

Avant toute génération d'essai : trier `_journal.json` par `idx` croissant ; ne conserver qu'un instantané par `idx` (le dernier) ; vérifier `git status drizzle/` ensuite.

---

## 9. Audit RLS du 2026-11-20 — décisions Q-A1 à Q-A9 et questions ouvertes

### 9.1 Décisions client appliquées (Q-A1 à Q-A9)

| Décision | Sujet                                             | Effet sur le code / la base                                                                            |
| -------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Q-A1     | Branche `created_by` dans `can_manage_event`      | **Retirée** — droit dérivé du pupitre uniquement (`profile_pupitres.is_chef`)                          |
| Q-A2     | Création événement par chef                       | **Atomique** via `app.create_event(..., p_pupitre_ids uuid[])` ; **visibilité `interne` imposée**, exactement 1 pupitre dirigé |
| Q-A3     | Présences nominatives                             | **Chef mono-pupitre seulement** ; multi-pupitres/global → secrétariat/admin (base + backend)           |
| Q-A4     | Suppression par chef                              | **Autorisée** mono-pupitre de son pupitre ; multi-pupitres/global → secrétariat/admin                  |
| Q-A5     | `is_chef` dans annuaire                           | **Retiré** de `app.member_directory` ; strictement interne                                             |
| Q-A6     | Tables Better Auth hors RLS                       | **Accepté et documenté** (conditions §9.6) ; pas de rôle `bagad_auth`                                  |
| Q-A7     | Ordre migrations                                  | **`0006_rls_hardening` puis `0007_storage_quota_functions`** ; additives                               |
| Q-A8     | Table `playing_with_neon`                         | **Supprimée** par migration                                                                            |
| Q-A9     | Contexte RLS                                      | **`app.profile_id` partout** ; `app.current_user_id` / `app.user_id` interdits ; `AGENTS.md` + `database.md` corrigés |

### 9.2 Constats de l'audit de sécurité sur `0006` (`equipe/SECURITE.md`)

| ID          | Constat                                                                 | Gravité | État                                      |
| ----------- | ----------------------------------------------------------------------- | ------- | ----------------------------------------- |
| SEC-RLS-E01 | `can_view_presence` sans contrôle rôle `chef_pupitre`                   | Élevé   | **À corriger dans `0006` AVANT étape 54** |
| SEC-RLS-M01 | Code incompatible (delete/insert ciblage, cancel) si 54 avant 55        | Moyen   | Séquencement 54+55 même fenêtre           |
| SEC-RLS-M02 | `create_event` sans `p_location`                                        | Moyen   | **À corriger dans `0006` AVANT étape 54** |
| SEC-RLS-M03 | Suppression chef = cascade réponses (perte irréversible)                | Moyen   | **Décision client requise** (Question 4)  |
| SEC-RLS-F01 | `invitation_pupitres` garde `DELETE`                                    | Faible  | Ouvert                                    |
| SEC-RLS-F02 | `pupitre` sans ciblage accepté par fonction                             | Faible  | Ouvert                                    |
| SEC-RLS-F03 | `cancelled_by` non protégé par trigger                                  | Faible  | Ouvert                                    |
| SEC-RLS-F04 | `events_insert` ne vérifie pas `created_by`                             | Faible  | Ouvert                                    |
| SEC-RLS-F05 | Court-circuit propriétaire : condition d'exploitation                   | Faible  | Assertion T34                             |
| SEC-RLS-F06 | `profile_pupitres_select` expose `is_chef`                              | Faible  | Hors `0006`, décision architecture        |
| SEC-RLS-F07 | Instantané `drizzle/meta/0006_snapshot.json` absent                     | Faible  | Outillage                                 |

### 9.3 Questions ouvertes du 2026-11-20 (non tranchées par le client)

| #  | Question                                                    | Options                              | Recommandation | Blocage |
| -- | ----------------------------------------------------------- | ------------------------------------ | -------------- | ------- |
| 1  | Événements `pupitre` existants modifiables par leur chef ?  | A : non / B : oui (visibilité figée) / C : campagne données | B              | Non     |
| 2  | `can_view_event` conserve branche `created_by` ?            | A : conserver / B : aligner visibilité | A              | Non     |
| 3  | Chef multi-pupitres + événement multi-pupitres ?            | A : statu quo (1 pupitre) / B : N pupitres dirigés / C : B sans changer visibilité | A              | Non     |
| 4  | Suppression par chef : événements à venir seulement ?       | A : aucune restriction / B : à venir seulement / C : à venir = suppression, passés = annulation | C              | Non     |

> Ces questions sont consignées dans `docs/questions.md` (section 2026-11-20). **Aucun agent ne les tranche.**

---

## 10. Chargement ciblé de l'espace privé (2026-11-25) — étapes 56 à 68

> Chantier demandé par le client : remplacer `buildMemberSnapshot` et l'instantané complet par des lectures serveur ciblées par page. **Aucune évolution de schéma, aucune migration, aucun package, aucune modification d'écran**. Les guards, `withUserContext`, `app.profile_id` et RLS restent la règle pour chaque lecture.

### 10.1 Étapes backend (B1 à B7) — étapes 56 à 62

| Étape | Livrable                                                                 | Fichiers créés/modifiés                                                         | Testable                          |
| ----- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | --------------------------------- |
| 56    | Infrastructure requêtes : `common.ts`, `shell.ts`, `agenda.ts`, `events.ts`, types DTO | `src/lib/server/member/queries/{common,shell,agenda,events}.ts`, `types.ts`     | Compilation TS OK                 |
| 57    | Erreurs, annuaire, pupitre, documents, notifications                     | `queries/{errors,directory,pupitre,documents,notifications}.ts`                 | Compilation OK, DTO conformes     |
| 58    | Articles, média, invitations, settings, admin                            | `queries/{articles,media,invitations,settings,adminMembers,adminOverview}.ts`  | Compilation OK                    |
| 59    | Profil, contexte minRole                                                 | `queries/{profile,context}.ts`                                                  | Compilation OK                    |
| 60    | Suppression `snapshot.ts`, nettoyage                                     | `snapshot.ts` supprimé, `MemberSnapshot` retiré de `types.ts`, `README.md`      | `grep MemberSnapshot` → 0         |

### 10.2 Étapes frontend (F2 à F7) — étapes 63 à 67

| Étape | Livrable                                                                 | Fichiers créés/modifiés                                                         | Testable                          |
| ----- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | --------------------------------- |
| 63    | Store par sections, layout socle                                         | `store.svelte.ts`, `+layout.server.ts`, `+layout.svelte`                        | Navigation sans rechargement      |
| 64    | Routes agenda (6)                                                        | `dashboard/agenda/**/+page.server.ts`, `queries/overview.ts`                    | DTO ciblés, `myResponse` consommé |
| 65    | Routes pupitre, documents, membres (6)                                   | `dashboard/pupitre*/**, documents, membres`                                     | `isChef` projections autorisées   |
| 66    | Routes notifications, profil, sécurité (3)                               | `dashboard/notifications, profil, securite`                                     | Boîte sans `member.profiles`      |
| 67    | Routes administration (7)                                                | `dashboard/admin*/**`                                                           | `AdminOverview` consomme DTO      |
| 68    | Suppression snapshot, mutation sans instantané                           | `GET /api/member` supprimé, `POST /api/member/action` → `CommandResult`        | `grep MemberSnapshot` → 0         |

### 10.3 Corrections post-livraison (2026-11-28)

| Étape | Livrable                                                                 | Fichiers                          | Testable           |
| ----- | ------------------------------------------------------------------------ | --------------------------------- | ------------------ |
| 67b   | Agrégats `tx.execute()` → `.rows`                                        | `overview.ts`, `agenda.ts`, `events.ts` | `check`/`build` OK |

### 10.4 État des rapports d'intégration et revue (2026-11-28)

| Rapport           | Verdict    | Défauts ouverts                                                                 |
| ----------------- | ---------- | ------------------------------------------------------------------------------- |
| `equipe/INTEGRATION.md` | **À REFAIRE** | I-027 (Wrangler config), I-028 (Playwright), I-029 (enveloppe erreur §2.2), I-030 (preuve migration 0008) |
| `equipe/REVUE.md`       | **À REFAIRE** | R-009 (notifications admin sans destinataires), R-010 (admin overview sections manquantes), R-011 (tests triviaux), R-012 (Wrangler), R-013 (enveloppe erreur), R-014 (plan/questions non actualisés) |

### 10.5 Points non tranchés (consignés dans `docs/questions.md` 2026-11-25)

| Question                        | Décision Chef (2026-11-25)                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| Q-2026-11-25-01 : `isChef` autrui | **A** — conservation projection actuelle dans `getPupitrePage` + `listAdminMembersPage` uniquement |
| Q-2026-11-25-02 : droits `tests/**` | **A** — attribution au Testeur (`equipe/TESTS.md`), relecture Backend                       |
| Q-2026-11-25-03 : tests vides   | **B** — intégrer parité i18n à l'étape 45, parcours invitation à l'étape 39                 |

---

## 11. Chantier « Audit client 2026-11-30 — corrections » (étapes 74 à 113)

> **Additif** : ne renumérote ni ne supprime aucune étape existante. Chaque étape est rattachée aux IDs de l'audit (A-xx / D-xx), croisée avec les défauts ouverts R-009 à R-014 (`equipe/REVUE.md`) et I-027 à I-030 (`equipe/INTEGRATION.md`), et classée **P1** (bloquant avant production) / **P2** / **P3**. Les arbitrages réservés au client sont consignés dans `docs/questions.md` (section 2026-11-30). **Aucune règle métier n'est tranchée par l'architecte.**

### 11.1 Priorité P1 — Bloquants avant production (horizon « immédiat » de l'audit)

#### Étape 74 (B) : Correction DTO détail événement — A-01, D-01, R-009 partiel

- **Livrable** : `src/lib/member/store.svelte.ts` — getter `event` lit `memberPage.data.event` (section `event`) ; `EventDetailPage.svelte` consomme `member.event` au lieu de `member.events.find()` ; `responses` et `profiles` mappés depuis DTO `EventDetailPageData`
- **Testable** : Page détail affiche événement accessible + réponses autorisées + profils audience ; pas de rechargement complet ; `console.log` store montre `event` non vide
- **Dépend de** : Étapes 56–68 (chargement ciblé livré)
- **Contrat** : `EventDetailPageData` (§3.1 `equipe/CONTRAT_API.md`) déjà prescrit `event`, `profiles`, `responses` — aligner consommateurs

#### Étape 75 (B+F) : Correction RSVP agenda/accueil — A-02, D-02, R-009 partiel

- **Livrable** : `store.svelte.ts` — getters `responses` / `responseOf` / `presenceSummary` utilisent `event.myResponse` et `event.responseSummary` du DTO `MemberEventPageItem` ; `AgendaPage.svelte` et `OverviewPage.svelte` alignés ; filtre « sans réponse » et compteurs basés sur champs DTO
- **Testable** : Réponse déjà enregistrée visible ; filtre « sans réponse » correct ; compteurs présence non nuls
- **Dépend de** : Étape 74
- **Contrat** : `MemberEventPageItem` (§3.1) inclut déjà `myResponse` et `responseSummary` — ne pas exposer réponses individuelles hors rôles autorisés

#### Étape 76 (B+F) : Formulaires article (création/édition) — A-03, D-03 (partiel)

- **Livrable** : Nouvelles queries `articleForm` (`getArticleForEdit`, `getArticleFormContext`) chargent l'article ciblé + contrôle accès serveur ; `dashboard/admin/articles/new/+page.server.ts` et `.../[id]/edit/+page.server.ts` renvoient section `articleForm` ; `ArticleFormPage.svelte` consomme `memberPage.data.article`
- **Testable** : Création préremplit formulaire vide ; édition charge article existant ; sauvegarde persiste ; garde secrétaire/admin effective
- **Dépend de** : Étapes 56–68
- **Contrat** : Ajouter `ArticleFormPageData` (§3.1) avec `article: MemberArticle | null` ; aligner §9.3

#### Étape 77 (B) : Uploads R2 — documents PDF (raccordement parcours) — A-04, I-027 (bindings), D-08

- **Livrable** : `POST /api/member/upload` (`kind = "document"`) implémenté : réservation quota (`reserve_storage_bytes`) → upload `bagad-private/documents/{id}/{uuid}.pdf` via binding R2 → `finalize_storage_upload` ; `DocumentSummary` avec `downloadUrl` `/api/files/private/documents/...` ; guarda pupitre (chef = son pupitre, secrétaire/admin = tous) ; nettoyage si échec
- **Testable** : Chef dépose PDF → objet R2 + ligne `documents` cohérentes ; téléchargement via `/api/files/private/...` après guard ; quota mis à jour ; refus > 20 Mo / non-PDF / hors pupitre
- **Dépend de** : Étape 40 (planifiée), bindings R2 actifs (`wrangler.local.jsonc` pour local/test — Q-2026-11-30-01)
- **Contrat** : §7.7, §10.1, §11 (`uploadObject`, `reserveStorage`, `finalizeUpload`) ; bindings attendus `R2_PUBLIC` / `R2_PRIVATE`

#### Étape 78 (B) : Uploads R2 — photos d'album + conversion WebP — A-04, A-10, D-08

- **Livrable** : `POST /api/member/upload` (`kind = "albumPhoto"`) : validation 15 Mo / 6000×6000 / JPG/PNG/WebP → conversion WebP ≤ 2000×2000 q82, métadonnées strippées (paquet pur JS) ; upload `bagad-public/albums/{albumId}/` ou `bagad-private/albums/` selon `isPublic` ; Image Resizing pour variantes ; `PublicAlbum` / `PublicPhoto` chargés depuis Neon + R2 ; page `/media` publique implémentée
- **Testable** : Upload image → objet R2 + ligne `media` + album ; variantes 400×400 et 2000×2000 accessibles ; page `/media` publique affiche albums publiés ; quota mis à jour
- **Dépend de** : Étape 77
- **Contrat** : §6.4, §7.7, §9.4, §10.1, §11

#### Étape 79 (B) : Uploads R2 — photo de profil — A-04, A-06 (partiel), D-08

- **Livrable** : `POST /api/member/upload` (`kind = "avatar"`) + action `profile.avatar.remove` : clé `private/profiles/{profileId}/avatar.{ext}` ; validation 15 Mo / 6000×6000 / JPG/PNG/WebP → WebP ≤ 2000×2000 q82 ; `profiles.avatar_url` mis à jour ; suppression → `avatar_url = NULL` + quota libéré + palette réaffichée
- **Testable** : Membre upload → photo servie via `/api/files/private/profiles/...` ; suppression → palette ; quota mis à jour ; admin ne peut pas remplacer photo d'autrui
- **Dépend de** : Étape 78 ; Q-2026-11-17-03 (palette d'abord)
- **Contrat** : §7.7, §7.10, §10.1, §11

#### Étape 80 (B) : Notifications OneSignal — envoi réel + abonnements — A-05, A-14, D-09

- **Livrable** : `sendPushNotification` (fetch OneSignal REST, clé serveur) ; `push_subscriptions` : enregistrement/suppression `playerId` côté client → serveur (guard) ; `resolveAudience` (rôle + pupitres dirigés) ; `notification_log` rempli **après** résultat OneSignal ; préférences respectées ; échecs tracés
- **Testable** : Secrétaire envoie → membres ciblés reçoivent push ; chef → son pupitre ; admin → global ; journal `sent/failed` avec détails ; aucun `playerId` accepté du navigateur
- **Dépend de** : Étape 36 (schéma `push_subscriptions`), secrets OneSignal serveur
- **Contrat** : §7.11 (load notifications), §8.5, §9.7, §11 (`sendPushNotification`, `resolveAudience`) ; §12.5

#### Étape 81 (B+F) : Suppression de compte — parcours complet — A-06, Q-2026-11-06-03

- **Livrable** : `POST /dashboard/profil?/requestDeletion` → `account_status = 'suspended'` + `account_deletion_requests` (idempotent) ; admin traite → suppression données personnelles, avatar R2, `profile_pupitres` ; `event_responses.profile_id = NULL` (anonymisation) ; clôture demande + notification membre
- **Testable** : Membre demande → compte suspendu immédiatement ; admin valide → données supprimées/anonymisées ; réponses conservées sans `profile_id` ; journal `activity_log`
- **Dépend de** : Étape 36 (table `account_deletion_requests`), étape 79 (suppression avatar R2)
- **Contrat** : §7.9, §11 (`suspendProfile` + traitement admin), §12 (anonymisation réponses)

#### Étape 82 (B) : TLS PostgreSQL — vérification certificat — A-07

- **Livrable** : `src/lib/db/index.ts` et `src/lib/server/db-admin.ts` : `ssl: { rejectUnauthorized: true }` (ou CA explicite) pour connexion directe Neon ; documenter comportement Hyperdrive (termination TLS Cloudflare) séparément ; chemin local vs Cloudflare documenté dans `docs/database.md`
- **Testable** : Connexion locale Neon `test` avec vérification CA OK ; pas de `rejectUnauthorized: false` en code versionné
- **Dépend de** : Rien
- **Contrat** : `docs/database.md` §1 (matrice environnements) — documenter différence local/Cloudflare

#### Étape 83 (B) : Dashboard — filtre dates avant LIMIT — A-08

- **Livrable** : `queries/overview.ts` (`getOverviewPage`) : `WHERE event_date >= app.today_paris()` (ou `parisToday()` côté serveur) **avant** `ORDER BY event_date ASC LIMIT 10` ; ou charger distinctement à venir / passés
- **Testable** : 10+ événements passés → prochains événements quand même remontés ; `app.today_paris()` utilisée
- **Dépend de** : Étape 56 (queries)
- **Contrat** : §11.1 `getOverviewPage`

#### Étape 84 (B) : Données publiques — source unique Neon — A-09, A-19 (partiel)

- **Livrable** : `src/lib/data/agenda.ts` → `publicAgendaEvents()` lit `events` (`visibility = 'public'` + `state = 'actif'`) ; `src/lib/data/articles.ts` → `publishedArticles()` lit `articles` (`is_published = true`) ; loaders publics alignés ; même contenu édité visible publiquement
- **Testable** : Modification admin (création événement `public`, publication article) → visible sur site public sans redéploiement ; données statiques `src/lib/data/` retirées ou basculées en fallback
- **Dépend de** : Étape 38
- **Contrat** : §6.1, §6.2, §6.3, §7.11 (load publics)

#### Étape 85 (F) : Page médias publique — implémentation — A-10

- **Livrable** : `src/routes/(public)/[lang=lang]/media/+page.svelte` + `+page.server.ts` : galerie depuis `albums` (`is_published = true`) + `media` (`is_public = true`) ; `PublicAlbum` / `PublicPhoto` (variantes Image Resizing) ; ou retrait temporaire lien + route si non livrable
- **Testable** : `/fr/media` affiche albums publiés avec photos ; ou route 404 + lien retiré de la nav
- **Dépend de** : Étape 84
- **Contrat** : §6.4

#### Étape 86 (B) : Jour Europe/Paris — source unique — A-11, A-22, D-09

- **Livrable** : `src/lib/member/clock.ts` : `TODAY` **supprimé** (constante à l'import) ; `parisToday()` calcule `new Date().toLocaleString('en-CA', { timeZone: 'Europe/Paris' }).split(',')[0]` à **chaque appel** ; `app.today_paris()` SQL utilisée côté serveur ; `isLocked()` compare date événement à `parisToday()` au moment de la décision ; validation RSVP serveur (`commands.ts`) utilise même source
- **Testable** : Autour de minuit Paris, clôture respectée côté client et serveur ; pas de décalage UTC ; `grep TODAY` → 0 occurrence (hors commentaires)
- **Dépend de** : Étapes 56–68
- **Contrat** : §2.5, §11.1, §12.2

#### Étape 87 (B) : R2 bindings — alignement noms — A-12, D-08, I-027, R-012

- **Livrable** : `wrangler.jsonc` (production/git) : bindings R2 nommés `R2_PUBLIC` / `R2_PRIVATE` (conformes au code `blobs.ts`, `files.ts`) ; **R2 non activé en production** (Q-2026-11-30-01) ; `wrangler.local.jsonc` (local/test) : mêmes bindings **actifs** pour tests locaux ; `src/lib/server/blobs.ts` et `files.ts` lisent ces noms
- **Testable** : Local/test : upload/download R2 fonctionnels ; Production : build passe, bindings déclarés mais R2 inactif (point de contrôle client)
- **Dépend de** : Q-2026-11-30-01 (décision client reçue)
- **Contrat** : §10.1, §11 (`uploadObject`, `getObject`, `deleteObject`) ; `docs/media.md` harmoniser clés (`public/albums/` vs `public/events/` — E13)

#### Étape 88 (B) : Sitemap — URLs publiques réelles — A-19, A-09 (partiel)

- **Livrable** : `src/routes/sitemap.xml/+server.ts` : génère URLs canoniques production pour toutes les pages publiques (`/`, `/fr`, `/en`, `/br`, `/agenda`, `/articles`, `/articles/[slug]`, `/media`, `/bagad`, `/formation`, `/partenaires`, `/contact`, `/informations-legales`) + articles publiés (`is_published = true`) + albums publiés ; `hreflang` par langue ; `lastmod` depuis `updated_at` / `published_at`
- **Testable** : `curl /sitemap.xml` → XML valide avec URLs réelles ; Google Search Console valide
- **Dépend de** : Étape 84
- **Contrat** : §6.6

#### Étape 89 (B) : Invitation TTL 1 h — alignement brief — A-33, D-05

- **Livrable** : `commands.ts` (`invitation.create`, `invitation.resend`) : `expires_at = now() + 1 hour` (au lieu de 7 jours) ; `invitations.ts` (`validateInvitationToken`) même règle ; `AdminInvitationsPage.svelte` : libellés « 1 heure » ; **arbitrage requis** pour jetons déjà émis sur `test` (invalider / laisser expirer / migrer)
- **Testable** : Invitation créée → `expires_at` = +1 h ; validation refuse après 1 h ; interface affiche « 1 heure »
- **Dépend de** : Étape 39 ; **Question ouverte** dans `docs/questions.md` (2026-11-30)
- **Contrat** : §5.5, §5.6, §9.6

#### Étape 90 (B) : Réinitialisation mot de passe — parcours complet — A-37, D-07

- **Livrable** : `src/routes/auth/forgot-password/+page.svelte` (formulaire e-mail) ; `src/routes/auth/reset-password/+page.svelte` (formulaire nouveau mot de passe) ; `src/routes/auth/reset-password/callback/+page.server.ts` (consomme jeton Better Auth, valide, définit mot de passe, redirige `/auth/login`) ; `reset-password/+page.server.ts` (`requestReset`) utilise URL canonique `BETTER_AUTH_URL` + `/auth/reset-password/callback`
- **Testable** : Demande → e-mail envoyé → lien valide → nouveau mot de passe défini → connexion OK ; pas de route orpheline
- **Dépend de** : Étape 37 (Better Auth), Q-2026-11-08-06
- **Contrat** : §5.4, §5.6 (callback), §11 (`sendPasswordResetEmail`)

#### Étape 91 (B) : Connexion — conservation `redirectTo` — A-38

- **Livrable** : `auth/login/+page.server.ts` (action `login`) : lit `redirectTo` depuis `url.searchParams` (validé chemin relatif interne uniquement) ; après succès → `redirect(303, redirectTo || '/dashboard')` ; `dashboard/+layout.server.ts` transmet `redirectTo` au load
- **Testable** : Accès direct `/dashboard/admin/membres` → redirection login → après connexion → `/dashboard/admin/membres` (pas `/dashboard`)
- **Dépend de** : Étape 37
- **Contrat** : §5.2

#### Étape 92 (B) : Origine invitation — URL canonique serveur — A-16

- **Livrable** : `commands.ts` (`buildInvitationUrl`) : utilise `BETTER_AUTH_URL` (ou `PUBLIC_ORIGIN` validé liste blanche) au lieu de `url.origin` ; `api/member/action/+server.ts` ne transmet plus l'origine requête
- **Testable** : Lien invitation reçu pointe vers domaine canonique ; test avec `Host` modifié → lien inchangé
- **Dépend de** : Étape 39
- **Contrat** : §11 (`sendInvitationEmail`)

#### Étape 93 (B) : Échappement HTML noms dans e-mails — A-15

- **Livrable** : `src/lib/server/auth.ts` (`sendResetPassword`, `sendVerificationEmail`) : `escapeHtml(user.name)` avant interpolation dans HTML ; URL Better Auth validée/échappée
- **Testable** : Nom avec `<script>alert(1)</script>` → e-mail reçu avec entités HTML, pas balises actives
- **Dépend de** : Étape 37
- **Contrat** : §11 (`sendEmail`, `sendInvitationEmail`, `sendPasswordResetEmail`)

#### Étape 94 (B) : Limite taille corps JSON/multipart — A-35

- **Livrable** : `src/routes/api/member/action/+server.ts` : lecture `request.json()` avec limite (ex. 1 Mo) via `request.body.getReader()` + compteur octets ; `contact/+page.server.ts` : `request.formData()` avec limite (ex. 500 Ko) ; refus précoce `413` si `Content-Length` déclaré excessif
- **Testable** : Requête JSON 2 Mo → `413` avant parsing ; formulaire contact 1 Mo → `413` ; limites Cloudflare en seconde barrière
- **Dépend de** : Étapes 65, 45
- **Contrat** : §2.2 (erreur `file_too_large` / `payload_too_large`)

#### Étape 95 (B) : Nettoyage fichiers parasites — A-36

- **Livrable** : Suppression `src/lib/server/member/queries/test_dollar.txt`, `test_node.txt`, `test_py.txt`, `test_py2.txt` ; règle revue : aucun artefact temporaire dans `src/`
- **Testable** : `find src -name 'test_*.txt'` → 0 résultat ; `pnpm run check` OK
- **Dépend de** : Rien

#### Étape 96 (B) : Contrainte unique partielle « un chef par pupitre » — A-17

- **Livrable** : Migration additive `0009_unique_chef_per_pupitre` : `CREATE UNIQUE INDEX ON profile_pupitres (pupitre_id) WHERE is_chef = true;` ; **préalable** : détection/résolution doublons existants sur `test` (requête `GROUP BY pupitre_id HAVING count(*) FILTER (WHERE is_chef) > 1`)
- **Testable** : Tentative insertion 2ème chef même pupitre → erreur `23505` ; données `test` nettoyées
- **Dépend de** : Étape 52 (migrations appliquées) ; **Question ouverte** dans `docs/questions.md` (2026-11-30)
- **Contrat** : `docs/database.md` §6 (règle métier), `equipe/CONTRAT_API.md` §4

#### Étape 97 (B) : Singleton `storage_usage` — A-18

- **Livrable** : Migration additive `0010_storage_usage_singleton` : `ALTER TABLE storage_usage ADD CONSTRAINT storage_usage_singleton CHECK (id = '00000000-0000-0000-0000-000000000001'::uuid);` + clé constante dans code (`SINGLETON_ID`) ; migration données existantes vers clé unique avant activation upload
- **Testable** : Tentative insertion 2ème ligne → erreur `23514` ; fonctions quota (`0008`) verrouillent cette clé unique
- **Dépend de** : Étape 54 (fonctions quota) ; **Question ouverte** dans `docs/questions.md` (2026-11-30)
- **Contrat** : `docs/database.md` §5, `equipe/CONTRAT_API.md` §10.2, §11 (`reserveStorage`)

#### Étape 98 (B) : Agrégats RSVP via fonction SQL — A-13

- **Livrable** : `queries/agenda.ts`, `overview.ts`, `events.ts` : appellent `app.event_response_counts(p_event_id)` au lieu d'agréger `event_responses` directement (RLS) ; `event_response_counts` existe (migration `0002`) et calcule agrégats sans exposer lignes individuelles
- **Testable** : Compteurs cohérents pour tous rôles ; membre voit agrégats complets + sa réponse ; pas de fuite lignes RLS
- **Dépend de** : Étapes 56–68
- **Contrat** : §11.1, §12.2

#### Étape 99 (B) : Politique notifications — masquer UUID destinataires — A-14

- **Livrable** : `drizzle/0002_rls_policies.sql` (migration additive) : `notification_profiles_select` → membre ordinaire ne voit que `EXISTS (SELECT 1 FROM notification_profiles np WHERE np.notification_id = n.id AND np.profile_id = app.current_profile_id())` → renvoie `true/false` « vous êtes destinataire » ; liste UUID réservée à émetteur (secrétaire/chef/admin) via fonction SECURITY DEFINER
- **Testable** : Membre ordinaire : boîte affiche « Vous êtes destinataire » sans liste UUID ; secrétaire/chef/admin : liste complète dans formulaire composition
- **Dépend de** : Étape 36 (schéma), étape 80 (envoi réel)
- **Contrat** : §8.5, §9.7, §11 (`resolveAudience`), §12.5

#### Étape 100 (B) : Overview — chargement indépendant notifications/documents — A-25

- **Livrable** : `queries/overview.ts` : suppression du `if (!eventRows.length) return empty` ; chargement notifications et documents **toujours** exécuté
- **Testable** : Membre sans événement visible → notifications et documents quand même chargés/affichés
- **Dépend de** : Étape 56
- **Contrat** : §11.1 `getOverviewPage`

#### Étape 101 (B) : Compteur notifications pupitre — filtrage explicite — A-26

- **Livrable** : `queries/pupitre.ts` (section `notifications`) : jointure `notification_pupitres` + filtre `pupitreUuid` ; ou sémantique clarifiée (notifications de ce pupitre vs visibles) et implémentée
- **Testable** : Compteur diffère entre pupitres selon notifications ciblées ; pas identique globalement
- **Dépend de** : Étape 57
- **Contrat** : §11.1 `getPupitrePage`

#### Étape 102 (B) : Niveau musicien — contrat nullable unifié — A-28

- **Livrable** : Choix unique : `musician_level` **nullable** avec état « non renseigné » affiché — mapping explicite dans chaque query (`shell.ts`, `directory.ts`, `profile.ts`, `pupitre.ts`) ; plus de cast vers non-nullable ni défaut `skolaj` implicite
- **Testable** : Même profil → même niveau affiché dans shell, profil, annuaire, page pupitre ; `NULL` → « Non renseigné »
- **Dépend de** : Étapes 56–68
- **Contrat** : §3 (`MusicianLevel`), §11.1

#### Étape 103 (F) : Polices / priorités images / meta description — A-29, A-30, A-31

- **Livrable** : `src/app.html` : **un seul** mécanisme police (local si budget/licence, sinon Google Fonts non bloquant) ; `src/routes/+layout.svelte` : suppression `on:load` legacy ; `fetchpriority="high"` réservé à image LCP identifiée ; images sous flottaison `loading="lazy"` sans priorité haute ; `meta description` page-spécifique
- **Testable** : Lighthouse Performance ≥ 90 ; pas de requêtes police dupliquées ; pas de `on:` dans composants ; meta description unique par page
- **Dépend de** : Étapes 45, 60
- **Contrat** : — (correctifs UI/performance)

#### Étape 104 (B) : Nettoyage modules vides / `gitkeep` — A-32

- **Livrable** : Inventaire imports de chaque stub (`src/lib/schemas/*`, `lib/notifications/client.ts`, composants `events`, `documents`, `polls`, `notifications`, `partners`, `ui` legacy) ; suppression fichiers manifestement inutilisés (31 fichiers vides, 51 `gitkeep`) ; implémentation modules réellement prévus
- **Testable** : `find src -name '*.ts' -size 0` → 0 ; `grep -r 'gitkeep' src/` → 0 ; `pnpm run check` OK
- **Dépend de** : Rien
- **Contrat** : — (hygiène code)

### 11.2 Priorité P2 — Moyen terme (horizon « moyen terme » de l'audit)

#### Étape 105 (B) : RLS — `can_view_presence` contrôle rôle — SEC-RLS-E01

- **Livrable** : Migration additive (ou correction dans `0006` si non appliquée) : `AND app.current_role() = 'chef_pupitre'` dans branche chef de `can_view_presence` ; test T38 (membre `is_chef=true` → refusé)
- **Testable** : Matrice 48/48 + T38 vert ; `equipe/SECURITE.md` E01 levé
- **Dépend de** : Étape 52 (si `0006` non corrigée) ou nouvelle migration additive
- **Contrat** : `equipe/SECURITE.md` §4.2, `equipe/CONTRAT_API.md` §12.2

#### Étape 106 (B) : RLS — `create_event` avec `p_location` — SEC-RLS-M02

- **Livrable** : Migration additive : `p_location text` ajouté à signature `app.create_event` + validation `length ≤ 200` + `GRANT`/`REVOKE` mis à jour ; `commands.ts` transmet `location`
- **Testable** : Création événement via fonction → `location` conservé (T39) ; `equipe/SECURITE.md` M02 levé
- **Dépend de** : Étape 52 (si `0006` non corrigée) ou nouvelle migration additive
- **Contrat** : `equipe/SECURITE.md` §4.3, `equipe/CONTRAT_API.md` §11 (`createEvent`)

#### Étape 107 (B) : RLS — `invitation_pupitres` REVOKE DELETE — SEC-RLS-F01

- **Livrable** : Migration additive : `REVOKE DELETE ON public.invitation_pupitres FROM bagad_app;` + suppression policy `invitation_pupitres_delete`
- **Testable** : Tentative `DELETE` → erreur privilège (T40) ; `equipe/SECURITE.md` F01 levé
- **Dépend de** : Étape 52
- **Contrat** : `equipe/SECURITE.md` §4.4

#### Étape 108 (B) : RLS — `pupitre` sans ciblage refusé — SEC-RLS-F02

- **Livrable** : Migration additive : dans `app.create_event`, branche secrétaire : `IF p_visibility = 'pupitre' AND coalesce(array_length(v_pupitres,1),0) = 0 THEN RAISE EXCEPTION ...`
- **Testable** : Secrétaire crée `pupitre` sans pupitre → erreur explicite ; `equipe/SECURITE.md` F02 levé
- **Dépend de** : Étape 52
- **Contrat** : `equipe/SECURITE.md` §4.4

#### Étape 109 (B) : RLS — `cancelled_by` protégé — SEC-RLS-F03

- **Livrable** : Migration additive : trigger `guard_event_update_bounds` : `IF NEW.cancelled_by IS DISTINCT FROM OLD.cancelled_by AND NEW.cancelled_by IS DISTINCT FROM app.current_profile_id() THEN RAISE ...`
- **Testable** : Chef annule événement → `cancelled_by` = acteur forcé ; réattribution → refus ; `equipe/SECURITE.md` F03 levé
- **Dépend de** : Étape 52
- **Contrat** : `equipe/SECURITE.md` §4.4

#### Étape 110 (B) : RLS — `events_insert` vérifie `created_by` — SEC-RLS-F04

- **Livrable** : Migration additive : `WITH CHECK (created_by = app.current_profile_id())` sur `events_insert`
- **Testable** : Secrétaire insère événement `created_by` tiers → refus ; `equipe/SECURITE.md` F04 levé
- **Dépend de** : Étape 52
- **Contrat** : `equipe/SECURITE.md` §4.4

#### Étape 111 (B) : RLS — assertion `session_user = bagad_app` — SEC-RLS-F05

- **Livrable** : Matrice étape 54 : assertion T34 (`SELECT session_user, current_user` = `bagad_app`) ; côté serveur : refus démarrage si rôle effectif ≠ `bagad_app`
- **Testable** : T34 vert sur `test` ; `equipe/SECURITE.md` F05 levé
- **Dépend de** : Étape 52
- **Contrat** : `equipe/SECURITE.md` §4.4, `docs/database.md` §1

#### Étape 112 (B) : RLS — `profile_pupitres_select` restreindre `is_chef` — SEC-RLS-F06

- **Livrable** : Décision architecture : exposer `is_chef` via fonction `SECURITY DEFINER` `app.is_chef_of` uniquement ; restreindre `profile_pupitres_select` à `(pupitre_id, profile_id)` pour membres ; ou documenter limite acceptée (hors `0006`)
- **Testable** : Selon décision : Membre lit `profile_pupitres` → pas de colonne `is_chef` ; ou documentation explicite
- **Dépend de** : Étape 52 ; **Question ouverte** dans `docs/questions.md` (2026-11-30 si non tranchée)
- **Contrat** : `equipe/SECURITE.md` §4.4, `docs/database.md` §6

#### Étape 113 (B) : Instantanés `drizzle/meta/` manquants — SEC-RLS-F07

- **Livrable** : Génération instantanés `0005_snapshot.json` et `0006_snapshot.json` sur copie dossier ; vérification `git status drizzle/`
- **Testable** : `drizzle-kit generate` ne propose pas de recréer objets existants ; `equipe/SECURITE.md` F07 levé
- **Dépend de** : Étape 52
- **Contrat** : — (outillage)

---

## 11.3 Questions ouvertes 2026-11-30 (arbitrages client requis)

> Consignées dans `docs/questions.md` (section 2026-11-30). **L'architecte ne les tranche pas.**

| # | Sujet | Conflit / Ambiguïté | Options | Recommandation architecte |
|---|-------|---------------------|---------|---------------------------|
| Q1 | Visibilité événement créé par chef (D-04) | `brief.md` §2 bis = `pupitre` vs décisions Q-A1/Q-A2 + contrat = `interne` + 1 pupitre | A : corriger brief → `interne` / B : revenir à `pupitre` / C : arbitrage client explicite | **A** (aligner sur décisions Q-A1/Q-A2 déjà validées) |
| Q2 | TTL invitation 1 h vs 7 j (A-33, D-05) | Brief §3 = 1 h ; implémentation = 7 j ; jetons déjà émis sur `test` | A : aligner à 1 h + invalider jetons existants / B : aligner à 1 h + laisser expirer / C : migrer jetons (complexe) | **A** (cohérence brief + sécurité) |
| Q3 | Périmètre V1 : uploads R2 + OneSignal + suppression compte (A-04, A-05, A-06) | Brief les rend obligatoires ; code = simulations | A : livrer vraiment (étapes 77–81) / B : retirer écrans propres / C : livrer partiel + documenter | **A** (brief = contrat produit) |
| Q4 | Déploiement V1 avec/sans R2 activé production (A-12, D-08, Q-2026-11-30-01) | `wrangler.local.jsonc` = local/test avec R2 ; `wrangler.jsonc` = git/production **sans R2 activé** ; bindings noms `R2_PUBLIC`/`R2_PRIVATE` attendus | A : déployer V1 sans R2 production (parcours R2 testables local seulement) / B : attendre activation R2 production / C : activer R2 production maintenant | **Ouverte** — point de contrôle client (ne pas décider) |
| Q5 | Contrainte unique chef/pupitre (A-17) | Doublons possibles sur `test` ; migration additive après nettoyage | A : nettoyer + contrainte / B : contrainte seulement (échec si doublons) | **A** (préalable nettoyage) |
| Q6 | Singleton `storage_usage` (A-18) | Pas de contrainte singleton ; fonctions quota supposent ligne unique | A : clé constante + contrainte `CHECK` / B : `UNIQUE` sur clé technique | **A** (clé constante explicite) |
| Q7 | Suppression événement par chef — cascade réponses (SEC-RLS-M03, Question 4 2026-11-20) | Perte irréversible réponses ; §12.2 prévoit anonymisation seulement à suppression compte | A : aucune restriction / B : interdire suppression événements passés / C : suppression à venir, annulation passés | **C** (cohérence conservation réponses) |
| Q8 | Événements `pupitre` existants modifiables par chef (Question 1 2026-11-20) | 4 événements `pupitre` créés par chefs sur `test` ; Q-A2 interdit désormais | A : non modifiables / B : modifiables sans changer visibilité / C : campagne données → `interne` | **B** (si client confirme) |
| Q9 | `can_view_event` branche `created_by` (Question 2 2026-11-20) | Lecture conserve branche créateur ; Q-A1 ne touche qu'à la gestion | A : conserver / B : aligner sur visibilité seule | **A** (ne pas masquer événement créé) |
| Q10 | Chef multi-pupitres + événement multi-pupitres (Question 3 2026-11-20) | Q-A2 impose exactement 1 pupitre | A : statu quo / B : autoriser N pupitres dirigés / C : B sans changer visibilité | **A** (règle simple V1) |
| Q11 | Source données publiques unique (A-09) | Neon `visibility=public`/publié vs statique provisoire | A : Neon seulement / B : statique provisoire validée / C : hybride | **A** (cohérence admin → public) |
| Q12 | Page `/media` vide (A-10) | Route existe, page vide | A : implémenter galerie publique / B : retirer lien + route temporairement | **A** (si R2 livré) |
| Q13 | TLS `rejectUnauthorized: false` (A-07) | Comportement Hyperdrive/Neon à vérifier ; documenter local vs Cloudflare | A : `true` local + documenter Hyperdrive / B : `false` maintenu si Hyperdrive l'impose | **A** (sécurité par défaut) |
| Q14 | Clôture RSVP après minuit — `TODAY` figé (A-22) | Côté serveur aussi ; faire respecter par PostgreSQL ? | A : `parisToday()` à chaque appel + fonction SQL / B : contrainte SQL `CHECK` | **A** (application + base) |
| Q15 | Limite corps JSON/multipart (A-35) | Pas de limite applicative sur `POST /api/member/action` ni contact | A : 1 Mo JSON / 500 Ko form / B : aligner sur limite Cloudflare | **A** (défense en profondeur) |
| Q16 | Origine invitation depuis `url.origin` (A-16) | Risque `Host` non fiable | A : `BETTER_AUTH_URL` canonique / B : liste blanche origines | **A** (simplicité) |
| Q17 | Échappement HTML noms e-mails (A-15) | `user.name` interpolé brut | A : `escapeHtml` systématique | **A** (sécurité) |
| Q18 | `isChef` dans RLS `profile_pupitres_select` (SEC-RLS-F06) | Q-A5 fermé en façade seulement | A : fonction SECURITY DEFINER + restreindre policy / B : documenter limite acceptée | **A** (défense en profondeur) |

---

## Annexe A — Étapes 1 à 35 (état au 2026-11-17, conservé pour historique)

> Ces étapes ont été réalisées lors des sessions précédentes. Elles ne sont **pas** renumérotées ni modifiées. Leur état est « LIVRÉE » sauf indication contraire.

| #  | Description                                              | État     |
| -- | -------------------------------------------------------- | -------- |
| 1  | Initialisation SvelteKit + TypeScript + Tailwind         | LIVRÉE   |
| 2  | Configuration ESLint + Prettier + `svelte-check`         | LIVRÉE   |
| 3  | Structure dossiers `src/routes`, `src/lib`               | LIVRÉE   |
| 4  | Composants layout : `Header`, `Footer`, `Nav`, `SkipLink` | LIVRÉE   |
| 5  | Routage public `(public)/[lang=lang]` + `lang.ts`        | LIVRÉE   |
| 6  | Dictionnaires i18n typés `fr`, `en`, `br` + `getDict`    | LIVRÉE   |
| 7  | Page d'accueil : hero, prestations, actualités, galerie  | LIVRÉE   |
| 8  | Page Bagad (histoire, mission, chiffres, invitation)     | LIVRÉE   |
| 9  | Page Formation (4 pupitres, infos pratiques, mascottes)  | LIVRÉE   |
| 10 | Page Agenda public (provisoire, statique)                | LIVRÉE   |
| 11 | Page Articles (liste + détail, statique)                 | LIVRÉE   |
| 12 | Page Médias / Albums (provisoire, statique)              | LIVRÉE   |
| 13 | Page Partenaires (statique)                              | LIVRÉE   |
| 14 | Page Contact (formulaire, Turnstile, Resend, carte)      | LIVRÉE   |
| 15 | Page Informations légales (mentions, RGPD, cookies)      | LIVRÉE   |
| 16 | Authentification : `/auth/login` (Better Auth)           | LIVRÉE   |
| 17 | Authentification : `/auth/logout`, `/auth/pending`       | LIVRÉE   |
| 18 | Authentification : invitation, mot de passe oublié       | PARTIELLE |
| 19 | Dashboard : layout + menu filtré par rôle                | LIVRÉE   |
| 20 | Dashboard : accueil (aperçu)                             | LIVRÉE   |
| 21 | Dashboard : agenda (RSVP)                                | LIVRÉE   |
| 22 | Dashboard : trombinoscope                                | LIVRÉE   |
| 23 | Dashboard : documents                                    | LIVRÉE   |
| 24 | Dashboard : notifications                                | LIVRÉE   |
| 25 | Dashboard : profil                                       | LIVRÉE   |
| 26 | Dashboard : sécurité (mot de passe)                      | LIVRÉE   |
| 27 | Espace chef : documents (dépôt/suppression)              | LIVRÉE   |
| 28 | Espace chef : membres                                    | LIVRÉE   |
| 29 | Espace chef : notifications                              | LIVRÉE   |
| 30 | Administration : agenda (création/édition/suppression)   | LIVRÉE   |
| 31 | Administration : articles                                | LIVRÉE   |
| 32 | Administration : médias                                  | LIVRÉE   |
| 33 | Administration : membres (activation/rôle/pupitres)      | LIVRÉE   |
| 34 | Administration : invitations                             | LIVRÉE   |
| 35 | Administration : notifications, réglages, permissions    | LIVRÉE   |

---

*Fin du plan — `equipe/PLAN.md`*