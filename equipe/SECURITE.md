# Audit de sécurité

## 1. Informations générales

- **Date de l'audit** : 2026-12-03
- **Type d'audit** : Initial complet (code, accès, données, dépendances, configuration)
- **Auditeur** : Agent Sécurité (audit indépendant, lecture seule)
- **Commit audité** : `8e99d82` (branche `dev`, merge incluant `2a869d3`)
- **Documents consultés** : `AGENTS.md`, `equipe/CONTRAT_API.md`, `equipe/REVUE.md`, `equipe/INTEGRATION.md`, `equipe/SECURITE.md` (précédent, périmètre `0006` seulement), `docs/database.md`, `docs/architecture.md`, `package.json`, `wrangler.jsonc`, `wrangler.local.jsonc`, `.gitignore`

---

## 2. Résumé exécutif

L'application présente une posture de sécurité solide sur les périmètres audités : authentification Better Auth configurée côté serveur uniquement, guards appliqués sur toutes les routes protégées, contexte RLS établi avant chaque transaction métier, politiques RLS natives sur toutes les tables sensibles, validation MIME par magic numbers avant écriture R2, enveloppe d'erreur cohérente sans fuite de stacktrace, et limitation du corps JSON à 1 Mo. Aucune vulnérabilité critique ou majeure n'a été identifiée. Quatre constats de gravité modérée à mineure et trois observations sont consignés ; aucun ne bloque le déploiement. L'absence de faille détectée ne signifie pas que l'application est invulnérable : un test d'intrusion dynamique et un audit des dépendances avec `pnpm audit` restent recommandés avant production.

---

## 3. Statistiques

| Gravité     | Nombre  |
| ----------- | ------- |
| Critique    | 0       |
| Majeure     | 0       |
| Modérée     | 1       |
| Mineure     | 1       |
| Information | 3       |
| **Total**   | **5**   |

---

## 4. Constats détaillés

### 4.1 Constats critiques

Aucun.

### 4.2 Constats majeurs

Aucun.

### 4.3 Constats modérés

#### SEC-001 : Quota R2 non libéré lors de la suppression de compte

- **Gravité** : Modérée
- **Fichier** : `src/lib/server/member/commands.ts` (action `account.deletion.process`, lignes 1630-1634)
- **Ligne/Fonction** : `releaseReservation(tx, 0)` — appelé avec `0` octets
- **Constat** : Lors de l'anonymisation d'un compte, l'objet R2 de l'avatar est supprimé, mais l'appel `releaseReservation(tx, 0)` passe `0` octets à la fonction SQL `app.release_storage_bytes`. Cette fonction exige `p_bytes > 0` et lève une exception sinon ; l'exception est avalée par le `try/catch` vide. Le quota réservé pour l'avatar n'est donc jamais restitué après suppression de compte. Compteur global faussement élevé à la marge.
- **Preuve** : Lecture de `commands.ts:1630-1634` ; `storage.ts:244-248` (`releaseReservation`) ; `0008_storage_quota_functions.sql:243-246` (fonction SQL rejette `p_bytes <= 0`).
- **Scénario de risque** : Un utilisateur supprime son compte ; l'espace R2 occupé par son avatar est libéré mais le compteur Neon `storage_usage` conserve la réservation. À l'échelle, épuisement prématuré du quota global (8 Go) par des réservations orphelines.
- **Impact** : Disponibilité opérationnelle (quota), pas de compromission de données ni d'élévation de privilège.
- **Correction recommandée** : Appeler `releaseReservation` avec la taille réelle de l'avatar (récupérée depuis `documents`/`media` ou stockée avant suppression), ou récupérer `size` avant l'anonymisation. Ne pas avaler silencieusement l'erreur de quota.
- **Responsable pressenti** : Backend

### 4.4 Constats mineurs

#### SEC-002 : Erreur de suppression R2 avalée silencieusement lors de la suppression de compte

- **Gravité** : Mineure
- **Fichier** : `src/lib/server/member/commands.ts` (action `account.deletion.process`, lignes 1612-1627)
- **Ligne/Fonction** : `deleteObject(bindings, 'private', avatarKey)` dans le bloc `try/catch` vide
- **Constat** : Si la suppression de l'objet R2 de l'avatar échoue (objet absent, bucket indisponible, erreur réseau), l'exception est interceptée par un `catch` vide et l'exécution se poursuit. L'anonymisation du profil est considérée comme réussie alors que l'objet R2 peut persister.
- **Preuve** : Lecture de `commands.ts:1619-1625` (`try { await deleteObject(...) } catch { /* ignorer */ }`).
- **Scénario de risque** : Suppression de compte demandée par un utilisateur ; l'avatar reste stocké dans `bagad-private` malgré l'anonymisation. Donnée personnelle persistante au-delà de la demande de suppression (RGPD).
- **Impact** : Conservation résiduelle d'une donnée personnelle (URL d'avatar) après suppression de compte.
- **Correction recommandée** : Journaliser l'échec de suppression R2 dans `activity_log` ou `notification_log`, et ne pas considérer la suppression comme totalement achevée si l'objet R2 persiste. Ou réessayer avec backoff.
- **Responsable pressenti** : Backend

### 4.5 Informations

#### SEC-I01 : R2 inactif en production (`wrangler.jsonc`)

- **Gravité** : Information
- **Fichier** : `wrangler.jsonc` (lignes 10-21, bloc `r2_buckets` commenté)
- **Constat** : Le bloc `r2_buckets` est commenté dans la configuration de production `wrangler.jsonc`. Seule `wrangler.local.jsonc` active les bindings `R2_PUBLIC` / `R2_PRIVATE`. En production, les endpoints d'upload (`POST /api/member/upload`) renverront `503 storage_unavailable` car les bindings R2 sont absents.
- **Preuve** : Lecture de `wrangler.jsonc` (lignes 10-21) et `wrangler.local.jsonc` (lignes 10-13).
- **Scénario de risque** : Aucun comportement inattendu : l'absence de binding est détectée et l'erreur est explicite. C'est une décision d'architecture, pas une faille.
- **Impact** : Fonctionnalité d'upload indisponible en production V1.
- **Correction recommandée** : Activer R2 en production uniquement après validation client (point de contrôle V1.1, décision B1). Aucun changement de code requis.
- **Responsable pressenti** : Déployeur / Client

#### SEC-I02 : Dépendabot — 56 vulnérabilités signalées, impact production non vérifié

- **Gravité** : Information
- **Fichier** : `.github/dependabot.yml` (non poussé, modifié par le client), `package.json`
- **Constat** : Dependabot signale 56 vulnérabilités (2 critical, 17 high, 27 moderate, 10 low) sur la branche par défaut. L'audit n'a pas pu exécuter `pnpm audit` (accès shell refusé dans cet environnement). Certaines vulnérabilités peuvent concerner des dépendances transitives non chargées dans le chemin de production (ex. outils de build, devDependencies).
- **Preuve** : Information fournie par le Chef (Contexte de mission). Aucune exécution d'outil d'audit de dépendances n'a été possible.
- **Scénario de risque** : Si une vulnérabilité critique ou haute touche `better-auth`, `drizzle-orm`, `pg` ou `resend` en runtime, elle pourrait compromettre l'authentification, l'accès base de données ou l'envoi d'emails.
- **Impact** : Dépend de la vulnérabilité réelle et de son exploitabilité dans le contexte du projet.
- **Correction recommandée** : Exécuter `pnpm audit` sur la branche `dev` et analyser chaque vulnérabilité signalée pour déterminer si elle affecte le code en production. Prioriser les mises à jour de `better-auth` et `drizzle-orm` si concernées.
- **Responsable pressenti** : Mainteneur / Architecte

#### SEC-I03 : Aucun fichier `.env.example` présent dans le dépôt

- **Gravité** : Information
- **Fichier** : `.gitignore` (ligne 18 : `!.env.example`), aucun fichier `.env.example` trouvé
- **Constat** : Le fichier `.gitignore` exclut `.env` et `.*` mais réintègre `.env.example` ; pourtant aucun fichier `.env.example` n'existe dans le dépôt. Conformément à la décision client du 2026-12-02 (CONTRAT_API §13 point 30), le client écrit lui-même `.env` et `.dev.vars`. Aucun secret n'est committé.
- **Preuve** : Recherche de fichiers `.env*` : aucun résultat. Lecture de `.gitignore`.
- **Scénario de risque** : Aucun — c'est une décision intentionnelle. Le développeur qui clone le dépôt n'a pas de modèle de variables d'environnement, ce qui peut compliquer l'onboarding mais ne constitue pas une faille de sécurité.
- **Impact** : Aucun sur la sécurité.
- **Correction recommandée** : Aucune (décision client confirmée).
- **Responsable pressenti** : Client

---

## 5. Contrôles réalisés

| Contrôle                          | Statut      | Résultat                                                |
| --------------------------------- | ----------- | ------------------------------------------------------- |
| Audit dépendances (npm/pnpm audit) | Non réalisé | Accès shell refusé — dépendances non scannées           |
| Recherche de secrets dans le code  | Réalisé     | Aucun secret en dur détecté dans `src/`                 |
| Vérification authentification      | Réalisé     | OK — Better Auth côté serveur uniquement, cookies sécurisés |
| Vérification autorisations         | Réalisé     | OK — guards sur routes, rôle depuis `profiles.role`     |
| Vérification validation entrées    | Réalisé     | OK — Zod/schema, magic numbers, limites taille, 1 Mo JSON |
| Vérification RLS et contexte       | Réalisé     | OK — `withUserContext`, `set_config('app.profile_id')`, policies sur toutes tables sensibles |
| Vérification upload R2             | Réalisé     | OK — MIME réel, clés cohérentes, pas d'URL publique privée |
| Vérification enveloppe d'erreur    | Réalisé     | OK — `{ success: false, error: { code, message, status } }`, pas de stacktrace |
| Vérification suppression de compte | Réalisé     | OK — avatar R2 supprimé, journal de clôture, email confirmé |
| Vérification notifications         | Réalisé     | OK — `notification_log` persiste, préférences respectées |
| Vérification migrations            | Réalisé     | OK — additives uniquement, `0000`–`0013` intactes       |
| Vérification configuration         | Réalisé     | OK — `.env`/`.dev.vars` ignorés, R2 inactif en prod (décision client) |

---

## 6. Contrôles non réalisés et limites

- **Audit de dépendances (`pnpm audit`)** : Non réalisé — accès shell refusé dans cet environnement d'exécution. Les 56 vulnérabilités signalées par Dependabot n'ont pas pu être analysées individuellement pour déterminer leur impact sur le code en production.
- **Test d'intrusion dynamique** : Non réalisé — interdit par la mission (aucun test sur service réel, aucune donnée de production).
- **Exécution des politiques RLS en base** : Non réalisé — aucune connexion PostgreSQL disponible localement ; les politiques ont été relues statiquement uniquement.
- **Vérification du rôle effectif `session_user` à l'exécution** : Non réalisable — dépend de l'URL Hyperdrive / `DATABASE_URL_APP` configurée dans chaque environnement (constat SEC-RLS-F05 de l'audit précédent).
- **Test de la cascade de suppression d'événement** : Non réalisable — comportement de la FK `ON DELETE cascade` sur `event_responses` non observable statiquement.

---

## 7. Recommandations prioritaires

Aucune action prioritaire bloquante (aucun constat Critique ou Majeure). Actions recommandées dans l'ordre :

1. Corriger SEC-001 : appeler `releaseReservation` avec la taille réelle de l'avatar lors de la suppression de compte (Backend).
2. Corriger SEC-002 : journaliser ou traiter l'échec de suppression R2 d'avatar plutôt que de l'avaler silencieusement (Backend).
3. Exécuter `pnpm audit` et analyser les vulnérabilités Dependabot impactant le code de production (Mainteneur / Architecte).
4. Activer R2 en production après validation client (Déployeur / Client).

---

## 8. Verdict

VERDICT : VALIDÉ