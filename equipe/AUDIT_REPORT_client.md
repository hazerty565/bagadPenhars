# Audit statique du projet Bagad Penhars

**Date :** 30 novembre 2026  
**Périmètre :** code du dépôt, front-end, routes SvelteKit, logique serveur, schéma Drizzle, migrations SQL et configuration versionnée.  
**Mode :** lecture seule du code ; aucun test, build, lint, accès à une base ou vérification de déploiement n’a été exécuté.

## Synthèse exécutive

**État global : CRITIQUE — REFUSÉ pour une mise en production V1 en l’état.** La base d’architecture (authentification, transactions avec contexte RLS, contrôle des rôles serveur) est sérieuse et plusieurs migrations renforcent réellement les droits. Toutefois, des écrans clés ne consomment pas les DTO chargés, plusieurs fonctionnalités explicitement requises ne sont que des simulations ou n’ont pas de parcours raccordé, et le contenu public n’est pas alimenté par des données actuelles.

### Trois priorités immédiates

1. Rétablir les parcours bloqués : DTO événement/RSVP, formulaire d’article, demande/réponse de réinitialisation du mot de passe.
2. Aligner les règles métier critiques : TTL d’invitation d’une heure, permissions chef, clôture RSVP et dates civiles Europe/Paris.
3. Décider et livrer le périmètre exigé absent (uploads R2, push OneSignal, suppression de compte), puis traiter RLS/TLS et les migrations avant déploiement.

## Échelle de verdict

- **VALIDÉ** : approche cohérente dans le code inspecté ; ne signifie pas que le comportement a été testé.
- **À REFAIRE** : défaut constaté ou fonctionnalité exigée non raccordée ; corriger avant de considérer le périmètre comme terminé.
- **REFUSÉ** : risque ou niveau d’inachèvement incompatible avec la mise en production. Ce verdict porte sur le code ou le périmètre livré, pas sur les personnes.
- **Conditionnel** : dépend d’un réglage Cloudflare / environnement non vérifiable dans le dépôt.

## Constats prioritaires

### A-01 — REFUSÉ · P1 · Le détail d’événement ne retrouve pas l’événement dans le store

**Localisation :** `src/routes/dashboard/agenda/[id]/+page.server.ts` (`load`), `src/lib/member/store.svelte.ts` (`events`), `src/lib/member/pages/EventDetailPage.svelte` (`event`).

**Preuve :** le loader renvoie `memberPage: { section: 'event', data }`, où `data` est le DTO `EventDetailPageData` avec `event`, `profiles` et `responses`. Le getter `member.events` ne lit que `data.events`; pour cette section, il retourne donc `[]`. Or `EventDetailPage` calcule `event` par `member.events.find(...)` et le statut de réponse via `member.responses`, qui ne lit que la clé `responses` du DTO courant. Cette page reçoit une forme qui ne correspond à aucun de ces getters.

**Impact :** le serveur peut trouver l’événement, mais le composant le traite comme absent ; les réponses et les détails ne sont pas présentés depuis les données chargées.  
**Action / validation :** faire du DTO `event` la source utilisée par la page, et relier `responses` / profils au DTO de détail. Critère : la page affiche un événement accessible et ses données autorisées, sans rechargement complet ni données inventées.

### A-02 — REFUSÉ · P1 · Les réponses RSVP chargées ne sont jamais consommées par les pages agenda / accueil

**Localisation :** `src/lib/server/member/queries/agenda.ts` (`listAgendaEvents`), `src/lib/server/member/queries/overview.ts` (`getOverviewPage`), `src/lib/member/store.svelte.ts` (`responses`), `src/lib/member/services/responses.ts` (`responseOf`, `presenceSummary`), `src/lib/member/pages/AgendaPage.svelte`, `OverviewPage.svelte`.

**Preuve :** les requêtes renvoient pour chaque événement `myResponse` et `responseSummary`, mais aucun tableau `responses`. Le getter `member.responses` ne lit que `data.responses`, donc retourne `[]` pour l’agenda et l’accueil. Les pages appellent pourtant `responseOf()` et `presenceSummary()`, qui ne consultent que ce tableau.

**Impact :** une réponse déjà enregistrée paraît absente ; le filtre « sans réponse » considère les événements comme en attente ; les compteurs de présence calculés côté client restent à zéro.  
**Action / validation :** unifier les composants sur `event.myResponse` et `event.responseSummary`, ou fournir un DTO de réponses strictement autorisé. Ne pas exposer les réponses individuelles hors des rôles autorisés. Vérifier que membre, chef et secrétaire voient seulement le niveau de détail prévu.

### A-03 — À REFAIRE · P1 · La page détail d’article est branchée sur le chargement d’un événement

**Localisation :** `src/routes/dashboard/admin/articles/[id]/edit/+page.server.ts`, `src/routes/dashboard/admin/articles/new/+page.server.ts`, `src/lib/member/pages/ArticleFormPage.svelte`.

**Preuve :** la route d’édition appelle `getEventForEdit()` et déclare retourner la section `eventForm`; la page formulaire cherche l’article dans `member.articles`, alimenté uniquement par le DTO `ArticlesPageData` de la page liste. Avec le chargement de formulaire, `existing` vaut `null` et la page affiche « Article introuvable ». Le loader de création charge lui aussi `getPageContext()` pour événements tout en renvoyant `eventForm`.

**Impact :** l’édition d’article est cassée par construction ; le contrat de la création est également incohérent et fragile.  
**Action / validation :** créer des DTO/queries `articleForm` dédiés qui chargent l’article ciblé avec contrôle d’accès serveur. Critère : création et modification préremplissent et sauvegardent le bon article.

### A-04 — REFUSÉ · P1 · Les uploads ne sont pas utilisables depuis les parcours métier

**Localisation :** `src/lib/member/services/documents.ts`, `src/lib/member/pages/DocumentsPage.svelte`, `src/lib/server/storage.ts`, `src/lib/server/blobs.ts`, `src/routes/api/member/action/+server.ts`.

**Preuve :** le service documents expose `simulateDownload()` et le commentaire de `documents.ts` indique que le fichier binaire n’est pas téléversé ; la page administre seulement une métadonnée. Les helpers `uploadObject`, `reserveStorage`, `finalizeUpload`, ainsi que les inspections PDF/images, ne sont appelés par aucun handler de route dans `src/routes` / `src/lib`. Aucun endpoint d’upload n’est défini. Le brief exige les partitions PDF et les albums/photos, ainsi que la conversion des images en WebP et le quota R2.

**Impact :** les documents ne sont pas réellement déposés/téléchargés et le stockage objet n’est pas intégré au parcours utilisateur. Les fonctions quota isolées ne constituent pas une fonctionnalité livrée.  
**Action / validation :** raccorder un endpoint multipart limité, authentifié, validé, autorisé selon le pupitre, transactionnel avec réservation de quota et compensations R2 ; compléter la conversion WebP et la diffusion privée. Critère : un dépôt autorisé produit un objet et une ligne cohérents ; refus/quota/panne ne laissent pas d’orphelins.

### A-05 — REFUSÉ · P1 · Les notifications OneSignal ne partent pas

**Localisation :** `src/lib/server/member/commands.ts` (`notification.send`), `src/lib/notifications/server.ts`, `src/lib/member/pages/NotificationsPage.svelte`, `src/lib/db/schema.ts` (`push_subscriptions`).

**Preuve :** l’action métier crée les entrées en base ; l’implémentation `sendOneSignalNotification` n’est importée/appelée par aucun parcours serveur. L’écran indique explicitement « Envoyer (simulation) ». Le schéma de `push_subscriptions` ne suffit pas à inscrire un navigateur ni à sélectionner ses abonnements.

**Impact :** le rôle et le contenu peuvent être enregistrés dans une boîte interne, mais aucune notification push prévue par le brief n’est envoyée.  
**Action / validation :** implémenter l’enregistrement/suppression des abonnements, la construction d’audience autorisée, l’envoi serveur avec secrets côté serveur et le traitement des erreurs/résultats OneSignal. Ne marquer une notification comme envoyée qu’après résultat défini.

### A-06 — REFUSÉ · P1 · Les demandes de suppression de compte ne disposent d’aucun parcours

**Localisation :** `src/lib/db/schema.ts` (`account_deletion_requests`), politiques de `drizzle/0002_rls_policies.sql`, `src/lib/member/pages/SecurityPage.svelte`, `src/lib/server/member/commands.ts`.

**Preuve :** la table et ses politiques existent, mais aucune query, commande, action ou interface ne les utilise. Le brief et la décision `docs/questions.md` Q-2026-11-06-03 prévoient qu’un membre puisse demander la suppression, soit désactivé immédiatement puis que l’admin traite l’anonymisation/suppression.

**Impact :** le mécanisme de données personnelles décidé n’est pas opérationnel ; le schéma seul ne traite ni désactivation, ni suppression photo, ni anonymisation des réponses.  
**Action / validation :** créer le parcours de demande et le traitement admin avec journalisation, invariants de conservation et contrôle RLS. Critère : demande idempotente, compte suspendu immédiatement et traitement contrôlé conforme à la décision.

### A-07 — À REFAIRE · P1 · TLS PostgreSQL n’authentifie pas le certificat serveur

**Localisation :** `src/lib/db/index.ts` (`connectDatabase`), `src/lib/server/db-admin.ts` (`connectAdminDatabase`).

**Preuve :** les deux clients `pg` règlent `ssl: { rejectUnauthorized: false }`.

**Impact :** le canal est chiffré mais le certificat présenté n’est pas vérifié par le client ; cela réduit la protection contre l’interposition réseau, particulièrement pour la connexion propriétaire. L’environnement Cloudflare/Hyperdrive peut imposer un comportement spécifique, non vérifiable par lecture du code.  
**Action / validation :** vérifier le mode de terminaison TLS réellement utilisé par Hyperdrive et Neon ; activer la vérification CA/hostname quand le client se connecte directement. Documenter séparément le chemin local et Cloudflare. Ne pas accepter `false` par défaut sans justification testée dans l’environnement.

### A-08 — À REFAIRE · P1 · Le tableau de bord tronque avant de filtrer les événements passés

**Localisation :** `src/lib/server/member/queries/overview.ts` (`getOverviewPage`).

**Preuve :** la requête sélectionne les événements non annulés, trie par date croissante et applique `.limit(10)` sans condition sur la date courante. Le composant filtre ensuite ce sous-ensemble en événements à venir.

**Impact :** dès que les dix plus anciens événements non annulés sont passés, aucun événement futur n’arrive au tableau de bord, même s’il existe.  
**Action / validation :** filtrer les dates en base selon le jour Europe/Paris avant le `LIMIT`, ou charger distinctement à venir et passé. Critère : les prochains événements ressortent avec un historique supérieur à dix lignes.

### A-09 — À REFAIRE · P1 · Les données publiques d’agenda et d’actualités sont provisoires et datées

**Localisation :** `src/lib/data/agenda.ts`, `src/lib/data/articles.ts`, `src/routes/(public)/[lang=lang]/agenda/+page.server.ts`, loaders de la page d’accueil.

**Preuve :** les sources portent le qualificatif provisoire et sont des tableaux statiques, non reliés aux événements/articles Neon. La liste contient un événement futur au 12 décembre 2026, mais les autres entrées remontent à des dates passées ; elle ne garantit donc pas un agenda tenu à jour. Le brief exige un agenda public des événements publics et des actualités publiées.

**Impact :** le site peut annoncer un agenda vide ou périmé, et les modifications faites dans l’espace admin ne se reflètent pas dans le site public.  
**Action / validation :** arbitrer et implémenter une source de données publique unique (requêtes filtrées `visibility=public`, statut publié), ou valider explicitement une phase éditoriale statique. Critère : même contenu édité visible publiquement et seules les données publiques sont rendues.

### A-10 — À REFAIRE · P1 · Une page publique Média est vide

**Localisation :** `src/routes/(public)/[lang=lang]/media/+page.svelte`, `+page.server.ts`.

**Preuve :** le fichier Svelte est vide (0 octet) et le loader retourne `{}` ; la route est présente dans la navigation publique.

**Impact :** l’URL médias ne rend pas de contenu de page.  
**Action / validation :** implémenter la galerie publique depuis les albums publiés et les objets publics, ou retirer temporairement le lien et la route jusqu’à livraison.

### A-11 — À REFAIRE · P1 · La date « aujourd’hui Paris » est calculée en UTC dans l’agenda serveur

**Localisation :** `src/lib/server/member/queries/agenda.ts` (`parisToday`).

**Preuve :** `new Date().toISOString().slice(0, 10)` découpe le jour UTC. Le projet fournit pourtant `src/lib/member/clock.ts` avec le fuseau Europe/Paris et une fonction SQL `app.today_paris()`.

**Impact :** autour de minuit et jusqu’au changement de date UTC, les événements du jour peuvent être rangés dans la mauvaise période ; la règle métier de réponse se verrouille à minuit Europe/Paris.  
**Action / validation :** dériver le jour dans Europe/Paris côté serveur ou utiliser la fonction SQL dédiée, et partager une seule définition du jour métier.

### A-12 — À REFAIRE · P1 · Le manifeste R2 du dépôt ne correspond pas aux noms attendus par le code

**Localisation :** `wrangler.jsonc`, `src/lib/server/blobs.ts` (`R2Bindings`), `src/lib/server/files.ts`.

**Preuve :** le code attend `R2_PUBLIC` et `R2_PRIVATE`. La configuration versionnée expose des noms `PUBLIC_STORAGE` et `PRIVATE_FILES` (bloc de bindings). `files.ts` renvoie `null` si les noms attendus sont absents.

**Impact :** selon les bindings réels du tableau de bord Cloudflare, les fichiers répondront indisponible ; la configuration en dépôt ne reproduit pas les noms du code. **Conditionnel :** le tableau de bord Cloudflare peut contenir des bindings supplémentaires non visibles ici.  
**Action / validation :** aligner les noms dans une configuration documentée et versionnée, ou prouver/documenter le mapping de production. Critère : bindings disponibles sous les noms que lit le Worker.

### A-13 — À REFAIRE · P2 · Les compteurs de présence SQL sont soumis au RLS des réponses

**Localisation :** `src/lib/server/member/queries/agenda.ts`, `events.ts` (`getEventDetail`), `overview.ts`, `drizzle/0002_rls_policies.sql` (`app.event_response_counts`).

**Preuve :** les requêtes SQL agrègent directement `event_responses` dans l’agenda, l’accueil et le détail. La table est protégée par RLS ; les membres ordinaires ne lisent que les lignes autorisées par la politique. Une fonction `app.event_response_counts(p_event)` existe pourtant pour calculer des agrégats sans exposer les réponses individuelles, mais ces queries ne l’appellent pas.

**Impact :** les compteurs côté serveur peuvent refléter seulement les lignes visibles par l’acteur, et non l’audience entière. Le bug front A-02 masque en plus les résultats.  
**Action / validation :** appeler l’agrégat défini pour cet usage, après contrôle de visibilité et des droits de détail de présence ; ne jamais contourner RLS avec une agrégation globale non contrôlée.

### A-14 — À REFAIRE · P2 · La politique de ciblage des notifications expose les UUID des autres destinataires

**Localisation :** `drizzle/0002_rls_policies.sql` (`notification_profiles_select`), query notifications (rechercher `notificationProfiles`).

**Preuve :** un destinataire peut sélectionner les lignes `notification_profiles` dès qu’il peut voir la notification ; le DTO construit `audienceIds` à partir de ces identifiants.

**Impact :** les membres ciblés ne reçoivent pas nécessairement des noms ou e-mails, mais peuvent apprendre l’ensemble d’identifiants UUID ciblés et corréler des destinataires.  
**Action / validation :** ne renvoyer que l’information nécessaire (« vous êtes destinataire ») aux utilisateurs ordinaires ; réserver la liste des cibles à l’émetteur et aux administrateurs.

### A-15 — À REFAIRE · P2 · Le nom utilisateur est inséré sans échappement dans les e-mails HTML

**Localisation :** `src/lib/server/auth.ts` (`sendResetPassword`, `sendVerificationEmail`).

**Preuve :** `user.name` est interpolé directement dans les chaînes HTML. Les valeurs de nom viennent du compte/invitation et peuvent inclure des caractères HTML.

**Impact :** injection de balisage dans le contenu d’e-mail envoyé aux utilisateurs concernés (pas une XSS navigateur démontrée).  
**Action / validation :** encoder le nom pour HTML ; garder l’URL fournie par Better Auth dans son attribut correctement échappé et validé.

### A-16 — À REFAIRE · P2 · L’origine HTTP de la requête sert à fabriquer le lien d’invitation

**Localisation :** `src/routes/api/member/action/+server.ts` (`url.origin`), `src/lib/server/member/commands.ts` (`buildInvitationUrl`).

**Preuve :** l’origine dérivée de la requête est passée au service métier puis incluse dans le lien d’invitation envoyé par e-mail.

**Impact :** si l’application accepte un Host personnalisé non fiable dans son déploiement, un lien envoyé pourrait pointer vers un domaine contrôlé par l’appelant. **Conditionnel :** les contrôles d’hôte Cloudflare peuvent limiter l’exposition ; ils ne sont pas audités ici.  
**Action / validation :** construire ces liens depuis `BETTER_AUTH_URL` / une URL canonique serveur autorisée, avec liste d’origines approuvées.

### A-17 — À REFAIRE · P2 · Les contraintes SQL ne garantissent pas « un chef au plus par pupitre »

**Localisation :** `src/lib/db/schema.ts` (`profilePupitres`), migrations `drizzle/0000...sql`, `0001_backend_member_model.sql`.

**Preuve :** l’unicité est `(profile_id, pupitre_id)` ; l’index `is_chef` est non unique. Aucune contrainte unique partielle sur `pupitre_id WHERE is_chef = true` n’est définie. Le brief exige un seul chef par pupitre.

**Impact :** une erreur de commande ou une écriture privilégiée peut attribuer plusieurs chefs ; les règles reposant sur l’unicité métier deviennent ambiguës.  
**Action / validation :** après détection/résolution d’éventuels doublons, ajouter une migration additive avec contrainte unique partielle et traiter proprement le conflit applicatif.

### A-18 — À REFAIRE · P2 · Le compteur global de stockage n’impose pas sa ligne unique

**Localisation :** `src/lib/db/schema.ts` (`storageUsage`), `drizzle/0008_storage_quota_functions.sql`, `src/lib/server/storage.ts`.

**Preuve :** `storage_usage` a un identifiant UUID généré, sans contrainte singleton. Les fonctions de quota verrouillent une ligne avec `ORDER BY updated_at LIMIT 1`; les lecteurs admin décrivent/consomment pourtant cette table comme une ligne globale unique.

**Impact :** plusieurs lignes peuvent faire diverger compteurs/réservations et le quota global de 8 Go. La transaction protège la concurrence sur une ligne, pas l’invariant d’unicité absent.  
**Action / validation :** imposer un singleton en base (par exemple clé constante et contrainte) et migrer les données existantes avant d’activer l’upload.

### A-19 — À REFAIRE · P2 · Le sitemap servi est vide

**Localisation :** `src/routes/sitemap.xml/+server.ts`, `static/sitemap.xml` si présent.

**Preuve :** le handler répond systématiquement un `urlset` sans aucune URL ; il prend la priorité sur le fichier statique au même chemin.

**Impact :** les pages publiques ne sont pas découvertes par ce sitemap, en contradiction avec l’objectif SEO.  
**Action / validation :** générer les URL publiques localisées réellement existantes et les articles publiés, avec URL canonique de production.

## Revue page par page / route par route

| Zone | Verdict | Revue statique |
|---|---|---|
| `routes/(public)/[lang=lang]/` — accueil | À REFAIRE | Présentation structurée et i18n présentes ; données d’accueil issues de contenus statiques/provisoires, non raccordés à Neon. Vérifier les chiffres, droits photo et textes à valider listés dans `docs/questions.md`. |
| `agenda` public | À REFAIRE | Source statique provisoire ; un événement futur (12 décembre 2026), les autres sont passés ; ne reflète pas les événements gérés dans l’espace admin. |
| `articles` et `articles/[slug]` publics | À REFAIRE | Rendu localisé et métadonnées structurés ; la source `lib/data/articles.ts` est statique, donc les créations/modifications admin ne deviennent pas le contenu public. Vérifier la cohérence des slugs/versions de langue à la consolidation. |
| `bagad`, `formation`, `partenaires`, `informations-legales` | VALIDÉ avec réserves éditoriales | Pages séparées, contenu traduit/présent. Plusieurs faits, photos, mentions légales et crédits sont explicitement à arbitrer dans `docs/questions.md` ; ce point n’est pas certifiable par l’audit du code. |
| `media` public | REFUSÉ | Fichier de page à 0 octet, loader vide (A-10). |
| `contact` | VALIDÉ | Validation Zod, Turnstile et envoi serveur Resend présents ; les valeurs injectées dans le HTML sont échappées dans le parcours contact. La configuration effective des secrets et limites de plateforme n’est pas vérifiée. |
| `auth/login`, `invitation`, `pending`, `logout` | VALIDÉ avec réserves | Routes serveur dédiées, validation de jeton et création transactionnelle du compte présentes. Invitation trop longue A-33; retour `redirectTo` ignoré A-38; aligner messages d’activation au flux confirmé. |
| `auth/forgot-password`, `reset-password` | REFUSÉ | Les deux composants sont vides et aucune route callback de consommation du jeton n’existe; A-15 et A-37. Le handler de réinitialisation reste donc incomplet, sans test navigateur exécuté. |
| `dashboard` / accueil adhérent | REFUSÉ | DTO ne contient pas `responses` attendu ; bug RSVP A-02. Liste limitée avant filtre temporel A-08. Certaines chaînes d’écran indiquent que les données sont fictives. |
| `dashboard/agenda` | REFUSÉ | Le DTO renvoie `myResponse`/`responseSummary` mais UI lit `member.responses` ; bug A-02. Jour calculé UTC A-11. Les agrégats SQL sont limités par RLS (A-13). |
| `dashboard/agenda/[id]` | REFUSÉ | Contrat du DTO `event` incompatible avec les getters du store ; A-01. |
| `dashboard/agenda/nouveau`, `[id]/modifier`, `admin/agenda` | À REFAIRE | Garde serveur et queries événement présentes ; l’édition par URL admin d’article est confondue avec l’événement (A-03). Le chargement ciblé et le store partagé demandent cohérence par section. Les autorisations effectives doivent être revalidées en parcours réel après correction. |
| `dashboard/documents`, `pupitre/documents` | REFUSÉ | Métadonnées et écran existent, mais upload/download simulés ou sans binaire ; A-04. |
| `dashboard/membres`, `pupitre/membres`, `admin/membres` | VALIDÉ avec réserves | DTO d’annuaire distincts et projection serveur limitée sont de bons choix. Confirmer l’exigence d’activation après e-mail confirmé ; les requêtes de statut doivent appliquer l’invariant même hors UI. |
| `dashboard/profil` | À REFAIRE | Les champs de profil existent mais le profil photo est un avatar/palette ; aucun flux d’upload/conversion R2 n’est raccordé, alors que le brief exige la photo de profil et la modification personnelle. |
| `dashboard/securite` | REFUSÉ | Pas de demande suppression de compte malgré la table et la décision métier (A-06). |
| `dashboard/notifications`, `pupitre/notifications`, `admin/notifications` | REFUSÉ | Boîte et commandes en base présentes, mais push OneSignal simulé (A-05) ; exposition de destinataires à réduire (A-14). |
| `admin/articles`, `new`, `[id]/edit` | REFUSÉ | Listing distinct présent, mais loaders de formulaire d’article utilisent les queries événements ; édition impossible (A-03). Sources publiques statiques non raccordées. |
| `admin/media` | À REFAIRE | Métadonnées/album visibles ; pas de parcours R2 d’upload d’images. La galerie publique est vide. |
| `admin/settings`, `admin/permissions` | À REFAIRE | Séparation UI et commandes serveur utile ; l’invariant « un chef par pupitre » n’est pas imposé en base (A-17). Vérifier le comportement de stockage avec A-18. |
| `api/auth/[...all]` | VALIDÉ avec réserves | Better Auth centralisé ; secret et URL viennent de configuration serveur. Vérifier la politique TLS (A-07) et l’échappement HTML e-mail (A-15). |
| `api/member/action` | À REFAIRE | Commandes centralisées et transactions avec RLS, mais JSON intégralement parsé sans limite applicative explicite ; origine requête utilisée pour les invitations (A-16). Les validations de champs de commandes existent, mais le poids global de requête dépend ici de la plateforme. |
| `api/files/[...key]` | VALIDÉ avec réserves | Vérifie session/statut, clé et ligne métier avant diffusion privée ; en-têtes `private, no-store` et `nosniff`. Dépend de bindings R2 corrects (A-12) et d’objets réellement téléversés (A-04). |
| `sitemap.xml` / `robots.txt` | À REFAIRE | Sitemap serveur vide (A-19). Le robots versionné doit être aligné sur les vrais chemins privés (`/dashboard`, `/auth`) ; robots.txt ne remplace jamais les guards d’accès. |

## Revue par dossiers et couches

### `src/lib/server/` et `src/hooks.server.ts`

**VALIDÉ :** les rôles et statuts métier sont relus depuis `profiles`, Better Auth porte l’identité, les chemins privés utilisent `withUserContext`, qui établit un contexte transactionnel avec `set_config(..., true)`. Les erreurs de hook ne donnent pas un profil authentifié par défaut. Les fichiers privés sont protégés par une route serveur.

**À REFAIRE :** désactiver la vérification TLS (A-07), origine d’invitation dérivée de la requête (A-16), nom HTML non échappé (A-15). Le hook ouvre une connexion par requête ; cela correspond aux contraintes Workers documentées dans les commentaires, mais les performances et le fonctionnement Hyperdrive ne peuvent pas être confirmés sans exécution.

### `src/lib/server/member/queries/`

**VALIDÉ :** requêtes ciblées par page, DTO typés, contrôles de rôle/statut, RLS comme défense en profondeur ; bonnes frontières entre query et composants. `directory.ts` documente la projection restreinte des champs membres.

**À REFAIRE :** les shape DTO ne sont pas alignées avec les getters UI (A-01/A-02) ; agrégats bruts dépendent du RLS (A-13) ; overview limite avant filtre à venir (A-08) ; agenda calcule le jour en UTC (A-11). Plusieurs pages font des requêtes additionnelles séquentielles ; optimiser seulement après correction fonctionnelle et mesure.

### `src/lib/server/member/commands.ts`

**VALIDÉ :** point central pour les actions métier, rôle résolu depuis la base, validateurs de champs et bornes, créations d’événements transactionnelles/fonctions SQL pour les opérations sensibles, commandes d’invitation. Le client n’est pas la source d’autorité des rôles.

**À REFAIRE :** brancher les commandes aux effets externes réellement requis (push, binaire R2, suppression de compte) et vérifier les compensations en cas d’échec externe. Ne pas confondre « ligne enregistrée » avec « notification envoyée ».

### `src/lib/db/`, `src/lib/db/schema.ts`, `drizzle/`

**VALIDÉ :** migrations séparées et additives ; politiques RLS couvrent les tables sensibles ; migrations 0006/0007 corrigent des autorisations événementielles et 0008 regroupe les opérations quota sous verrou ; fonctions `SECURITY DEFINER` observées fixent un `search_path` et les droits de schéma sont explicitement resserrés. Les transactions de contexte utilisent le paramètre local à la transaction, adapté au pooling.

**À REFAIRE :** index/contrainte unique chef absent (A-17), contrainte singleton stockage absente (A-18), agrégats attendus non utilisés (A-13). Les migrations ne doivent pas être réécrites : corriger par migration additive et traiter les données préexistantes.

**Point de gouvernance :** `docs/questions.md` conserve une décision explicite de garder la visibilité d’un événement à son créateur après changement de périmètre. Je ne classe donc pas ce comportement comme une vulnérabilité malgré son caractère permissif ; il doit rester documenté et testé avec cette décision.

### `src/lib/member/` et `src/lib/components/`

**VALIDÉ :** Svelte 5 runes largement utilisées, séparation pages/services/store/permissions, textes publics majoritairement centralisés dans les dictionnaires, composants d’interface réutilisés.

**À REFAIRE :** le store conserve des getters de compatibilité qui supposent encore l’ancien modèle global (`responses`, `profiles`, etc.) alors que le nouveau design est « DTO ciblé par page ». Cette double architecture est la cause directe de plusieurs pages cassées. Réduire les aliases incompatibles et typer chaque section comme une union discriminée exploitable.

**Conformité produit à vérifier :** plusieurs écrans adhérents contiennent encore des chaînes directement dans les composants (par ex. écrans RSVP, notifications, dashboard) malgré l’instruction de centraliser les textes. C’est une dette i18n/accessibilité et maintenance, moins urgente que les défauts fonctionnels.

### `src/lib/data/`, `src/lib/i18n/`, `src/lib/schemas/`, stores historiques

**VALIDÉ :** dictionnaires `fr/en/br` structurés, schémas d’entrée partagés, données publiques isolées dans `lib/data`.

**À REFAIRE :** données publiques statiques divergeant des contenus admin et maintenant périmées (A-09). Auditer les modules/types/stores historiques encore non utilisés : la présence de `lib/stores/user.ts`, `lang.ts`, types/schema legacy et nouveaux `member/store.svelte.ts` crée deux modèles applicatifs concurrents. Ce constat est une dette de lisibilité ; supprimer uniquement après recherche d’usage vérifiée.

### `static/`, `wrangler.jsonc`, dépendances/configuration

**VALIDÉ :** dépendances et configuration versionnées ; usage déclaré de pnpm conforme au contexte fourni.

**À REFAIRE / conditionnel :** correspondance des bindings R2 (A-12), sitemap vide (A-19), sécurité des en-têtes et réglages Cloudflare non confirmables par code seul. L’absence d’une règle CSP dans les fichiers consultés ne prouve pas son absence du tableau de bord. Ne pas présenter cette absence comme un fait établi.

## Éléments positifs à conserver (VALIDÉ)

1. **Identité et rôle séparés :** Better Auth fournit la session ; les rôles/statuts sont lus depuis la base côté serveur.
2. **Contexte RLS transactionnel :** `set_config` avec portée transactionnelle réduit le risque de fuite d’identité sur connexion poolée.
3. **Autorisations au serveur :** loaders et commandes appliquent des guards ; les contrôles UI ne sont pas seuls à protéger les actions.
4. **Défense DB :** RLS est activé sur les données métier ; migrations de durcissement événementiel et de quota présentes.
5. **Fichiers privés :** endpoint de lecture privé impose des vérifications métier et les en-têtes anti-cache/anti-sniff.
6. **Contact :** validation de formulaire, Turnstile côté serveur et Resend sont câblés ; la route échappe le contenu fourni au moment de produire l’e-mail.
7. **Structure front :** routes distinctes, pages chargées dynamiquement, composants partagés et dictionnaires typés constituent une base maintenable après réparation des contrats.

## Points non vérifiables par un audit statique

- Valeurs réelles des secrets, binding Hyperdrive/R2, certificat/TLS effectif, headers Cloudflare et configuration de domaine.
- Existence/état des données Neon réelles, unicité des chefs, initialisation du singleton storage, validité des migrations déjà appliquées.
- Expérience mobile/accessibilité réelle, rendu visuel et comportement des interactions.
- Fonctionnement effectif de Resend, Turnstile, Better Auth, OneSignal et Cloudflare R2.

Ces limites ne sont pas des validations implicites. Aucun test, build, lint ou parcours manuel n’a été exécuté, conformément à la demande.

## Plan d’action par horizon

### Immédiat — avant toute mise en production

- Corriger A-01, A-02, A-03, A-08, A-10, A-11, A-20, A-21, A-22, A-23, A-33, A-34, A-37 et A-38.
- Décider le périmètre V1 et livrer ou retirer proprement les promesses non réalisées A-04, A-05 et A-06 ; le brief actuel les rend bloquantes.
- Réparer TLS et l’origine d’invitation (A-07, A-16) ; encoder les noms dans les e-mails (A-15).
- Aligner les bindings R2 et le sitemap (A-12, A-19).

### Moyen terme

- Contraindre en base le chef unique et la ligne singleton quota (A-17/A-18).
- Corriger l’agrégation RSVP et la visibilité de la liste des cibles de notifications (A-13/A-14), ainsi que les compteurs pupitre/aperçu (A-25/A-26).
- Relier les données publiques à la source éditoriale réellement administrée ; actualiser et faire valider textes, photos, crédits et mentions légales.
- Ajouter une limite explicite de taille de corps HTTP pour les routes JSON/multipart, même si Cloudflare applique aussi une limite de plateforme.
- Mettre en place les limites du corps applicatif et retirer les fichiers d’essai restés sous `src` (A-35/A-36).

### Long terme

- Terminer la migration vers un store Svelte par section avec DTO discriminés, puis supprimer les stores/types hérités seulement après inventaire des usages.
- Réduire les chaînes en dur dans l’espace adhérent et appliquer une politique i18n cohérente.
- Documenter un runbook d’exploitation (secrets, R2, Hyperdrive, migrations, logs d’échec des services externes) adapté au mainteneur unique.

## Constats ajoutés après lecture approfondie du code `src/`

### A-20 — REFUSÉ · P1 · La création d’événement par un chef est bloquée par le service client

**Localisation :** `src/lib/member/services/events.ts` (`normalizeInput`, `createEvent`), `src/lib/member/pages/EventFormPage.svelte`, `src/lib/server/member/commands.ts` (`event.create`).

**Preuve :** le formulaire chef initialise `visibility` à `interne` et la désactive. `normalizeInput()` vide `pupitreIds` dès que la visibilité n’est pas `pupitre`. La règle d’autorisation client exige pourtant un pupitre ciblé pour un chef, tandis que la commande serveur attend précisément un événement `interne` ciblé sur un pupitre.

**Impact :** l’utilisateur chef ne peut pas créer l’événement conforme au contrat métier ; la requête est rejetée avant l’appel serveur ou se présente sans cible. Le même effacement compromet la mise à jour.

**Action recommandée :** ne pas déduire les cibles de la visibilité ; préserver le pupitre chef dans le DTO et harmoniser la validation UI/service/commande sur le contrat serveur.

### A-21 — REFUSÉ · P1 · Les chefs ne peuvent pas supprimer leurs événements depuis le service

**Localisation :** `src/lib/member/services/events.ts` (`deleteEvent`), `src/lib/member/permissions.ts` (`canDeleteEvents`), `src/lib/server/member/commands.ts` (`event.delete`).

**Preuve :** `deleteEvent()` appelle `canDeleteEvents(actor)` sans fournir l’événement. Pour un chef, cette permission ne peut être accordée qu’en connaissant l’événement et son pupitre ; le serveur, lui, autorise explicitement un chef responsable de l’événement.

**Impact :** l’autorisation métier serveur existe, mais l’interface refuse systématiquement l’action d’un chef.

**Action recommandée :** charger l’événement, vérifier `canManageEvent(actor, event)` côté interface et conserver l’autorisation indépendante côté serveur.

### A-22 — REFUSÉ · P1 · Le calcul de clôture RSVP devient périmé après le démarrage du module

**Localisation :** `src/lib/member/clock.ts` (`TODAY`, `isLocked`), `src/lib/member/permissions.ts`, `src/lib/server/member/commands.ts` (validation de réponse).

**Preuve :** `TODAY` est calculé une seule fois à l’import du module et `isLocked()` compare ensuite toute date à cette constante. La logique de permission est également importée par le serveur et sert à valider les réponses.

**Impact :** dans un processus ou isolate réutilisé au passage de minuit à Paris, l’interface et potentiellement la validation serveur peuvent appliquer la veille comme date courante jusqu’au rechargement du module. Une réponse à un événement peut donc rester acceptée après la clôture attendue.

**Action recommandée :** calculer la date de Paris au moment de chaque décision, idéalement faire respecter la clôture par PostgreSQL avec une horloge cohérente.

### A-23 — REFUSÉ · P1 · La page notifications ne dispose pas des profils exigés par ses services

**Localisation :** `src/lib/server/member/queries/notifications.ts`, `src/lib/member/store.svelte.ts` (`profiles`), `src/lib/member/services/notifications.ts` (`notificationsFor`, `notificationRecipients`), `src/lib/member/pages/NotificationsPage.svelte`.

**Preuve :** le query loader ne renvoie que `notifications`. Le getter de profils ne lit que les profils inclus dans le DTO de la page courante ; le service renvoie une boîte vide si le profil destinataire n’est pas trouvé dans `member.profiles`. Le formulaire de ciblage parcourt également cette liste.

**Impact :** l’inbox adhérent peut être vide même si la query a renvoyé des notifications, et le ciblage nominatif ne peut pas être construit sur cette page. La liste complète des profils ne doit pas être ajoutée sans projection et contrôle de divulgation adaptés.

**Action recommandée :** fournir une query serveur dédiée à l’inbox courant qui renvoie seulement les notifications destinées au profil, et une query séparée de destinataires pour les rôles habilités.

### A-25 — À REFAIRE · P2 · Le résumé d’accueil abandonne les notifications et documents s’il n’y a aucun événement visible

**Localisation :** `src/lib/server/member/queries/overview.ts` (`getOverviewPage`).

**Preuve :** `if (!eventRows.length)` retourne immédiatement des tableaux vides et `documentsCount: 0`, avant les requêtes notifications et documents.

**Impact :** un membre sans événement visible voit aussi des compteurs de notifications/documents à zéro, même si ces données existent.

**Action recommandée :** ne conditionner que les requêtes dépendant de la liste d’événements ; charger les autres compteurs indépendamment.

### A-26 — À REFAIRE · P2 · Le compteur de notifications du pupitre n’est pas restreint au pupitre

**Localisation :** `src/lib/server/member/queries/pupitre.ts` (`section === 'notifications'`).

**Preuve :** la requête compte les notifications sans joindre `notification_pupitres` ni filtrer par `pupitreUuid`. La valeur compte les notifications visibles sous RLS pour l’acteur, pas nécessairement celles de la page pupitre ouverte.

**Impact :** compteur du pupitre trompeur ou identique entre pupitres, selon les politiques RLS.

**Action recommandée :** définir la sémantique attendue (notifications de ce pupitre ou toutes les notifications visibles) et filtrer explicitement en conséquence.

### A-28 — À REFAIRE · P2 · Les valeurs de niveau musicien ne suivent pas un contrat nullable cohérent

**Localisation :** `src/lib/member/types.ts`, `src/lib/server/member/queries/shell.ts`, `directory.ts`, `profile.ts`, `pupitre.ts`.

**Preuve :** la colonne `musician_level` accepte `NULL`; certaines queries la castent vers un `MemberLevel` non nullable, une autre la convertit par défaut à `skolaj`, et la page pupitre garde une valeur nullable.

**Impact :** le shell, le profil, le répertoire et la page pupitre peuvent présenter des niveaux différents pour le même profil ; le cast masque la possibilité de données absentes.

**Action recommandée :** choisir un contrat unique (nullable avec état « non renseigné », ou valeur par défaut écrite en base) et mapper explicitement chaque DTO.

### A-29 — À REFAIRE · P2 · Chargement des polices et priorités images dégradent le rendu initial

**Localisation :** `src/app.html`, `src/routes/+layout.svelte`, composants `src/lib/components/home/*`, `src/routes/(public)/[lang=lang]/formation/+page.svelte`.

**Preuve :** les polices Google sont chargées une première fois par une feuille de style bloquante dans `app.html`, puis réintroduites avec preload et chargement différé dans le layout. La logique asynchrone du layout utilise un gestionnaire Svelte legacy `on:load`. Plusieurs images sous la ligne de flottaison ont `fetchpriority="high"`; la galerie associe `loading="lazy"` et priorité haute. La page formation applique cette priorité à de nombreuses images.

**Impact :** requêtes de polices dupliquées et potentiellement bloquantes, compétition réseau avec l’image LCP, et bénéfice du chargement différé compromis. Le HTML comporte également une meta description générale d’espace membre héritée, redondante avec les descriptions de pages publiques.

**Action recommandée :** conserver un seul mécanisme de police, privilégier des polices locales si le budget et la licence le permettent, réserver `fetchpriority="high"` à l’image LCP réellement identifiée, garder les images sous la ligne de flottaison en lazy-load et fournir des variantes responsives. Vérifier la meta description dans le HTML rendu une fois les corrections faites.

### A-30 — À REFAIRE · P2 · Le layout racine conserve une syntaxe d’événement Svelte legacy

**Localisation :** `src/routes/+layout.svelte` (`svelte:head`, gestionnaire `on:load`).

**Preuve :** le code utilise `on:load` alors que les règles du dépôt imposent les événements modernes Svelte 5. La recherche dans les composants applicatifs n’a pas relevé d’autre `on:` ou `export let` ; cette occurrence est néanmoins réelle.

**Impact :** divergence des conventions runes/Svelte 5 et usage d’un gestionnaire d’événement moins conforme au modèle demandé ; la mécanique de déblocage CSS est en outre plus fragile qu’une stratégie unique de chargement de police.

**Action recommandée :** supprimer ce script d’échange de `media` au profit d’un unique lien de police correctement configuré, et garder le template sans syntaxe legacy.

### A-31 — À REFAIRE · P2 · L’accueil adhérent affiche encore un avertissement de prototype contradictoire

**Localisation :** `src/lib/member/pages/OverviewPage.svelte` (bandeau « Mode démonstration »), `src/lib/member/pages/AdminOverviewPage.svelte`, `src/routes/dashboard/+page.server.ts`, `src/lib/server/member/queries/overview.ts`.

**Preuve :** le bandeau de l’accueil affirme que toutes les données vivent uniquement dans le navigateur et qu’il n’y a aucune connexion à Neon, alors que le loader charge l’aperçu par une query serveur adossée à la base. Le panneau d’administration annonce aussi des profils/stockages fictifs alors que ses cartes lisent les DTO chargés côté serveur.

**Impact :** le message annonce un comportement inexistant et dégrade la confiance ; il empêche aussi de savoir si les actions sont réellement persistées.

**Action recommandée :** supprimer ou remplacer le message par un état exact et cohérent avec le chargement effectif.

### A-32 — À REFAIRE · P2 · Le dépôt contient des modules vides et composants qui ne sont que `gitkeep`

**Localisation :** `src/lib/` (inventaire des fichiers TypeScript/Svelte).

**Preuve :** l’inventaire lit 31 fichiers vides et 51 composants contenant uniquement le texte `gitkeep`. Le lot comprend notamment les schémas `lib/schemas/*`, les anciens stores/types, `lib/notifications/client.ts`, plusieurs composants média et la majorité des composants hérités `events`, `documents`, `polls`, `notifications`, `partners` et `ui`. Une recherche de références ciblée sur plusieurs de ces stubs n’a pas trouvé d’import applicatif ; ils semblent être des squelettes, pas des fonctionnalités.

**Impact :** l’arborescence promet des modules qui n’existent pas réellement et peut conduire un futur écran à importer un composant qui affiche le texte `gitkeep`. Les schémas vides ne fournissent pas la validation partagée suggérée par leur nom. Les répertoires augmentent le bruit et masquent les surfaces actives.

**Action recommandée :** inventorier les imports de chaque stub avant suppression ; retirer les fichiers manifestement inutilisés ou implémenter les modules réellement prévus. Ne pas présenter ces fichiers comme des fonctionnalités opérationnelles.

### A-33 — À REFAIRE · P1 · Les invitations expirent après sept jours au lieu d’une heure

**Localisation :** `src/lib/server/member/commands.ts` (`invitation.create`, `invitation.resend`), `src/lib/server/invitations.ts` (`validateInvitationToken`), `src/lib/member/pages/AdminInvitationsPage.svelte`.

**Preuve :** la création et la relance fixent `expires_at` à `Date.now() + 7 * 24 * 60 * 60 * 1000`; la validation n’accepte l’invitation qu’avant cette date. Le brief [`docs/brief.md`](../docs/brief.md) §3 indique un lien valable une heure. L’interface annonce aussi sept jours.

**Impact :** le délai d’exposition d’un jeton d’invitation est 168 fois supérieur au contrat produit ; les opérateurs et invités reçoivent une durée erronée par rapport au brief.

**Action recommandée :** aligner le TTL côté serveur et les libellés sur la durée arbitrée par la source produit (une heure selon le brief courant), incluant la relance. Critère : date persistée et validation du jeton partagent exactement la même règle.

### A-34 — REFUSÉ · P1 · La page réglages annonce le succès sans attendre la sauvegarde serveur

**Localisation :** `src/lib/member/pages/AdminSettingsPage.svelte` (`submit`), `src/lib/member/services/settings.ts` (`updateSettings`).

**Preuve :** `updateSettings()` est asynchrone et attend `member.request('settings.update', ...)`, mais `submit()` appelle `updateSettings(member.activeProfileId, form)` sans `await`, puis affecte immédiatement `feedback` et affiche une notification de succès. Le `try/catch` local ne peut pas intercepter le rejet asynchrone.

**Impact :** l’interface annonce une sauvegarde réussie avant confirmation ; un refus serveur ou une panne devient un rejet non traité et l’administrateur ne reçoit pas l’erreur réelle.

**Action recommandée :** rendre `submit` asynchrone, attendre la commande, gérer un état pending et n’afficher le succès qu’après résolution.

### A-35 — À REFAIRE · P2 · L’API de commandes n’impose pas de taille maximale au corps JSON

**Localisation :** `src/routes/api/member/action/+server.ts` (`POST`, lecture `request.json()`).

**Preuve :** le handler parse directement tout le corps JSON sans vérifier `Content-Length`, sans lire le flux avec une limite et sans plafond métier explicite. Le parse échoue si le JSON est invalide, mais la taille n’est pas bornée par ce code.

**Impact :** un client authentifié peut faire allouer/parsing un corps démesuré avant validation de la commande. Une limite Cloudflare peut réduire le risque en production, mais elle n’est ni exprimée dans cette route ni démontrée par le dépôt; la route de contact fait aussi un `request.formData()` sans plafond applicatif.

**Action recommandée :** borner explicitement les corps JSON et formulaire, refuser tôt les longueurs déclarées excessives et compter les octets réellement lus. Garder les limites Cloudflare comme seconde barrière.

### A-36 — À REFAIRE · P2 · Des fichiers de débogage parasites sont présents dans le code serveur

**Localisation :** `src/lib/server/member/queries/test_dollar.txt`, `test_node.txt`, `test_py.txt`, `test_py2.txt`.

**Preuve :** les quatre fichiers contiennent seulement des chaînes de démonstration comme `/test`, `hello world`, `$lib` et des caractères d’échappement; ils ne sont ni du code applicatif ni des ressources documentées.

**Impact :** ils polluent l’inventaire et peuvent être embarqués dans le dépôt ou confondre les outils de génération/recherche; ils montrent aussi qu’un nettoyage de fin d’expérimentation n’a pas été fait.

**Action recommandée :** supprimer ces fichiers après confirmation qu’aucun processus de génération ne les utilise, et ajouter une règle de revue empêchant les artefacts temporaires d’entrer dans `src`.

### A-37 — REFUSÉ · P1 · La réinitialisation du mot de passe n’a pas de parcours utilisable

**Localisation :** `src/routes/auth/forgot-password/+page.svelte`, `src/routes/auth/reset-password/+page.svelte`, `src/routes/auth/reset-password/+page.server.ts` (`requestReset`).

**Preuve :** les deux composants de page sont vides. La page serveur expose seulement l’action de demande d’e-mail; elle passe ensuite `redirectTo: '/auth/reset-password/callback'` à Better Auth, mais aucune route callback n’existe dans `src/routes/auth`. La route `forgot-password` liée depuis la page login ne fournit donc aucune interface.

**Impact :** l’utilisateur ne peut pas demander visiblement la réinitialisation depuis le lien de connexion, et le lien de retour fourni au fournisseur d’authentification ne correspond à aucune page de consommation du jeton. Le code d’envoi d’e-mail existe, mais le parcours complet n’est pas raccordé.

**Action recommandée :** définir une route de demande de réinitialisation et une route de retour consommant le jeton Better Auth, valider le nouveau mot de passe côté serveur et utiliser exactement cette URL dans la configuration. Critère : demande, e-mail, validation du jeton, changement de mot de passe et connexion ultérieure forment un parcours continu.

### A-38 — À REFAIRE · P2 · La connexion perd la destination initialement demandée

**Localisation :** `src/routes/dashboard/+layout.server.ts` (construction de `redirectTo`), `src/routes/auth/login/+page.server.ts` (`load`, action `login`).

**Preuve :** le layout ajoute `?redirectTo=<chemin demandé>` lorsqu’il redirige vers la connexion. Après succès, l’action de connexion redirige toujours vers `/dashboard` et ne lit ni ne valide ce paramètre.

**Impact :** une personne qui ouvre directement une sous-page réservée arrive à l’accueil du tableau de bord après authentification au lieu de la destination initiale; ce comportement contredit le retour demandé par le garde.

**Action recommandée :** accepter puis valider une destination locale autorisée (chemin relatif interne uniquement) et rediriger vers elle après connexion; conserver `/dashboard` comme valeur par défaut.

## Couverture de cette passe

L’inventaire de `src/` au moment de cette lecture contient **356 fichiers applicatifs** : 351 sous `lib/` et `routes/` (221 + 130), 4 à la racine et 1 sous `params/`; le présent rapport n’est pas inclus. Le comptage local estime **22 394 lignes**. Les routes serveur, queries/services critiques, schémas de données, composants de pages actifs et les fichiers vides ou `gitkeep` ont été parcourus, avec des relectures ciblées des preuves citées. Les fichiers `.test.*` ont été lus comme du code lorsque rencontrés, mais **aucun test n’a été exécuté**, conformément à la demande.

Cette passe est un audit statique approfondi des flux critiques et une revue de toutes les routes repérées; elle ne certifie pas que chacune des quelque 22 000 lignes de chaque dictionnaire, texte éditorial et composant purement visuel a reçu une analyse sémantique ligne par ligne indépendante. Les fichiers de contenu répétitif ont été examinés au niveau de leur structure et de leurs contrats, les écrans principaux et tous les constats ont été relus dans leur flux appelant. Aucune conclusion ne prétend remplacer une exécution, une revue des bindings Cloudflare réels ou l’accès aux données de production.

## Conclusion

Le projet a une **bonne ossature de sécurité côté serveur et PostgreSQL**, mais l’état fonctionnel livré est plus proche d’une base de développement que d’une V1 prête : plusieurs modules sont explicitement simulés et les contrats de données du tableau de bord sont incohérents. Mon verdict indépendant est donc **REFUSÉ pour mise en production en l’état**, avec les points VALIDÉS ci-dessus à préserver et les constats À REFAIRE à traiter avant nouvelle revue.

## Comparaison des sources de référence avec le code — revue du 30 novembre 2026

Cette passe confronte les règles courantes de `docs/brief.md`, `docs/questions.md` et les DTO/flux de `equipe/CONTRAT_API.md` avec les fichiers présents sous `src/`. Les rapports datés de `equipe/` restent des éléments d’historique : ils ne prouvent pas à eux seuls l’état du worktree au moment de cette revue. Aucun test, build, lint, accès à Neon ou déploiement n’a été effectué.

### D-01 — MAJEUR · La page de détail d’événement ne consomme pas le DTO prescrit

**Sources :** `equipe/CONTRAT_API.md` §3.1 et §7.11, `src/lib/server/member/queries/events.ts`, `src/lib/member/store.svelte.ts`, `src/lib/member/pages/EventDetailPage.svelte`.

Le contrat définit `EventDetailPageData` avec `event`, `profiles` et `responses`. Le loader de détail transmet bien cette section, mais `member.events` ne sait lire que `data.events`; `EventDetailPage` cherche l’événement dans ce getter. Le getter `member.responses` lit seulement `data.responses`, mais la page a donc également besoin d’un mapping d’état explicite; le getter de profils ne reçoit pas la projection `profiles` du DTO `event`.

**Conséquence :** le serveur peut charger un événement autorisé et la page afficher tout de même « introuvable »; les audiences et réponses associées ne sont pas alimentées par les getters utilisés.

**À corriger :** adapter les getters/consommateurs au DTO discriminé `event`, sans convertir les projections minimales en profil complet ni élargir les données exposées. Critère : les détails et seules les données de présence permises sont rendus depuis le DTO de cette route.

### D-02 — MAJEUR · Les pages agenda et accueil ignorent les réponses déjà incluses dans les événements

**Sources :** DTO `MemberEventPageItem` dans `equipe/CONTRAT_API.md` §3.1; `src/lib/server/member/queries/agenda.ts`, `overview.ts`; `src/lib/member/services/responses.ts`; `AgendaPage.svelte`, `OverviewPage.svelte`.

Les queries incluent `myResponse` et `responseSummary` dans chaque événement. Les services d’interface calculent pourtant l’état depuis `member.responses`, tableau absent des DTO agenda et overview. Le filtre « sans réponse » et les indicateurs de présence ne lisent donc pas les champs que le serveur vient précisément de calculer.

**À corriger :** utiliser `event.myResponse` et `event.responseSummary`, ou réviser le DTO et les projections de réponse selon la règle de confidentialité. Le composant ne doit pas reconstituer un total à partir de réponses individuelles non autorisées.

### D-03 — MAJEUR · Les DTO Notifications et Administration ne satisfont pas le contrat ni les écrans

**Sources :** `equipe/CONTRAT_API.md` §3.1, §7.11 et §11.1; `src/lib/server/member/queries/notifications.ts`, `adminOverview.ts`; `src/routes/dashboard/admin/notifications/+page.server.ts`; `src/lib/member/pages/NotificationsPage.svelte`, `AdminOverviewPage.svelte`.

Le contrat prévoit `recipients` et `pupitres` pour les émetteurs, mais `listNotificationsPage()` ne retourne que `notifications`. Le formulaire admin parcourt `member.profiles`, qui est vide sur cette section; le service de boîte de réception fait aussi dépendre `notificationsFor()` de la présence du profil courant dans `member.profiles`. Le loader admin réutilise la query de membre et son commentaire reconnaît qu’une query dédiée serait nécessaire.

Le DTO réel `AdminOverviewPageData` fournit `counts` et `storage`. L’écran lit encore `member.invitations`, `member.articles`, les notifications et `member.settings`; ces sections ne sont pas chargées dans cette route. Les valeurs sont donc vides ou à zéro malgré les compteurs administratifs déjà disponibles.

**À corriger :** aligner chaque page sur son DTO réellement chargé; ajouter seulement les projections autorisées pour les rôles émetteurs; définir la boîte personnelle sans dépendance à un annuaire complet. Cela confirme R-009/R-010 du Tech Lead du 28 novembre et les constats A-23/A-25 de cet audit.

### D-04 — MAJEUR · Le brief et le contrat divergent sur la visibilité des événements créés par un chef

**Sources :** `docs/brief.md` §2 bis, `docs/questions.md` — décisions Q-A1/Q-A2 (20 novembre), `equipe/CONTRAT_API.md` §9.8 et §11.2, `src/lib/member/services/events.ts`, `src/lib/member/pages/EventFormPage.svelte`, `src/lib/server/member/commands.ts`.

Le brief dit qu’un chef crée un événement `pupitre` à cible unique. Les décisions Q-A1/Q-A2 reprises dans le contrat et les commandes serveur imposent au contraire `interne` avec exactement un pupitre, en précisant que l’ancienne règle `pupitre` est abandonnée. Le formulaire suit l’état `interne`, tandis que `normalizeInput()` efface les cibles dès que la visibilité n’est pas `pupitre`; la permission client requiert pourtant un pupitre ciblé pour un chef. Le résultat est un flux incompatible avec la règle serveur et, en plus, une contradiction entre deux sources produit courantes.

**Impact :** la création/modification chef échoue côté client ou envoie une cible vide. L’auditeur ne tranche pas la règle produit : le propriétaire documentaire doit harmoniser `brief.md` avec la décision Q-A2 (ou faire arbitrer si cette décision n’est plus voulue), puis le frontend doit transmettre la cible selon le contrat retenu.

### D-05 — MAJEUR · La règle d’invitation du brief n’est pas implémentée

**Sources :** `docs/brief.md` §3; `src/lib/server/member/commands.ts` (`invitation.create`, `invitation.resend`), `src/lib/server/invitations.ts`, `src/lib/member/pages/AdminInvitationsPage.svelte`.

Le brief exige une expiration après une heure. Les commandes utilisent sept jours et l’interface annonce aussi sept jours. Le validateur compare à l’expiration persistée, donc l’écart porte sur la règle effective, pas seulement sur le texte. Voir A-33.

**Action :** appliquer une durée unique côté création, relance, validation et affichage; garder une migration ou une correction additive si des invitations actives doivent être recalculées (arbitrage produit requis pour les tokens déjà émis).

### D-06 — MAJEUR · Architecture et plan ne décrivent plus le code livré

**Sources :** `docs/architecture.md` (snapshot global et `GET /api/member`), `equipe/PLAN.md` étapes 58–73, `equipe/HISTORIQUE.md` (livraison 58–72, 28 novembre), `src/lib/member/store.svelte.ts`, `src/routes/dashboard/`, `src/routes/api/member/`.

L’architecture décrit encore `buildMemberSnapshot`, un layout alimenté par le snapshot et `GET /api/member`, alors que l’historique affirme que le snapshot et l’endpoint ont été supprimés et que le code courant utilise `memberShell` + DTO par page. À l’inverse, le plan marque encore les étapes 58–72 comme planifiées dans plusieurs sections bien que l’historique les déclare livrées. L’étape 73 reste planifiée et son attribution est présentée comme ouverte dans le plan alors que `docs/questions.md` et l’historique consignent l’attribution au Testeur.

**Conséquence :** les agents peuvent implémenter contre une architecture morte ou croire un chantier non commencé; les critères d’étape ne permettent plus de savoir quelle preuve manque.

**Action :** Architecte/Chef : réconcilier architecture, statuts du plan et décisions/questions. Les rapports historiques doivent rester datés et distingués de l’état du code; ne pas modifier le contrat métier en recopiant les anciens exemples snapshot.

### D-07 — MAJEUR · La route de réinitialisation est décrite comme absente mais le parcours est effectivement incomplet

**Sources :** `docs/architecture.md`, `src/routes/auth/forgot-password/+page.svelte`, `reset-password/+page.svelte`, `reset-password/+page.server.ts`, liste de routes sous `src/routes/auth/`.

L’architecture affirme que les pages oubli/réinitialisation restent à construire. Les routes existent en partie, donc la description est dépassée; toutefois les composants sont vides et l’action de demande redirige vers `/auth/reset-password/callback`, route qui n’existe pas. La documentation se trompe sur la présence des routes, mais son inquiétude fonctionnelle reste fondée. Voir A-37.

**Action :** documenter le vrai état partiel, puis relier demande, callback Better Auth et définition du nouveau mot de passe avant de déclarer la fonction disponible.

### D-08 — SIGNIFICATIF · La configuration R2 active n’est pas alignée sur le code

**Sources :** `wrangler.jsonc`, `src/lib/server/blobs.ts`, `src/lib/server/files.ts`, `docs/media.md`.

Dans le `wrangler.jsonc` courant, la section `r2_buckets` est commentée; les exemples de bindings sont `PUBLIC_STORAGE` et `PRIVATE_FILES`. Le code attend `R2_PUBLIC` et `R2_PRIVATE`. Le manifeste ne configure donc pas les bindings requis pour les routes fichiers. Les bindings configurés dans le tableau de bord Cloudflare ne sont pas consultables dans cet audit.

**Note par rapport à `equipe/REVUE.md` :** son R-012 cite un champ `hyperdrive_binding` rejeté et un fichier Wrangler local modifié. Ce constat ne correspond pas au worktree lu ici : `wrangler.jsonc` utilise actuellement la propriété `hyperdrive`, et `git status --short` ne signale aucune modification de ce fichier. En revanche, l’absence de bindings R2 actifs et l’écart de noms restent confirmés statiquement. La configuration réelle des environnements reste non vérifiée.

**Action :** rétablir des bindings R2 actifs nommés comme le code (ou adapter le code à une convention unique), puis vérifier Preview/test. Ne pas appliquer de changement de configuration de déploiement sans l’arbitrage prévu par `AGENTS.md`.

### D-09 — SIGNIFICATIF · Le correctif `.rows` du Tech Lead est confirmé statiquement, mais sa revue est désormais partiellement dépassée

`src/lib/server/member/queries/overview.ts`, `agenda.ts` et `events.ts` lisent maintenant `tx.execute()` via `.rows`, conformément au driver `node-postgres`; l’historique du 28 novembre décrit le même correctif. Je confirme donc le constat de correction statique. Je ne confirme pas son effet runtime, car aucun HTTP ni test n’a été exécuté.

Les constats R-009, R-010, R-011 et R-013 de `equipe/REVUE.md` demeurent étayés par le code examiné : projections Notifications, dashboard admin, assertions triviales, enveloppe d’erreur. R-014 est au moins documentaire : Q-2026-11-25-02 attribue l’étape 73 au Testeur, mais `PLAN.md` n’a pas été mis à jour. Le nombre exact de cas P1/P2 du rapport Tech Lead ne constitue pas une couverture exhaustive : sa propre section « points à vérifier » dit qu’il s’agissait d’un échantillon.

**Verdict indépendant sur la revue du 28 novembre :** utile et cohérente pour les défauts qu’elle décrit, mais à reprendre sur la configuration Wrangler et à compléter avec les écarts D-01 à D-08. Son « À REFAIRE » reste justifié par les défauts P1; cette conclusion est statique et ne remplace pas une recette.

## Validé / à refaire / refusé après comparaison

- **VALIDÉ statiquement :** séparation Better Auth / rôle métier en base; chargement par page effectivement présent; contexte RLS transactionnel décrit par la documentation et visible dans les flux serveur examinés; correctif `.rows` présent; exigences de non-cache des données privées cohérentes avec les sources actuelles.
- **À REFAIRE :** intégration DTO événement/agenda/notifications/admin; TTL d’invitation; flux de création d’événement chef après résolution de la contradiction documentaire; R2 et parcours upload; réinitialisation du mot de passe; actualisation de `architecture.md`, `PLAN.md` et des questions d’étape.
- **REFUSÉ pour mise en production selon le périmètre V1 documenté :** considérer les notifications push, les uploads R2, les pages média publique et les parcours de récupération/suppression comme livrés alors que le code ne les raccorde pas entièrement. Ce refus qualifie l’état fonctionnel observé, pas l’équipe.

