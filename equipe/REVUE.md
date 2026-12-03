# Revue technique

## 1. Informations générales

- **Date de la revue** : 2026-12-03
- **Type de revue** : Re-revue après corrections (défauts P1-01, P1-02, P3-01)
- **Auditeur** : Agent Tech Lead
- **Commit audité** : `8e99d82` (merge incluant `2a869d3`) — corrections dev-frontend appliquées
- **Documents consultés** : `AGENTS.md`, `equipe/PLAN.md`, `equipe/CONTRAT_API.md`, `equipe/INTEGRATION.md`, `equipe/REVUE.md` (précédente 2026-11-28), `docs/architecture.md`, `docs/database.md`

## 2. Résumé exécutif

Les 3 défauts relevés lors de la revue initiale (2 P1, 1 P3) sont tous corrigés et vérifiés statiquement dans le code. `app.today_paris()` remplace `new Date().toISOString()` dans les deux loaders publics, et l'insertion `media` est maintenant typée avec `typeof media.$inferInsert` (plus de `as any`). Aucune régression détectée (eslint 0 erreur, check 0 erreur, build succès, 246 tests passés). Le code est conforme au plan et au contrat API pour les points audités.

## 3. Statistiques

| Gravité                | Nombre  |
| ---------------------- | ------- |
| P0 (bloquant critique) | 0       |
| P1 (majeur)            | 0       |
| P2 (significatif)      | 0       |
| P3 (mineur)            | 0       |
| **Total**              | **0**   |

## 4. Vérification du plan

| Étape du plan | Réalisée | Conforme | Remarque |
| ------------- | -------- | -------- | -------- |
| Défauts I-031 → I-042 (chantier audit 2026-11-30) | Oui | Oui | Tous adressés selon le tableau de l'intégrateur et vérifiés statiquement |
| Données publiques utilisent `app.today_paris()` | Oui | Oui | P1-01 et P1-02 corrigés : `app.today_paris()` dans les deux loaders publics (accueil + agenda) |
| Loaders publics rebranchés sur `data/public.ts` | Oui | Oui | `listPublicArticles`, `getPublicArticle` bien utilisés |

## 5. Vérification du contrat API

| Endpoint | Frontend conforme | Backend conforme | Statut | Remarque |
| -------- | ----------------- | ---------------- | ------ | -------- |
| `POST /api/member/action` (succès) | Oui | Oui | OK | `{ success: true, data }` |
| `POST /api/member/action` (erreur) | Oui | Oui | OK | Enveloppe `{ success: false, error: { code, message, status } }` conforme §2.2 / §7.12 (I-034 corrigé) |
| `POST /api/member/upload` (avatar/document/albumPhoto) | Oui | Oui | OK | Limites 15/20 Mo, MIME réel, clés R2 sans préfixe bucket, enveloppe §2.2, insertion `media` typée (P3-01 corrigé) |
| `GET /api/files/private/profiles/{id}/avatar.{ext}` | Oui | Oui | OK | 200 authentifié (tout membre actif), 401 non authentifié (I-042 résolu) |
| `GET /[lang=lang]` (accueil) | Oui | Oui | OK | `app.today_paris()` dans SQL state + WHERE (P1-01 corrigé) |
| `GET /[lang=lang]/agenda` | Oui | Oui | OK | `app.today_paris()` dans SQL state (P1-02 corrigé) |
| `GET /[lang=lang]/articles` | Oui | Oui | OK | `listPublicArticles` de `data/public.ts` |
| `GET /[lang=lang]/articles/[slug]` | Oui | Oui | OK | `getPublicArticle` + `listPublicArticles` pour liés |
| DTO `PublicArticle` (§3) | Oui | Oui | OK | `id, slug, title, excerpt, author, category, imageUrl, imageAlt, publishedAt, content` |

## 6. Défauts détaillés

### 6.1 Défauts P0 (bloquants critiques)

Aucun défaut P0 confirmé.

### 6.2 Défauts P1 (majeurs)

#### P1-01 : Date figée `new Date().toISOString()` dans le loader d'accueil — RÉSOLU

- **Gravité** : P1
- **Fichier** : `src/routes/(public)/[lang=lang]/+page.server.ts`
- **Ligne/Fonction** : lignes 37-48, fonction `load`
- **Constat avant correction** : `const today = new Date().toISOString().slice(0, 10);` utilisé dans la clause SQL `WHERE ... event_date >= ${today}` et dans le CASE state.
- **Preuve après correction** : ligne 40 `when ${eventsTable.event_date} < app.today_paris() then 'clos'` et ligne 47 `WHERE ... ${eventsTable.event_date} >= app.today_paris()`. Plus aucune occurrence de `new Date().toISOString()`.
- **Conséquence** : Le filtrage des événements publics respecte désormais le fuseau `Europe/Paris` et se recalcule à chaque appel. Conforme à AGENTS.md §2.5 et CONTRAT_API §2.5.
- **Attendu** : `app.today_paris()` utilisé dans la requête SQL. ✅ Respecté.
- **Responsable pressenti** : Backend

#### P1-02 : Date figée `new Date().toISOString()` dans le loader agenda public — RÉSOLU

- **Gravité** : P1
- **Fichier** : `src/routes/(public)/[lang=lang]/agenda/+page.server.ts`
- **Ligne/Fonction** : lignes 25-36, fonction `load`
- **Constat avant correction** : `const today = new Date().toISOString().slice(0, 10);` utilisé sans `app.today_paris()`.
- **Preuve après correction** : ligne 28 `when ${eventsTable.event_date} < app.today_paris() then 'clos'`. Plus aucune occurrence de `new Date().toISOString()`.
- **Conséquence** : L'état des événements ('clos' / 'actif') est désormais calculé avec `app.today_paris()`. Conforme à AGENTS.md §2.5 et CONTRAT_API §2.5.
- **Attendu** : `app.today_paris()` utilisé dans la requête SQL. ✅ Respecté.
- **Responsable pressenti** : Backend

### 6.3 Défauts P2 (significatifs)

Aucun défaut P2 confirmé.

### 6.4 Défauts P3 (mineurs)

#### P3-01 : `any` injustifié dans l'upload — RÉSOLU

- **Gravité** : P3
- **Fichier** : `src/routes/api/member/upload/+server.ts`
- **Ligne/Fonction** : lignes 127-141, insertion `media`
- **Constat avant correction** : `as any` sur l'objet `values` de l'insertion `media`, avec `eslint-disable-line`.
- **Preuve après correction** : ligne 127 `const mediaValues: typeof media.$inferInsert = { ... }` puis ligne 141 `await tx.insert(media).values(mediaValues);`. Plus de `as any`.
- **Conséquence** : L'insertion `media` est maintenant pleinement typée selon le schéma Drizzle. Pas de perte de typage ni de risque de régression silencieuse.
- **Attendu** : Objet typé, pas de `as any`. ✅ Respecté.
- **Responsable pressenti** : Backend

## 7. Points à vérifier

Aucun point impossible à vérifier : tous les fichiers modifiés ont été examinés statiquement, et les résultats `check`, `lint`, `build`, `test` sont confirmés par dev-frontend (eslint 0 erreur, check 0 erreur, build succès, 246 tests passés / 0 échec).

## 8. Améliorations non bloquantes

- Le `formatArticleDate` utilise `timeZone: 'UTC'` ; bien que ce soit un utilitaire d'affichage (pas de décision métier), une cohérence avec l'heure de Paris pourrait être souhaitée pour l'affichage public.
- `src/lib/member/types.ts:278-280` importe des types depuis `$lib/server/...` (couplage de façade signalé Q-033 par l'intégrateur) — à déplacer dans un module neutre lors d'une prochaine passe.

## 9. Recommandations prioritaires

Aucune action prioritaire (tous les défauts P0/P1/P3 sont résolus).

## 10. Verdict

VERDICT : VALIDÉ