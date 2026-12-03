# Contrat d'API — Site Bagad Penhars

> Rôle : ARCHITECTE. Contrat entre le développeur backend et le développeur frontend.
> Établi le **2026-11-08** à partir de `AGENTS.md`, `docs/brief.md`, `docs/Spec.md`,
> `docs/Spec_UI.md`, `docs/architecture.md`, `docs/database.md`, `docs/pwa.md`,
> `docs/event.md`, `docs/media.md`, `docs/questions.md`, `equipe/BESOINS.md`,
> `equipe/PLAN.md` et de l'état réel des routes sous `src/routes/`.
>
> Ce document ne remplace ni `docs/Spec.md` (référence fonctionnelle) ni
> `equipe/PLAN.md` (plan d'exécution). En cas de contradiction, `docs/Spec.md` et
> les décisions de `docs/questions.md` prévalent ; les points non tranchés sont
> marqués **À CONFIRMER** et renvoient à la question ouverte correspondante.
>
> Aucune question `Q-2026-11-08-01` à `Q-2026-11-08-09` n'est tranchée ici.
>
> **Mise à jour du 2026-11-18** : les décisions client Q-2026-11-17-01 à -04
> (détail dans `docs/questions.md` et `equipe/PLAN.md` §0) sont intégrées. Elles
> ne changent que : le type `TrombinoscopeEntry` et `PublicArticle` (§3), la
> durée d'invitation (§5.5, §9.6), l'affichage des champs éditoriaux (§6.3), la
> photo de profil et son repli sur la palette (§7.3, §7.7, §7.10, §12.3), les
> colonnes d'article (§12.7). Aucune autre signature n'est modifiée.
>
> **Mise à jour du 2026-11-25 — chargement ciblé de l'espace privé.** Le client
> demande de supprimer `buildMemberSnapshot` et les réponses « instantané
> complet » au profit de **lectures serveur ciblées par page**. Le présent
> contrat ajoute : §3.1 (DTO de page), §7.11 (un load par page, remplaçant les
> réponses de §7.1 à §7.6 et des `load` de §8 et §9), §7.12 (forme des retours
> de mutation, suppression de `GET /api/member`) et §11.1 (fonctions de lecture
> exposées par le backend). **Aucune évolution de schéma ; aucun endpoint
> public ; aucune action de formulaire renommée ; aucune modification d'écran.**
> Les guards de §2.7 et le contexte RLS `app.profile_id` (§11, §12.8) restent
> inchangés et s'appliquent à **chaque** lecture ciblée.
>
> **Mise à jour du 2026-11-30 — intégration de l'audit statique client (`equipe/AUDIT_REPORT_client.md`, constats A-01 à A-38 et D-01 à D-09, verdict global REFUSÉ pour une mise en production V1 en l'état) et de la précision client Q-2026-11-30-01 (wrangler à deux fichiers).** Cette mise à jour est **ciblée** : elle ne modifie le contrat **que là où l'audit impose un changement de contrat** (R-013/I-029 enveloppe d'erreur, D-04 visibilité chef, DTO event/agenda/notifications/admin §3.1/§7.11/§11.1, §5.4+callback reset-password, §7.7 upload avatar, §10+§12.4 R2 bindings/quota, §12.5 OneSignal, §7.9 suppression compte, §5.5/§5.6 TTL invitation 1 h, §2.5 jour Europe/Paris). Toute divergence entre sources produit (`brief.md` vs `questions.md`) est **SIGNALÉE**, jamais tranchée par l'architecte. Les questions ouvertes sont consignées dans `docs/questions.md` (section 2026-11-30).
>
> **Mise à jour du 2026-12-01 — intégration des arbitrages client Q1–Q18 (2026-11-30).** Toutes les 18 questions sont **TRANCHÉES**. Les sections concernées sont alignées : §2.2 enveloppe erreur + limite corps ; §2.5 fuseau Europe/Paris `parisToday()` recalculé ; §5.5/§5.6 TTL invitation 1 h + `BETTER_AUTH_URL` ; §6.1/§6.2/§6.3 source unique Neon ; §6.4 page `/media` implémentée ; §7.7/§7.9/§7.10 uploads R2 + suppression compte confirmés V1 ; §9.2 création chef = `interne` + 1 pupitre (Q1) ; §9.6 TTL 1 h + nettoyage jetons test ; §10/§12.4 R2 bindings local vs prod (Q4) ; §12.1 suppression événement = cascade réponses (Q7), événements `pupitre` existants `OLD.visibility` figée (Q8) ; §12.2 clôture RSVP via `app.today_paris()` (Q14) ; §12.5 OneSignal confirmé V1 (Q3) ; §12.8 `isChef` via `app.is_chef_of` SECURITY DEFINER (Q18) ; §13 points Q1–Q18 marqués TRANCHÉS.
>
> **Mise à jour du 2026-12-02 — environnement manuel et versions installées.** L'**étape 118 (`.env.example`) est ABANDONNÉE** : le client écrit lui-même `.env` et `.dev.vars` (racine, jeu de clés identique, `.dev.vars` = `wrangler dev` uniquement) ; aucun agent ne crée, ne lit ni ne cite ces fichiers, aucun secret n'est recopié. Règle complète au **§13 point 30**. Les **clés d'environnement** R2 sont `R2_BUCKET_PUBLIC` / `R2_BUCKET_PRIVATE` ; les **bindings Workers** restent `R2_PUBLIC` / `R2_PRIVATE` (§10.1, §12.4) — deux objets distincts, à ne pas confondre. Versions installées le 2026-12-02 : `image-size` **2.3.0 exact** (`dependencies`, exige **Node >= 22**), `@sveltejs/kit` **2.70.4 épinglé sans `^`** (`devDependencies`). La numérotation des étapes du plan est **inchangée** (118 conservée et marquée abandonnée). **Q18 TRANCHÉE 2026-12-02 : option A (statu quo `0002`, « le rang de chacun est visible entre membres »)** — voir §12.8 : aucune migration `0014`, étape 125 = documentation + matrice SQL.

---

## 1. Objet et périmètre

Le contrat couvre :

1. les **actions SvelteKit** (`POST /chemin?/nomAction`) utilisées par les formulaires ;
2. les **endpoints JSON** (`+server.ts`) utilisés par les appels programmatiques ;
3. les **chargements de page** (`+page.server.ts`, `+layout.server.ts`) qui alimentent l'interface ;
4. les **fonctions serveur partagées** que le backend expose au reste du serveur (contexte RLS, stockage, notifications).

Il ne couvre pas le code interne des composants Svelte, ni les détails d'implémentation Drizzle au-delà des noms de colonnes nécessaires au mapping.

---

## 2. Conventions

### 2.1 Familles d'interfaces

| Famille              | Méthode                        | Forme d'entrée                                     | Forme de sortie                                 |
| -------------------- | ------------------------------ | -------------------------------------------------- | ----------------------------------------------- |
| Action de formulaire | `POST /chemin?/nomAction`      | `FormData` (ou JSON si `use:enhance` personnalisé) | `success` ou `fail` SvelteKit                   |
| Endpoint JSON        | `GET`/`POST`/`DELETE /api/...` | JSON ou binaire                                    | `ApiSuccess<T>` / `ApiErrorBody`                |
| Chargement de page   | `GET /chemin` (load)           | paramètres d'URL                                   | objet de données brut, ou `error(status, body)` |
| Fonction serveur     | appel direct                   | paramètres typés                                   | valeur typée ou `GuardError`                    |

### 2.2 Enveloppes

**Succès d'action** — `return { success: true, data, message? }` ; SvelteKit répond `200`.

**Échec d'action** — `return fail(status, { success: false, error: { code, message, status, fields? } })`.

**Succès d'endpoint** — `json({ success: true, data }, { status: 200 })`.

**Échec d'endpoint** — `json({ success: false, error: { code, message, status, fields? } }, { status })`.

**Erreur de load** — `throw error(status, { code, message })` ; le frontend affiche `+error.svelte`.

Les types existants `src/lib/types.ts` (`ApiSuccess`, `ApiError`, `PaginatedResponse`) sont la référence. `ApiError.status` est dupliqué dans le corps pour les clients qui ne lisent pas le statut HTTP.

> **Alignement imposé par l'audit (R-013, I-029) :** L'endpoint `POST /api/member/action` **doit** renvoyer l'enveloppe d'erreur prescrite ci-dessus (`{ success: false, error: { code, message, status, fields? } }`) et non un objet plat `{ message, code }`. Le consommateur frontend (`store.svelte.ts` `request()`) doit être aligné en conséquence. C'est un **changement de contrat** requis avant production.

**Limite corps applicative (Q15, A-35, décision 2026-12-01) :**
- JSON : **1 Mo** — lecture streaming avec compteur octets ; refus précoce `413` `payload_too_large` si dépassé.
- Multipart (formulaire contact) : **500 Ko** — même mécanisme ; refus `413` `payload_too_large`.
- **Implémentation (étape 121) :** lecture en flux avec compteur d'octets au niveau des endpoints (`POST /api/member/action` pour le JSON, route `contact` pour le multipart) ; un `Content-Length` déclaré excessif est refusé tôt, et le dépassement du compteur renvoie `413 payload_too_large` avant tout parsing.
- Fichiers R2 (uploads documents/photos/avatar) : mécanismes indépendants (quotas §12.4, tailles maximales par type §7.7/§9.4).

### 2.3 Nommage et types

- **API** : `camelCase` pour tous les champs et paramètres.
- **SQL** : `snake_case` en anglais, jamais exposé tel quel au frontend.
- **Identifiants** : UUID sous forme de chaîne.
- **Dates civiles d'événement** : `YYYY-MM-DD` (type SQL `DATE`), jamais d'heure.
- **Horodatages** : chaîne ISO 8601 UTC (`createdAt`, `updatedAt`, `expiresAt`).
- **Booléens** : `true`/`false`, jamais `"true"`/`"1"` dans les réponses JSON.
- **Tableaux** : `pupitreIds: string[]`, jamais un seul identifiant déguisé en tableau.

Mapping de référence :

| API (camelCase)  | SQL (snake_case)                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `firstName`      | `first_name`                                                                                 |
| `lastName`       | `last_name`                                                                                  |
| `authUserId`     | `auth_user_id`                                                                               |
| `accountStatus`  | `account_status`                                                                             |
| `emailConfirmed` | `email_confirmed`                                                                            |
| `musicianLevel`  | `musician_level`                                                                             |
| `bureauPosition` | `bureau_positions.title`                                                                     |
| `avatarUrl`      | `avatar_url`                                                                                 |
| `eventDate`      | `event_date`                                                                                 |
| `eventType`      | `event_type`                                                                                 |
| `isPoll`         | `is_poll`                                                                                    |
| `cancelledAt`    | `cancelled_at`                                                                               |
| `pupitreIds`     | `event_pupitres.pupitre_id`, `invitation_pupitres.pupitre_id`, `profile_pupitres.pupitre_id` |
| `isPublished`    | `is_published`                                                                               |
| `publishedAt`    | `published_at`                                                                               |
| `fileKey`        | `file_key`                                                                                   |
| `mimeType`       | `mime_type`                                                                                  |
| `sizeBytes`      | `size` (documents, media) ou `*_bytes` (storage_usage)                                       |
| `createdAt`      | `created_at`                                                                                 |
| `updatedAt`      | `updated_at`                                                                                 |

### 2.4 Codes d'erreur

Codes produits par les guards (`src/lib/auth/guards.ts`) :

| Code                    | Statut | Sens                                        |
| ----------------------- | ------ | ------------------------------------------- |
| `unauthenticated`       | 401    | Aucune session Better Auth valide.          |
| `account_pending`       | 403    | Compte créé mais non activé.                |
| `account_suspended`     | 403    | Compte suspendu.                            |
| `no_role`               | 403    | Profil sans rôle applicatif.                |
| `insufficient_role`     | 403    | Rôle insuffisant pour l'action.             |
| `forbidden_own_profile` | 403    | Tentative de modifier le profil d'un autre. |
| `not_chef_of_pupitre`   | 403    | L'acteur n'est pas chef du pupitre visé.    |

Codes applicatifs complémentaires :

| Code                  | Statut | Sens                                                        |
| --------------------- | ------ | ----------------------------------------------------------- |
| `validation_error`    | 400    | Entrée invalide ; `fields` contient les messages par champ. |
| `invalid_credentials` | 401    | E-mail ou mot de passe incorrect.                           |
| `not_found`           | 404    | Ressource absente ou non visible.                           |
| `conflict`            | 409    | Doublon (slug, e-mail, réponse déjà verrouillée).           |
| `rsvp_locked`         | 409    | Réponse verrouillée après minuit `Europe/Paris`.            |
| `event_cancelled`     | 409    | Événement annulé, écriture refusée.                         |
| `quota_exceeded`      | 507    | Quota global R2 atteint.                                    |
| `file_too_large`      | 413    | Fichier au-delà de la limite.                               |
| `unsupported_type`    | 415    | Type MIME ou signature refusés.                             |
| `turnstile_failed`    | 400    | Jeton Turnstile absent ou invalide.                         |
| `email_failed`        | 502    | Resend n'a pas accepté l'envoi.                             |
| `rate_limited`        | 429    | Trop de tentatives.                                         |
| `internal_error`      | 500    | Erreur serveur non exposée.                                 |
| `payload_too_large`   | 413    | Corps JSON/multipart au-delà de la limite applicative.      |

**Erreurs standard** : tout endpoint gardé peut renvoyer `unauthenticated`, `account_pending`, `account_suspended`, `no_role`, `insufficient_role` et `internal_error`. Toute action de formulaire peut renvoyer `validation_error`. Les blocs ci-dessous ne listent que les erreurs **spécifiques**.

### 2.5 Dates et fuseau

- `eventDate` est une date civile (`2026-11-07`), sans heure.
- L'état d'un événement et le verrouillage RSVP se calculent avec le jour courant de `Europe/Paris` :
  - **Côté serveur** : fonction SQL `app.today_paris()` ou `parisToday()` (calculé **à chaque appel**, jamais constant figé à l'import du module).
  - **Côté client** : `parisToday()` depuis `src/lib/member/clock.ts` (calculé à chaque décision).
- Un événement daté du `2026-11-07` est ouvert jusqu'au `2026-11-07` inclus ; il est clos à partir du `2026-11-08 00:00` `Europe/Paris`.
- **Alignement imposé par l'audit (A-11, A-22) :** Aucune constante `TODAY` figée à l'import du module (côté serveur comme côté client). La clôture doit être respectée par PostgreSQL (fonction SQL) **et** révérifiée côté serveur à chaque écriture.
- **Décision client Q14 (2026-12-01) :** `src/lib/member/clock.ts` : constante `TODAY` **supprimée** ; `parisToday()` recalculé à chaque appel (client + serveur) ; policies RLS et guards serveur utilisent `app.today_paris()` ; migration additive si fonction SQL absente.

### 2.6 Pagination et tri

- Paramètres : `page` (entier ≥ 1, défaut 1), `pageSize` (entier 1–100, défaut 20).
- Réponse paginée : `PaginatedResponse<T>` (`items`, `total`, `page`, `pageSize`).
- Tri par défaut : date croissante pour les événements à venir, date décroissante pour les archives et les journaux ; nom croissant (`lastName`, `firstName`) pour le trombinoscope.

### 2.7 Gardes

Les gardes sont appliqués **côté serveur** dans chaque load, action et endpoint :

- `requireAuth(locals)` : session + compte `active` + rôle non nul.
- `requireRole(locals, 'secretaire')` : secrétaire ou admin (hiérarchie).
- `requireRole(locals, 'admin')` : admin uniquement.
- `requirePupitreChef(locals, pupitres, pupitreName)` : chef du pupitre visé.
- `requireOwnProfile(locals, profileId)` : profil de l'acteur uniquement.

Le menu filtré et l'affichage conditionnel ne sont **jamais** des contrôles d'accès.

---

## 3. Types partagés (DTO)

```ts
export type AppRole = 'member' | 'chef_pupitre' | 'secretaire' | 'admin';
export type AccountStatus = 'pending' | 'active' | 'suspended';
export type MusicianLevel = 'skolaj' | 'bagadig' | 'bagad';
export type EventType =
	| 'sortie'
	| 'concert'
	| 'fest-noz'
	| 'festival'
	| 'concours'
	| 'gala'
	| 'repetition'
	| 'reunion'
	| 'repas';
export type EventVisibility = 'public' | 'interne' | 'pupitre';
export type EventState = 'actif' | 'clos' | 'annule';
export type ResponseStatus = 'present' | 'absent';

export interface Pupitre {
	id: string;
	name: 'Bombarde' | 'Caisse claire' | 'Cornemuse' | 'Percussion';
}

export interface SessionProfile {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: AppRole;
	accountStatus: AccountStatus;
	musicianLevel: MusicianLevel | null;
	/** URL servie par `/api/files/private/...` ; `null` = aucune photo déposée. */
	avatarUrl: string | null;
	/** Identifiant de palette 1 à 12 ; affiché tant que `avatarUrl` est vide. */
	avatar: number;
	pupitres: Array<Pupitre & { isChef: boolean }>;
}

export interface PublicEvent {
	id: string;
	title: string;
	description: string | null;
	eventDate: string; // YYYY-MM-DD
	eventType: EventType;
	isPoll: boolean;
	state: EventState;
}

export interface MemberEvent extends PublicEvent {
	visibility: EventVisibility;
	pupitres: Pupitre[];
	myResponse: ResponseStatus | null;
	canRespond: boolean;
	canManage: boolean;
	/** Agrégats réservés aux gestionnaires — À CONFIRMER (voir §13). */
	responseSummary?: { present: number; absent: number };
}

export interface TrombinoscopeEntry {
	id: string;
	firstName: string;
	lastName: string;
	/** `null` = pas de photo déposée : le client affiche la palette `avatar`. */
	avatarUrl: string | null;
	/** Palette illustrée 1 à 12, toujours renseignée (repli). */
	avatar: number;
	pupitres: Pupitre[];
	musicianLevel: MusicianLevel | null;
	bureauPosition: string | null;
}

export interface DocumentSummary {
	id: string;
	title: string;
	description: string | null;
	fileName: string;
	mimeType: 'application/pdf';
	sizeBytes: number;
	pupitre: Pupitre | null;
	uploadedBy: { id: string; firstName: string; lastName: string };
	createdAt: string;
	downloadUrl: string; // /api/files/private/documents/...
}

export interface PublicArticleSummary {
	id: string;
	title: string;
	slug: string;
	/** Résumé ; repli `fr` si la traduction demandée est absente (A1, 2026-12-02). */
	excerpt: string | null;
	publishedAt: string;
	author: { firstName: string; lastName: string };
	/** `null` = non renseigné : la catégorie n'est pas affichée. */
	category: string | null;
	/** `null` = pas d'illustration : aucun bloc image n'est rendu. */
	imageUrl: string | null;
	imageAlt: string | null;
	/**
	 * Colonnes de stockage i18n (`title_en`, `title_br`, `excerpt_en`, `excerpt_br`,
	 * `content_en`, `content_br`) non exposées telles quelles : le backend applique
	 * le repli `fr` (`COALESCE(NULLIF(col_lang, ''), col_fr)`) et ne sert jamais de
	 * valeur vide. Aucune traduction en/br n'est inventée tant qu'elle n'est pas
	 * fournie par l'admin (décision client A1, 2026-12-02).
	 * L'auteur est lu via la vue `app.public_authors` (`id`, `firstName`, `lastName`)
	 * uniquement ; une jointure directe sur `profiles` côté public est interdite.
	 */
}

export interface PublicArticle extends PublicArticleSummary {
	content: string; // Markdown
}

export interface PublicPhoto {
	id: string;
	caption: string | null;
	sortOrder: number;
	thumbnailUrl: string; // 400x400 WebP
	fullUrl: string; // 2000x2000 WebP
}

export interface PublicAlbum {
	id: string;
	title: string;
	description: string | null;
	albumDate: string | null; // À CONFIRMER : colonne absente du schéma actuel
	photos: PublicPhoto[];
}

export interface StorageUsage {
	usedBytes: number;
	publicBytes: number;
	privateBytes: number;
	reservedBytes: number;
	quotaBytes: number;
	alertThresholdBytes: number;
	blockThresholdBytes: number;
	availableBytes: number;
	level: 'ok' | 'warning' | 'critical' | 'blocked';
	lastSyncAt: string | null;
}

export interface InvitationSummary {
	id: string;
	email: string;
	firstName: string | null;
	lastName: string | null;
	pupitres: Pupitre[];
	expiresAt: string;
	acceptedAt: string | null;
	emailConfirmed: boolean;
	status: 'pending' | 'expired' | 'accepted' | 'revoked';
}

export interface MemberAdminSummary {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: AppRole;
	accountStatus: AccountStatus;
	emailConfirmed: boolean;
	pupitres: Array<Pupitre & { isChef: boolean }>;
	createdAt: string;
}

export interface NotificationPreferences {
	eventsEnabled: boolean;
	remindersEnabled: boolean;
	noResponseReminderEnabled: boolean;
}

export interface NotificationLogEntry {
	id: string;
	type: string;
	title: string;
	content: string;
	sentAt: string;
	status: string;
	recipientProfileId: string | null;
}
```

### 3.1 DTO de page — chargement ciblé (2026-11-25, alignés audit A-01, A-02, A-03, A-23, A-25, A-26, D-01, D-02, D-03)

**Deux enveloppes seulement**, et un DTO par page. Le nom des champs est celui **réellement lu par les composants** (`src/lib/member/types.ts` : `date`, `type`, `status`, `pupitreIds`, `location`…), et non les noms idéalisés `eventDate` / `state` du §3 : l'interface est inchangée, aucun composant n'est réécrit. Voir §13 point 23.

```ts
export type PageSection =
	| 'overview'
	| 'agenda'
	| 'event'
	| 'eventForm'
	| 'directory'
	| 'pupitre'
	| 'documents'
	| 'notifications'
	| 'profile'
	| 'articles'
	| 'media'
	| 'invitations'
	| 'adminMembers'
	| 'settings'
	| 'adminOverview'
	| 'articleForm'; // AJOUT audit A-03

/** `+layout.server.ts` — socle chargé à chaque navigation. */
export interface MemberShell {
	/** Profil de la session uniquement : jamais celui d'un autre membre. */
	profile: MemberProfile;
	unreadCount: number;
}

/** `+page.server.ts` — une seule section par page. */
export interface MemberPageEnvelope<S extends PageSection = PageSection, D = unknown> {
	memberPage: { section: S; data: D };
}
```

**Types de page.** Ils réutilisent les types de `src/lib/member/types.ts` (`MemberProfile`, `MemberEvent`, `MemberDocument`, `MemberNotification`, `MemberArticle`, `MemberAlbum`, `MemberInvitation`, `MemberPreferences`, `MemberSettings`) et n'ajoutent que ce que la page doit calculer côté serveur.

```ts
/** Projection d'annuaire : §12.3 uniquement, aucune valeur fabriquée. */
export interface DirectoryProfile {
	id: string;
	firstName: string;
	lastName: string;
	avatar: number;
	avatarUrl: string | null;
	pupitres: Array<{ pupitreId: MemberPupitreId }>;
	level: MemberLevel;
	bureauPosition: string | null;
}

/** Membre de l'espace pupitre : seule projection qui porte `isChef` (affichage des chefs). */
export interface PupitreMember extends Omit<DirectoryProfile, 'pupitres'> {
	pupitres: Array<{ pupitreId: MemberPupitreId; isChef: boolean }>;
}

/** Événement enrichi pour une page (agenda, vue d'ensemble, détail). */
export interface MemberEventPageItem extends MemberEvent {
	myResponse: MemberResponseStatus | null;
	responseSummary: { present: number; absent: number; total: number };
}

export interface OverviewPageData {
	events: MemberEventPageItem[]; // 10 prochains visibles (filtrés date >= today_paris() AVANT LIMIT)
	notifications: MemberNotification[]; // 3 dernières, readBy = soi
	documentsCount: number;
}

export interface AgendaPageData {
	events: MemberEventPageItem[];
}

export interface EventDetailPageData {
	event: MemberEventPageItem;
	/** Alimente la section `profiles` du store (nécessaire à `eventAudience`). */
	profiles: DirectoryProfile[];
	responses: MemberResponse[];
}

export interface EventFormPageData {
	event: MemberEvent | null;
}

export interface ArticleFormPageData { // AJOUT audit A-03
	article: MemberArticle | null;
}

export interface PupitrePageData {
	pupitre: { id: MemberPupitreId; name: string };
	members?: PupitreMember[];
	events?: MemberEventPageItem[];
	documentsCount?: number;
	unreadCount?: number;
}

export interface DocumentsPageData {
	documents: MemberDocument[];
	documentsCountByPupitre: Record<MemberPupitreId, number>;
}

export interface NotificationsPageData {
	notifications: MemberNotification[];
	/** Uniquement pour les rôles qui envoient (§8.5, §9.7). */
	recipients?: DirectoryProfile[];
	pupitres?: Array<{ id: MemberPupitreId; name: string }>;
}

export interface ProfilePageData {
	profile: MemberProfile;
	preferences: MemberPreferences | null;
}

export interface ArticlesPageData {
	articles: MemberArticle[];
	authors: DirectoryProfile[];
}

export interface MediaPageData {
	albums: MemberAlbum[];
	storage: StorageUsage;
}

export interface InvitationsPageData {
	invitations: MemberInvitation[];
}

export interface AdminMembersPageData {
	members: MemberAdminSummary[];
}

export interface SettingsPageData {
	settings: MemberSettings;
}

export interface AdminOverviewPageData {
	membersCount: number;
	pendingInvitationsCount: number;
	publishedArticlesCount: number;
	draftArticlesCount: number;
	unreadCount: number;
	storageUsedBytes: number;
}

/** Retour d'une commande : jamais d'instantané, jamais de lecture globale. */
export type CommandResult =
	| { kind: 'event'; event: MemberEvent }
	| { kind: 'response'; response: MemberResponse }
	| { kind: 'document'; document: MemberDocument }
	| { kind: 'article'; article: MemberArticle }
	| { kind: 'album'; album: MemberAlbum }
	| { kind: 'invitation'; invitation: MemberInvitation }
	| { kind: 'profile'; profile: MemberProfile }
	| { kind: 'notification'; notificationIds: string[] }
	| { kind: 'settings'; settings: MemberSettings }
	| {
			kind: 'deleted';
			entity: 'event' | 'document' | 'article' | 'album' | 'photo' | 'invitation';
			id: string;
	  };
```

> `MemberProfile` conserve `pupitres: MemberProfilePupitre[]` **pour le profil courant** (nécessaire aux aides d'interface `chefPupitreIds` / `isChefOf`) ; `DirectoryProfile` n'expose **jamais** `email`, `role`, `accountStatus`, `joinedAt` ni `isChef` (§12.3, Q-A5). L'affichage des chefs par `/dashboard/pupitre*` et l'édition par `/dashboard/admin/membres` restent servis par leurs projections dédiées (voir §13 point 21).
>
> **Conséquence sur le store** (`src/lib/member/store.svelte.ts`) : le getter `member.profiles` devient `DirectoryProfile[]`, et la page d'administration des membres lit une **section distincte** `member.adminMembers` (`MemberAdminSummary[]`). Aucun balisage ne change ; seules les lignes de `<script>` qui choisissent la source de données peuvent être ajustées. `MemberAdminSummary` (§3) est étendu, pour l'écran existant, de `musicianLevel`, `bureauPosition` et `bureauPositionId` (ce dernier n'est jamais exposé hors de `listAdminMembersPage`, il sert à l'édition du titre). `DirectoryProfile` ne porte que des champs affichables : une valeur absente est `null`, jamais `''` ni une valeur inventée.

---

## 4. Matrice des gardes et des droits

| Opération                                             | `member`                 | `chef_pupitre`                                 | `secretaire`                                 | `admin`         |
| ----------------------------------------------------- | ------------------------ | ---------------------------------------------- | -------------------------------------------- | --------------- |
| Lire l'agenda public                                  | oui (anonyme aussi)      | oui                                            | oui                                          | oui             |
| Lire l'agenda privé (`interne` + `pupitre` autorisés) | oui                      | oui                                            | oui                                          | oui             |
| Répondre à un événement visible                       | oui                      | oui                                            | oui                                          | oui             |
| Consulter le trombinoscope                            | oui                      | oui                                            | oui                                          | oui             |
| Lire les documents actifs                             | oui                      | oui                                            | oui                                          | oui             |
| Déposer un document                                   | non                      | ses pupitres dirigés                           | tous                                         | tous            |
| Gérer un événement                                    | non                      | événement mono-pupitre de l'un de ses pupitres | tous                                         | tous            |
| Créer un événement                                    | non                      | `interne`, **exactement 1** pupitre dirigé     | `public`/`interne`/`pupitre`, 0 à N pupitres | idem secrétaire |
| Supprimer un événement                                | non                      | **mono-pupitre de son pupitre**                | tous                                         | tous            |
| Lire les présences nominatives                        | non (sa propre réponse)  | **mono-pupitre de son pupitre**                | tous                                         | tous            |
| Gérer articles / albums                               | non                      | non                                            | oui                                          | oui             |
| Envoyer une notification                              | non                      | son pupitre                                    | plusieurs pupitres                           | global          |
| Inviter / activer / suspendre                         | non                      | non                                            | oui                                          | oui             |
| Modifier un rôle applicatif                           | non                      | non                                            | non                                          | oui             |
| Modifier les pupitres d'un membre                     | non                      | non                                            | oui                                          | oui             |
| Modifier son propre profil                            | oui (hors rôle/pupitres) | oui                                            | oui                                          | oui             |

> **Divergence source produit signalée (D-04) :** `docs/brief.md` §2 bis indique qu'un chef crée un événement `pupitre` ciblé sur son pupitre. Les décisions Q-A1/Q-A2 (2026-11-20), reprises dans ce contrat (§9.8, §11.2, §12.1), imposent **`interne` avec exactement 1 pupitre dirigé** et précisent que l'ancienne règle `pupitre` est abandonnée. Le formulaire client suit `interne` ; `normalizeInput()` efface les cibles si visibilité ≠ `pupitre` — **incohérence à résoudre par arbitrage client** (voir `docs/questions.md` Q1 2026-11-30). **L'architecte ne tranche pas.**

---

## 5. Authentification et compte

### 5.1 `POST|GET /api/auth/[...all]` — handler Better Auth

- **État** : existe (`src/routes/api/auth/[...all]/+server.ts`).
- **Garde** : Better Auth.
- **Sous-chemins utilisés** : `/api/auth/sign-in/email`, `/api/auth/sign-out`, `/api/auth/get-session`, `/api/auth/forget-password`, `/api/auth/reset-password`, `/api/auth/verify-email`, `/api/auth/send-verification-email`.
- **Entrée / succès / erreurs** : définis par Better Auth, pas par ce contrat. Le frontend ne doit pas réimplémenter les formes de réponse ; il appelle ces sous-chemins via le SDK ou `fetch` et traite `Set-Cookie`.
- **Règles** : la session et l'identité viennent de Better Auth ; les rôles et statuts métier sont relus dans `profiles.role` / `profiles.account_status` par `hooks.server.ts`. Aucun rôle n'est lu dans `user_metadata`.

### 5.2 `POST /auth/login?/login`

- **État** : existe (`src/routes/auth/login/+page.server.ts`), à aligner sur l'enveloppe.
- **Garde** : aucune ; si `locals.profile` et `locals.accountStatus === 'active'`, redirection vers `/dashboard`.
- **Entrée** : `email: string`, `password: string`.
- **Succès** : `200 { success: true, data: { redirectTo: '/dashboard' } }`.
- **Erreurs** : `400 validation_error` (e-mail invalide ou mot de passe < 6), `401 invalid_credentials`.
- **Règles** : message d'erreur identique pour e-mail inconnu et mot de passe faux. Après connexion, un compte `pending` est redirigé vers `/auth/pending` ; un compte `suspended` reçoit `account_suspended`. La session est un cookie HTTP-only géré par Better Auth.
- **Alignement audit (A-38) :** L'action **doit** lire et valider `redirectTo` (chemin relatif interne uniquement) depuis `url.searchParams` et rediriger vers lui après succès ; `/dashboard` reste la valeur par défaut.

### 5.3 `POST /auth/logout?/logout`

- **État** : page `+page.svelte` existe, action à créer.
- **Garde** : session valide.
- **Entrée** : aucune.
- **Succès** : `200 { success: true, data: { redirectTo: '/' } }`.
- **Erreurs** : `unauthenticated`.
- **Règles** : invalide la session Better Auth et supprime le cookie. Aucun cache de page privée ne doit rester accessible après déconnexion.

### 5.4 `POST /auth/reset-password?/requestReset` et **callback** — A-37, D-07

- **État** : `requestReset` existe (`src/routes/auth/reset-password/+page.server.ts`) ; **pages `forgot-password` et `reset-password` vides** ; **route callback `/auth/reset-password/callback` absente**.
- **Garde** : aucune.
- **Entrée (requestReset)** : `email: string`.
- **Succès (requestReset)** : `200 { success: true, message: 'Si ce compte existe, un lien de réinitialisation a été envoyé.' }`.
- **Erreurs** : `400 validation_error` ; `429 rate_limited`.
- **Règles** : ne jamais révéler l'existence de l'adresse. Le lien est envoyé par Resend via Better Auth et expire selon la configuration Better Auth. **Le formulaire doit appeler cette action.** La page `forgot-password` (lien depuis login) et la page `reset-password` (nouveau mot de passe) doivent être implémentées. La route callback `/auth/reset-password/callback/+page.server.ts` **doit exister** : elle consomme le jeton Better Auth, valide le nouveau mot de passe côté serveur, et redirige vers `/auth/login`. L'URL fournie à Better Auth dans `requestReset` doit être **canonique** (`BETTER_AUTH_URL` + `/auth/reset-password/callback`), pas dérivée de `url.origin` (A-16).

### 5.5 `POST /dashboard/admin/invitations?/invite` — canonique — A-33, D-05

- **État** : logique existante sous `src/routes/auth/invitation/+page.server.ts` (action `invite`), à déplacer vers la route d'administration. **À CONFIRMER** : route canonique (voir §13).
- **Garde** : `requireRole(locals, 'secretaire')` (secrétaire ou admin).
- **Entrée** : `email: string`, `firstName: string`, `lastName: string`, `pupitreIds: string[]` (au moins un pupitre).
- **Succès** : `200 { success: true, data: { invitationId: string, email: string, expiresAt: string } }`.
- **Erreurs** : `400 validation_error`, `409 conflict` (e-mail déjà utilisé), `502 email_failed`.
- **Règles** :
  - Le compte Auth est créé immédiatement ; le profil reçoit `account_status = 'pending'` et `role = 'member'`. Le rôle n'est jamais choisi par l'inviteur à cette étape.
  - Le jeton est aléatoire, stocké **empreinté** (SHA-256), à usage unique, expire après **1 heure** (brief §3, Q-2026-11-17-02). La même durée est configurée côté Better Auth : elle ne doit pas exister seulement dans la table `invitations` (`docs/Spec.md` §4.2 point 6).
  - L'e-mail est envoyé par Resend ; le lien mène à l'acceptation (5.6).
  - Le pupitre attribué n'est pas modifiable par l'invité.
  - L'action est journalisée dans `activity_log` sans secret.
  - **Alignement audit (A-33, D-05) :** TTL **1 heure** (pas 7 jours). Libellés interface = « 1 heure ».
  - **Décision client Q2 (2026-12-01) :** `expires_at = now() + 3600_000` partout (création, relance, validation) ; `AdminInvitationsPage` libellés « 1 heure » ; **nettoyage jetons test** : suppression lignes `expires_at > now() + 1h` (migration additive si nécessaire).
  - **Dépendance bloquante : Q-2026-11-08-06** pour le mécanisme exact de création du compte Better Auth.

### 5.6 `GET /auth/invitation/accept?token=...&email=...` et `POST /auth/invitation/accept?/accept`

- **État** : à créer (le commentaire de `auth/invitation/+page.server.ts` cite `/auth/invitation/accept`, mais aucune route n'existe).
- **Garde** : aucune (le jeton fait foi).
- **Entrée (load)** : `token: string`, `email: string`.
- **Succès (load)** : `{ valid: true, email: string, firstName: string, lastName: string }` ou `{ valid: false, reason: 'invalid' | 'expired' | 'used' | 'mismatch' }`.
- **Entrée (action)** : `token: string`, `email: string`, `password: string`, `confirmPassword: string`.
- **Succès (action)** : `200 { success: true, data: { redirectTo: '/auth/pending' } }`.
- **Erreurs** : `400 validation_error` (mot de passe trop court, confirmation différente), `409 conflict` (jeton expiré, consommé, adresse non concordante).
- **Règles** : l'acceptation confirme l'e-mail et définit le mot de passe, mais **ne change pas** `account_status` : le compte reste `pending` jusqu'à activation manuelle. Le jeton est marqué consommé (`accepted_at`). Aucun accès au dashboard n'est accordé. **Dépendance : Q-2026-11-08-06.**
- **Décision client Q16 (2026-12-01) :** URL d'invitation construite depuis `BETTER_AUTH_URL` canonique serveur (local/preview/prod). `api/member/action/+server.ts` ne transmet plus `url.origin` ; `buildInvitationUrl` lit `BETTER_AUTH_URL`.

> **Mise à jour du 2026-12-02 (cette session) :** intégration des décisions client A1 (C : seul `fr` publié publiquement, structure fr/en/br conservée, repli fr, colonnes i18n M1 préparant les traductions en/br ajoutées par l'admin ultérieurement), A2 (A : colonnes `category`, `image_url`, `image_alt` par migration additive `0013` + `schema.ts` + seed), vue `app.public_authors(id, first_name, last_name)` (pas d'exposition complète de `profiles` publiquement), Q15 (limites corps applicative : 1 Mo JSON / 500 Ko multipart, refus précoce `413 payload_too_large`, lecture streaming avec compteur d'octets, au niveau des endpoints `POST /api/member/action` et route contact), correction TLS `src/lib/db/index.ts` autorisée (A3.1, `buildPgClientConfig`), ~~`.env.example` à créer~~ (**étape 118 ABANDONNÉE le 2026-12-02** : `.env` et `.dev.vars` sont écrits manuellement par le client, voir §13 point 30), `image-size` 2.3.0 (**installé** le 2026-12-02, A3.2, étape 119), `@sveltejs/kit` 2.70.4 (**installé** le 2026-12-02, B2, étape 120 ; 66 vulnérabilités transitives = risque accepté consigné pour l'agent sécurité), déploiement V1 sans R2 activé en production (activation = point de contrôle client V1.1, décision B1). **Q18 est rouverte** (options A/B/C proposées dans `docs/questions.md` 2026-12-02, arbitrage client attendu) : l'état courant est fonction `app.is_chef_of` (0011) seule voie sanctionnée et restriction de `profile_pupitres_select` gelée (risque résiduel documenté) — **aucune option n'est retenue dans ce contrat**. Cette mise à jour est ciblée aux sections concernées ; aucune signature HTTP n'est modifiée.

---

## 6. Site public

Les pages publiques sont localisées par `[lang=lang]` avec `lang ∈ { fr, en, br }` (`src/params/lang.ts`). L'espace adhérents et l'authentification restent en français.

### 6.1 `GET /[lang=lang]` — accueil (load)

- **Garde** : publique.
- **Entrée** : `lang`.
- **Succès** : `{ nextPublicEvents: PublicEvent[]; galleryPhotos: PublicPhoto[]; pupitres: Pupitre[] }`.
- **Erreurs** : `404 not_found` si la langue n'est pas supportée.
- **Règles** : `nextPublicEvents` contient au plus **2** événements `public` à venir, triés par date croissante ; `galleryPhotos` contient **3** photos publiques distinctes choisies au hasard (ou toutes si moins de 3), sélection fournie au rendu initial et conservée pendant l'hydratation. Aucun événement `interne` ou `pupitre`, aucun document privé.
- **Publication en français seulement pour l'instant (décision client A1, 2026-12-02) :** le site reste structurellement fr/en/br ; seuls les contenus en français sont publiés tant que les traductions en/br ne sont pas prêtes. Le repli fr s'applique dès qu'une traduction en/br manque (jamais de page vide, aucune traduction inventée).
- **Alignement audit (A-09) :** Source unique Neon (`visibility = 'public'` + `state = 'actif'`) — données statiques `src/lib/data/` retirées ou basculées en fallback.
- **Décision client Q11 (2026-12-01) :** `src/lib/data/agenda.ts` et `articles.ts` **supprimées** ; loaders publics alignés sur Neon (`visibility = 'public'`, `is_published = true`). Modification admin → visible publiquement sans redéploiement.

### 6.2 `GET /[lang=lang]/agenda` — agenda public (load)

- **Garde** : publique.
- **Entrée** : `lang`.
- **Succès** : `{ events: PublicEvent[] }`.
- **Erreurs** : `404 not_found`.
- **Règles** : uniquement `visibility = 'public'`, en lecture seule. Aucun formulaire RSVP sur cette page. L'action `?/rsvp` existante sur cette route est un **écart à corriger** : elle doit être déplacée vers `/dashboard/agenda?/rsvp` (§7.2) ou supprimée.
- **Publication en français seulement pour l'instant (décision client A1, 2026-12-02) :** le site reste structurellement fr/en/br ; seuls les contenus en français sont publiés tant que les traductions en/br ne sont pas prêtes. Le repli fr s'applique dès qu'une traduction en/br manque (jamais de page vide, aucune traduction inventée).
- **Alignement audit (A-09) :** Source unique Neon (`visibility = 'public'` + `state = 'actif'`) — données statiques retirées.
- **Décision client Q11 (2026-12-01) :** `src/lib/data/agenda.ts` **supprimée** ; loader aligné sur Neon.

### 6.3 `GET /[lang=lang]/articles` et `GET /[lang=lang]/articles/[slug]` (loads)

- **Garde** : publique.
- **Entrée** : `lang` ; `slug` pour le détail.
- **Succès (liste)** : `{ articles: PublicArticleSummary[] }` triés par `publishedAt` décroissant.
- **Succès (détail)** : `{ article: PublicArticle }`.
- **Erreurs** : `404 not_found` si l'article n'existe pas ou n'est pas publié.
- **Règles** : seuls les articles `is_published = true` sont lisibles publiquement. Un brouillon n'est ni rendu ni récupérable par un appel direct. Le contenu est du Markdown. Seul le français est publié pour l'instant (décision client A1, 2026-12-02) : les colonnes `*_en` / `*_br` appliquent le repli `fr` (`COALESCE`) quand elles sont renseignées par l'admin ultérieurement ; aucune traduction en/br n'est inventée et jamais de page vide. `category`, `imageUrl` et `imageAlt` proviennent des colonnes nullables `articles.category`, `articles.image_url` et `articles.image_alt` : **une valeur vide n'est jamais affichée** et aucune valeur de remplacement n'est inventée. L'auteur est lu via la vue `app.public_authors(id, first_name, last_name)` : les colonnes de `profiles` ne sont jamais exposées directement publiquement.
- **Alignement audit (A-09) :** Source unique Neon (`is_published = true`) — données statiques retirées.
- **Décision client Q11 (2026-12-01) :** `src/lib/data/articles.ts` **supprimée** ; loaders alignés sur Neon.

### 6.4 `GET /[lang=lang]/media` (load) — A-10

- **Garde** : publique.
- **Entrée** : `lang`.
- **Succès** : `{ albums: PublicAlbum[] }` triés par `albumDate` décroissante puis titre.
- **Erreurs** : `404 not_found`.
- **Règles** : seuls les albums `is_published = true` et leurs médias publics sont exposés. Les objets proviennent de `bagad-public/albums/{albumId}/`. Les légendes et l'ordre sont requis ; les colonnes `caption`, `sortOrder`, `albumDate` sont **absentes du schéma actuel** et doivent être ajoutées par migration (voir §13).
- **Alignement audit (A-10) :** Page implémentée (galerie publique depuis albums publiés + objets R2 publics) **OU** route retirée temporairement (404 + lien nav retiré) — arbitrage client requis (`docs/questions.md` Q12 2026-11-30).
- **Décision client Q12 (2026-12-01) :** **Implémenter galerie publique R2** (développement local avec `wrangler.local.jsonc`, activation production finale). Étape 84 du plan confirmée. Route `/media` implémentée avec loaders R2 publics.

### 6.5 `GET /[lang=lang]/contact` (load) et `POST /[lang=lang]/contact?/submit`

- **État** : page et schéma existent ; load et action à créer.
- **Garde** : publique.
- **Entrée (load)** : `lang` ; succès : `{ turnstileSiteKey: string }` (clé **publique** uniquement, jamais la clé secrète).
- **Entrée (action)** : `name: string`, `email: string`, `message: string`, `turnstileToken: string`.
- **Succès (action)** : `200 { success: true, message: 'Votre message a été envoyé.' }`.
- **Erreurs** : `400 validation_error`, `400 turnstile_failed`, `502 email_failed`.
- **Règles** :
  - Turnstile est vérifié **côté serveur** avant tout envoi.
  - Resend envoie à l'adresse `CONTACT_EMAIL` (attendu : `bagadpenhars@gmail.com`).
  - L'accusé de réception n'est envoyé à l'expéditeur **qu'après** succès de l'envoi à l'association. En cas d'échec de l'envoi principal, aucun accusé de succès n'est envoyé.
  - Aucune pièce jointe. L'adresse de réception et la clé Resend ne sont jamais exposées au navigateur.
  - **Alignement audit (A-35) :** Limite applicative corps formulaire (ex. 500 Ko) ; refus précoce `413`.
  - **Q-2026-11-06-05** est déjà tranchée sur le destinataire et l'accusé ; le choix action vs endpoint est un choix de contrat (action `submit`, cohérent avec le reste du site).

### 6.6 `GET /sitemap.xml`, `GET /robots.txt` — A-19

- **État** : `sitemap.xml/+server.ts` existe (réponse vide) ; `robots.txt` statique à vérifier.
- **Garde** : publique.
- **Succès** : XML pour le sitemap ; texte pour `robots.txt`.
- **Règles** : le sitemap ne contient que les pages publiques et les contenus publiés, avec les variantes de langue (`fr`, `en`, `br`). URLs canoniques production. `robots.txt` exclut `/dashboard`, `/auth` et `/api`. `robots.txt` ne remplace jamais un guard.
- **Alignement audit (A-19) :** Sitemap génère URLs publiques réelles + articles publiés + albums publiés ; `hreflang` par langue ; `lastmod` depuis `updated_at` / `published_at`.

### 6.7 `GET /[lang=lang]/bagad`, `/formation`, `/partenaires`

- **État** : pages Svelte existent ; pas de load serveur pour `formation` et `partenaires` (données statiques `src/lib/data/`).
- **Garde** : publique.
- **Succès** : contenu éditorial et données statiques ; aucun appel privé.
- **Règles** : la page Formation présente les quatre pupitres avec niveaux, cours, horaires, lieu et prêt d'instrument ; la page Partenaires lit `src/lib/data/partenaires.ts`. Aucun titre du bureau, aucune coordonnée de membre.

---

## 7. Espace adhérents

Toutes les routes de cette section exigent `requireAuth(locals)` : session valide, `account_status = 'active'`, rôle non nul.

> **Chargement ciblé (2026-11-25).** Les `load` décrits en §7.1 à §7.6 sont **remplacés** par §7.11 : un load par page, un DTO par page, plus d'instantané. Les **actions** et **endpoints** de mutation conservent leur entrée ; leur retour suit §7.12. Les gardes, la transaction `withUserContext` et le RLS de §2.7 et §12.8 restent inchangés.

### 7.1 `GET /dashboard` (load)

- **Garde** : `requireAuth`.
- **Entrée** : aucune.
- **Succès** : `{ profile: SessionProfile; nextEvents: MemberEvent[] }`.
- **Erreurs** : standard.
- **Règles** : `nextEvents` applique la visibilité de §12.1. Aucune donnée d'un autre membre.

### 7.2 `GET /dashboard/agenda` (load) et `POST /dashboard/agenda?/rsvp`

- **Garde** : `requireAuth`.
- **Entrée (load)** : `from?: string` (`YYYY-MM-DD`), `to?: string`, `page?`, `pageSize?`.
- **Succès (load)** : `{ events: MemberEvent[] }` ou `PaginatedResponse<MemberEvent>`.
- **Entrée (action)** : `eventId: string`, `status: 'present' | 'absent'`.
- **Succès (action)** : `200 { success: true, data: { eventId: string, status: 'present' | 'absent', updatedAt: string } }`.
- **Erreurs spécifiques** : `404 not_found` (événement invisible ou inexistant), `409 rsvp_locked`, `409 event_cancelled`, `403 insufficient_role` (non membre du pupitre ciblé).
- **Règles** :
  - L'identité du répondant vient de la session ; `profileId` n'est **jamais** un paramètre d'entrée.
  - Une seule réponse par couple (`event_id`, `profile_id`) ; la modification écrase la précédente, sans historique.
  - La réponse est modifiable pendant toute la date de l'événement, puis verrouillée à **00 h 00 `Europe/Paris`** le lendemain. Elle n'est jamais retirable par le membre.
  - Après annulation ou clôture, la réponse reste lisible mais aucune écriture n'est acceptée.
  - Un membre ne peut répondre qu'aux événements qu'il voit : `public`, `interne`, ou `pupitre` ciblé sur l'un de ses pupitres.
  - `is_poll` ne change pas l'API : un sondage est un événement avec `isPoll = true` et les mêmes réponses `present`/`absent`.
  - **Alignement audit (A-11, A-22) :** Verrouillage basé sur `parisToday()` / `app.today_paris()` calculé **à chaque décision**, jamais constante `TODAY` figée.
  - **Dépendances** : étape 15 (`cancelled_at`, Q-2026-11-08-05) et étape 11 (transaction RLS, Q-2026-11-08-01).

### 7.3 `GET /dashboard/trombinoscope` (load)

- **État** : **route à créer** (aucune route `trombinoscope` sous `src/routes/`). **À CONFIRMER** : emplacement exact, `dashboard/trombinoscope` ou `dashboard/membres` (§13).
- **Garde** : `requireAuth`.
- **Entrée** : `page?`, `pageSize?`, `query?` (nom/prénom).
- **Succès** : `PaginatedResponse<TrombinoscopeEntry>` ou `{ members: TrombinoscopeEntry[] }`.
- **Erreurs** : standard.
- **Règles** :
  - Réservé aux membres actifs connectés ; jamais public.
  - Champs exposés **uniquement** : `firstName`, `lastName`, `avatarUrl`, `avatar` (palette 1–12), `pupitres[{id,name}]`, `musicianLevel`, `bureauPosition`.
  - Champs **interdits** : `phone`, `email`, `address`, `role`, `accountStatus`, `authUserId`, `createdAt`, `updatedAt`, `bureauPositionId`, `isChef` (non prévu par le brief).
  - Affichage : si `avatarUrl` est renseigné, la photo est affichée ; s'il est `null` (état livré, Q-2026-11-17-03 premier temps), le portrait illustré `avatar` est affiché.
  - La photo est servie par `/api/files/private/profiles/{profileId}/avatar.{ext}` après guard ; aucun membre, même admin, ne peut remplacer la photo d'un autre.
  - Les titres du bureau ne sont jamais publics.

### 7.4 `GET /dashboard/documents` (load)

- **Garde** : `requireAuth`.
- **Entrée** : `pupitreId?`, `query?`.
- **Succès** : `{ documents: DocumentSummary[] }`.
- **Erreurs** : standard.
- **Règles** : tous les membres actifs lisent tous les documents actifs, tous pupitres confondus. Le téléchargement passe par `/api/files/...` (§10), jamais par une URL publique permanente.

### 7.5 `GET /dashboard/notifications` (load) et `POST /dashboard/notifications?/update`

- **Garde** : `requireAuth`.
- **Entrée (load)** : aucune.
- **Succès (load)** : `{ preferences: NotificationPreferences }`.
- **Entrée (action)** : `eventsEnabled: boolean`, `remindersEnabled: boolean`, `noResponseReminderEnabled: boolean`.
- **Succès (action)** : `200 { success: true, data: { preferences: NotificationPreferences } }`.
- **Erreurs** : `400 validation_error`.
- **Règles** : chaque membre ne modifie que ses propres préférences. L'abonnement push OneSignal est géré côté client par le SDK ; le serveur ne reçoit **jamais** un `playerId` ou un `externalId` comme audience. Les préférences sont respectées à l'envoi (§12.5).

### 7.6 `GET /dashboard/profil` (load) et `POST /dashboard/profil?/update`

- **Garde** : `requireAuth` + `requireOwnProfile`.
- **Entrée (load)** : aucune.
- **Succès (load)** : `{ profile: SessionProfile }`.
- **Entrée (action)** : `firstName: string`, `lastName: string`, `phone?: string`, `address?: string`, `musicianLevel?: 'skolaj' | 'bagadig' | 'bagad'`.
- **Succès (action)** : `200 { success: true, data: { profile: SessionProfile } }`.
- **Erreurs** : `400 validation_error`, `403 forbidden_own_profile`.
- **Règles** :
  - Le membre ne peut modifier ni `role`, ni ses pupitres, ni `accountStatus`, ni `emailConfirmed`, ni `authUserId`. Toute tentative renvoie `403`.
  - Le changement d'adresse e-mail passe par le flux Better Auth, pas par cette action.
  - `bureauPositionId` est réservé à l'administration — **À CONFIRMER** (§13), car le brief le qualifie de titre honorifique sans droit.
  - Le schéma actuel `profileSchema` (`fullName`, `phone`) doit être remplacé par les champs ci-dessus.

### 7.7 `POST /api/member/upload` — `kind = "avatar"` (mise à jour 2026-11-18, alignée audit A-04)

- **État** : à créer par l'**étape 49** (second temps de Q-2026-11-17-03, après branchement de R2). L'étape 43 ne livre aucun écran et n'ouvre pas cet endpoint : `profiles.avatar_url` reste `null` jusque-là.
- **Garde** : `requireAuth` + `requireOwnProfile` + `canChangeAvatar` (identité issue de la session, jamais du `FormData`).
- **Entrée** : `multipart/form-data` avec `kind = "avatar"` et `file: File` (JPG/JPEG/PNG/WebP).
- **Succès** : `200 { success: true, data: { snapshot: MemberSnapshot, result: { avatarUrl: string, avatar: number } } }`.
- **Erreurs** : `403 forbidden_own_profile`, `403 account_suspended`, `413 file_too_large` (> 15 Mo), `415 unsupported_type` (type MIME, magic number ou dimensions > 6000 × 6000), `507 quota_exceeded`.
- **Règles** :
  - 15 Mo max, 6000 × 6000 max, contrôles faits côté serveur **avant** toute écriture R2 (type MIME + magic numbers + en-tête de dimensions).
  - **Aucune conversion serveur** : l'original est stocké tel quel (Q-2026-11-08-03, `sharp` interdit sur Workers) ; les variantes 400 × 400 et 2000 × 2000 sont produites à la diffusion par Cloudflare Image Resizing.
  - Clé `private/profiles/{profileId}/avatar.{ext}` dans `R2_PRIVATE` ; l'ancienne clé est supprimée en cas de remplacement.
  - `profiles.avatar_url` reçoit l'URL servie par `/api/files/private/profiles/{profileId}/avatar.{ext}` (jamais une URL publique permanente, jamais une clé R2 côté client).
  - Quota : réservation, puis confirmation de la taille réelle ; libération en cas d'échec.
  - La palette `profiles.avatar` (1–12) est conservée : elle reste le repli affiché tant que `avatar_url` est vide.
  - `MemberSnapshot` (instantané de `GET /api/member` / `POST /api/member/action`) expose `avatarUrl: string | null` sur le profil courant **et** sur les entrées de l'annuaire ; la vue `app.member_directory` fournit déjà la colonne, aucune migration n'est requise.
  - Les `kind = "document"` (étape 41) et `kind = "albumPhoto"` (étape 42) partagent cette route et la même enveloppe ; les actions `?/upload` de §8.2 et §9.4 sont remplacées par cet endpoint.
- **Décision client Q3 (2026-12-01) :** Upload avatar **confirmé obligatoire V1** (étape 79 du plan). Testable en local seulement (Q4 : `wrangler.local.jsonc` R2 actif, `wrangler.jsonc` prod R2 inactif).

### 7.8 `GET /dashboard/securite` (load) et `POST /dashboard/securite?/changePassword`

- **Garde** : `requireAuth`.
- **Entrée (action)** : `currentPassword: string`, `newPassword: string`, `confirmPassword: string`.
- **Succès** : `200 { success: true, message: 'Mot de passe modifié.' }`.
- **Erreurs** : `400 validation_error` (mots de passe différents, longueur), `401 invalid_credentials`.
- **Règles** : vérification du mot de passe actuel via Better Auth ; le changement invalide les autres sessions si Better Auth le permet. Aucun mot de passe n'est journalisé.

### 7.9 `POST /dashboard/profil?/requestDeletion` — A-06

- **État** : à créer.
- **Garde** : `requireAuth` + `requireOwnProfile`.
- **Entrée** : `confirmation: string` (saisie de l'e-mail ou `SUPPRIMER`), `reason?: string`.
- **Succès** : `200 { success: true, data: { requestId: string, status: 'pending' } }`.
- **Erreurs** : `400 validation_error`, `409 conflict` (demande déjà en cours).
- **Règles** : la demande passe **immédiatement** `account_status` à `suspended` et crée une ligne `account_deletion_requests`. L'administrateur traite la demande : suppression des données personnelles, de l'avatar et des affectations de pupitre, anonymisation des réponses conservées (`event_responses.profile_id = NULL`), clôture et notification. Aucune purge automatique irréversible (Q-2026-11-08-08).
- **Alignement audit (A-06) :** Parcours complet implémenté (demande → suspension immédiate → traitement admin → anonymisation réponses → clôture).
- **Décision client Q3 (2026-12-01) :** Suppression compte **confirmée obligatoire V1** (étape 81 du plan).

### 7.10 `POST /api/member/action` — action `profile.avatar.remove` (mise à jour 2026-11-18)

- **État** : à créer par l'**étape 49**, en même temps que §7.7.
- **Garde** : `requireAuth` + `requireOwnProfile` + `canChangeAvatar`.
- **Entrée** :
  ```json
  {
  	"action": "profile.avatar.remove",
  	"payload": {}
  }
  ```
- **Succès** :
  ```json
  {
  	"success": true,
  	"data": { "kind": "profile", "profile": "MemberProfile" }
  }
  ```
- **Erreurs** : `403 forbidden_own_profile`, `403 account_suspended`, `404 not_found` si aucune photo n'est déposée.
- **Règles** : supprime l'objet `private/profiles/{profileId}/avatar.{ext}` de `R2_PRIVATE`, remet `profiles.avatar_url` à `NULL`, libère le quota et réaffiche le portrait illustré `avatar` (1–12), qui n'est **pas** modifié. L'action `profile.avatar` (palette 1–12) reste inchangée et demeure la seule commande de changement de portrait illustré.

### 7.11 Chargement ciblé par page — remplace l'instantané (2026-11-25, aligné audit D-01, D-02, D-03)

**Principe.** `buildMemberSnapshot` est supprimé. Le layout ne charge que le **socle** ; chaque page charge **sa** lecture, dans sa propre transaction RLS.

- **Enveloppes** : layout → `{ memberShell: MemberShell }` ; page → `{ memberPage: { section, data } }` (§3.1).
- **Garde commune à toutes les lignes** : `requireAuth(locals)` — session, `account_status = 'active'`, rôle non nul ; `pending` → `/auth/pending`, `suspended` → `/auth/login?error=suspended` ; base absente → `503`. La fonction de lecture **relit** rôle et statut dans la transaction.
- **Transaction** : `withUserContext(locals.db, profileId, (tx) => fn(tx, profileId, …))`, `app.profile_id` seul contexte (Q-A9). **Aucun cache Hyperdrive.**
- **Erreurs standard** (non répétées ci-dessous) : `303` redirection (session, statut), `503 database_unavailable`, `403 insufficient_role`, `404 not_found` (ressource invisible ou inexistante — ne pas révéler son existence).
- **Aucune de ces réponses ne contient** : `email`/`phone`/`address`/`role`/`accountStatus` d'un autre profil, `authUserId`, un identifiant de session. **Deux exceptions, explicites** : `AdminMembersPageData` (gestion des membres, rôles `secretaire`/`admin`, e-mail et statut nécessaires à l'activation) et `isChef` d'un autre profil, uniquement dans `getPupitrePage` et `listAdminMembersPage` (§10.5 du plan, §13 point 21).

| Load (`+*.server.ts`)                                         | Fonction (§11.1)                              | `memberPage.section` et `data`                                | Rôle minimum                              | Erreurs spécifiques                       |
| ------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------- |
| `GET /dashboard` — **layout**                                 | `getMemberShell`                              | enveloppe `memberShell` : `{ profile, unreadCount }`          | `member`                                  | —                                         |
| `GET /dashboard`                                              | `getOverviewPage`                             | `overview` : `OverviewPageData`                               | `member`                                  | —                                         |
| `GET /dashboard/agenda`                                       | `listAgendaEvents`                            | `agenda` : `AgendaPageData`                                   | `member`                                  | —                                         |
| `GET /dashboard/agenda/[id]`                                  | `getEventDetail`                              | `event` : `EventDetailPageData`                               | `member`                                  | `404` événement invisible                 |
| `GET /dashboard/agenda/nouveau`                               | `getPageContext`                              | aucune section (le socle suffit)                              | `chef_pupitre`                            | `403`                                     |
| `GET /dashboard/agenda/[id]/modifier`                         | `getEventForEdit`                             | `eventForm` : `EventFormPageData`                             | `chef_pupitre` (périmètre) / `secretaire` | `404`, `403 not_chef_of_pupitre`          |
| `GET /dashboard/admin/agenda/new`                             | `getPageContext`                              | aucune section                                                | `secretaire`                              | `403`                                     |
| `GET /dashboard/membres`                                      | `listDirectoryProfiles`                       | `directory` : `{ profiles: DirectoryProfile[] }`              | `member`                                  | —                                         |
| `GET /dashboard/pupitre`                                      | `getPupitrePage` (`section: 'overview'`)      | `pupitre` : `PupitrePageData`                                 | `chef_pupitre`                            | `403 not_chef_of_pupitre`                 |
| `GET /dashboard/pupitre/membres`                              | `getPupitrePage` (`section: 'members'`)       | `pupitre` : `{ pupitre, members }`                            | `chef_pupitre`                            | `403`                                     |
| `GET /dashboard/pupitre/documents`                            | `getPupitrePage` (`section: 'documents'`)     | `pupitre` : `{ pupitre, documentsCount }`                     | `chef_pupitre`                            | `403`                                     |
| `GET /dashboard/pupitre/notifications`                        | `getPupitrePage` (`section: 'notifications'`) | `pupitre` : `{ pupitre, unreadCount }`                        | `chef_pupitre`                            | `403`                                     |
| `GET /dashboard/documents`                                    | `listDocumentsPage`                           | `documents` : `DocumentsPageData`                             | `member`                                  | —                                         |
| `GET /dashboard/notifications`                                | `listNotificationsPage`                       | `notifications` : `NotificationsPageData`                     | `member`                                  | —                                         |
| `GET /dashboard/profil`                                       | `getProfilePage`                              | `profile` : `ProfilePageData`                                 | `member`                                  | —                                         |
| `GET /dashboard/securite`                                     | _(aucune)_                                    | aucune section (le socle suffit)                              | `member`                                  | —                                         |
| `GET /dashboard/admin`                                        | `getAdminOverviewPage`                        | `adminOverview` : `AdminOverviewPageData`                     | `secretaire`                              | `403`                                     |
| `GET /dashboard/admin/membres`                                | `listAdminMembersPage`                        | `adminMembers` : `AdminMembersPageData`                       | `secretaire`                              | `403`                                     |
| `GET /dashboard/admin/invitations`                            | `listInvitationsPage`                         | `invitations` : `InvitationsPageData`                         | `secretaire`                              | `403`                                     |
| `GET /dashboard/admin/articles` et `.../new`, `.../[id]/edit` | `listArticlesPage` / `getArticleFormPage`     | `articles` : `ArticlesPageData` / `articleForm` : `ArticleFormPageData` | `secretaire`                              | `403` ; `404` édition d'un article absent |
| `GET /dashboard/admin/notifications`                          | `listNotificationsPage`                       | `notifications` : `NotificationsPageData` (avec `recipients`) | `secretaire`                              | `403`                                     |
| `GET /dashboard/admin/media`                                  | `listMediaPage`                               | `media` : `MediaPageData`                                     | `secretaire`                              | `403`                                     |
| `GET /dashboard/admin/settings`                               | `getSettingsPage`                             | `settings` : `SettingsPageData`                               | `admin`                                   | `403`                                     |
| `GET /dashboard/admin/permissions`                            | _(aucune)_                                    | aucune section (le socle suffit)                              | `admin`                                   | `403`                                     |

**Règles de page :**

- **Agenda / détail** : `event` et `profiles` respectent §12.1 et §12.2. La liste nominative (`responses` avec `profileId` d'autrui) n'est incluse que pour la secrétaire/admin, ou pour un chef sur un événement **mono-pupitre de son pupitre** (Q-A3).
- **Annuaire** : `DirectoryProfile` uniquement (§12.3) ; tri `lastName` puis `firstName`. Aucune valeur fabriquée (`null` explicite, jamais `''`).
- **Pupitre** : `getPupitrePage` vérifie que `pupitreId` appartient aux pupitres dirigés (ou que l'acteur est secrétaire/admin) avant toute lecture.
- **Notifications** : `readBy` = `[profileId]` si lue, `[]` sinon. `recipients` n'est présent que pour `secretaire`/`admin` (et pour un chef, limité à ses pupitres).
- **Articles** : `contentMarkdown` n'est renvoyé que par cette page. **Création/édition** : section `articleForm` avec `ArticleFormPageData` (audit A-03).
- **Sécurité / permissions** : aucun chargement supplémentaire ; le socle contient le profil et le rôle nécessaires.
- **Alignement audit (D-03) :** `AdminOverviewPageData` fournit **tous** les compteurs affichés par le tableau de bord admin (`membersCount`, `pendingInvitationsCount`, `publishedArticlesCount`, `draftArticlesCount`, `unreadCount`, `storageUsedBytes`) — pas de sections manquantes. `NotificationsPageData` pour admin **inclut** `recipients` et `pupitres` (R-009, R-010).

### 7.12 `POST /api/member/action` — retours de mutation sans instantané (2026-11-25, aligné audit R-013/I-029)

- **État** : remplace la forme « `snapshot` + `result` » de toutes les actions de l'espace adhérents. Les **noms** d'action et leurs entrées (`payload`) sont inchangés ; seul le retour change.
- **Garde** : `requireAuth` + vérification de rôle **par commande** (`runMemberCommand`), transaction `withUserContext`.
- **Entrée** : `{ action: string, payload?: unknown }` (inchangée).
- **Succès** : `200 { success: true, data: CommandResult }` — voir §3.1. Le client ne fait **aucune** hypothèse sur `data` : il revalide la page courante (`invalidateAll()`) et le load ciblé renvoie l'état à jour. `data` sert au message et à la navigation (ex. `kind: 'deleted'`).
- **Erreurs** : **Enveloppe imposée par l'audit** — `400 { success: false, error: { code, message, status, fields? } }` (et codes correspondants : `invalid_payload`, `unauthenticated`, `insufficient_role` / `not_chef_of_pupitre` / `account_suspended`, `not_found`, `conflict` / `rsvp_locked` / `event_cancelled`, `file_too_large`, `unsupported_type`, `quota_exceeded`, `email_failed`, `payload_too_large`). Le handler **ne doit pas** renvoyer un objet plat `{ message, code }`. Le consommateur (`store.svelte.ts` `request()`) doit lire `body.error.code` / `body.error.message`.
- **Rôle minimum** : dépend de la commande (inchangé, §4).
- **Suppression** : `GET /api/member` (instantané complet) est **supprimé**. Aucune route ne renvoie plus `MemberSnapshot`.
- **Interdit** : reconstruire l'instantané après une mutation ; une commande ne déclenche **aucune** lecture globale (`profiles`, `event_responses`, `profile_pupitres` sans filtre).

---

## 8. Espace chef de pupitre

### 8.1 `GET /dashboard/pupitre/documents` (load)

- **Garde** : `requireRole(locals, 'chef_pupitre')` + périmètre des pupitres dirigés.
- **Entrée** : `pupitreId?`.
- **Succès** : `{ documents: DocumentSummary[]; pupitres: Pupitre[] }` (uniquement les pupitres dont l'acteur est chef).
- **Erreurs** : `403 not_chef_of_pupitre` si `pupitreId` hors périmètre.
- **Règles** : un chef ne voit que les documents de ses pupitres ; la secrétaire et l'admin voient tout.

### 8.2 `POST /dashboard/pupitre/documents?/upload`

- **Garde** : `requireRole(locals, 'chef_pupitre')` + `requirePupitreChef`.
- **Entrée** : `multipart/form-data` avec `title: string`, `description?: string`, `pupitreId: string`, `file: File` (PDF uniquement).
- **Succès** : `200 { success: true, data: { document: DocumentSummary } }`.
- **Erreurs** : `403 not_chef_of_pupitre`, `413 file_too_large` (> 20 Mo), `415 unsupported_type` (non PDF, vidéo refusée), `507 quota_exceeded`.
- **Règles** : dépôt réservé au chef de son pupitre, à la secrétaire et à l'admin ; clé `bagad-private/documents/{documentId}/{uuid}.pdf` ; quota réservé/confirmé/libéré.

### 8.3 `POST /dashboard/pupitre/documents?/deactivate`

- **Garde** : `requireRole(locals, 'chef_pupitre')` + `requirePupitreChef`.
- **Entrée** : `documentId: string`.
- **Succès** : `200 { success: true, data: { documentId: string, isActive: false } }`.
- **Erreurs** : `404 not_found`, `403 not_chef_of_pupitre`.
- **Règles** : désactivation logique (`is_active = false`), pas de suppression physique immédiate ; le quota est libéré selon la politique de conservation.

### 8.4 `GET /dashboard/pupitre/membres` (load)

- **État** : route existante (`+page.server.ts` vide).
- **Garde** : `requireRole(locals, 'chef_pupitre')`.
- **Succès** : `{ members: TrombinoscopeEntry[] }` limité aux pupitres dirigés.
- **Règles** : mêmes champs autorisés que le trombinoscope (§7.3) ; aucune coordonnée privée. **À CONFIRMER** : cette route est-elle le trombinoscope du chef ou une vue distincte (§13) ?

### 8.5 `POST /dashboard/pupitre/notifications?/send`

- **Garde** : `requireRole(locals, 'chef_pupitre')` + `requirePupitreChef`.
- **Entrée** : `title: string`, `body: string`, `pupitreIds: string[]` (uniquement ses pupitres).
- **Succès** : `200 { success: true, data: { sent: number, logIds: string[] } }`.
- **Erreurs** : `403 not_chef_of_pupitre`, `502 email_failed` (si canal e-mail), `429 rate_limited`.
- **Règles** : audience résolue côté serveur depuis `profile_pupitres` ; le chef ne peut cibler que les pupitres dont `is_chef = true`. Aucun identifiant de destinataire soumis par le navigateur.
- **Alignement audit (A-05, A-14, §12.5) :** Envoi OneSignal **réel** (fetch REST, clé serveur) ; journal `notification_log` rempli **après** résultat OneSignal ; pas de simulation.

---

## 9. Administration

Sauf mention contraire, les routes de cette section exigent `requireRole(locals, 'secretaire')` (secrétaire ou admin) ; les opérations réservées à l'admin sont marquées.

### 9.1 `GET /dashboard/admin` (load)

- **Garde** : `requireRole(locals, 'secretaire')`.
- **Succès** : `{ counts: { members: number; pendingInvitations: number; upcomingEvents: number }; storage: StorageUsage }`.
- **Règles** : aucune donnée nominative au-delà de ce que la page affiche. **Alignement audit (R-010) :** DTO `AdminOverviewPageData` fournit **tous** les compteurs affichés (membres, invitations en attente, articles publiés/brouillons, notifications non lues, stockage) — pas de lecture de sections manquantes.

### 9.2 Agenda — `GET /dashboard/admin/agenda`, `POST .../agenda/new?/create`, `POST .../agenda?/update|cancel|delete`

- **Garde** : `requireRole(locals, 'secretaire')` ; pour un chef, `requireRole(locals, 'chef_pupitre')` + `requirePupitreChef` et **visibilité `interne` imposée**.
- **Entrée `create`** : `title: string`, `description?: string`, `eventDate: string` (`YYYY-MM-DD`), `eventType: EventType`, `visibility: 'public' | 'interne' | 'pupitre'`, `isPoll: boolean`, `pupitreIds?: string[]`.
- **Entrée `update`** : `eventId: string` + les champs modifiables ci-dessus (tous optionnels).
- **Entrée `cancel`** : `eventId: string`, `reason?: string`.
- **Entrée `delete`** : `eventId: string`.
- **Succès `create`** : `200 { success: true, data: { event: MemberEvent } }`.
- **Succès `update`** : `200 { success: true, data: { event: MemberEvent } }`.
- **Succès `cancel`** : `200 { success: true, data: { eventId: string, state: 'annule', cancelledAt: string } }`.
- **Succès `delete`** : `200 { success: true, data: { eventId: string } }`.
- **Erreurs** : `400 validation_error` (date non civile, type inconnu), `403 insufficient_role`, `403 not_chef_of_pupitre`, `404 not_found`, `409 conflict` (récurrence non supportée).
- **Règles** :
  - Un chef crée toujours `visibility = 'interne'` avec **exactement un** pupitre parmi ceux qu'il dirige. Il ne peut jamais créer un événement `public`, `pupitre`, multi-pupitres ou global (**Q-A1/Q-A2**, 2026-11-20 — la visibilité `pupitre` imposée à un chef est **abandonnée**).
  - Un chef **ne peut pas élargir** la visibilité par `update` (elle reste `interne`) ni modifier `createdBy` ou `isPoll` ; il ne peut pas faire sortir l'événement de son périmètre.
  - Un chef **supprime** uniquement un événement **mono-pupitre de son pupitre** ; multi-pupitres et global : secrétaire/admin (**Q-A4**).
  - La secrétaire et l'admin peuvent créer `public`, `interne` ou `pupitre`, avec zéro, un ou plusieurs pupitres. Zéro pupitre = événement global (`public` ou `interne`).
  - **Aucun endpoint dédié à la création** n'est ajouté : l'action `create` délègue à la fonction SQL atomique `app.create_event(...)`, qui insère l'événement et ses pupitres dans la même transaction. La forme HTTP (`Entrée`/`Succès`/`Erreurs` ci-dessus) est **inchangée**.
  - `eventType` est indépendant de `visibility`.
  - Aucune récurrence en V1.
  - L'annulation ne supprime aucune réponse ; elle les passe en lecture seule. **Dépendance : Q-2026-11-08-05** (`cancelled_at`).
  - Le schéma actuel `agendaSchema` (`date: datetime`, `location`) est **obsolète** : la date doit être `YYYY-MM-DD` et `location` n'existe pas dans `events`. À remplacer.
- **Décision client Q1 (2026-12-01) :** `brief.md` §2 bis corrigé → `interne` + exactement 1 pupitre dirigé. Formule client déjà `interne` ; `normalizeInput()` déjà conforme. Contrat §9.8/§11.2/§12.1 aligné.

### 9.3 Articles — `GET /dashboard/admin/articles`, `POST .../articles/new?/create`, `POST .../articles/[id]/edit?/update`, `POST .../articles?/publish|unpublish|delete` — A-03

- **Garde** : `requireRole(locals, 'secretaire')`.
- **Entrée `create` / `update`** : `title: string`, `slug: string`, `content: string` (Markdown), `isPublished?: boolean`.
- **Entrée `publish` / `unpublish` / `delete`** : `articleId: string`.
- **Succès `create`** : `200 { success: true, data: { article: PublicArticle } }`.
- **Succès `update`** : `200 { success: true, data: { article: PublicArticle } }`.
- **Succès `publish`** : `200 { success: true, data: { articleId: string, isPublished: true, publishedAt: string } }`.
- **Succès `unpublish`** : `200 { success: true, data: { articleId: string, isPublished: false } }`.
- **Succès `delete`** : `200 { success: true, data: { articleId: string } }`.
- **Erreurs** : `400 validation_error`, `409 conflict` (slug déjà pris), `404 not_found`.
- **Règles** : contenu Markdown conservé ; prévisualisation avant publication ; le public ne lit que `is_published = true` ; `published_at` est renseigné à la première publication.
- **Alignement audit (A-03) :** Loaders création (`/new`) et édition (`/[id]/edit`) renvoient section `articleForm` avec `ArticleFormPageData { article: MemberArticle | null }` — pas `eventForm` / `getEventForEdit`.

### 9.4 Médias et quota — `GET /dashboard/admin/media`, `POST .../media?/upload|delete`

- **Garde** : `requireRole(locals, 'secretaire')` ; l'écran de quota est visible par secrétaire et admin.
- **Entrée (load)** : `page?`, `pageSize?`, `albumId?`.
- **Succès (load)** : `{ media: Array<{ id: string; title: string; fileKey: string; mimeType: string; sizeBytes: number; isPublic: boolean; albumId: string | null; createdAt: string }>; storage: StorageUsage }`.
- **Entrée `upload`** : `multipart/form-data` avec `title: string`, `description?: string`, `albumId?: string`, `isPublic: boolean`, `file: File`.
- **Entrée `delete`** : `mediaId: string`.
- **Succès `upload`** : `200 { success: true, data: { mediaId: string; fileKey: string; sizeBytes: number; storage: StorageUsage } }`.
- **Succès `delete`** : `200 { success: true, data: { mediaId: string; storage: StorageUsage } }`.
- **Erreurs** : `413 file_too_large`, `415 unsupported_type`, `507 quota_exceeded`, `404 not_found`.
- **Règles** : images JPG/JPEG/PNG/WebP ≤ 15 Mo et ≤ 6000 × 6000, sortie WebP ≤ 2000 × 2000 qualité 82, métadonnées supprimées ; OGG ≤ 30 Mo ; PDF ≤ 20 Mo ; vidéo refusée. Le quota est global (8 Go, alerte 7 Go, blocage 8 Go). Les objets publics vont dans `bagad-public/albums/{albumId}/`, les privés dans `bagad-private/`. **Dépendances : Q-2026-11-08-02** (modèle de quota) et **Q-2026-11-08-03** (pipeline images).

### 9.5 Membres — `GET /dashboard/admin/membres`, `POST .../membres?/activate|suspend|changeRole|setPupitres`

- **Garde** : `requireRole(locals, 'secretaire')` ; `changeRole` exige `requireRole(locals, 'admin')`.
- **Entrée (load)** : `query?`, `role?`, `accountStatus?`, `page?`, `pageSize?`.
- **Succès (load)** : `PaginatedResponse<MemberAdminSummary>`.
- **Entrée `activate` / `suspend`** : `profileId: string`.
- **Entrée `changeRole`** : `profileId: string`, `role: AppRole`.
- **Entrée `setPupitres`** : `profileId: string`, `pupitreIds: string[]`, `chefPupitreIds?: string[]`.
- **Succès** : `200 { success: true, data: { member: MemberAdminSummary } }`.
- **Erreurs** : `403 insufficient_role`, `409 conflict` (activation d'un e-mail non confirmé), `404 not_found`, `400 validation_error` (rôle inconnu, pupitre inconnu).
- **Règles** :
  - L'activation n'est possible que si `email_confirmed = true` ; elle change uniquement `account_status` en `active`, jamais le rôle.
  - La suspension conserve les données et les réponses ; elle révoque les sessions si Better Auth le permet.
  - Seul l'admin change un rôle applicatif ; secrétaire et admin peuvent modifier les pupitres.
  - Toute action est journalisée dans `activity_log` sans secret.

### 9.6 Invitations — `GET /dashboard/admin/invitations`, `POST .../invitations?/invite|resend|revoke` — A-33, D-05

- **Garde** : `requireRole(locals, 'secretaire')`.
- **Entrée (load)** : `status?`, `page?`, `pageSize?`.
- **Succès (load)** : `PaginatedResponse<InvitationSummary>`.
- **Entrée `invite`** : voir §5.5 (TTL **1 heure**).
- **Entrée `resend`** : `invitationId: string`.
- **Entrée `revoke`** : `invitationId: string`.
- **Succès `resend`** : `200 { success: true, data: { invitationId: string; expiresAt: string } }`.
- **Succès `revoke`** : `200 { success: true, data: { invitationId: string; status: 'revoked' } }`.
- **Erreurs** : `404 not_found`, `409 conflict` (invitation déjà acceptée), `502 email_failed`.
- **Règles** : un renvoi crée un nouveau jeton expirant après **1 heure** et invalide l'ancien, sans créer un second compte Auth. La révocation supprime ou invalide l'invitation — **À CONFIRMER** : le schéma `invitations` n'a pas de colonne `revoked_at` (§13). **Dépendance : Q-2026-11-08-06.**
- **Décision client Q2 (2026-12-01) :** TTL **1 heure** partout (création, relance, validation, libellés) + **nettoyage jetons test** (suppression `expires_at > now() + 1h`). `AdminInvitationsPage` libellés « 1 heure ».

### 9.7 Notifications — `GET /dashboard/admin/notifications`, `POST .../notifications?/send` — A-05, A-14

- **Garde** : `requireRole(locals, 'secretaire')` ; l'audience globale est réservée à l'admin.
- **Entrée (load)** : `page?`, `pageSize?`.
- **Succès (load)** : `{ history: PaginatedResponse<NotificationLogEntry>; pupitres: Pupitre[] }`.
- **Entrée `send`** : `title: string`, `body: string`, `audience: 'all' | 'pupitres'`, `pupitreIds?: string[]`.
- **Succès** : `200 { success: true, data: { sent: number; logIds: string[] } }`.
- **Erreurs** : `403 insufficient_role` (audience globale par un non-admin), `400 validation_error`, `429 rate_limited`.
- **Règles** : voir §12.5. La secrétaire peut cibler plusieurs pupitres ; l'admin peut cibler tous ; le chef utilise §8.5. Le navigateur ne fournit jamais la liste des destinataires. **Envoi OneSignal réel** (fetch REST, clé serveur) ; journal rempli après résultat ; **pas de simulation**. `recipients` et `pupitres` présents dans `NotificationsPageData` pour les rôles émetteurs (R-009).

### 9.8 `GET /dashboard/admin/permissions` et `GET /dashboard/admin/settings`

- **État** : deux pages existent (`permissions` avec `settingsSchema` `siteName`/`supportEmail`, `settings` sans load). **À CONFIRMER** : la route `permissions` ne correspond pas à son schéma ; faut-il une page de réglages distincte de la gestion des permissions ? (§13).
- **Garde** : `requireRole(locals, 'admin')`.
- **Entrée (load)** : aucune.
- **Succès** : `{ siteName: string; supportEmail: string }` ou `{ roles: ... }` selon l'arbitrage.
- **Règles** : ne pas implémenter par supposition ; la gestion des rôles passe par §9.5 `changeRole`.

---

## 10. Fichiers et stockage — A-04, A-12, D-08, I-027, R-012

### 10.1 `GET /api/files/[...key]`

- **État** : route existe (`src/routes/api/files/[...key]/+server.ts`), vide ; à implémenter.
- **Garde** :
  - clé `public/...` : publique, aucun guard ;
  - clé `private/...` : `requireAuth` + contrôle de visibilité (propriétaire pour l'avatar, membre actif pour un document, rôle autorisé pour un média privé).
- **Entrée** : `key` = `public|private/...` (premier segment = bucket logique, reste = clé R2).
- **Succès** : flux binaire `200` avec `Content-Type`, `Content-Length`.
- **Erreurs** : `401 unauthenticated`, `403 insufficient_role`, `404 not_found` (ne pas révéler l'existence d'un objet privé).
- **Règles** :
  - Aucun objet privé n'a d'URL publique permanente.
  - `Cache-Control: private, no-store` pour les objets privés ; cache public autorisé pour `public/...`.
  - **Alignement audit (A-12, D-08, Q-2026-11-30-01) :** Les noms de bindings cibles sont **`R2_PUBLIC` / `R2_PRIVATE`** (conformes au code `blobs.ts`, `files.ts`). `wrangler.jsonc` (production/git) déclare ces bindings **sans R2 activé** ; `wrangler.local.jsonc` (local/test) déclare les **mêmes bindings actifs**. Le code lit ces noms exacts. Ce sont des **bindings Workers**, distincts des clés d'environnement `R2_BUCKET_PUBLIC` / `R2_BUCKET_PRIVATE` (§13 point 30).
  - Clés canoniques : `private/profiles/{profileId}/avatar.{ext}`, `private/documents/{documentId}/{uuid}.pdf`, `public/albums/{albumId}/{uuid}.{ext}`, `private/albums/{albumId}/{uuid}.{ext}`.
  - `docs/media.md` utilise aussi `public/events/{eventId}/...` ; cette variante est une **contradiction documentaire** (E13) à harmoniser, pas une seconde convention.
- **Décision client Q4 (2026-12-01) — Règle client :** `wrangler.local.jsonc` = local/test **R2 actif** ; `wrangler.jsonc` (git/production) = **R2 inactif** jusqu'au déploiement final. V1 non « entièrement livrée » sans R2 prod. Parcours R2 (étapes 77–79, 84) testables en local seulement ; **point de contrôle client « activation R2 prod » avant release finale**. `CONTRAT_API.md` §10/§12.4 documentent cette séparation local vs prod.

### 10.2 `GET /api/storage/usage`

- **État** : à créer ; **À CONFIRMER** : endpoint dédié ou donnée du load `/dashboard/admin/media` (§13).
- **Garde** : `requireRole(locals, 'secretaire')`.
- **Succès** : `{ storage: StorageUsage }`.
- **Erreurs** : standard.
- **Règles** : `availableBytes = blockThresholdBytes - usedBytes - reservedBytes` ; `level` = `ok` / `warning` / `critical` (≥ alerte) / `blocked` (≥ blocage).

### 10.3 `POST /api/sync-storage`

- **État** : mentionné par `docs/media.md`, non implémenté. **À CONFIRMER** : optionnel, réservé admin, ou tâche planifiée uniquement (§13).
- **Garde** : `requireRole(locals, 'admin')`.
- **Entrée** : aucune.
- **Succès** : `{ storage: StorageUsage; corrected: boolean }`.
- **Erreurs** : `429 rate_limited`, `500 internal_error`.
- **Règles** : réconciliation R2 ↔ Neon, écart > 1 % corrigé, `last_sync_at` mis à jour.

---

## 11. Contrat interne serveur (fonctions partagées)

Ces fonctions ne sont pas des endpoints HTTP ; elles fixent l'interface entre modules serveur.

| Fonction                  | Signature cible                                                          | Règles                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `withUserContext`         | `(db: DB, profileId: string, cb: (tx) => Promise<T>) => Promise<T>`      | Ouvre une transaction, exécute **`set_config('app.profile_id', ..., true)`** — **seul** réglage de contexte admis, **jamais** `app.current_user_id` ni `app.user_id` — puis `cb`. Le rôle n'est **pas** passé en paramètre : les policies le lisent depuis `profiles.role` par `app.profile_id`. Contexte local à la transaction (aucune fuite entre requêtes, y compris après `ROLLBACK`). **Q-2026-11-08-01**, **Q-A9** (audit du 2026-11-20).                |
| `reserveStorage`          | `(bytes: number) => Promise<{ reserved: boolean; usage: StorageUsage }>` | Vérifie `used + reserved + bytes <= blockThreshold`; sinon `quota_exceeded`.                                                                                                                                                                                                                                                                                                                                                                                    |
| `finalizeUpload`          | `(reservedBytes: number, actualBytes: number) => Promise<StorageUsage>`  | `used += actual`, `reserved -= reserved`.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `releaseReservation`      | `(reservedBytes: number) => Promise<StorageUsage>`                       | `reserved -= reserved` en cas d'échec.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `listEvents`              | `(actor, options?) => Promise<MemberEvent[]>`                            | Applique la visibilité §12.1.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `getEventById`            | `(eventId: string) => Promise<EventWithPupitres \| null>`                | Inclut les pupitres ciblés.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `createEvent`             | `(actor, data) => Promise<Event>`                                        | Guard en amont **et** délégation à la fonction SQL **`app.create_event(..., p_pupitre_ids uuid[])`** (`SECURITY DEFINER`) : l'événement et ses pupitres sont insérés **dans la même transaction**. Chef : **exactement 1** pupitre qu'il dirige et `visibility = 'interne'` **seulement** ; secrétaire/admin : `public`/`interne`/`pupitre` et **0 à N** pupitres (0 = global). Aucune insertion directe dans `events` par un chef. **Q-A1/Q-A2** (2026-11-20). |
| `updateEvent`             | `(actor, eventId, data) => Promise<Event>`                               | Guard en amont ; remplace les pupitres si `pupitreIds` fourni. Un chef **ne peut pas élargir** la visibilité (il reste en `interne`) ni faire sortir l'événement de son périmètre ; `created_by` et `is_poll` ne sont pas modifiables par un chef. **Q-A1/Q-A2**.                                                                                                                                                                                               |
| `cancelEvent`             | `(actor, eventId, reason?) => Promise<Event>`                            | Renseigne `cancelled_at` ; ne supprime aucune réponse. **Q-2026-11-08-05**.                                                                                                                                                                                                                                                                                                                                                                                     |
| `deleteEvent`             | `(actor, eventId) => Promise<void>`                                      | Un chef supprime **uniquement** un événement **mono-pupitre de son pupitre** ; multi-pupitres et global : secrétaire/admin. Aucun droit dérivé du seul statut de créateur. Les réponses suivent la politique de conservation. **Q-A4** (2026-11-20).                                                                                                                                                                                                            |
| `upsertResponse`          | `(actor, { eventId, profileId, status }) => Promise<EventResponse>`      | `profileId` doit égaler `actor.profileId` ; vérifie l'état `actif` et la visibilité.                                                                                                                                                                                                                                                                                                                                                                            |
| `getProfileWithPupitres`  | `(profileId) => Promise<SessionProfile \| null>`                         | Inclut `isChef`.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `updateOwnProfile`        | `(profileId, updates) => Promise<Profile>`                               | Champs limités à `first_name`, `last_name`, `phone`, `address`, `musician_level`.                                                                                                                                                                                                                                                                                                                                                                               |
| `activateProfile`         | `(profileId) => Promise<Profile>`                                        | Vérifie `email_confirmed` en amont.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `suspendProfile`          | `(profileId) => Promise<Profile>`                                        | Conserve les données.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `createInvitation`        | `(data) => Promise<Invitation>`                                          | Jeton empreinté, TTL **1 heure** (A-33, D-05).                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `validateInvitation`      | `(token, email) => Promise<Invitation \| null>`                          | Refuse expiré, consommé, adresse non concordante.                                                                                                                                                                                                                                                                                                                                                                                                               |
| `markInvitationAccepted`  | `(invitationId) => Promise<Invitation>`                                  | Renseigne `accepted_at`.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `uploadObject`            | `(bindings, bucket, key, body, mimeType) => Promise<R2ObjectMetadata>`   | Bucket `public` ou `private`. Bindings `R2_PUBLIC` / `R2_PRIVATE`.                                                                                                                                                                                                                                                                                                                                                                                              |
| `getObject`               | `(bindings, bucket, key) => Promise<{ body, mimeType } \| null>`         | Lecture après guard.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `deleteObject`            | `(bindings, bucket, key) => Promise<void>`                               | Suppression R2.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `sendPushNotification`    | `({ playerIds, title, message, url? }) => Promise<unknown>`              | **Ne doit pas être appelée avec des `playerIds` fournis par le navigateur** ; l'audience est résolue côté serveur via `resolveAudience`. **Envoi réel OneSignal** (fetch REST, clé serveur). Journal `notification_log` rempli **après** résultat. **A-05, A-14, §12.5**.                                                                                                                                                                                                 |
| `resolveAudience`         | `(role, actorPupitreIds, requestedPupitreIds) => string[]`               | Admin = global ; secrétaire = plusieurs ; chef = ses pupitres ; membre = refusé.                                                                                                                                                                                                                                                                                                                                                                                |
| `sendEmail`               | `({ to, subject, html, text? }) => Promise<ResendResult>`                | Clé Resend serveur uniquement. **Noms échappés HTML** (A-15).                                                                                                                                                                                                                                                                                                                                                                                                   |
| `sendInvitationEmail`     | `(to, invitationLink) => Promise<ResendResult>`                          | Lien **1 heure** (A-33). URL canonique `BETTER_AUTH_URL` (A-16).                                                                                                                                                                                                                                                                                                                                                                                                |
| `sendPasswordResetEmail`  | `(to, resetLink) => Promise<ResendResult>`                               | Lien Better Auth. URL canonique.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `sendContactConfirmation` | `(to) => Promise<ResendResult>`                                          | Après succès de l'envoi principal.                                                                                                                                                                                                                                                                                                                                                                                                                              |

### 11.2 Fonctions de lecture publique (frontend — étapes 115–116)

Ces fonctions sont appelées par les loaders publics (§6.1–§6.3) ; elles ne requièrent aucune session.

#### listPublicEvents

- **Fichier** : `src/lib/server/data/public.ts` (nouveau, étape 115)
- **Paramètres** : `{ lang: 'fr' | 'en' | 'br' }` (validé par `isLang`)
- **Retour** : `PublicEvent[]` — événements `visibility = 'public'` et `state = 'actif'`, colonnes françaises (repli `fr` sur `*_en` / `*_br` quand renseignés), triés par `eventDate` croissante
- **Erreurs** : aucune métier ; `lang` non supporté → `404 not_found` au load
- **Rôle minimum** : `public`

#### getPublicArticle

- **Fichier** : `src/lib/server/data/public.ts` (nouveau, étape 115)
- **Paramètres** : `{ lang: 'fr' | 'en' | 'br'`, `slug: string }`
- **Retour** : `PublicArticle | null` — lecture via `app.public_authors(id, first_name, last_name)` (pas de jointure directe sur `profiles`), repli `fr` sur `title` / `excerpt` / `content`
- **Erreurs** : `null` si article absent ou non publié (`is_published = false`) → `404 not_found` au load
- **Rôle minimum** : `public`

#### listPublicArticles

- **Fichier** : `src/lib/server/data/public.ts` (nouveau, étape 115)
- **Paramètres** : `{ lang: 'fr' | 'en' | 'br' }`
- **Retour** : `PublicArticleSummary[]` — `is_published = true`, triés par `publishedAt` décroissant, repli `fr`
- **Rôle minimum** : `public`

### 11.1 Fonctions de lecture ciblée (2026-11-25, alignées audit D-01, D-02, D-03)

Toutes ces fonctions reçoivent `tx` (transaction ouverte par `withUserContext`), `profileId` (issu de `locals.profile`, jamais du client) et n'importent jamais `db`. Chacune **relit** `profiles.role` et `profiles.account_status` dans `tx` avant de répondre. Elles remplacent `buildMemberSnapshot`, **supprimé**.

Conventions d'erreur : pas d'erreur HTTP ici ; elles renvoient `null` (ressource invisible) ou lèvent `MemberQueryError(code)` avec `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`, `NOT_CHEF_OF_PUPITRE`. Le `+*.server.ts` traduit en `403`/`404`.

#### getMemberShell

- **Fichier** : `src/lib/server/member/queries/shell.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `MemberShell` — `{ profile: MemberProfile; unreadCount: number }` ; `profile.pupitres[].isChef` **uniquement** pour ce profil.
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`
- **Rôle minimum** : `member` (compte actif)

#### getPageContext

- **Fichier** : `src/lib/server/member/queries/context.ts`
- **Paramètres** : `(tx, profileId: string, minRole: AppRole)`
- **Retour** : `{ role: AppRole; accountStatus: AccountStatus }`
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `minRole`

#### getOverviewPage

- **Fichier** : `src/lib/server/member/queries/overview.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `OverviewPageData` — 10 prochains événements visibles (`MemberEventPageItem`), **filtrés `event_date >= app.today_paris()` AVANT `LIMIT 10`** (A-08), 3 dernières notifications (`readBy` = soi), nombre de documents **toujours chargé** (A-25)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`
- **Rôle minimum** : `member`

#### listAgendaEvents

- **Fichier** : `src/lib/server/member/queries/agenda.ts`
- **Paramètres** : `(tx, profileId: string, filters?: { from?: string; to?: string })`
- **Retour** : `AgendaPageData` — événements visibles (RLS), `myResponse`, `responseSummary` **par événement** (A-02, D-02) ; agrégats via `app.event_response_counts(p_event_id)` (A-13)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`
- **Rôle minimum** : `member`

#### getEventDetail

- **Fichier** : `src/lib/server/member/queries/events.ts`
- **Paramètres** : `(tx, profileId: string, eventId: string)`
- **Retour** : `EventDetailPageData | null` — `event` (`MemberEventPageItem` avec `myResponse` + `responseSummary`), `profiles` (audience minimale, `DirectoryProfile`), `responses` (ma réponse ; nominatif seulement si §12.2 l'autorise)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE` ; `null` = invisible/inexistant
- **Rôle minimum** : `member`

#### getEventForEdit

- **Fichier** : `src/lib/server/member/queries/events.ts`
- **Paramètres** : `(tx, profileId: string, eventId: string)`
- **Retour** : `EventFormPageData | null`
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`, `NOT_CHEF_OF_PUPITRE`
- **Rôle minimum** : `chef_pupitre` (événement mono-pupitre de son périmètre) ou `secretaire`/`admin`

#### getArticleFormPage (AJOUT audit A-03)

- **Fichier** : `src/lib/server/member/queries/articles.ts`
- **Paramètres** : `(tx, profileId: string, articleId?: string)`
- **Retour** : `ArticleFormPageData | null` — `{ article: MemberArticle | null }`
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `secretaire`

#### listDirectoryProfiles

- **Fichier** : `src/lib/server/member/queries/directory.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `{ profiles: DirectoryProfile[] }` — §12.3 uniquement, aucune `isChef`, aucune valeur fabriquée
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`
- **Rôle minimum** : `member`

#### getPupitrePage

- **Fichier** : `src/lib/server/member/queries/pupitre.ts`
- **Paramètres** : `(tx, profileId: string, input: { pupitreId: string; section: 'overview' | 'members' | 'documents' | 'notifications' })`
- **Retour** : `PupitrePageData` — une seule section renseignée ; `members` typés `PupitreMember` (seule projection portant `isChef`, pour l'affichage des chefs) ; section `notifications` : compteur filtré par `pupitreUuid` via jointure `notification_pupitres` (A-26)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `NOT_CHEF_OF_PUPITRE`
- **Rôle minimum** : `chef_pupitre` (pupitre dirigé) ; `secretaire`/`admin` pour tout pupitre
- **Note** : seule fonction, avec `listAdminMembersPage`, qui expose `isChef` d'un autre profil (affichage des chefs, édition) — §13 point 21.

#### listDocumentsPage

- **Fichier** : `src/lib/server/member/queries/documents.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `DocumentsPageData` — documents actifs + compteurs par pupitre
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`
- **Rôle minimum** : `member`

#### listNotificationsPage

- **Fichier** : `src/lib/server/member/queries/notifications.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `NotificationsPageData` — `readBy` réduit à `[profileId]`/`[]` ; `recipients`/`pupitres` **seulement pour les rôles qui envoient** (secrétaire/admin/chef) ; boîte personnelle sans dépendance à `member.profiles` global (A-23, D-03)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`
- **Rôle minimum** : `member`

#### getProfilePage

- **Fichier** : `src/lib/server/member/queries/profile.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `ProfilePageData` — `profile` (soi-même), `preferences` (`null` si aucune ligne)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`
- **Rôle minimum** : `member`

#### listArticlesPage

- **Fichier** : `src/lib/server/member/queries/articles.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `ArticlesPageData` — articles + `authors` minimaux (`DirectoryProfile`)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `secretaire`

#### listMediaPage

- **Fichier** : `src/lib/server/member/queries/media.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `MediaPageData` — albums + photos + `storage`
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `secretaire`

#### listInvitationsPage

- **Fichier** : `src/lib/server/member/queries/invitations.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `InvitationsPageData`
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `secretaire`

#### listAdminMembersPage

- **Fichier** : `src/lib/server/member/queries/adminMembers.ts`
- **Paramètres** : `(tx, profileId: string, filters?: { query?: string; role?: AppRole; accountStatus?: AccountStatus })`
- **Retour** : `AdminMembersPageData` — `MemberAdminSummary[]` (rôle, statut, niveau, pupitres + `isChef`, titre et `bureauPositionId` pour l'édition)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `secretaire`

#### getSettingsPage

- **Fichier** : `src/lib/server/member/queries/settings.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `SettingsPageData` — réglages + `storage`
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `admin`

#### getAdminOverviewPage

- **Fichier** : `src/lib/server/member/queries/adminOverview.ts`
- **Paramètres** : `(tx, profileId: string)`
- **Retour** : `AdminOverviewPageData` — **tous** les compteurs affichés par l'écran admin (`membersCount`, `pendingInvitationsCount`, `publishedArticlesCount`, `draftArticlesCount`, `unreadCount`, `storageUsedBytes`)
- **Erreurs** : `PROFILE_NOT_FOUND`, `ACCOUNT_INACTIVE`, `INSUFFICIENT_ROLE`
- **Rôle minimum** : `secretaire`

#### runMemberCommand (forme révisée)

- **Fichier** : `src/lib/server/member/commands.ts`
- **Paramètres** : `(tx, actor, action: string, payload: unknown)`
- **Retour** : `CommandResult` — **jamais** d'instantané, **jamais** de lecture globale
- **Erreurs** : `MemberCommandError` (inchangée : statut + `code`)
- **Rôle minimum** : par commande (§4)

---

## 12. Règles métier transverses

### 12.1 Visibilité et gestion des événements

La **visibilité** détermine qui peut consulter et à qui répondre. Elle ne donne pas, à elle seule, un droit de modification ou de suppression.

| `visibility` | Visiteur anonyme | Membre actif                                     |
| ------------ | ---------------- | ------------------------------------------------ |
| `public`     | lecture          | lecture + RSVP                                   |
| `interne`    | interdit         | lecture + RSVP                                   |
| `pupitre`    | interdit         | lecture + RSVP si l'un de ses pupitres est ciblé |

Les droits de gestion sont indépendants de cette matrice de lecture :

- **Chef de pupitre :** peut gérer un événement ciblant exactement un seul pupitre dont il est chef, quel que soit le créateur. Il ne peut gérer ni un événement multi-pupitres ni un événement global (aucun pupitre). Le droit découle exclusivement de `profile_pupitres.is_chef` ; il n'existe aucun droit lié à `created_by`. La perte du statut de chef retire ce droit (**Q-A1**, 2026-11-20).
- **Création par un chef :** exactement un pupitre qu'il dirige et `visibility = 'interne'`. Il ne peut créer ni événement `public`, ni événement `pupitre`, ni événement multi-pupitres ou global (**Q-A2**).
- **Modification par un chef :** il ne peut changer ni la visibilité, ni le pupitre ciblé, ni `created_by`, ni `is_poll`. Il ne peut pas élargir la portée d'un événement ou le déplacer hors de son périmètre. Les événements historiques `pupitre` créés par des chefs restent soumis à la question ouverte 1 de `docs/questions.md` ; ne pas créer d'exception non validée.
- **Suppression par un chef :** autorisée pour un événement mono-pupitre de l'un de ses pupitres ; multi-pupitres et global sont réservés à la secrétaire et à l'admin (**Q-A4**). La suppression entraîne la suppression en cascade des réponses associées (`ON DELETE CASCADE` sur `event_responses.event_id`), conformément à la décision client Q7 (2026-12-01). **Diffère de la suppression de compte** qui anonymise les réponses (`profile_id = NULL`, §12.2). Garde applicative : vérifier l'absence de réponses si on veut interdire, mais client accepte cascade.
- **Secrétaire et admin :** gestion de tous les événements, y compris multi-pupitres et globaux. Ils peuvent créer avec `public`, `interne` ou `pupitre`, et cibler zéro à N pupitres ; zéro pupitre signifie global.
- **Membre :** aucune action de création, modification, annulation ou suppression.
- La création passe par la fonction SQL atomique `app.create_event(..., p_pupitre_ids uuid[])` ; aucun rôle applicatif ne contourne cette fonction par une insertion directe dans `events`.
- `event_type` (`sortie`, `concert`, `fest-noz`, `festival`, `concours`, `gala`, `repetition`, `reunion`, `repas`) est indépendant de `visibility`.
- Les événements n'ont pas d'heure et ne sont pas récurrents en V1.
- **Décision client Q8 (2026-12-01) — Événements `pupitre` existants (4 sur `test`) :** modifiables par leur chef (renommage, date, description) **sans changer la visibilité** (`OLD.visibility` figée). `events_update` policy : `WITH CHECK (visibility = OLD.visibility)` pour ces cas (ou garde applicative). Migration ne réécrit pas les données.

> **Divergence source produit (D-04) — TRANCHÉE Q1 2026-12-01 :** `docs/brief.md` §2 bis = `pupitre` pour création chef ; décisions Q-A1/Q-A2 + ce contrat = `interne` + 1 pupitre. **Décision client : A** — `brief.md` corrigé → `interne` + 1 pupitre dirigé. Formule client déjà `interne` ; `normalizeInput()` déjà conforme. Contrat §9.8/§11.2/§12.1 aligné.

### 12.2 RSVP

- Statuts autorisés : `present`, `absent`. Aucune autre valeur.
- Une seule réponse par couple (`event_id`, `profile_id`), contrainte d'unicité.
- L'identité du répondant vient de la session ; `profileId` n'est jamais un paramètre client.
- Modifiable pendant la date de l'événement, jusqu'à **23 h 59 min 59 s** `Europe/Paris` ; verrouillée à **00 h 00** le lendemain. **Calculé via `parisToday()` / `app.today_paris()` à chaque décision** (A-11, A-22).
- Jamais retirable par le membre ; pas d'historique, seule la dernière réponse est conservée.
- Après annulation (`cancelled_at` renseigné) ou clôture (date dépassée), lecture seule ; aucune suppression.
- La suspension du compte ne supprime pas les réponses ; la suppression du compte les anonymise (`profile_id = NULL`).
- Un sondage est un événement `is_poll = true` ; mêmes réponses, pas de table `polls`.
- **Visibilité nominative des réponses — tranchée le 2026-11-20 (Q-A3).** La liste nominative (qui a répondu, avec quel statut) est réservée :
  - **secrétaire et admin** : tous les événements, y compris multi-pupitres et globaux ;
  - **chef de pupitre** : **uniquement** les événements ciblant **exactement un** pupitre qu'il dirige. Un chef dont **un** pupitre participe à un événement **multi-pupitres**, ou un événement **global sans pupitre**, **ne voit pas** la liste nominative ;
  - **membre** : jamais celle des autres ; il lit **sa propre** réponse et les **agrégats** (`responseSummary`, `isPoll`).
    La règle est appliquée **en base** (policies de `event_responses`) **et** côté serveur — un masquage d'interface ne vaut pas protection. Les agrégats restent lisibles selon §12.1.
- **Alignement audit (A-13) :** Agrégats calculés via `app.event_response_counts(p_event_id)` (fonction SQL existante), jamais par agrégation directe `event_responses` soumise au RLS.
- **Décision client Q14 (2026-12-01) — Clôture RSVP :** `parisToday()` recalculé à chaque appel (client + serveur) ; fonction SQL `app.today_paris()` utilisée par policies RLS et guards serveur. `src/lib/member/clock.ts` : constante `TODAY` **supprimée**. Migration additive si fonction SQL absente.

### 12.3 Trombinoscope

- Accès : membres **actifs connectés** uniquement, jamais public.
- Champs autorisés : `firstName`, `lastName`, `avatarUrl`, `avatar` (palette 1–12), `pupitres[{id,name}]`, `musicianLevel`, `bureauPosition`.
- Champs interdits : `phone`, `email`, `address`, `role`, `accountStatus`, `authUserId`, `createdAt`, `updatedAt`, `bureauPositionId`, `isChef`.
- **`bureauPosition`** est une **chaîne d'affichage** (titre du bureau), lue par jointure sur `bureau_positions`. Elle n'expose **jamais** `bureauPositionId`, ni aucune clé technique. Un profil sans titre reçoit `null` (jamais `undefined`, jamais une valeur inventée). **L'audit du 2026-11-20 (C8)** a constaté que la jointure manquait — `bureauPosition` valait toujours `null` : la correction est portée par la migration de durcissement RLS, pas par une nouvelle règle.
- **`isChef` est strictement interne** : il n'apparaît ni dans la vue annuaire, ni dans le trombinoscope, ni dans l'instantané adhérent, ni dans aucun champ indirect (objet `pupitres`, JSON agrégé, `/dashboard/pupitre/membres`). Il ne sert qu'aux vérifications serveur (**Q-A5**, audit du 2026-11-20).
- La fonction au bureau est informative et ne confère aucun droit ; les titres ne sont jamais publics.
- Photo : `bagad-private/profiles/{profileId}/avatar.{ext}`, servie après guard ; seul le propriétaire peut la remplacer, admin inclus. Tant que `avatar_url` est vide — état livré, Q-2026-11-17-03 premier temps, puis après `profile.avatar.remove` — le portrait illustré `avatar` est affiché.
- Tri : `lastName`, puis `firstName`.

### 12.4 R2, fichiers et quota — A-04, A-12, A-18, D-08

- Buckets : `bagad-public` (objets explicitement publiés) et `bagad-private` (profils, documents, albums privés).
- Quota **global** : 8 Go pour les deux buckets additionnés ; alerte à 7 Go ; blocage des nouveaux uploads à 8 Go.
- Table `storage_usage` : `public_bytes`, `private_bytes`, `reserved_bytes`, `quota_bytes`, `alert_threshold_bytes`, `block_threshold_bytes`, `last_sync_at`, `updated_at` (colonnes `bigint`). **Q-2026-11-08-02**.
- **Singleton imposé (A-18, Q6 décision 2026-12-01) :** clé constante (`'00000000-0000-0000-0000-000000000001'::uuid`) + contrainte `CHECK (id = ...)` — migration additive `0010_storage_usage_singleton` (après `0009`) + migration données `test` vers singleton avant activation upload.
- Réservation avant upload, confirmation après, libération en cas d'échec ; mises à jour atomiques ou reproduites côté serveur.
- **Bindings R2 (A-12, D-08, Q-2026-11-30-01, Q4 décision 2026-12-01) :** `R2_PUBLIC` / `R2_PRIVATE` (noms attendus par le code — **bindings Workers**, distincts des clés d'environnement `R2_BUCKET_PUBLIC` / `R2_BUCKET_PRIVATE`, §13 point 30). `wrangler.jsonc` (production/git) = bindings déclarés **sans R2 activé** ; `wrangler.local.jsonc` (local/test) = mêmes bindings **actifs**. Parcours R2 testables en local/test, indisponibles en production jusqu'à activation R2 sur le compte Cloudflare — **point de contrôle client « activation R2 prod » avant release finale**. V1 non « entièrement livrée » sans R2 prod.

### 12.5 Notifications OneSignal — A-05, A-14

- **Envoi exclusivement côté serveur** via `fetch` vers l'API REST OneSignal (clé REST serveur uniquement).
- Audience résolue par `resolveAudience` (rôle + pupitres dirigés) — **jamais** de `playerIds` fournis par le navigateur.
- `push_subscriptions` : enregistrement/suppression `playerId` côté client → serveur (guard) ; table `push_subscriptions` (schéma existant).
- Journal `notification_log` : ligne créée **après** résultat OneSignal (`sent` / `failed` + détails erreur).
- Préférences `notification_preferences` respectées à l'envoi.
- Politique destinataires : membre ordinaire ne voit que « vous êtes destinataire » (booléen) ; liste UUID réservée à l'émetteur (secrétaire/chef/admin) via fonction SECURITY DEFINER (A-14).
- **Décision client Q3 (2026-12-01) :** OneSignal **confirmé obligatoire V1** (étape 80 du plan). Pas de simulation.

### 12.8 Accès `isChef` — Q18, SEC-RLS-F06 — **TRANCHÉE 2026-12-02 : option A (statu quo `0002`)**

- **Décision client (2026-12-02)** : « **le rang de chacun est visible entre membres** » → **option A** : la policy `profile_pupitres_select` de la migration `0002` (`profile_id = app.current_profile_id() OR app.is_active()`) reste en vigueur **inchangée**. **Aucune migration `0014`**, aucun privilège colonne, aucune réécriture de lectures (options B et C écartées). Mesures de référence sur `test` : policy restreinte → membre 33 : 1 ligne, chef 33 : 2 lignes, secrétaire 33 : 33 lignes ; policy `0002` → aucun changement.
- **Voie de code sanctionnée** : `app.is_chef_of(p_pupitre uuid)` `SECURITY DEFINER` (migration `0011_rls_functions`, appliquée sur Neon `test`) est la seule fonction par laquelle le code lit `is_chef` pour une vérification serveur. La colonne reste lisible au niveau SQL par tout membre actif : c'est un **comportement produit accepté** par le client (et non plus un simple risque résiduel) ; note pour l'agent sécurité, non bloquante.
- **Exposition DTO** : `isChef` d'un autre profil n'apparaît que dans `PupitreMember` (`getPupitrePage`, section membres du pupitre) et `MemberAdminSummary` (`listAdminMembersPage`), exclusivement via `app.is_chef_of` ; annuaire (`app.member_directory` / `DirectoryProfile`), trombinoscope, agenda et notifications n'exposent jamais `isChef`.
- **Étape 125 du plan** : documentation + matrice SQL par rôle sur `test`, aucun changement de code ni de base.

---

## 13. Points À CONFIRMER / divergences documentaires

1. **Route canonique invitation** : §5.5 place l'action sous `/dashboard/admin/invitations?/invite` ; l'implémentation actuelle est sous `auth/invitation`. À trancher.
2. **Trombinoscope** : §7.3 `dashboard/trombinoscope` vs `dashboard/membres` — une seule route attendue.
3. **Profil `bureauPositionId`** : §7.6 réservé admin ; brief = titre honorifique sans droit. À confirmer si champ éditable en admin.
4. **Invitations `revoked_at`** : §9.6 — colonne absente du schéma. À ajouter par migration ou gestion par `status = 'revoked'`.
5. **Admin `permissions` vs `settings`** : §9.8 — deux pages, schémas divergents. Unifier ou séparer explicitement.
6. **Chef `pupitre/membres`** : §8.4 — trombinoscope du chef ou vue distincte ? Champs identiques à §7.3.
7. **Médias `albumDate` / `caption` / `sortOrder`** : §6.4, §10.1 — colonnes absentes du schéma. Migration additive requise.
8. **Clés médias** : §10.1 — `public/events/{eventId}/...` dans `docs/media.md` vs `public/albums/{albumId}/...` dans ce contrat. Harmoniser (E13).
9. **Storage usage endpoint** : §10.2 — dédié ou dans load `/dashboard/admin/media` ?
10. **Sync storage** : §10.3 — optionnel, admin uniquement, ou tâche planifiée ?
11. **Article `category`/`image_url`/`image_alt`** : §12.7 — migration additive 3 colonnes nullables (Q-2026-11-17-04 option A) ; **A2 = A**, décision client 2026-12-02, colonnes i18n M1 incluses dans `0013_articles_public_model` avec repli fr.
12. **Visibilité chef** : **D-04 — TRANCHÉE Q1 2026-12-01** — `brief.md` §2 bis corrigé → `interne` + 1 pupitre dirigé. Formule client déjà `interne` ; `normalizeInput()` conforme. Contrat aligné.
13. **TTL invitation** : **A-33, D-05 — TRANCHÉE Q2 2026-12-01** — 1 h partout + nettoyage jetons test. `commands.ts` `expires_at = now() + 3600_000` ; `AdminInvitationsPage` libellés.
14. **Périmètre V1 uploads/OneSignal/suppression** : **A-04, A-05, A-06 — TRANCHÉE Q3 2026-12-01** — Étapes 77–81 **confirmées obligatoires V1**.
15. **Déploiement V1 avec/sans R2 production** : **A-12, D-08, Q-2026-11-30-01 — TRANCHÉE Q4 2026-12-01 (RÈGLE CLIENT)** — `wrangler.local.jsonc` = local/test R2 actif ; `wrangler.jsonc` = git/prod R2 inactif jusqu'au déploiement final. Point de contrôle client « activation R2 prod » avant release.
16. **Contrainte unique chef/pupitre** : **A-17 — TRANCHÉE Q5 2026-12-01** — Migration `0009_unique_chef_per_pupitre` : nettoyage doublons + index unique partiel `WHERE is_chef`.
17. **Singleton `storage_usage`** : **A-18 — TRANCHÉE Q6 2026-12-01** — Migration `0010_storage_usage_singleton` : clé constante `00000000-0000-0000-0000-000000000001` + `CHECK` + migration données `test`.
18. **Suppression événement chef + cascade** : **SEC-RLS-M03 — TRANCHÉE Q7 2026-12-01** — Suppression = définitive + `ON DELETE CASCADE` réponses. Diffère suppression compte (anonymisation). Événements passés modifiables, visibilité figée.
19. **Événements `pupitre` existants modifiables** : **Q1 2026-11-20 — TRANCHÉE Q8 2026-12-01** — 4 événements `test` : modifiables, `OLD.visibility` figée. `events_update` policy `WITH CHECK (visibility = OLD.visibility)`.
20. **`can_view_event` branche `created_by`** : **Q2 2026-11-20 — TRANCHÉE Q9 2026-12-01** — Conserver branche créateur. Aucun changement code/base.
21. **Chef multi-pupitres + événement multi-pupitres** : **Q3 2026-11-20 — TRANCHÉE Q10 2026-12-01** — Statu quo : exactement 1 pupitre par événement chef. Règle simple V1 confirmée.
22. **Source données publiques** : **A-09 — TRANCHÉE Q11 2026-12-01** — Neon seulement (`visibility='public'`, `is_published=true`). `lib/data/agenda.ts`, `articles.ts` supprimées.
23. **Page `/media` vide** : **A-10 — TRANCHÉE Q12 2026-12-01** — Galerie publique R2 implémentée (local, activation prod finale). Étape 84 confirmée.
24. **TLS `rejectUnauthorized`** : **A-07 — TRANCHÉE Q13 2026-12-01** — `true` local + CA ; documenter Hyperdrive (terminaison TLS Cloudflare). `src/lib/db/index.ts` & `db-admin.ts` corrigés.
25. **Clôture RSVP `TODAY` figé** : **A-22 — TRANCHÉE Q14 2026-12-01** — `parisToday()` recalculé à chaque appel + `app.today_paris()` SQL. `TODAY` supprimé. Migration additive si fonction absente.
26. **Limite corps JSON/form** : **A-35 — TRANCHÉE Q15 2026-12-01** — 1 Mo JSON / 500 Ko multipart (413 `payload_too_large`). Streaming avec compteur.
27. **Origine invitation `url.origin`** : **A-16 — TRANCHÉE Q16 2026-12-01** — `BETTER_AUTH_URL` canonique serveur. `api/member/action/+server.ts` ne transmet plus origine.
28. **Échappement HTML noms e-mails** : **A-15 — TRANCHÉE Q17 2026-12-01** — `escapeHtml(user.name)` dans `sendResetPassword`, `sendVerificationEmail`.
29. **`isChef` dans RLS `profile_pupitres_select`** : **SEC-RLS-F06 — Q18 TRANCHÉE 2026-12-02, option A (statu quo `0002`)** : « le rang de chacun est visible entre membres » ; policy de `0002` inchangée, aucune migration `0014` ; `app.is_chef_of` (0011) seule voie sanctionnée dans le code ; visibilité SQL de `is_chef` entre membres actifs = décision produit acceptée (voir §12.8).
30. **Environnement — `.env` et `.dev.vars`** : **décision client 2026-12-02** — deux fichiers seulement, à la racine, jeu de clés identique, **écrits et modifiés manuellement par le client** ; aucun agent ne les crée, ne les lit ni ne les cite, et aucun secret n'est recopié dans un rapport, un journal ou un commit. `.dev.vars` = usage manuel (`wrangler dev`) uniquement. L'ancienne étape 118 (`.env.example`) est **ABANDONNÉE** ; `.env.example`, `.env.local` et `.env.test` sont **interdits**. Clés (noms seuls) : `DATABASE_URL` (branche Neon `test`), `DATABASE_URL_APP`, `DATABASE_URL_PRODUCTION` (**inutilisable** jusqu'à autorisation explicite de mise en production), `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`, `BETTER_AUTH_API_KEY`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CONTACT_EMAIL`, `CONTACT_FROM`, `RESEND_API_KEY`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `ONESIGNAL_APP_ID`, `ONESIGNAL_REST_API_KEY`, `SEED_USER_PASSWORD`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, **`R2_BUCKET_PUBLIC`**, **`R2_BUCKET_PRIVATE`**. **Ne pas confondre** avec les **bindings workers** `R2_PUBLIC` / `R2_PRIVATE` (§10.1, §12.4), qui sont un autre objet. Versions : `image-size` **2.3.0 exact** (`dependencies`, exige **Node >= 22**) et `@sveltejs/kit` **2.70.4 épinglé sans `^`** (`devDependencies`) — installées le 2026-12-02.

---

*Fin du contrat — `equipe/CONTRAT_API.md`*