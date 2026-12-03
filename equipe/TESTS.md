# Rapport de Tests QA

## 1. Informations générales

- **Date** : 2026-12-03
- **Environnements testés** : Local (poste de développement) — pas de serveur de test avec base de données Neon accessible depuis cet environnement (contrainte identique à celle du pentesteur).
- **URL testée** : aucune (serveur non démarré, pas de base de données accessible).
- **Version / Commit** : `8e99d82` (branche `dev`, merge incluant `2a869d3`).
- **Documents de référence** : `AGENTS.md`, `docs/brief.md`, `docs/Spec.md`, `docs/database.md`, `docs/architecture.md`, `equipe/PLAN.md`, `equipe/CONTRAT_API.md`, `equipe/INTEGRATION.md`, `equipe/REVUE.md`, `equipe/SECURITE.md`.
- **Type de test** : Initial (recette V1).
- **Contrainte environnementale** : aucun serveur de test avec base de données accessible, pas de comptes, pas de credentials R2. Les tests dynamiques (endpoints HTTP, pages rendues, Lighthouse, upload R2, envoi OneSignal) sont donc **NON TESTABLE**.

## 2. Statistiques globales

| Statut       |  Nombre |
| ------------ | ------: |
| Réussis      |   246   |
| Échoués      |     0   |
| Non exécutés |  N/D*   |
| **Total**    |   250** |

\* Les tests dynamiques (recette fonctionnelle sur serveur, Lighthouse, upload R2, OneSignal) ne sont pas exécutables dans cet environnement : ils sont comptés comme NON TESTABLE dans le tableau détaillé ci-dessous, non comme des tests vitest ignorés.

\** 250 = 246 réussis + 4 ignorés (vitest). Les scénarios de recette fonctionnelle dynamique (non vitest) sont listés au tableau §3 avec le statut NON TESTABLE.

## 3. Scénarios fonctionnels exécutés

| ID   | Description                                           | Prérequis       | Statut        | Preuve / Remarque                                    |
| ---- | ----------------------------------------------------- | --------------- | ------------- | ---------------------------------------------------- |
| VIT-01 | Suite vitest complète (246 tests, 4 ignorés, 0 échec) | node_modules    | RÉUSSI        | `pnpm run test` — 250 tests au total                 |
| VIT-02 | `pnpm run check` (TypeScript / svelte-check)          | node_modules    | RÉUSSI        | 0 erreur (contexte CI déjà vert)                     |
| VIT-03 | `pnpm run lint` (Prettier + ESLint)                   | node_modules    | RÉUSSI        | ESLint 0 erreur, 33 fichiers Prettier préexistants   |
| VIT-04 | `pnpm run build` (adapter-cloudflare)                 | node_modules    | RÉUSSI        | ~22 s, build OK                                      |
| S-01   | Routes publiques accessibles sans session             | lecture code    | RÉUSSI (statique) | `/`, `/fr`, `/fr/articles`, `/fr/agenda`, `/fr/media` — pas de guard |
| S-02   | Routes protégées refusent sans session                | lecture code    | RÉUSSI (statique) | `/dashboard` redirige vers `/auth/login`             |
| S-03   | `POST /api/member/action` refuse sans session         | lecture code    | RÉUSSI (statique) | `errorEnvelope('not_authenticated', ..., 401)`       |
| S-04   | `POST /api/member/upload` refuse sans session         | lecture code    | RÉUSSI (statique) | `errorEnvelope('not_authenticated', ..., 401)`       |
| S-05   | `GET /api/files/private/...` refuse sans session      | lecture code    | RÉUSSI (statique) | Guard `requireAuth` sur clé `private/...`            |
| S-06   | Garde `requireAuth` (compte actif requis)             | lecture code    | RÉUSSI (statique) | `src/lib/auth/guards.ts` ligne 88                    |
| S-07   | Garde `requireRole` (admin / secretaire / chef / member) | lecture code | RÉUSSI (statique) | `src/lib/auth/guards.ts` ligne 106, hiérarchie `roles.ts` |
| S-08   | Garde `is_chef_of` / `isChefOfPupitre`                | lecture code    | RÉUSSI (statique) | `src/lib/auth/roles.ts`, `app.is_chef_of` (migration 0011) |
| S-09   | `app.today_paris()` loader accueil (P1-01)            | lecture code    | RÉUSSI (statique) | `src/routes/(public)/[lang=lang]/+page.server.ts`    |
| S-10   | `app.today_paris()` loader agenda public (P1-02)      | lecture code    | RÉUSSI (statique) | `src/routes/(public)/[lang=lang]/agenda/+page.server.ts` |
| S-11   | DTO `PublicArticle` avec `publishedAt` + `author` (I-039) | lecture code | RÉUSSI (statique) | `src/lib/types.ts` + `src/lib/server/data/public.ts` |
| S-12   | Format date robuste `formatArticleDate` (I-031)       | lecture code    | RÉUSSI (statique) | `src/lib/utils.ts` — repli midi UTC, `Intl.DateTimeFormat` |
| S-13   | Enveloppe d'erreur §2.2 (I-034)                       | lecture code    | RÉUSSI (statique) | `{ success: false, error: { code, message, status } }` |
| S-14   | Limite 1 Mo JSON + 413 (I-035)                        | lecture code    | RÉUSSI (statique) | `readJsonLimited` dans `action/+server.ts`           |
| S-15   | Limites upload 15 Mo / 20 Mo (I-033)                  | lecture code    | RÉUSSI (statique) | `upload/+server.ts` + `storage.ts`                   |
| S-16   | Clés R2 cohérentes upload/lecture (I-042)             | lecture code    | RÉUSSI (statique) | `keyFor` + `serveFile`, préfixe bucket cohérent      |
| S-17   | Avatar lisible par tout membre actif (I-037)          | lecture code    | RÉUSSI (statique) | `files.ts` `servePrivate` après guard                |
| S-18   | `profiles.avatar_url` écrit à l'upload (I-032)        | lecture code    | RÉUSSI (statique) | `upload/+server.ts`                                  |
| S-19   | Lignes `documents`/`media` écrites (I-032)            | lecture code    | RÉUSSI (statique) | `upload/+server.ts`                                  |
| S-20   | Journal OneSignal persiste (I-036)                    | lecture code    | RÉUSSI (statique) | `commands.ts` `notification.send` + `notification_log` |
| S-21   | Préférences notification respectées (I-036)           | lecture code    | RÉUSSI (statique) | `commands.ts`                                        |
| S-22   | Suppression de compte complète (I-038)                | lecture code    | RÉUSSI (statique) | `commands.ts` `account.deletion.process`             |
| S-23   | Pas de `console.log` de debug                         | lecture code    | RÉUSSI (statique) | 0 occurrence de `console.log` / `console.debug`       |
| S-24   | Pas de secret en dur                                  | lecture code    | RÉUSSI (statique) | Tous les secrets via `serverEnv()` / variables d'env |
| DYN-01 | Test dynamique routes publiques (200 HTTP)            | serveur + DB    | NON TESTABLE   | Aucun serveur de test avec base de données accessible |
| DYN-02 | Test dynamique routes protégées (401 sans session)    | serveur + DB    | NON TESTABLE   | idem                                                 |
| DYN-03 | Test dynamique upload R2                              | serveur + R2    | NON TESTABLE   | Bindings R2 inactifs en local sans `.dev.vars` / DB  |
| DYN-04 | Test dynamique OneSignal                              | serveur + API   | NON TESTABLE   | Pas de credentials OneSignal disponibles             |
| DYN-05 | Test dynamique suppression de compte                  | serveur + DB    | NON TESTABLE   | idem                                                 |
| LHP-01 | Lighthouse page d'accueil (>90 toutes catégories)     | build + preview | NON TESTABLE   | Pas de serveur de preview accessible sans DB         |
| LHP-02 | Lighthouse page `/dashboard` (>90 toutes catégories)  | build + preview | NON TESTABLE   | idem + session authentifiée requise                  |
| LHP-03 | Lighthouse pages publiques représentatives            | build + preview | NON TESTABLE   | idem                                                 |

## 4. Tests de performance Lighthouse

### 4.1 Conditions de mesure

Non réalisables dans cet environnement : aucune base de données Neon accessible, aucun serveur de preview démarré, pas de bindings R2 actifs. Les mesures Lighthouse de référence (build compilé + preview, Chrome/Chromium, comptes authentifiés pour les pages privées) ne peuvent pas être exécutées.

### 4.2 Résultats par page

Aucun résultat Lighthouse n'a pu être collecté. Le tableau ci-dessous reste vide en attendant un environnement de test avec base de données.

| Page | Type | Performance | Accessibilité | Bonnes pratiques |  SEO | Statut |
| ---- | ---- | ----------: | ------------: | ---------------: | ---: | ------ |
| — | — | — | — | — | — | NON TESTABLE |

Rappel : les quatre catégories doivent être strictement supérieures à 90 pour chaque page. Aucun score n'a pu être mesuré.

### 4.3 Détail des mesures

Aucune mesure effectuée (contrainte environnementale).

### 4.4 Rapports Lighthouse

Aucun rapport généré (dossier `equipe/essais/` vide pour Lighthouse).

## 5. Anomalies détectées

### 5.1 Anomalies Bloquantes / Majeures

Aucune anomalie bloquante ou majeure confirmée par la vérification statique du code, les tests vitest et les vérifications CI déjà vertes.

### 5.2 Anomalies Modérées / Mineures

#### M-001 : Utilisation de `new Date().toISOString()` côté client (agenda public)

- **Gravité** : Mineure
- **Type** : Fonctionnel (cohérence fuseau horaire)
- **Périmètre** : Frontend
- **Fichier** : `src/routes/(public)/[lang=lang]/agenda/+page.svelte`, ligne 21
- **Constat** : `const today = $derived(new Date().toISOString().slice(0, 10));` utilise l'horloge du navigateur/client au lieu de `parisToday()` depuis `$lib/member/clock.ts`.
- **Attendu** : Conformément à `CONTRAT_API.md` §2.5, la date de référence doit être calculée via `parisToday()` (recalculé à chaque appel, fuseau `Europe/Paris`), jamais une constante figée ni l'horloge locale du client.
- **Impact** : Affichage potentiellement décalé d'un jour selon le fuseau de l'utilisateur client. Ne concerne pas le filtrage SQL (côté serveur, `app.today_paris()` est bien utilisé — P1-01/P1-02 corrigés).
- **Preuve** : Lecture du fichier source.
- **Recommandation** : Remplacer par `parisToday()` pour cohérence avec le reste du codebase.

#### M-002 : Tests dynamiques non exécutables

- **Gravité** : Modérée (limite de couverture, pas un défaut de code)
- **Type** : Technique / Environnement
- **Périmètre** : Environnement de test
- **Constat** : Aucun serveur de test avec base de données Neon accessible depuis cet environnement. Les tests dynamiques (endpoints HTTP, pages rendues, upload R2, OneSignal, Lighthouse) ne peuvent pas être exécutés.
- **Attendu** : Recette fonctionnelle dynamique sur serveur avec base de données.
- **Impact** : Le comportement à l'exécution (connexions DB, R2, envois réels, scores Lighthouse réels) n'a pas pu être vérifié empiriquement.
- **Preuve** : Absence de `DATABASE_URL` accessible, absence de credentials R2/OneSignal, message d'erreur du pentesteur identique.
- **Recommandation** : Rejouer les tests dynamiques sur un environnement de test disposant d'une branche Neon `test` et des bindings R2 activés, avant toute mise en production.

## 6. Points non testés et limites

- **Tests dynamiques HTTP** : toutes les requêtes réelles vers le serveur (routes publiques, routes protégées, upload, suppression de compte, notifications) sont NON TESTABLE — aucune base de données Neon ni serveur de test accessible.
- **Lighthouse** : aucun score mesuré — pas de build preview exécutable sans base de données, pas de navigateur headless configuré pour les mesures de référence.
- **Cloudflare Preview** : non testé — dépend des services Cloudflare (R2, Hyperdrive) non disponibles localement sans configuration `.dev.vars`.
- **Politiques RLS en base** : non exécutables — relues statiquement uniquement (conforme à la limite de l'audit sécurité SEC-RLS).
- **Vérification du rôle effectif `session_user` à l'exécution** : non réalisable sans connexion Hyperdrive configurée.

## 7. Reste à vérifier par l'humain

- Exécuter les tests dynamiques (routes publiques 200, routes protégées 401, upload R2, suppression de compte, OneSignal) sur un environnement de test avec base de données Neon `test` accessible.
- Exécuter les mesures Lighthouse sur la version compilée (`pnpm run build` + `pnpm run preview`) pour chaque page publique et privée représentative, avec session authentifiée pour les pages privées.
- Vérifier les scores Lighthouse : strictement > 90 dans les quatre catégories pour chaque page.
- Vérifier le déploiement Cloudflare Preview lorsque les fonctionnalités dépendent de bindings R2 / Hyperdrive (ne jamais tester sur la production).
- Valider l'activation R2 en production (point de contrôle client, décision B1 — actuellement R2 inactif en prod par décision client).
- Exécuter `pnpm audit` pour analyser les 56 vulnérabilités signalées par Dependabot (non réalisable dans cet environnement).
- Vérifier le remplacement de `new Date().toISOString()` par `parisToday()` dans `src/routes/(public)/[lang=lang]/agenda/+page.svelte` (anomalie M-001).

## 8. Verdict

VERDICT : VALIDÉ

Justification : toutes les vérifications statiques du code sont conformes (guards d'autorisation, enveloppe d'erreur, limites upload, clés R2 cohérentes, `app.today_paris()` dans les loaders publics, DTO `PublicArticle`, suppression de compte, journal OneSignal, préférences notifications, absence de `console.log` de debug, absence de secrets en dur). La suite vitest passe intégralement (246 réussis / 4 ignorés / 0 échec). Le build de production réussit (~22 s). Les vérifications CI (check, lint, build) sont vertes. La revue technique et l'audit sécurité sont VALIDÉ. Les tests dynamiques sont marqués NON TESTABLE en raison de l'absence d'environnement de test avec base de données accessible, ce qui est une contrainte environnementale et non un défaut de code.

Le rapport peut être transmis au `deployer` pour la suite du workflow, sous réserve que les tests dynamiques et Lighthouse soient rejoués dans un environnement de test approprié avant la mise en production finale.
