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
> **Révision du 2026-12-02 — point de contrôle client (décisions A1, A2, A3.1 révisée, A3.2, B1, B2, toutes TRANCHÉES).** Cette révision est **additive** : elle ne renumérote ni ne supprime aucune étape existante. Elle ajoute le **chantier « Point de contrôle client 2026-12-02 » en §0 (étapes 114 à 125)** : migration `0013_articles_public_model` (colonnes éditoriales A2 + multilinguisme M1 A1 + vue `app.public_authors`), fonctions backend de lecture publique avec **repli fr**, loaders alignés, étape 82 révisée (A3.1 **désormais autorisée** : `src/lib/db/index.ts` modifiable via `buildPgClientConfig`, `db-connection.ts` supprimé), `.env.example` (étape 118 — **ABANDONNÉE le 2026-12-02**, voir révision ci-dessous), lot mainteneur `image-size` 2.3.0 (étape 119, A3.2 validé), lot mainteneur `@sveltejs/kit` 2.70.4 (étape 120, B2). **B1** : V1 déployée **sans R2 activé en production** — point de contrôle « activation R2 prod » déplacé en **V1.1** (étapes 46 et 87 notées). **B2** : 3 Critical Kit 3.x reportés V2 ; **66 vulnérabilités transitives = risque accepté consigné pour l'agent sécurité**. **Q18 : TRANCHÉE 2026-12-02 — option A (statu quo `0002`)** : « le rang de chacun est visible entre membres » ; aucune migration `0014` ; `app.is_chef_of` (0011) reste la seule voie sanctionnée dans le code ; la policy `profile_pupitres_select` de `0002` reste en vigueur inchangée ; étape 125 = documentation + matrice SQL uniquement. Le tableau des migrations §7 est **corrigé au disque** (`0000`–`0013` appliquées sur `test`, dont `0013_articles_public_model` ; prochain numéro libre `0014`, abandonné pour Q18). Décisions consignées dans `docs/questions.md` (section 2026-12-02).
>
> **Conflit de priorité :** en cas de contradiction entre ce plan et `AGENTS.md`, `AGENTS.md` prévaut et l'écart est signalé dans `docs/questions.md`. Aucune règle métier n'est inventée : tout point non tranché est une question ouverte (§0, §6, §9.7 et §11.6).
>
> **Révision du 2026-12-02 (cette session, architecte) :** Q18 est **TRANCHÉE 2026-12-02 — option A (statu quo `0002`, « le rang de chacun est visible entre membres »)** ; étape 125 planifiée (documentation + matrice SQL, aucun changement code/base). Les décisions client 2026-12-02 sont intégrées : **A1 = C** (seul `fr` publié publiquement, structure fr/en/br conservée, repli fr, colonnes i18n M1 préparant les traductions en/br ajoutées par l'admin ultérieurement), **A2 = A** (colonnes `category`, `image_url`, `image_alt` par migration additive `0013_articles_public_model` + `src/lib/db/schema.ts` + seed, valeurs nulables, rien affiché si absent, aucune valeur inventée), vue `app.public_authors(id, first_name, last_name)` (pas d'exposition complète de `profiles` publiquement), **Q15** au niveau des endpoints (étape 121 : 1 Mo JSON / 500 Ko multipart, refus `413 payload_too_large`, lecture streaming avec compteur d'octets), ~~**`.env.example`**~~ (étape 118 **ABANDONNÉE** — `.env` et `.dev.vars` écrits manuellement par le client, voir §2.4), `image-size` 2.3.0 (étape 119, action mainteneur, A3.2 validé 2026-12-02), `@sveltejs/kit` 2.70.4 (étape 120, action mainteneur, B2 ; 3 Critical Kit 3.x reportés en V2 ; 66 vulnérabilités transitives = risque accepté consigné pour l'agent sécurité), déploiement V1 **sans R2 activé en production** (activation = point de contrôle client V1.1, décision B1), correction TLS `src/lib/db/index.ts` autorisée (étape 117, décision A3.1 révisée 2026-12-02). Cette révision est **additive** : elle ne renumérote ni ne supprime aucune étape existante ; elle révise le contenu des étapes 114 à 125 (détail §0) et corrige la table des migrations §7 d'après l'état réel du disque (`0000`–`0012` appliquées sur Neon `test`, prochain numéro `0013` = `articles_public_model` (depuis livrée), `0014` abandonnée — Q18 = option A, aucune migration). Les mentions « Q18 → option B » de la révision antérieure du 2026-12-02 sont annulées (session de mise en œuvre échouée techniquement, aucun fichier modifié).
>
> **Révision du 2026-12-02 (3ᵉ volet, architecte) — retrait de `.env.example` et environnement manuel.** L'**étape 118 (`.env.example`) est ABANDONNÉE** par décision client : le client écrit lui-même ses fichiers d'environnement. Le **numéro 118 est conservé** (marqué abandonné, jamais réutilisé) plutôt que de renuméroter 119→124 : la renumérotation aurait cassé les renvois déjà figés dans `equipe/HISTORIQUE.md` (`étapes 119–124` explicitement maintenues), `docs/mises-a-jour.md` (étapes 119 et 120), `docs/questions.md` (étapes 114–116, 119, 120) et `equipe/CONTRAT_API.md` (étapes 115–116, 121, 125). **Nouvelle règle §2.4** : `.env` et `.dev.vars` (racine, jeu de clés identique) sont les **seuls** fichiers d'environnement, fournis et modifiés **manuellement par le client** ; `.dev.vars` = `wrangler dev` uniquement ; agents en **lecture interdite**, aucune création, aucun secret recopié ; `DATABASE_URL_PRODUCTION` **inutilisable** jusqu'à autorisation de mise en production. **Versions installées le 2026-12-02** : `image-size` **2.3.0 exact** (`dependencies`, exige **Node >= 22**) et `@sveltejs/kit` **2.70.4 épinglé sans `^`** (`devDependencies`) — étapes 119 et 120 passées à **LIVRÉE**. **Q18 est TRANCHÉE 2026-12-02 (option A : statu quo `0002`)** : l'étape 125 est planifiée — documentation + matrice SQL par rôle, **aucun changement de code ni de base**, pas de migration `0014`.

## 0. Questions ouvertes (tête de plan)

**État au 2026-11-25.** Les dictionnaires typés `fr`/`en`/`br` restent le mécanisme de traduction public ; le paquet `svelte-i18n` est conservé dans les dépendances et n'entraîne aucune étape de migration. Les décisions client des étapes d'invitation, de profil et d'articles sont appliquées dans `Spec.md`, le schéma Drizzle et l'implémentation. Les décisions du **durcissement RLS** sont tranchées par les décisions client **Q-A1 à Q-A9 du 2026-11-20**, appliquées au §3 et détaillées au **§9** ; elles ne bloquent aucune étape. **Restent ouvertes** des questions de périmètre RLS qui n'ont **pas** été tranchées par le client et qui ne doivent pas être décidées par un agent : elles sont consignées dans `docs/questions.md` (section 2026-11-20) et rappelées en §9.7. Aucune d'elles ne bloque le démarrage des étapes 52 à 57.

| Question              | Sujet                                                                                                      | Décision client                                                                                        | Effet sur le plan                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Profil photo          | Palette illustrée puis photo personnelle après branchement R2                                              | La photo réelle est utilisée si disponible ; sinon le portrait illustré est conservé (`Spec.md` §4.3). | Étape 49 ; aucun changement de palette nécessaire.                                              |
| Articles publics (A2, 2026-12-02) | Colonnes `category`, `image_url`, `image_alt` ajoutées de façon additive (+ colonnes i18n M1 pour A1) | Les champs sont facultatifs ; les valeurs absentes ne sont pas affichées, aucune valeur inventée. | Migration additive `0013_articles_public_model` à l'étape 114 ; `schema.ts` et seed mis à jour ; vue `app.public_authors` (étape 114) |
| Traductions publiques (A1, 2026-12-02) | Seul `fr` est publié publiquement ; le site reste structurellement fr/en/br ; repli `fr` quand une traduction manque | Le contenu en/br sera ajouté par l'admin ultérieurement ; aucune traduction inventée | Colonnes i18n M1 dans `0013_articles_public_model` (étape 114) ; loaders publics avec repli fr (étapes 115–116) |
| Q18 (reprise) | Policy `profile_pupitres_select` / `is_chef` des autres membres | **TRANCHÉE 2026-12-02 — option A** : « le rang de chacun est visible entre membres », statu quo `0002` | Étape 125 planifiée (documentation + matrice SQL) ; aucune migration `0014` ; `app.is_chef_of` (0011) seule voie sanctionnée dans le code ; policy de `0002` inchangée |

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

**État des étapes 74–113 au 2026-12-01 (après arbitrages client Q1–Q18) :**

| Étape | Description                                                            | État / Alignement décisions                                                                                                           |
| ----- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 74    | Correction DTO détail événement (A-01, D-01)                           | **ALIGNÉE** — DTO `EventDetailPageData` prescrit dans contrat §3.1                                                                    |
| 75    | Correction RSVP agenda/accueil (A-02, D-02)                            | **ALIGNÉE** — `MemberEventPageItem` inclut `myResponse` + `responseSummary`                                                           |
| 76    | Formulaires article création/édition (A-03)                            | **ALIGNÉE** — `ArticleFormPageData` ajouté contrat §3.1                                                                               |
| 77    | Uploads R2 documents PDF (A-04, I-027, D-08)                           | **CONFIRMÉE OBLIGATOIRE V1** (Q3) — testable en local seulement (Q4)                                                                  |
| 78    | Uploads R2 photos album + WebP (A-04, A-10, D-08)                      | **CONFIRMÉE OBLIGATOIRE V1** (Q3) — testable en local seulement (Q4)                                                                  |
| 79    | Uploads R2 photo profil (A-04, A-06, D-08)                             | **CONFIRMÉE OBLIGATOIRE V1** (Q3) — testable en local seulement (Q4)                                                                  |
| 80    | Notifications OneSignal réel + abonnements (A-05, A-14, D-09)          | **CONFIRMÉE OBLIGATOIRE V1** (Q3)                                                                                                     |
| 81    | Suppression compte parcours complet (A-06)                             | **CONFIRMÉE OBLIGATOIRE V1** (Q3)                                                                                                     |
| 82    | TLS PostgreSQL vérification certificat (A-07)                          | **ALIGNÉE** (Q13) — `rejectUnauthorized: true` local + CA ; documenter Hyperdrive séparément                                           |
| 83    | Dashboard filtre dates avant LIMIT (A-08)                              | **ALIGNÉE**                                                                                                                           |
| 84    | Données publiques source unique Neon (A-09, A-19)                      | **ALIGNÉE** (Q11) — `lib/data/` retiré, loaders publics sur Neon                                                                      |
| 85    | Page médias publique implémentation (A-10)                             | **ALIGNÉE** (Q12) — galerie publique R2, testable local (Q4)                                                                          |
| 86    | Jour Europe/Paris source unique (A-11, A-22, D-09)                     | **ALIGNÉE** (Q14) — `TODAY` supprimé, `parisToday()` recalculé + `app.today_paris()` SQL                                               |
| 87    | R2 bindings alignement noms (A-12, D-08, I-027, R-012)                 | **ALIGNÉE** (Q4) — `wrangler.local.jsonc` R2 actif, `wrangler.jsonc` R2 inactif prod ; point de contrôle client activation R2 prod   |
| 88    | Sitemap URLs publiques réelles (A-19, A-09)                            | **ALIGNÉE**                                                                                                                           |
| 89    | Invitation TTL 1 h alignement brief (A-33, D-05)                       | **ALIGNÉE** (Q2) — `expires_at = now() + 3600_000` ; nettoyage jetons test                                                            |
| 90    | Réinitialisation mot de passe parcours complet (A-37, D-07)            | **ALIGNÉE**                                                                                                                           |
| 91    | Connexion conservation `redirectTo` (A-38)                             | **ALIGNÉE**                                                                                                                           |
| 92    | Origine invitation URL canonique serveur (A-16)                        | **ALIGNÉE** (Q16) — `BETTER_AUTH_URL`                                                                                                 |
| 93    | Échappement HTML noms e-mails (A-15)                                   | **ALIGNÉE** (Q17) — `escapeHtml(user.name)`                                                                                           |
| 94    | Limite taille corps JSON/multipart (A-35)                              | **ALIGNÉE** (Q15) — 1 Mo JSON / 500 Ko form                                                                                           |
| 95    | Nettoyage fichiers parasites (A-36)                                    | **ALIGNÉE**                                                                                                                           |
| 96    | Contrainte unique chef/pupitre (A-17)                                  | **NOUVELLE MIGRATION 0009** (Q5) — nettoyage doublons + index unique partiel                                                          |
| 97    | Singleton `storage_usage` (A-18)                                       | **NOUVELLE MIGRATION 0010** (Q6) — clé constante + contrainte `CHECK`                                                                 |
| 98    | Agrégats RSVP via fonction SQL (A-13)                                  | **ALIGNÉE**                                                                                                                           |
| 99    | Politique notifications masquer UUID destinataires (A-14)              | **ALIGNÉE**                                                                                                                           |
| 100   | Overview chargement indépendant notifications/documents (A-25)         | **ALIGNÉE**                                                                                                                           |
| 101   | Compteur notifications pupitre filtrage explicite (A-26)               | **ALIGNÉE**                                                                                                                           |
| 102   | Niveau musicien contrat nullable unifié (A-28)                         | **ALIGNÉE**                                                                                                                           |
| 103   | Polices / priorités images / meta description (A-29, A-30, A-31)       | **ALIGNÉE**                                                                                                                           |
| 104   | Nettoyage modules vides / `gitkeep` (A-32)                             | **ALIGNÉE**                                                                                                                           |
| 105   | RLS `can_view_presence` contrôle rôle (SEC-RLS-E01)                    | **ALIGNÉE**                                                                                                                           |
| 106   | RLS `create_event` avec `p_location` (SEC-RLS-M02)                     | **ALIGNÉE**                                                                                                                           |
| 107   | RLS `invitation_pupitres` REVOKE DELETE (SEC-RLS-F01)                  | **ALIGNÉE**                                                                                                                           |
| 108   | RLS `pupitre` sans ciblage refusé (SEC-RLS-F02)                        | **ALIGNÉE**                                                                                                                           |
| 109   | RLS `cancelled_by` protégé (SEC-RLS-F03)                               | **ALIGNÉE**                                                                                                                           |
| 110   | RLS `events_insert` vérifie `created_by` (SEC-RLS-F04)                 | **ALIGNÉE**                                                                                                                           |
| 111   | RLS assertion `session_user = bagad_app` (SEC-RLS-F05)                 | **ALIGNÉE**                                                                                                                           |
| 112   | RLS `profile_pupitres_select` restreindre `is_chef` (SEC-RLS-F06)      | **TRANCHÉE 2026-12-02 — option A (statu quo `0002`)** : « le rang de chacun est visible entre membres » ; `app.is_chef_of` (0011) seule voie dans le code ; policy inchangée ; étape 125 = doc + matrice SQL |
| 113   | Instantanés `drizzle/meta/` manquants (SEC-RLS-F07)                    | **ALIGNÉE**                                                                                                                           |

**État des étapes 114–125 au 2026-12-02 (détail ci-dessous) :** migration `0013_articles_public_model` (A1 + A2, étape 114), fonctions lecture publique repli fr + `app.public_authors` (115), loaders publics alignés + DTO `PublicArticle` (116), TLS `src/lib/db/index.ts` A3.1 révisée et autorisée (117), **étape 118 ABANDONNÉE** (`.env.example` retiré — décision client 2026-12-02 : `.env` et `.dev.vars` sont écrits manuellement), `image-size` 2.3.0 A3.2 (**119 LIVRÉE**), `@sveltejs/kit` 2.70.4 B2 (**120 LIVRÉE**), limites de corps applicative Q15 (121), snapshots Drizzle `0005`–`0012` (122), composants publics guards nullables (123), `pnpm run check` + `build` (124). **Étape 125 (Q18) PLANIFIÉE 2026-12-02 — option A retenue** (« le rang de chacun est visible entre membres ») : documentation + matrice SQL par rôle uniquement, aucun changement code/base, pas de migration `0014`. B1 : R2 prod inactif en V1, activation en V1.1. B2 : risque 66 vulnérabilités transitives accepté pour l'agent sécurité.

| Étape | Description                                                                                                                                           | État                    |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| 114   | Migration `0013_articles_public_model` (A1 + A2, 2026-12-02) : colonnes `category`, `image_url`, `image_alt` (nullables) + colonnes i18n M1 (`title_en/br`, `excerpt_en/br`, `content_en/br`, repli `COALESCE` fr, fr = colonnes existantes) + vue `app.public_authors(id, first_name, last_name)` + `src/lib/db/schema.ts` + seed `category`/`image_*` depuis données statiques supprimées | PLANIFIÉE (B) |
| 115   | Fonctions backend lecture publique : paramètre `lang`, repli `COALESCE(NULLIF(col_lang, ''), col_fr)`, `app.public_authors` remplace la jointure directe `profiles` côté public ; jamais de valeur vide servie | PLANIFIÉE (B) |
| 116   | Loaders publics alignés (`accueil`, `agenda`, `articles`, `articles/[slug]`, `media`) + DTO `PublicArticle` définitif ; `lang` validé par `isLang` ; seul `fr` publié pour l'instant (en/br structurels, contenu ajouté par l'admin ultérieurement) | PLANIFIÉE (F) |
| 117   | Correction TLS `src/lib/db/index.ts` (A3.1, autorisée 2026-12-02) : import `buildPgClientConfig` (`src/lib/server/pg-tls.ts`), retrait `ssl: { rejectUnauthorized: false }`, commentaires restaurés ; suppression du doublon `src/lib/server/db-connection.ts` si pertinent | PLANIFIÉE (B) |
| 118   | ~~`.env.example` : variables serveur (Neon `DATABASE_URL`, Better Auth, OneSignal, Resend, Turnstile, buckets R2)~~ — **ABANDONNÉE par décision client du 2026-12-02** : le client écrit lui-même `.env` et `.dev.vars` à la main (`.dev.vars` = `wrangler dev` uniquement) ; aucun agent ne crée ni ne modifie de fichier d'environnement (règle §2.4). Le numéro est **conservé** pour ne pas casser les renvois des autres documents ; il n'est **pas** réutilisé. | ABANDONNÉE (2026-12-02) |
| 119   | Lot mainteneur : `image-size` 2.1.0 → **2.3.0 exact** (A3.2) en `dependencies`, import racine uniquement, aucune autre dépendance ; **exige Node >= 22** | **LIVRÉE 2026-12-02** (`2.3.0` installé, `pnpm install --frozen-lockfile` + `build` OK) |
| 120   | Lot mainteneur : `@sveltejs/kit` 2.61.1 → **2.70.4**, épinglé **sans `^`**, en `devDependencies` (B2 ; corrige 4 High ; 3 Critical Kit 3.x reportés V2 ; 66 vulnérabilités transitives = risque accepté consigné pour l'agent sécurité) | **LIVRÉE 2026-12-02** (`2.70.4` installé, `build` OK, `check` inchangé) |
| 121   | Limites de corps applicative (Q15) : `POST /api/member/action` 1 Mo JSON + route contact 500 Ko multipart ; refus précoce `413` `payload_too_large` ; lecture streaming avec compteur d'octets ; `Content-Length` déclaré excessif refusé tôt | PLANIFIÉE (F) |
| 122   | Snapshots Drizzle `drizzle/meta/` manquants depuis `0005` : générer `0005`–`0012`, trier `_journal.json` par `idx` croissant, un instantané par `idx` (le dernier) | PLANIFIÉE (B/M) |
| 123   | Composants publics : guards nullables (`category`, `imageUrl`, `imageAlt`, `og:image`) ; affichage carte avec image/catégorie ; rien affiché si absent, aucune valeur inventée | PLANIFIÉE (F) |
| 124   | `pnpm run check` 0 erreur (+ correction des 23 erreurs `src/routes/**` si présentes) + `pnpm run build`, exécutés sur **Node >= 22** (22.16.0 local / CI Node 22 — §5.1) | PLANIFIÉE (F+B) |
| 125   | Q18 — EN ATTENTE D'ARBITRAGE CLIENT : si B → migration `0014_profile_pupitres_is_chef_masking` + réécriture des 6 lectures (`shell.ts`, `profile.ts`, `pupitre.ts`, `adminMembers.ts`, `commands.ts`, `notifications.ts`) via fonctions `app.*` SECURITY DEFINER + privilèges colonne ; si A → statu quo `0002`, risque résiduel documenté ; si C → policy `app.shares_pupitre` | NON PLANIFIÉE (bloquée par arbitrage client) |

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
| Montées de version **mineures/patch** constatées par l'audit du 2026-11-18 (hors paquets des étapes 50, 51, 119 et 120) | Elles sont réelles mais un `pnpm install` libre en ferait bouger une trentaine d'un coup : le diff du verrou deviendrait inattribuable. Traitées par lots ultérieurs, après l'étape 47 (§8).                                                                                              |
| Migration des traductions vers `svelte-i18n`                                                                  | **Hors périmètre de ce plan.** Le paquet reste conservé ; les dictionnaires typés `fr`/`en`/`br` demeurent le mécanisme utilisé par le site public. Aucune migration de traduction n'est prévue.                                                                                          |
| **Icônes** : installation de `lucide-svelte` ou migration du paquet d'icônes                                  | **Sans objet — déjà satisfait.** `@lucide/svelte` 1.71.0 est installé et utilisé ; `lucide-svelte` est l'ancien nom déprécié (2026-11-10) et n'existe que dans `src/autre/`. Décision client du 2026-11-18 : aucune installation, aucune migration (`docs/questions.md` D-2026-11-18-08). |

#### 2.1.1 Majeures disponibles mais **hors session** (constat du 2026-11-18)

Sept majeures sont publiées et **volontairement différées** : aucune n'apporte de valeur fonctionnelle sur un design figé à 98 %, et chacune entraîne un lot solidaire de paquets. Elles sont consignées ici pour ne pas être « découvertes » en cours de session. À ces sept s'ajoutent les trois déjà différées (Tailwind 4, Zod 4, Svelte 6).

| Paquet                                                             | Verrouillé le 2026-11-18 | Majeure disponible        | Contrainte qui interdit la montée en session                                                                                                               |
| ------------------------------------------------------------------ | ------------------------ | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@sveltejs/kit`                                                    | 2.61.1 (2.70.4 depuis le 2026-12-02) | **3.3.1**                 | peer `svelte ^5.57.1` + `vite ^8.0.12` : entraîne un lot Svelte/Kit/adaptateur, hors périmètre.                                                            |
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
| Stockage : bindings Workers figés `R2_PUBLIC` / `R2_PRIVATE` (à ne pas confondre avec les clés d'environnement `R2_BUCKET_PUBLIC` / `R2_BUCKET_PRIVATE`, §2.4), aucun objet privé servi par URL publique, **aucune URL signée**                     | Décision Q-2026-11-08-04 ; les objets privés passent par `GET /api/files/private/...` après guard.                                                                                                                                                                                                                                                                                                                                                                                |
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
| `image-size` : **2.3.0 exact**, import de la racine uniquement (étape 119 ; 2.1.0 auparavant, étape 51)              | Seule API compatible Workers : la racine ne charge aucun module Node, contrairement au sous-chemin `image-size/fromFile` qui est interdit. Version épinglée pour que la compatibilité Workers ne dérive pas silencieusement. **2.3.0 exige Node >= 22** (§5.1).                                                                                                                                                                                                                     |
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

### 2.4 Environnement — `.env` et `.dev.vars` (décision client 2026-12-02)

Cette règle **prévaut sur toute autre mention d'environnement** dans ce plan. Elle ne concerne aucun secret : elle fixe seulement qui a le droit de toucher aux fichiers.

| Règle | Contenu opposable |
| ----- | ----------------- |
| **Fichiers autorisés** | **Deux seulement**, à la racine : `.env` et `.dev.vars`, avec un **jeu de clés identique**. Aucun autre fichier d'environnement n'existe : `.env.example`, `.env.local`, `.env.test` sont **interdits** (l'ancienne étape 118 « `.env.example` » est **ABANDONNÉE**). |
| **Qui les écrit** | **Le client, manuellement, hors chaîne d'agents.** Aucun agent ne crée, ne modifie, ne complète ni ne régénère ces deux fichiers. Aucune fiche agent n'est élargie pour cela. |
| **`.dev.vars`** | **Usage manuel uniquement** (`wrangler dev`). Jamais lu, cité, recopié ni exposé par un agent, dans quelque livrable que ce soit. |
| **Secrets** | Aucune valeur secrète recopiée dans un rapport, un journal, une réponse, un test ou un commit. Les documents ne nomment que les **clés**. |
| **`DATABASE_URL_PRODUCTION`** | **Inutilisable** tant que la mise en production n'est pas explicitement autorisée par le client. Seule la branche Neon `test` (`DATABASE_URL`) est accessible. |
| **Contrôle avant release** | Le déployeur vérifie la **présence et la complétude** de `.env` (clés ci-dessous) avant toute mise en production — **sans en lire les valeurs** au-delà de la présence de la clé. |

**Clés du jeu d'environnement** (noms seuls, aucune valeur) : `DATABASE_URL` (branche Neon `test`), `DATABASE_URL_APP`, `DATABASE_URL_PRODUCTION` (**interdite**), `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`, `BETTER_AUTH_API_KEY`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CONTACT_EMAIL`, `CONTACT_FROM`, `RESEND_API_KEY`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `ONESIGNAL_APP_ID`, `ONESIGNAL_REST_API_KEY`, `SEED_USER_PASSWORD`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, **`R2_BUCKET_PUBLIC`**, **`R2_BUCKET_PRIVATE`**.

> **À ne pas confondre — deux objets distincts, signalé au Chef :**
> - **Variables d'environnement** (`.env` / `.dev.vars`) : `R2_BUCKET_PUBLIC` / `R2_BUCKET_PRIVATE` (et non `R2_PUBLIC` / `R2_PRIVATE`).
> - **Bindings Cloudflare Workers** (lus par le code `src/lib/server/blobs.ts` et `src/lib/server/files.ts`, déclarés dans `wrangler*.jsonc`) : `R2_PUBLIC` / `R2_PRIVATE` — ce sont des bindings, pas des variables d'environnement.
> L'écart actuel (`wrangler.jsonc` déclare `PUBLIC_STORAGE` / `PRIVATE_FILES`, le code attend `R2_PUBLIC` / `R2_PRIVATE`) est **déjà couvert par l'étape 87** et n'est pas résolu par cette révision. Les mentions de bindings de ce plan restent donc `R2_PUBLIC` / `R2_PRIVATE` : les renommer en `R2_BUCKET_*` rendrait le plan faux vis-à-vis du code.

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

- **Livrable** : Configuration Cloudflare Production (Hyperdrive `bagad-prod` → Neon `production`, secrets Resend/Turnstile/OneSignal) ; déploiement Pages branche `production` ; vérification guards/RLS sur `production`. **R2 NON activé en production (décision B1, 2026-12-02)** : bindings `R2_PUBLIC`/`R2_PRIVATE` déclarés dans `wrangler.jsonc` mais inactifs ; les parcours upload (étapes 77–79, 84) sont livrés **fonctionnels en local/test uniquement** (`wrangler.local.jsonc`). **Contraintes d'environnement à vérifier avant release** : `NODE_VERSION` Cloudflare Pages **>= 22** (contrainte `image-size` 2.3.0, §5.1) ; **présence** des clés de `.env` contrôlée par le déployeur **sans en lire les valeurs** (§2.4 — fichier écrit manuellement par le client, aucun agent ne le modifie)
- **Testable** : Site accessible sur domaine production ; espace adhérents fonctionnel ; RLS efficace ; logs sans erreur critique ; parcours R2 documentés « indisponibles en prod V1 » (point de contrôle client **« activation R2 prod » déplacé en V1.1** — Q4 complétée 2026-12-02)
- **Dépend de** : Étapes 36–45 ; **Q-2026-11-30-01** + **B1 (2026-12-02)** : déploiement V1 **sans** R2 prod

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

> **Mise à jour 2026-12-02** — alignement sur `package.json` / `pnpm-lock.yaml` réels (mises à jour installées : `image-size` 2.3.0, `@sveltejs/kit` 2.70.4) et décision client 2026-11-20 (svelte-i18n abandonné). Les versions indiquées sont les **versions verrouillées** (lockfile), non les planchers de plage.

| Package                          | Usage                   | Raison                                                                                     | Alternative           | Statut                          |
| -------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------ | --------------------- | ------------------------------- |
| `@sveltejs/kit`                  | Framework               | SvelteKit **2.70.4 épinglé sans `^`**, en `devDependencies` (2.61.1 → 2.70.4, mineure 2.x, décision B2 2026-12-02 : corrige 4 High ; majeure 3.3.1 différée V2 avec les 3 Critical) | —                     | **2.70.4 INSTALLÉ le 2026-12-02 — étape 120 LIVRÉE** (`pnpm install --frozen-lockfile` + `build` OK) |
| `@sveltejs/adapter-cloudflare`   | Déploiement             | 7.2.10 (majeure 8.0.3 requiert Kit 3)                                                      | —                     | Verrouillé 7.2.10               |
| `better-auth`                    | Authentification        | 1.7.x (peer Drizzle ^0.45.2) — plage resserrée à `~1.7.18`                                | —                     | ~1.7.18                         |
| `drizzle-orm`                    | ORM                     | 0.45.4 (peer Better Auth 1.7 exige ^0.45.2)                                                | —                     | **0.45.4 (étape 48 ✅)**        |
| `drizzle-kit`                    | Migrations              | 0.31.11 (peer Better Auth 1.7 exige >=0.31.4)                                              | —                     | **0.31.11 (étape 48 ✅)**       |
| `pg` + `drizzle-orm/node-postgres` | Driver DB             | Hyperdrive + Neon (décision Q-2026-11-08-01)                                               | `neon-serverless`     | Installé (8.23.1 / 4.1.1)       |
| `@lucide/svelte`                 | Icônes                  | 1.71.0 installé, utilisé ; `lucide-svelte` déprécié (2026-11-10) ; épinglé sans `^`       | —                     | **Installé, conservé (1.71.0)** |
| `svelte-i18n`                    | i18n (inactif)          | **Installé en `dependencies` v4.0.1 (étape 52) — décision client 2026-11-20 : abandonné** | Dictionnaires typés   | **À RETIRER (Option A)** — action mainteneur : `pnpm remove svelte-i18n` (supprime aussi `esbuild@0.19.12` et ~51 paquets CLI transitifs). Aligné sur décision client. |
| `resend`                         | E-mails                 | 4.8.0 (majeure 6.38.1 disponible, différée §2.1.1 — gain graphe seulement)                | —                     | 4.8.0 (verrouillé)              |
| `image-size`                     | Validation images       | **2.3.0 exact** (import racine uniquement, compatible Workers) ; **exige `engines.node >= 22`**      | `sharp` (natif)       | **2.3.0 INSTALLÉ le 2026-12-02 — étape 119 LIVRÉE** (`dependencies`, A3.2 ; 2.1.0 avant le lot, étape 49 ✅) |
| `leaflet`                        | Carte contact           | 1.9.4 confirmé utilisé (page Contact, `Map.svelte`, import dynamique `onMount`)            | —                     | Installé 1.9.4 (stable, 2.0 β)  |
| `zod`                            | Validation              | 3.x via `better-call` ; 4.6.7 transitif neutralisé par `ssr.noExternal`                   | —                     | Transitif, non direct           |
| `@better-auth/infra`             | —                       | **Retiré** (seule source peer `zod` >=4.1.12 non satisfait, aucun import)                 | —                     | **Retiré (étape 49 ✅)**        |
| `@vitest/browser-playwright`     | Tests E2E               | Chaîne solidaire Vitest 4 (majeure 5.1.1 différée §2.1.1)                                 | —                     | Verrouillé 4.1.7                |
| `@cloudflare/workers-types`      | Types Workers           | 4.20260702.1 (majeure 5 couplée à adaptateur)                                              | —                     | Verrouillé                      |
| `prettier-plugin-svelte`         | Formatage               | 3.5.2 (majeure 4.2.0 différée §2.1.1)                                                      | —                     | Verrouillé                      |
| `sharp`                          | —                       | **Interdit** (binaire natif, inutilisable sur Workers)                                     | `image-size` + Image Resizing | **Non installé**           |
| `playwright`                     | Tests E2E (navigateur)  | 1.60.0 verrouillé (plan citait 1.59 obsolète) ; 1.65.1 dispo avec chaîne Vitest 5        | —                     | Verrouillé 1.60.0               |
| `@playwright/test`               | Tests E2E (runner)      | Non listé séparément (inclus dans `playwright`)                                            | —                     | —                               |
| `@lhci/cli`                      | CI Lighthouse           | 0.13.0 installé en `dependencies` (build only)                                             | —                     | Installé                        |
| `postgres`                       | Driver alternatif       | 4.1.1 (utilisé par `drizzle-orm` via `postgres` dialect optionnel)                         | `pg`                  | Installé                        |

### 5.1 Versions verrouillées et contrainte Node (état au 2026-12-02)

| Élément                | Valeur opposable                                                                                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@sveltejs/kit`        | **`2.70.4`**, épinglé **sans `^`**, déclaré en `devDependencies`. Majeure 3.x **non installée** (décision client B2, reportée V2).                                                                                |
| `image-size`           | **`2.3.0` exact**, déclaré en `dependencies`. Import racine (`image-size`) uniquement — aucun import profond, aucun `sharp`.                                                                                      |
| **Node.js**            | **`>= 22` obligatoire** (contrainte `engines` de `image-size` 2.3.0). Poste local **22.16.0** ; CI sur **Node 22** ; `NODE_VERSION` Cloudflare Pages **à vérifier par le déployeur avant toute release** (étape 46). |
| Règle de verrou        | `pnpm-lock.yaml` seul verrou ; `package-lock.json` interdit ; toute montée passe par un lot mainteneur distinct (§4).                                                                                            |

> Toute exécution de `pnpm run check` ou `pnpm run build` sur Node < 22 est invalide : le résultat ne vaut pas preuve (étape 124).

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
| 0004 | `pupitre_slug`                                         | test    | Appliquée        | Additive, jamais modifiée       |
| 0005 | `bureau_title`                                         | test    | Appliquée        | Additive, jamais modifiée       |
| 0006 | `rls_hardening` (événements + présences + annuaire)    | test    | **Appliquée**    | Additive, **E01/M02 corrigés**  |
| 0007 | `events_delete_policy_fix`                             | test    | **Appliquée**    | Additive, corrige `events_delete` via `can_manage_event` |
| 0008 | `storage_quota_functions`                              | test    | **Appliquée**    | Additive, 3 fonctions quota     |
| 0009 | `unique_chef_per_pupitre` (A-17, Q5)                   | test    | **APPLIQUÉE**    | Additive, index unique partiel `WHERE is_chef = true` + nettoyage doublons. **Incident documenté** : la première version du `DELETE` omettait le prédicat `is_chef` → perte des affectations sur `test`, réparée par `scripts/repair-profile-pupitres.mjs` ; prédicat rendu explicite (correctif 2026-12-01, voir `docs/database.md` §8) |
| 0010 | `storage_usage_singleton` (A-18, Q6)                   | test    | **APPLIQUÉE**    | Additive, clé constante `00000000-0000-0000-0000-000000000001` + `CHECK` + migration données `test` |
| 0011 | `rls_functions` (Q18, Q14, SEC-RLS-F06)                | test    | **APPLIQUÉE**    | Additive : `app.is_chef_of(p_pupitre)` + `app.today_paris()` `SECURITY DEFINER` ; **restriction de `profile_pupitres_select` GELÉE** (arbitrage 2026-12-02, étape 112) |
| 0012 | `seed_public_data` (Q11, A-09)                         | test    | **APPLIQUÉE**    | Seed agenda + articles depuis les anciennes données statiques ; **fr uniquement** (A1, 2026-12-02) : aucune colonne en/br alimentée |
| 0013 | `articles_public_model` (A1 + A2, 2026-12-02)          | test    | **APPLIQUÉE** (étape 114) | Additive : `category`, `image_url`, `image_alt` + colonnes i18n M1 (`title_en/br`, `excerpt_en/br`, `content_en/br`, fr = colonnes existantes) + vue `app.public_authors` + seed `category`/`image_*` depuis `git show HEAD~:src/lib/data/articles.ts` |
| 0014 | **abandonnée** — `profile_pupitres_is_chef_masking` non créée | —   | **NON UTILISÉE** (décision 2026-12-02) | Q18 tranchée **option A** (statu quo `0002`, « le rang de chacun est visible entre membres ») : aucune migration, aucun privilège colonne, aucune réécriture de lectures ; le numéro 0014 reste libre |

> **Correction 2026-12-02 (conflit C-2026-12-02-01) :** le tableau ci-dessus reprend l'**état réel du disque `drizzle/`** (`meta/_journal.json` : 0000–0013, `0013` = `articles_public_model` livrée). La version du 2026-11-30 réservait 0011/0012/0013 à d'autres objets ; le disque fait foi. Le prochain numéro libre est **`0014`** (la réservation Q18 est abandonnée : option A retenue le 2026-12-02, voir la ligne 0014).

**Rappel absolu** : une migration appliquée n'est **jamais** modifiée. Toute correction passe par une nouvelle migration additive. `production` n'est touchée qu'après validation explicite du client, toujours après `test`. **Garde-fou destructeur (leçon de l'incident 0009, 2026-12-01)** : toute migration contenant un `DELETE` / `UPDATE` / `DROP` de données doit être **prévisualisée par le `SELECT` équivalent sur `test`** avant exécution (l'incident 0009 — `DELETE` sans prédicat `is_chef` — a supprimé toutes les affectations de `test`, réparées par `scripts/repair-profile-pupitres.mjs`) ; le prédicat de ciblage doit être explicite et commenté dans le fichier de migration.

---

## 8. Majeures différées et dette de verrouillage

### 8.1 Majeures hors session (rappel §2.1.1)

| Paquet                          | Actuel | Majeure | Pourquoi différée                                                           |
| ------------------------------- | ------ | ------- | --------------------------------------------------------------------------- |
| `@sveltejs/kit`                 | 2.70.4 | 3.3.1   | Lot Svelte/Kit/adaptateur, hors périmètre design figé                       |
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

#### Étape 82 (B) : TLS PostgreSQL — vérification certificat — A-07 — **RÉVISÉE 2026-12-02 (A3.1 AUTORISÉE)**

- **Livrable** : `src/lib/db/index.ts` **modifié** (autorisation client révisée 2026-12-02) : `connectDatabase` utilise **`buildPgClientConfig`** (`src/lib/server/pg-tls.ts`) — plus de `ssl: { rejectUnauthorized: false }` en code versionné ; `src/hooks.server.ts` importe `connectDatabase` depuis `$lib/db` ; `src/lib/server/db-connection.ts` (doublon durci) **supprimé** ; commentaires perdus restaurés. `db-admin.ts` inchangé (déjà sur `buildPgClientConfig`). Documenter Hyperdrive (terminaison TLS Cloudflare) séparément dans `docs/database.md` §1
- **Testable** : `pnpm run check`/`build` OK ; `grep rejectUnauthorized` → seul `pg-tls.ts` ; connexion locale Neon `test` avec vérification certificat OK ; **vérification runtime Testeur** : le certificat est réellement présenté/vérifié (Neon direct local ; Hyperdrive sur Cloudflare)
- **Dépend de** : Rien — **A-07 complètement couvert côté code** (plus de risque résiduel pour l'agent sécurité)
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

- **Livrable** : `wrangler.jsonc` (production/git) : bindings R2 nommés `R2_PUBLIC` / `R2_PRIVATE` (conformes au code `blobs.ts`, `files.ts`) ; **R2 non activé en production** (Q-2026-11-30-01 + **B1 2026-12-02 : V1 déployée sans R2 prod, activation = point de contrôle V1.1**) ; `wrangler.local.jsonc` (local/test) : mêmes bindings **actifs** pour tests locaux ; `src/lib/server/blobs.ts` et `files.ts` lisent ces noms. **Ce sont des bindings Workers, distincts des clés d'environnement `R2_BUCKET_PUBLIC` / `R2_BUCKET_PRIVATE` (§2.4)**
- **Testable** : Local/test : upload/download R2 fonctionnels ; Production V1 : build passe, bindings déclarés mais R2 inactif — parcours upload indisponibles en prod jusqu'à V1.1 (documenté, accepté par le client B1)
- **Dépend de** : Q-2026-11-30-01 + B1 (2026-12-02)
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

#### Étape 112 (B) : RLS — `profile_pupitres_select` et `is_chef` — SEC-RLS-F06 — **TRANCHÉE 2026-12-02 : option A (statu quo `0002`)**

- **Livrable** : la policy `profile_pupitres_select` de `0002` (`profile_id = app.current_profile_id() OR app.is_active()`) reste en vigueur **inchangée** — décision client « **le rang de chacun est visible entre membres** ». **Aucune migration `0014`**, aucun privilège colonne, aucune réécriture de lectures. `app.is_chef_of(p_pupitre)` `SECURITY DEFINER` (0011) reste la **seule voie sanctionnée dans le code** pour les vérifications serveur ; l'exposition UI de `isChef` d'autrui reste limitée à `getPupitrePage` (section membres) et `listAdminMembersPage`. La lisibilité SQL de `is_chef` par tout membre actif est un **comportement produit accepté** par le client ; note pour l'agent sécurité dans `equipe/SECURITE.md` (non bloquante). Étape 125 : documentation + matrice SQL par rôle sur `test`, aucun changement code/base
- **Testable** : `app.is_chef_of` appelée par toutes les vérifications serveur ; `grep is_chef` dans les DTO → 0 occurrence hors `getPupitrePage`/`listAdminMembersPage` (projections autorisées, Q-2026-11-25-01)
- **Dépend de** : Étape 52 ; arbitrage consigné dans `docs/questions.md` (Q18, section 2026-12-02)
- **Contrat** : `equipe/SECURITE.md` §4.4, `docs/database.md` §6/§9, `equipe/CONTRAT_API.md` §12.8

#### Étape 113 (B) : Instantanés `drizzle/meta/` manquants — SEC-RLS-F07

- **Livrable** : Génération instantanés `0005_snapshot.json` et `0006_snapshot.json` sur copie dossier ; vérification `git status drizzle/`
- **Testable** : `drizzle-kit generate` ne propose pas de recréer objets existants ; `equipe/SECURITE.md` F07 levé
- **Dépend de** : Étape 52
- **Contrat** : — (outillage)

---

## 11.3 Questions 2026-11-30 — **TOUTES TRANCHÉES 2026-12-01**

> Consignées dans `docs/questions.md` (section 2026-11-30). Décisions client intégrées ci-dessous. Les 5 questions 2026-11-20 (Q1–Q5) et les 10 éditoriales restent ouvertes.

| # | Sujet | Décision client | Conséquence plan / contrat |
|---|-------|-----------------|----------------------------|
| **Q1** | Visibilité événement chef (D-04) | **A** — `brief.md` §2 bis → `interne` + 1 pupitre | `brief.md` corrigé ; `normalizeInput()` déjà conforme ; contrat §9.8/§11.2/§12.1 aligné |
| **Q2** | TTL invitation 1 h vs 7 j (A-33, D-05) | **A** — 1 h partout + nettoyage jetons `test` | `commands.ts` `expires_at = now() + 3600_000` ; `AdminInvitationsPage` libellés ; migration nettoyage si lignes |
| **Q3** | Périmètre V1 uploads/OneSignal/suppression (A-04, A-05, A-06) | **A** — livrer vraiment (étapes 77–81) | Étapes 77–81 **confirmées obligatoires** V1 |
| **Q4** | Déploiement V1 avec/sans R2 prod (A-12, D-08, Q-2026-11-30-01) | **Règle client** : `wrangler.local.jsonc` = local/test R2 actif ; `wrangler.jsonc` = git/prod R2 inactif | Étapes 77–79/84 testables local seulement ; **point de contrôle client « activation R2 prod » avant release finale** ; contrat §10/§12.4 documenté |
| **Q5** | Contrainte unique chef/pupitre (A-17) | **A** — nettoyage doublons + index unique partiel | Migration **0009** additive (après 0008) ; étape 96 du plan |
| **Q6** | Singleton `storage_usage` (A-18) | **A** — UUID constant + `CHECK` | Migration **0010** additive (après 0009) ; étape 97 du plan |
| **Q7** | Suppression événement chef — cascade réponses (SEC-RLS-M03) | **Client** — suppression = définitive + `ON DELETE CASCADE` réponses. Pas d'annulation. Événements passés modifiables, visibilité figée. | `events_delete` : conserver cascade ; documenter §12.2 que suppression événement ≠ suppression compte (anonymisation). `docs/event.md` mis à jour. |
| **Q8** | Événements `pupitre` existants modifiables (Q1 2026-11-20) | **B** — 4 événements `test` modifiables, `OLD.visibility` figée | `events_update` policy : `WITH CHECK (visibility = OLD.visibility)` pour ces cas (ou garde applicative). Pas de réécriture données. |
| **Q9** | `can_view_event` branche `created_by` (Q2 2026-11-20) | **A** — conserver branche créateur | Aucun changement code/base ; confirmation consignée. |
| **Q10** | Chef multi-pupitres + événement multi-pupitres (Q3 2026-11-20) | **A** — statu quo : exactement 1 pupitre | Aucun changement ; règle simple V1 confirmée. |
| **Q11** | Source données publiques unique (A-09) | **A** — Neon seulement (`visibility='public'`, `is_published=true`) | Loaders publics alignés ; `lib/data/agenda.ts`, `articles.ts` supprimées. |
| **Q12** | Page `/media` vide (A-10) | **A** — galerie publique R2 (local, activation prod finale) | Étape 84 confirmée ; route `/media` implémentée. |
| **Q13** | TLS `rejectUnauthorized: false` (A-07) | **A** — `true` local + CA ; documenter Hyperdrive | `src/lib/db/index.ts` & `db-admin.ts` corrigés ; `docs/database.md` §1 matrice environnements. |
| **Q14** | Clôture RSVP `TODAY` figé (A-22) | **A** — `parisToday()` recalculé + `app.today_paris()` SQL | `clock.ts` : `TODAY` supprimé ; `commands.ts` + policies RLS utilisent `app.today_paris()`. Migration additive si fonction absente. |
| **Q15** | Limite corps JSON/multipart (A-35) | **A** — 1 Mo JSON / 500 Ko multipart (413) | `api/member/action/+server.ts` + `contact/+page.server.ts` : limites explicites streaming. |
| **Q16** | Origine invitation `url.origin` (A-16) | **A** — `BETTER_AUTH_URL` canonique serveur | `api/member/action/+server.ts` ne transmet plus origine ; `buildInvitationUrl` lit `BETTER_AUTH_URL`. |
| **Q17** | Échappement HTML noms e-mails (A-15) | **A** — `escapeHtml(user.name)` systématique | `src/lib/server/auth.ts` : `sendResetPassword`, `sendVerificationEmail` corrigées. |
| **Q18** | `isChef` dans RLS `profile_pupitres_select` (SEC-RLS-F06) | **TRANCHÉE 2026-12-02 — option A (statu quo `0002`)** : « le rang de chacun est visible entre membres » | Aucune migration `0014` ; policy de `0002` inchangée ; `app.is_chef_of` (0011) seule voie sanctionnée dans le code ; étape 125 = documentation + matrice SQL (étape 112) ; contrat §12.8 aligné |

---

## 11.4 Point de contrôle client 2026-12-02 — étapes 114 à 125

Décisions client **TRANCHÉES 2026-12-02** (A1=C, A2=A, A3.1 révisée AUTORISÉE, A3.2, B1, B2, Q18=option A), consignées dans `docs/questions.md` (sections 2026-12-02). Numérotation conservée (118 abandonnée, jamais réutilisée).

#### Étape 114 (B) : Migration `0013_articles_public_model` — A1 + A2 — **LIVRÉE**

- **Livrable** : `drizzle/0013_articles_public_model.sql` (journal idx 13) : colonnes éditoriales `articles.category` / `image_url` / `image_alt` (nullables) ; colonnes i18n **M1** `title_en` / `title_br` / `excerpt_en` / `excerpt_br` / `content_en` / `content_br` (nullables ; le français reste dans `title` / `excerpt` / `content`, aucune donnée réécrite) ; vue **`app.public_authors(id, first_name, last_name)`** `WITH (security_invoker = false)` + `GRANT SELECT ... TO bagad_app` ; seed `category` / `image_*` depuis l'ancien `src/lib/data/articles.ts` (`git show HEAD~:...`), aucune valeur inventée ; `src/lib/db/schema.ts` aligné
- **Testable** : appliquée sur Neon `test` ; en `bagad_app` : `SELECT * FROM app.public_authors` OK, lecture anonyme de `public.profiles` refusée ; colonnes nullables → rien affiché si absent
- **Dépend de** : 0012 ; décisions A1/A2
- **Contrat** : `equipe/CONTRAT_API.md` §3 (DTO), §6.3, §11.2 ; `docs/database.md` §3/§8

#### Étape 115 (B) : Fonctions de lecture publique avec repli fr — **LIVRÉE**

- **Livrable** : `src/lib/server/data/public.ts` : `listPublicEvents({ lang })`, `listPublicArticles({ lang })`, `getPublicArticle({ lang, slug })` — repli `fr` `COALESCE(NULLIF(col_lang, ''), col_fr)` (jamais de valeur vide servie) ; auteur lu **uniquement** via `app.public_authors` (aucune jointure publique sur `profiles`)
- **Testable** : `lang = 'en'` sans traduction → contenu `fr` servi ; article publié lisible anonymement, brouillon → `null`
- **Dépend de** : Étape 114
- **Contrat** : `equipe/CONTRAT_API.md` §11.2

#### Étape 116 (F) : Loaders publics alignés + DTO définitif

- **Livrable** : loaders `(public)/[lang=lang]` (`+page.server.ts`, `articles/+page.server.ts`, `articles/[slug]/+page.server.ts`) consomment les fonctions de l'étape 115 ; alignement de `src/lib/types.ts` (`PublicArticle` legacy `ArticleSection[]` → `content: string` Markdown — le contrat §3 fait foi, conflit C-2026-12-02-02) ; composants publics : `category` / `imageUrl` / `imageAlt` nullables → bloc non rendu si absent
- **Testable** : `pnpm run check` vert sur les routes publiques ; page article avec et sans image
- **Dépend de** : Étape 115
- **Contrat** : §3, §6.1–§6.3

#### Étape 117 (B) : TLS `src/lib/db/index.ts` — A3.1 révisée **AUTORISÉE**

- **Livrable** : `connectDatabase` utilise `buildPgClientConfig` (`src/lib/server/pg-tls.ts`) ; plus de `ssl: { rejectUnauthorized: false }` en code versionné ; `db-connection.ts` supprimé, `hooks.server.ts` repointé, commentaires restaurés ; matrice local / Hyperdrive documentée dans `docs/database.md` §1
- **Testable** : `grep rejectUnauthorized` → seul `pg-tls.ts` ; check/build OK ; **vérification runtime Testeur** : certificat réellement présenté et vérifié (connexion directe Neon en local ; terminaison TLS Hyperdrive sur Cloudflare) — A-07 couvert côté code
- **Dépend de** : Rien
- **Contrat** : `docs/database.md` §1

#### Étape 118 : **ABANDONNÉE** (numéro conservé, jamais réutilisé)

`.env` et `.dev.vars` (racine, jeu de clés identique) sont écrits et modifiés **manuellement par le client** ; aucun agent ne les crée, ne les lit ni ne les cite, aucun secret n'est recopié ; `.env.example` / `.env.local` / `.env.test` sont **interdits** ; `DATABASE_URL_PRODUCTION` inutilisable jusqu'à autorisation explicite de mise en production. Voir §2.4 et `equipe/CONTRAT_API.md` §13 point 30.

#### Étape 119 (mainteneur) : `image-size` 2.1.0 → 2.3.0 — **LIVRÉE** (A3.2)

- **Livrable** : `dependencies` épinglé `2.3.0` exact (exige Node >= 22), import racine inchangé, entrée `docs/mises-a-jour.md`
- **Testable** : `pnpm ls image-size` → 2.3.0 ; build OK
- **Dépend de** : Rien

#### Étape 120 (mainteneur) : `@sveltejs/kit` 2.70.4 — **LIVRÉE** (B2)

- **Livrable** : `devDependencies` épinglé `2.70.4` sans `^` (corrige 4 vulnérabilités High), verrou + entrée `docs/mises-a-jour.md` ; **risque accepté consigné pour l'agent sécurité : 66 vulnérabilités transitives** restent en V1 ; les 3 Critical (Kit 3.x) sont reportées en V2 (§8)
- **Testable** : `pnpm ls @sveltejs/kit` → 2.70.4 ; check/build OK
- **Dépend de** : Rien

#### Étape 121 (B) : Limites de corps applicatives — Q15

- **Livrable** : **1 Mo JSON / 500 Ko multipart**, refus précoce `413 payload_too_large`, lecture **streaming avec compteur d'octets** aux endpoints `POST /api/member/action` (JSON) et route `contact` (multipart) ; un `Content-Length` déclaré excessif est refusé tôt, avant tout parsing
- **Testable** : POST de 1,1 Mo JSON → `413` avant parsing ; contrat §2.2 / §13 point 26
- **Dépend de** : Rien

#### Étape 122 (B) : Snapshots Drizzle `0005`–`0012` — SEC-RLS-F07

- **Livrable** : génération des instantanés manquants sur copie dossier ; `git status drizzle/` propre ; tri de `_journal.json` par `idx` croissant (§8.3)
- **Testable** : `drizzle-kit generate` ne recrée aucun objet existant ; `equipe/SECURITE.md` F07 levé
- **Dépend de** : Étape 52

#### Étape 123 (F) : Composants publics — guards nullables

- **Livrable** : cartes articles / page article / accueil : `category`, `imageUrl`, `imageAlt` nullables → aucun rendu si absent, aucune valeur inventée (A2)
- **Testable** : article sans image → pas de bloc image ; check vert
- **Dépend de** : Étape 116

#### Étape 124 (B+F) : `pnpm run check` + `pnpm run build`

- **Livrable** : correction des 23 erreurs `svelte-check` restantes dans `src/routes/**` (frontend) ; build vert ; tests 225/225 maintenus
- **Testable** : `pnpm run check` → 0 erreur ; `pnpm run build` OK
- **Dépend de** : Étapes 114–123

#### Étape 125 (B) : Q18 — **option A retenue** — documentation + matrice SQL — **PLANIFIÉE**

- **Livrable** : **aucun changement de code ni de base** (pas de migration `0014`). Documentation : policy `profile_pupitres_select` de `0002` inchangée (« le rang de chacun est visible entre membres ») ; `app.is_chef_of(p_pupitre)` (0011) seule voie sanctionnée dans le code ; matrice SQL par rôle exécutée sur `test` (membre / chef / secrétaire / admin : visibilité des lignes `profile_pupitres`) ; note pour l'agent sécurité (`equipe/SECURITE.md`) : lisibilité SQL de `is_chef` par les membres actifs = décision produit client, non bloquante
- **Testable** : matrice exécutée sur `test` et consignée dans `docs/journal.md` ; cohérence `equipe/CONTRAT_API.md` §12.8
- **Dépend de** : Étape 112 ; arbitrage client 2026-12-02 (`docs/questions.md`)
- **Contrat** : `equipe/CONTRAT_API.md` §12.8 ; `docs/database.md` §6 (matrice RLS)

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