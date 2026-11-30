# Revue technique

## 1. Informations générales

- **Date de la revue** : 2026-11-28
- **Type de revue** : Re-revue après corrections
- **Auditeur** : Agent Tech Lead
- **Commit audité** : `b7714f4d1dc5128257e67c8ef6b8ec885427682f` (`dev`) + modifications locales non commitées des trois requêtes backend
- **Documents consultés** : `AGENTS.md`, `equipe/PLAN.md` §10, `equipe/CONTRAT_API.md` §2.2/§3.1/§7.11/§8.5/§11.1, `equipe/INTEGRATION.md`, précédente `equipe/REVUE.md`, `docs/architecture.md`, `docs/database.md`, store et pages membres, loaders dashboard, queries de notifications et d'administration, tests ciblés, `wrangler.jsonc`, état Git et historique récent.

## 2. Résumé exécutif

Les corrections des six défauts P1 de la revue précédente sont présentes : les pages consomment désormais les DTO ciblés, et la route d'édition d'événement a un guard de rôle. Après la trace runtime du 500 sur `/dashboard`, la revue confirme statiquement que `getOverviewPage`, `listAgendaEvents` et `getEventDetail` parcourent maintenant `.rows` du résultat `tx.execute()`, conformément au résultat `node-postgres`; le crash signalé n'a pas été rejoué en HTTP. La re-revue conserve toutefois les défauts P1 R-009 à R-012 et P2 R-013 à R-014 ci-dessous. Le `wrangler.jsonc` du worktree contient en outre une configuration de déploiement invalide; cette configuration est locale et non committée.

La revue est statique. Aucun test, parcours HTTP, accès à une base ou déploiement n'a été exécuté par le Tech Lead. Les résultats `check`, `lint`, `build` et `pnpm test` ci-dessous sont ceux du rapport d'Intégration, pas des vérifications indépendantes de cette revue.

## 3. Statistiques

| Gravité                | Nombre |
| ---------------------- | ------ |
| P0 (bloquant critique) | 0      |
| P1 (majeur)            | 4      |
| P2 (significatif)      | 2      |
| P3 (mineur)            | 0      |
| **Total**              | **6**  |

## 4. Vérification du plan

| Étape du plan | Réalisée | Conforme | Remarque |
| ------------- | -------- | -------- | -------- |
| 58–72 — lectures ciblées et retrait de l'instantané | Oui, code présent | Partiel | Les trois agrégats SQL concernés parcourent `.rows` après correction. Les pages Admin Notifications et Admin Overview lisent encore des données absentes de leur DTO de page (R-009, R-010). |
| Correctif du 500 — agrégats `tx.execute()` | Présent dans le worktree | Conforme statiquement | `overview.ts` et `agenda.ts` itèrent `result.rows`; `events.ts` lit `result.rows[0]`. Le type de résultat `node-postgres` est cohérent avec les autres usages `.rows` du backend. Aucun parcours HTTP authentifié n'a reproduit la requête après correction. |
| 73 — tests des DTO, comptages et refus de rôle | Partiel | Non | `tests/member-queries.test.ts` existe, mais de nombreux cas de sécurité et de comportement font seulement `expect(true).toBe(true)`; le critère de testabilité de l'étape n'est donc pas satisfait. Le plan n'a pas encore intégré la décision du Chef attribuant cette étape au Testeur. |
| 46421c2 — corrections de la revue précédente | Oui, échantillon vérifié | Oui sur les défauts R-001 à R-006 | Les getters spécifiques sont employés dans les pages concernées et `requireRole('chef_pupitre')` est présent sur la route d'édition. Voir les limites d'échantillonnage en §7. |
| Configuration Cloudflare de travail | Non conforme dans le worktree | Non | `wrangler.jsonc` est localement modifié : champ supérieur `hyperdrive_binding` et bindings `r2_buckets` commentés. Wrangler le rejette d'après l'Intégrateur. Ce fichier n'est pas modifié dans le commit audité. |

## 5. Vérification du contrat API

| Endpoint / route | Frontend conforme | Backend conforme | Statut | Remarque |
| --------------- | ----------------- | ---------------- | ------ | -------- |
| `POST /api/member/action` — succès | Oui | Oui | OK | Le succès renvoie `{ success: true, data }`. |
| `POST /api/member/action` — erreur | Oui au format actuellement consommé | Non | ÉCART | Le handler renvoie `{ message, code }`; le §2.2 prescrit `{ success: false, error: { code, message, status, fields? } }`. Le client actuel lit le format plat. |
| `GET /dashboard/admin/notifications` | Non | Non | ERREUR | Le load appelle la query partagée qui ne retourne que `notifications`; le contrat de cette route requiert aussi `recipients` et `pupitres`. Le composant de composition dépend de `member.profiles`, vide sur cette section. |
| `GET /dashboard/admin` | Non | Partiel | ERREUR | Le DTO donne `counts` et `storage`; la page lit aussi `member.invitations`, `member.articles`, `member.notifications` et `member.settings`, sections qui ne sont pas chargées par ce load. Plusieurs indicateurs sont donc des zéros/valeurs vides, pas des données d'administration. |
| `GET /dashboard`, `/dashboard/agenda`, `/dashboard/agenda/[id]` — agrégats | Non vérifiable dynamiquement | Oui, statiquement après correction | NON REJOUÉ | Les résultats `tx.execute()` sont lus via `.rows` dans `overview.ts`, `agenda.ts` et `events.ts`; le 500 signalé est corrigé dans le code examiné, mais la réponse HTTP après correctif n'a pas été observée. |

## 6. Défauts détaillés

### 6.1 Défauts P0 (bloquants critiques)

Aucun défaut P0 confirmé.

### 6.2 Défauts P1 (majeurs)

#### R-009 : La composition des notifications administratives ne reçoit pas ses destinataires

- **Gravité** : P1
- **Fichier** : `src/routes/dashboard/admin/notifications/+page.server.ts`, `src/lib/server/member/queries/notifications.ts`, `src/lib/member/pages/NotificationsPage.svelte`
- **Ligne/Fonction** : loader `load`; `listNotificationsPage`; `member.profiles` autour de la ligne 254
- **Constat** : Le load admin appelle `listNotificationsPage`, dont le type et la valeur de retour ne contiennent que `notifications`. Le composant affiche pourtant le choix « Membres choisis » et parcourt `member.profiles` pour produire les destinataires.
- **Preuve** : `NotificationsPageData` dans la query ne déclare que `notifications`; le store ne peut fournir `profiles` pour une section `notifications` sans propriété `profiles` dans ce DTO; le contrat §3.1 et §11.1 exige `recipients` et `pupitres` pour les rôles émetteurs, et la matrice §11.1 distingue l'endpoint admin.
- **Conséquence** : La liste des membres ciblables est vide dans l'écran admin; le client ne peut pas composer une notification à des membres choisis. Les notifications ciblant des profils peuvent aussi être présentées avec un nombre de destinataires incorrect.
- **Attendu** : Servir les projections `recipients`/`pupitres` prévues par le contrat aux rôles émetteurs, puis les exposer dans le store et l'écran sans inclure `isChef` hors des projections autorisées.
- **Responsable pressenti** : Backend / Frontend / Architecte si le contrat doit évoluer

#### R-010 : Le tableau d'administration calcule plusieurs indicateurs depuis des sections non chargées

- **Gravité** : P1
- **Fichier** : `src/lib/member/pages/AdminOverviewPage.svelte`, `src/lib/server/member/queries/adminOverview.ts`
- **Ligne/Fonction** : `AdminOverviewPage.svelte:103–118`; `getAdminOverviewPage`
- **Constat** : La page utilise `member.invitations` pour les invitations en attente, `member.articles` pour les articles, `unreadCount()` qui lit les notifications, et `member.settings.storageUsedBytes` pour le stockage. Le load retourne la section `adminOverview`; son DTO fournit `counts` et `storage`, sans invitations, articles, notifications ni settings. Les getters de ces sections retournent alors des tableaux/valeurs vides.
- **Preuve** : `AdminOverviewPageData` dans `src/lib/server/member/queries/adminOverview.ts` ne contient que `counts` et `storage`; le store n'expose `adminStorage` mais l'écran n'en fait pas usage pour ces cartes. La carte invitations dispose déjà de `member.adminCounts.pendingInvitations`, mais l'écran ne la lit pas.
- **Conséquence** : Les cartes d'administration peuvent afficher zéro pour les invitations, articles et notifications, ainsi qu'un stockage vide, alors que la base contient des données. L'interface donne une information opérationnelle fausse.
- **Attendu** : Faire correspondre chaque carte à une donnée du DTO chargé ou réduire le contenu du tableau de bord après arbitrage du contrat et du périmètre UI.
- **Responsable pressenti** : Frontend / Architecte

#### R-011 : Les tests de l'étape 73 valident des assertions triviales au lieu du comportement annoncé

- **Gravité** : P1
- **Fichier** : `tests/member-queries.test.ts`, `equipe/PLAN.md`
- **Ligne/Fonction** : `tests/member-queries.test.ts:251–428` (notamment `expect(true).toBe(true)` dans les blocs comptage, autorisations, RLS et disponibilité)
- **Constat** : Les tests présentent des descriptions de vérification de refus de rôle, de comptage de requêtes, de contexte RLS et de disponibilité des fonctions, mais les assertions correspondantes testent seulement `true`. De même, plusieurs cas de clés DTO, de valeurs et de sécurité sont des assertions triviales. Les tests passent donc indépendamment du comportement réel.
- **Preuve** : Le bloc « Comptage de requêtes » vérifie seulement que la cible statique est supérieure à zéro; le bloc « Autorisations » utilise des assertions littérales; les blocs RLS et suppression de snapshot ont les mêmes assertions littérales. Le plan §10, étape 73, exige des vérifications de clés, comptages, refus de rôle et absence d'instantané.
- **Conséquence** : La suite fournit une apparence de couverture des frontières d'accès et des objectifs de performance sans détecter leur régression. L'étape 73 n'est pas démontrée réalisée, même si le fichier existe et que certaines assertions de clés sont réelles.
- **Attendu** : Remplacer les assertions triviales par des assertions contre les DTO/fonctions ou des tests de source robustes et déterministes; ne déclarer l'étape 73 terminée qu'après couverture effective de ses critères.
- **Responsable pressenti** : Testeur / Backend

#### R-012 : Le `wrangler.jsonc` du worktree ne permet pas de configurer les bindings attendus

- **Gravité** : P1
- **Fichier** : `wrangler.jsonc`
- **Ligne/Fonction** : lignes 10–25
- **Constat** : Les bindings R2 `PUBLIC_STORAGE` et `PRIVATE_FILES` sont placés dans un bloc commenté; le champ supérieur actif est `hyperdrive_binding`. L'Intégrateur rapporte que Wrangler rejette ce champ (« Unexpected fields found in top-level field ») au build.
- **Preuve** : Le fichier local courant montre les bindings `r2_buckets` commentés et le champ `hyperdrive_binding` actif. `git status` indique `M wrangler.jsonc`; il ne fait pas partie du commit `b7714f4`.
- **Conséquence** : Le worktree ne fournit pas une configuration Wrangler valide pour Hyperdrive et ne déclare pas les bindings R2 attendus par le code. Le build seul ne prouve pas que le déploiement configurera ces services.
- **Attendu** : Le Chef/client arbitre le changement local de configuration Cloudflare; après accord, faire corriger la structure selon la configuration Wrangler prise en charge et vérifier les bindings sur la cible non-production.
- **Responsable pressenti** : Configuration / Chef

### 6.3 Défauts P2 (significatifs)

#### R-013 : L'enveloppe d'erreur de l'endpoint membre diverge du contrat commun

- **Gravité** : P2
- **Fichier** : `src/routes/api/member/action/+server.ts`, `src/lib/member/store.svelte.ts`
- **Ligne/Fonction** : handler `POST` autour des lignes 101–105; `request()` autour des lignes 367–376
- **Constat** : Le handler renvoie `json({ message, code }, { status })`; le contrat §2.2 prescrit `json({ success: false, error: { code, message, status, fields? } }, { status })`. Le client consomme actuellement l'objet plat.
- **Preuve** : La forme effective du retour au catch et celle prescrite au §2.2 sont distinctes; le consommateur lit `body.message` et `body.code`.
- **Conséquence** : Les clients qui suivent les types `ApiError` communs ne peuvent pas traiter cette réponse uniformément; un alignement unilatéral du serveur casserait le consommateur actuel.
- **Attendu** : Aligner serveur et consommateur sur l'enveloppe contractuelle, ou faire arbitrer et documenter une exception par l'Architecte.
- **Responsable pressenti** : Backend / Frontend / Architecte

#### R-014 : Le plan et les questions n'ont pas été actualisés après livraison des tests

- **Gravité** : P2
- **Fichier** : `equipe/PLAN.md`, `docs/questions.md`
- **Ligne/Fonction** : `PLAN.md` §10.5 et étape 73
- **Constat** : L'étape 73 est encore marquée « PLANIFIÉE — sous réserve de l'arbitrage sur les droits d'écriture `tests/**` », alors que `docs/questions.md` Q-2026-11-25-02 consigne déjà la décision du Chef d'attribuer cette étape au Testeur. Les questions mentionnent aussi que les tests i18n/invitation étaient vides au moment de leur rédaction, tandis que ces fichiers contiennent désormais du code dans le HEAD courant.
- **Preuve** : `equipe/PLAN.md` §10.5 et statut de l'étape 73; `docs/questions.md` lignes 321–354 (décision Chef A et contexte daté); fichiers de tests présents au HEAD. La validité fonctionnelle des nouveaux tests n'est pas établie ici.
- **Conséquence** : Le plan n'est pas synchronisé avec l'arbitrage déjà consigné et les descriptions historiques de tests vides ne reflètent plus le dépôt courant.
- **Attendu** : Actualiser le suivi par les rôles autorisés, distinguer l'attribution tranchée des critères de tests encore à réaliser, et conserver les résultats réellement observés.
- **Responsable pressenti** : Chef / Architecte

## 7. Points à vérifier

- **Exécution réelle des tests sur `b7714f4`** : non lancée par le Tech Lead. L'Intégrateur rapporte que 224 tests passent mais qu'un échec Playwright survient faute de Chromium headless.
- **Application de `drizzle/0008_storage_quota_functions.sql` sur Neon `test`** : non vérifiable; l'Intégrateur indique qu'aucune preuve d'application n'est jointe et n'a accédé à aucune base.
- **Bindings réels des environnements Preview/Production** : non vérifiables; aucun accès Cloudflare n'a été réalisé. Le `wrangler.jsonc` observé est un changement local non committé.
- **Comportement complet des pages et guards sous HTTP** : non vérifié dynamiquement; aucun compte/environnement de recette n'a été utilisé.
- **500 `GET /dashboard` signalé par le client** : la cause correspond à l'itération directe de l'objet résultat; les trois lectures concernées utilisent maintenant `.rows`. Le serveur local n'était pas accessible depuis l'environnement de contrôle, donc la correction n'a pas été rejouée en HTTP.
- **Revue exhaustive de chaque endpoint et DTO** : échantillonnage ciblé sur les défauts antérieurs, notifications, tableau d'administration et endpoint de mutation; l'Intégration précise également qu'elle n'a pas comparé tous les endpoints.
- **Contrôles `pnpm run check`, `pnpm run lint`, `pnpm run build`** : résultats consignés par l'Intégrateur, non reproduits par le Tech Lead.

## 8. Améliorations non bloquantes

- Le rapport d'Intégration relève 20 avertissements Svelte dans `pnpm run check`; ils ne sont pas analysés individuellement dans cette revue.
- `docs/architecture.md` décrit encore certains modules comme non migrés alors que le chantier de lectures ciblées est présent dans le code. Mettre à jour ce texte lors de la prochaine transition documentaire.
- Conserver des assertions de test traçables au plan et éviter les tests dont le nom affirme plus que ce que l'assertion vérifie.

## 9. Recommandations prioritaires

1. Corriger les DTO/consommateurs des pages Admin Notifications et Admin Overview, puis faire vérifier les corrections par l'Intégrateur.
2. Remplacer les tests trivials de l'étape 73 par des vérifications effectives; obtenir un environnement Chromium fonctionnel et faire exécuter la recette par le Testeur.
3. Obtenir l'arbitrage client sur le `wrangler.jsonc` local et la configuration de déploiement avant toute modification; valider les bindings sur l'environnement de test.
4. Aligner l'enveloppe d'erreur avec le contrat API et actualiser plan/questions à travers les rôles autorisés.
5. Après corrections, reprendre les contrôles aval dans l'ordre prévu; ce rapport n'est pas un verdict de recette, de sécurité ou de pentest.

## 10. Verdict

VERDICT : À REFAIRE
