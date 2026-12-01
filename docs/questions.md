# Questions ouvertes et arbitrages partiels

Ce fichier conserve les questions encore ouvertes ou partiellement tranchées,
avec leur contexte, leurs options et les conséquences d'un arbitrage. Les
décisions entièrement intégrées aux documents de référence sont retirées pour
éviter les doublons.

## Arbitrages reçus — 2026-11-06

### Q-2026-11-06-03 — Conservation et suppression des données personnelles

- **Question restante :** Quelles durées de conservation appliquer aux
  réponses aux événements, aux journaux d'audit et aux messages de contact ?
- **Pourquoi :** la section 8 de [`Spec.md`](./Spec.md) signale encore les
  durées de conservation comme ouvertes. Le schéma documente une table de
  demandes de suppression, mais ne suffit pas à
  définir les délais ni les données à effacer ou anonymiser. Cela conditionne
  les suppressions en base, les tâches de maintenance et les tests backend.
- **Processus déjà décidé :** la suppression de compte suit le processus décrit
  dans [`Spec.md`](./Spec.md) §4.3; les règles sur les réponses et leur
  anonymisation figurent en §4.4. La question restante porte sur les durées
  de conservation et l'activation d'une purge.
- **Options déjà proposées :** anonymiser et conserver les réponses sans limite;
  conserver `activity_log` 24 mois, les messages de contact 12 mois et les
  invitations expirées 30 jours. La purge doit rester désactivée par défaut
  jusqu'à validation des durées par l'association.
- **État :** Partiellement décidée; les durées de conservation restent
  ouvertes.
- **Décision :** Un membre peut demander la suppression de son compte. Le
  compte est immédiatement désactivé; l'administrateur traite la demande,
  supprime les données personnelles, les photos de profil et les associations
  avec les pupitres, puis anonymise les réponses conservées à des fins
  historiques. Les données soumises à une obligation légale sont conservées
  séparément avec un accès restreint. L'administrateur clôt la demande et
  notifie le membre. Aucune purge automatique irréversible n'est activée avant
  validation des durées par l'association.

## 2026-11-07 — Questions issues de la relecture de bout en bout

### Q-2026-11-07-02 — Couleurs et icônes définitives du thème PWA

- **Question ouverte :** `pwa.md` indique que les couleurs du manifest doivent
  reprendre le thème du site et que les couleurs et icônes définitives restent
  à définir.
- **À arbitrer :** confirmer les couleurs du thème et fournir l'icône finale de
  l'application. Un exemple de design existe dans `src/autre/`; il ne remplace
  pas l'icône de production.

## 2026-11-08 — Questions issues de la revue du chef de projet

> Questions ouvertes avant de poursuivre l'implémentation. Tant qu'elles ne sont
> pas tranchées, l'équipe ne doit pas les implémenter par supposition.

### Q-2026-11-09-02 — Validation des contenus de la page d'accueil

- **Date :** 2026-11-09
- **Problème :** les textes de présentation, l'année de création (1985), l'adresse (`6 Av. des Oiseaux`, `29000 Quimper`), l'e-mail (`bagadpenhars@gmail.com`) et les liens Facebook/Instagram proviennent du site officiel `https://bagad-penhars.com/` et n'ont pas été reconfirmés par le bureau.
- **Pourquoi :** ces informations sont publiques et engagent l'association ; une adresse ou une année erronée serait visible immédiatement.
- **Proposition :** faire valider ces éléments par le bureau avant mise en production, ainsi que les légendes des photographies de la galerie d'accueil.

### Q-2026-11-09-03 — Pistes audio du lecteur

- **Date :** 2026-11-09
- **Problème :** le lecteur flottant est livré en état vide honnête (« Aucune piste publiée ») car aucun fichier audio n'est présent dans le dépôt.
- **Pourquoi :** l'étape 32 du plan (lecteur audio) ne peut pas être finalisée sans pistes, titres, durées et droits de diffusion.
- **Proposition :** fournir les fichiers (MP3/OGG) et leurs métadonnées, ou valider que le lecteur reste en état vide jusqu'à l'étape 32.

### Q-2026-11-10-01 — Informations pratiques de la page Formation

- **Date :** 2026-11-10
- **Problème :** `docs/maquette_UI.md` §8.3 demande de présenter, pour chaque pupitre, les instruments, les niveaux, le contenu des cours, les horaires, le lieu et les modalités de prêt d'instrument. Ces informations ne sont pas dans le dépôt ; elles ont été reprises de la page Formation du site officiel `https://bagad-penhars.com/formation` (niveaux dès 8 ans et adultes ; Espace Chaptal, 6 avenue des Oiseaux, 29000 Quimper ; mardi 17 h–21 h ; 210 € nouveaux apprenants avec prêt d'instrument la première année, 90 € cotisation bagad sans les cours Sonerion, 60 € sympathisant ; cours d'essai gratuit).
- **Pourquoi :** ces montants et ces horaires engagent l'association. Le site officiel peut être obsolète, et une page Formation qui annoncerait un tarif ou un horaire périmé induirait en erreur les personnes qui veulent rejoindre le bagad.
- **Proposition :** faire reconfirmer par le bureau les quatre points repris (niveaux, lieu, horaires, tarifs), en particulier la distinction entre cotisation bagad et cotisation sympathisant, puis indiquer la date de dernière mise à jour à afficher.

### Q-2026-11-10-02 — Mascottes du site

- **Date :** 2026-11-10
- **Problème :** aucune charte ne prévoit de mascotte. L'association a fourni quatre silhouettes vectorielles de cerf (`static/mascotte_1.svg` à `mascotte_4.svg`), une par pupitre, désormais intégrées à la page Formation.
- **Pourquoi :** une mascotte devient un signe de reconnaissance de l'association ; elle doit être validée comme telle, et son usage (taille, présence sur les autres pages, éventuel logo dérivé) doit être tranché.
- **Proposition :** valider la mascotte cerf et sa déclinaison par pupitre, puis décider de son emploi hors de la page Formation. Le hero de la page Formation réunit désormais les quatre silhouettes sur une image composée (`static/mascottes-groupe.svg`) : confirmer que cette composition convient, ou fournir une illustration de groupe dessinée comme telle.

### Q-2026-11-10-03 — Photographies des pupitres

- **Date :** 2026-11-10
- **Problème :** la page Formation devait utiliser les fichiers `Formation_*.webp` du dossier `static/`. Seul `Formation_bombarde.webp` est présent (renommé depuis `IMG_0873.webp`, la photo officielle de la bombarde). Les trois autres pupitres utilisent provisoirement les photographies du site officiel déjà déposées : `IMG_0874.webp` (cornemuse, practice chanters), `IMG_0881.webp` (caisse claire, practice pads) et `IMG_0880.webp` (percussions, grosse caisse).
- **Pourquoi :** ces trois images ne suivent pas la convention `Formation_*` et pourraient être remplacées par de meilleures prises de vue ; il faut aussi s'assurer des autorisations de diffusion des personnes reconnaissables.
- **Proposition :** déposer les fichiers `Formation_cornemuse.webp`, `Formation_caisse-claire.webp` et `Formation_percussion.webp`, ou valider définitivement les trois images actuelles ; confirmer les autorisations à l'image.

### Q-2026-11-10-04 — Partenaires : liste, liens et usage des logos

- **Date :** 2026-11-10
- **Problème :** la page Partenaires affiche quatre structures reprises de la page officielle `https://bagad-penhars.com/partenaires` — Quimper, Département du Finistère, Mederien Penhars et « fenetres detoit 29 » — avec les logos fournis dans `static/logos/` et un lien vers le site de chacune. Le nom du quatrième partenaire a été normalisé en « Fenêtres de toit 29 ».
- **Pourquoi :** `docs/maquette_UI.md` §8.6 n'autorise à publier un logo et un lien que s'ils ont été fournis et validés. La liste, les URL et l'orthographe des noms n'ont pas été reconfirmées par le bureau, et l'autorisation d'usage de chaque logo n'est pas formalisée.
- **Proposition :** faire valider par le bureau la liste des quatre partenaires, l'ordre d'affichage, l'orthographe « Fenêtres de toit 29 », les quatre URL et l'accord de chaque partenaire pour l'affichage de son logo ; préciser s'il faut ajouter une catégorie (institutionnel, association, entreprise).

### Q-2026-11-10-05 — Coordonnées et horaires affichés sur la page Contact

- **Date :** 2026-11-10
- **Problème :** la page Contact affiche l'adresse (Espace Chaptal, 6 avenue des Oiseaux, 29000 Quimper), le courriel `bagadpenhars@gmail.com` et les horaires « Mardi 17 h – 21 h », « Vendredi 20 h – 22 h 30 » et « Samedi 15 h – 17 h 30 ». Le mardi est repris de `https://bagad-penhars.com/contact` et de la page Formation du site officiel ; le vendredi et le samedi ont été corrigés ou ajoutés sur demande le 2026-11-10 et ne correspondent plus au site officiel (qui indique 18 h – 21 h le vendredi et pas de samedi). Aucun de ces éléments n'est encore reconfirmé par écrit, et seule la journée du mardi est décrite dans les informations pratiques de la formation.
- **Pourquoi :** une adresse, un horaire ou une adresse électronique erronés sont visibles immédiatement et empêchent les visiteurs de joindre l'association. La carte place le marqueur au 6 avenue des Oiseaux d'après le géocodage OpenStreetMap (47,9920253 / −4,1209120), pas d'après un relevé de l'association.
- **Proposition :** confirmer l'adresse complète, le nom du lieu (« Espace Chaptal »), l'adresse de réception des messages, les trois plages horaires (mardi, vendredi et samedi) et la position exacte du marqueur ; préciser aussi si les horaires concernent les cours, les répétitions ou l'accueil du public.

### Q-2026-11-10-06 — Expéditeur Resend et clés Turnstile par environnement

- **Date :** 2026-11-10
- **Problème :** l'envoi Resend utilise aujourd'hui `CONTACT_EMAIL` comme adresse d'expédition (`from`). Or cette variable désigne l'adresse de réception (`bagadpenhars@gmail.com`) : Resend refuse d'expédier depuis une adresse dont le domaine n'est pas authentifié, et un expéditeur `@gmail.com` ne peut pas l'être. Par ailleurs les clés Turnstile présentes dans `.env` semblent être celles de production, limitées au domaine `bagad-penhars.com` : le widget peut donc refuser de s'afficher sur `localhost` ou sur une URL de préversion Cloudflare Pages.
- **Pourquoi :** sans expéditeur vérifié, aucun message ne part en production ; sans clés de test, le formulaire ne peut pas être vérifié de bout en bout en développement ni en préversion.
- **Proposition :** créer un domaine d'envoi authentifié chez Resend (par exemple `bagad-penhars.com`) et renseigner une variable `CONTACT_FROM` dédiée (déjà prévue dans `.env.example`, avec repli sur `CONTACT_EMAIL`). Fournir en complément les clés Turnstile de test ou autoriser `localhost` et les domaines `*.pages.dev` sur le widget de production. Confirmer que l'adresse d'expédition peut différer de l'adresse de réception.

### Q-2026-11-10-07 — Ancienne route de contact issue du squelette

- **Date :** 2026-11-10
- **Problème :** `src/routes/public/[lang=lang]/contact/` subsiste à côté de la route réelle `src/routes/(public)/[lang=lang]/contact/`. Ce vestige du squelette expose une page à l'URL `/public/fr/contact`, poste vers `/api/[lang=lang]/contact` (endpoint inexistant), contient un gestionnaire inutilisé et une balise `<token-input>` inconnue. Il ne fait pas partie du site livré mais il est compilé et déclenche une erreur ESLint.
- **Pourquoi :** une route morte qui répond et un formulaire factice peuvent être indexés ou confondre un futur intervenant ; `AGENTS.md` demande par ailleurs de ne pas supprimer un fichier sans l'avoir compris.
- **Proposition :** supprimer le dossier `src/routes/public/` (vestige) après validation, ou confirmer qu'il sert encore de référence. En attendant, seule la balise auto-fermante a été corrigée pour ne plus produire d'avertissement de compilation.

### Q-2026-11-10-08 — Chiffres, photos et ancienneté de la page Bagad

- **Date :** 2026-11-10
- **Problème :** la page Bagad reprend du site officiel les textes de présentation, les chiffres « 25+ musiciens actifs » et « 100+ concerts et festivals », et deux photographies (`groupe_bagad.webp`, `couple_joueur.webp`) dont la première porte un filigrane de photographe (« Bazotos Création »). Le site officiel affiche aussi « 40+ ans d'expérience » et « 40 années d'existence », ce qui ne correspond pas à une création en 1985 (41 ans en 2026) ; la page livrée n'affiche donc que « 1985 — année de création », sans nombre d'années.
- **Pourquoi :** un effectif, un nombre de concerts ou une ancienneté erronés sont des affirmations visibles qui engagent l'association ; publier une photographie sans accord ni crédit pose en plus une question de droits.
- **Proposition :** confirmer l'année de création, les deux chiffres, l'autorisation de publier les deux photographies et le crédit à afficher (ou fournir des photos sans filigrane). Décider enfin comment exprimer l'ancienneté : année de création seule (état actuel), formule « depuis 1985 », ou nombre d'années calculé automatiquement.

### Q-2026-11-10-10 — Débordement horizontal de la navigation desktop

- **Date :** 2026-11-10
- **Problème :** entre environ 1024 px et 1380 px de large, la barre de navigation desktop dépasse la largeur de la fenêtre (95 px mesurés à 1284 px), ce qui provoque un défilement horizontal. Le défaut se produit aussi sur `/fr/bagad` et les autres pages publiques : il est antérieur à la page Agenda.
- **Pourquoi :** 1280 px est la largeur la plus courante des écrans de portables ; un défilement horizontal à cette taille se voit immédiatement.
- **Proposition :** corriger le `Nav` (réduire les espacements, raccourcir le bouton « Écouter » ou déplacer le point de rupture). La modification touche le layout partagé, elle attend donc une validation avant d'être engagée.
- **Avancement du 2026-11-11 :** à la demande du bureau, « Le Bagad » ne passe plus à la ligne dans la barre de navigation (`whitespace-nowrap`) et l'espacement entre les liens a été réduit de `gap-7` à `gap-5`. Mesures après correction : 74 → **45 px** de débordement à 1024 px, 112 → **82 px** à 1280 px, 24 → **0 px** à 1440 px. Le débordement résiduel vient du bloc de droite (réseaux sociaux, langues, « Écouter », « Connexion ») : le problème reste donc ouvert.

### Q-2026-11-11-01 — Identité juridique à compléter sur la page « Informations légales »

- **Date :** 2026-11-11
- **Problème :** la page `/fr/informations-legales` est rédigée avec les seules informations publiques déjà connues : nom de l'association, adresse du siège (6 avenue des Oiseaux, 29000 Quimper), adresse e-mail de contact, hébergeur (Cloudflare Pages) et hébergement de la base (Neon). Il manque les éléments que la loi impose de publier et qu'aucune source du dépôt ne contient : forme juridique et numéro d'immatriculation (RNA, et SIREN si l'association en dispose) — **fournis le 2026-11-11, voir le dernier point** —, nom du président en exercice en tant que directeur de la publication, et crédits photographiques (au moins une image porte un filigrane d'auteur, « Finnegan's / Bazotos Création »).
- **Pourquoi :** ces mentions engagent juridiquement l'association ; les inventer serait à la fois inexact et risqué. La page reste donc volontairement générale sur ces trois points (« le président de l'association, en exercice », photographies appartenant à leurs auteurs).
- **Proposition :** communiquer la forme juridique, le numéro RNA et, le cas échéant, le SIREN, le nom du président en exercice et les crédits photo à afficher ; ils seront ajoutés en tête de la section « Éditeur du site » et dans une ligne de crédits. Confirmer aussi que le site n'utilise ni mesure d'audience ni cookie publicitaire (vérifié dans le code à cette date) et que la conservation des données décrite correspond à la pratique du bureau.
- **Compléments relevés le 2026-11-11** en comparant la page à la fiche « Mentions sur votre site internet : les obligations à respecter » (economie.gouv.fr, LCEN art. 6-III et RGPD art. 13) :
  - **Téléphone de l'association** : la LCEN impose un numéro de téléphone pour contacter la personne morale ; le site n'en publie aucun et le dépôt n'en contient aucun (la page Contact ne liste que l'adresse et l'e-mail). Un numéro de téléphone personnel ne doit pas être publié sans accord exprès : le bureau doit fournir le numéro à afficher, ou confirmer qu'aucun numéro ne doit figurer.
  - **Téléphone de l'hébergeur** : la LCEN impose nom, raison sociale, adresse et numéro de téléphone de l'hébergeur. Seuls le nom et l'adresse de Cloudflare, Inc. sont publiés ; le numéro à afficher doit être confirmé sur le site de Cloudflare avant d'être écrit.
  - **Base juridique des traitements** : à confirmer (consentement pour le formulaire de contact, exécution de la relation d'adhésion pour l'espace membres). Non rédigée à ce jour faute de validation.
  - **Caractère obligatoire ou facultatif des données** et conséquences d'un refus : à préciser pour le formulaire de contact et le profil adhérent.
  - **Destinataires** : la page cite les prestataires techniques (Cloudflare, Neon, OneSignal) mais pas les destinataires au sens du RGPD (bureau, secrétaires, chefs de pupitre ayant accès aux réponses de présence).
  - **Durée de conservation** : la page indique « le temps nécessaire » ; une durée chiffrée par catégorie de données est attendue (messages de contact, comptes adhérents, réponses RSVP).
  - **Crédits photographiques** : la LCEN demande de faire figurer la propriété intellectuelle des images. La page renvoie aux auteurs sans les nommer.
  - **Non applicable** à cette association, et donc absent volontairement : RCS/RNE, TVA intracommunautaire, CGV, résiliation d'abonnement en ligne, activité artisanale ou réglementée. Le point mérite d'être confirmé pour écarter toute ambiguïté lors d'une relecture juridique.
- **Résolu le 2026-11-11** pour l'identité de la personne morale : les données officielles ont été fournies par le bureau depuis <https://annuaire-entreprises.data.gouv.fr/entreprise/bagad-penhars-504354234#association-section> et figurent désormais dans l'encart « Identité de l'association » de la page : dénomination « Bagad Penhars », forme juridique « Association déclarée », SIREN 504 354 234, SIRET du siège 504 354 234 00024, n° RNA W294 004 157, date de création 4 décembre 1985, siège 6 avenue des Oiseaux, 29000 Quimper, objet « promotion musicale et culturelle bretonne ». Restent ouverts les points listés ci-dessus (téléphones, nom du directeur de la publication, crédits photo, précisions RGPD).

## 2026-11-20 — Audit RLS backend

**Contexte.** Cette section consigne l'**audit RLS backend**, conduit **en lecture seule** sur la branche Neon `test` (6 migrations appliquées, 29 tables, rôle `bagad_app` sans `SUPERUSER`, sans `BYPASSRLS`, sans rôle parent). **Aucun fichier n'a été modifié, aucune migration générée, aucune écriture en base, `production` n'a jamais été contactée.**

### Questions ouvertes du 2026-11-20

Les décisions Q-A1 à Q-A9 sont détaillées dans `equipe/PLAN.md` §9 et `database.md`; les points ci-dessous restent ouverts.

Les cinq questions ci-dessous ne bloquent **aucune** étape du plan. Elles sont consignées telles quelles pour que les développeurs ne tranchent pas à la place du client.

#### Question 1 : Événements `pupitre` déjà créés par des chefs sur `test`

- **Contexte :** la branche `test` contient **16 événements**, dont **4 créés par des chefs** en visibilité `pupitre`. La règle Q-A2 interdit désormais à un chef de produire cette visibilité.
- **Ambiguïté :** ces 4 événements restent-ils **modifiables** par leur chef (renommage, date, description) **sans changer la visibilité** ? Un `WITH CHECK` strict sur `visibility` refuserait toute mise à jour, même anodine.
- **Options possibles :** **A** aucune exception (ils deviennent non modifiables par le chef, seul un rôle secrétaire/admin peut les corriger) / **B** exception limitée à la conservation de la visibilité existante (`OLD.visibility`), sans possibilité de la changer / **C** campagne de données ponctuelle pour les ramener en `interne`.
- **Recommandation :** **B**, si le client confirme qu'il veut que les chefs puissent corriger leurs événements existants ; sinon **A**, plus simple et plus strict. Dans tous les cas, **la migration ne réécrit aucune donnée** : l'étape 54 vérifie seulement que ces 4 lignes restent inchangées.

#### Question 2 : `can_view_event` conserve la branche `created_by`

- **Contexte :** Q-A1 ne concerne que la **gestion**. La fonction de **lecture** `app.can_view_event()` conserve sa branche `OR e.created_by = app.current_profile_id()`.
- **Ambiguïté :** un chef qui a créé un événement qu'il **ne gère plus** (perte du pupitre, événement élargi) doit-il conserver la **lecture** de cet événement ? Aujourd'hui : oui.
- **Options possibles :** **A** conserver la branche (aucun changement) / **B** aligner la lecture sur la visibilité seule (un événement `pupitre` reste lisible par les membres des pupitres ciblés, indépendamment du créateur).
- **Recommandation :** **A**, ne rien changer tant que le client n'a pas tranché : la branche est conservée par décision explicite, et la retirer pourrait masquer à un chef un événement qu'il a lui-même créé.

#### Question 3 : Chef de plusieurs pupitres et événement multi-pupitres

- **Contexte :** Q-A2 impose à un chef **exactement 1** pupitre, même s'il en dirige plusieurs.
- **Ambiguïté :** un chef dirigeant **deux pupitres** doit-il pouvoir créer un événement ciblant **ces deux pupitres** (par exemple une répétition commune) ? Aujourd'hui : **non**, il doit passer par la secrétaire.
- **Options possibles :** **A** statu quo (exactement 1 pupitre) / **B** autoriser N pupitres **tant qu'ils sont tous dirigés par lui**, toujours en visibilité `interne` / **C** autoriser B sans changer la visibilité.
- **Recommandation :** **A** pour la première livraison (règle simple, testable, cohérente avec §12.1) ; **B** si le bureau juge la friction réelle en usage.

#### Question 4 : Suppression par un chef — événements à venir seulement ?

- **Contexte :** Q-A4 décide que le chef **peut supprimer** un événement mono-pupitre de son pupitre.
- **Ambiguïté :** la règle s'applique-t-elle aux **événements passés** (et à leurs réponses) ou **uniquement aux événements à venir** ?
- **Options possibles :** **A** aucune restriction temporelle / **B** suppression limitée aux événements **dont la date n'est pas dépassée** / **C** suppression possible sur les événements à venir, **annulation** (`cancelled_at`) seule sur les événements passés.
- **Recommandation :** **C** : c'est cohérent avec la conservation des réponses (§12.2) et évite qu'un chef efface l'historique de présence d'une répétition passée. Tant que la question est ouverte, le plan **n'ajoute aucune restriction temporelle** (option A par défaut, donc l'état le plus permissif, à réviser).

## 2026-11-25 — Chargement ciblé de l'espace privé (plan §10, contrat §7.11)

**Contexte.** Le client demande de supprimer `buildMemberSnapshot` et les réponses « instantané complet » au profit de **lectures serveur ciblées par page** (`src/lib/server/member/queries/`), avec des DTO ne contenant que les champs utiles, en conservant les guards serveur, `withUserContext(..., profileId)` et le RLS `app.profile_id`. Le plan §10 (étapes 58 à 73) et le contrat §3.1, §7.11, §7.12 et §11.1 portent ce chantier. **Aucune évolution de schéma, aucune migration, aucun nouveau package.**

**État vérifié (lecture seule) :**

- `src/lib/server/member/snapshot.ts` construit 10 sections et renvoie `MemberSnapshot` ; `GET /api/member` renvoie cet instantané complet.
- `src/routes/dashboard/+layout.server.ts` charge **toutes** les sections pour `/dashboard/admin` et pour toute route inconnue.
- `snapshot.ts` lit `profiles`, `profile_pupitres` et `event_responses` **sans filtre** (lignes 145, 183, 329).
- L'annuaire **fabrique** des valeurs (`email: ''`, `role: 'member'`, `accountStatus: 'active'`, `joinedAt: ''`, lignes 256-275), ce que §12.3 et §12.7 interdisent (« aucune valeur inventée »).

### Question 1 : `isChef` d'un autre profil — affichage des chefs et édition

- **Réf.** : Q-2026-11-25-01.
- **Contexte :** `isChef` n'est aujourd'hui pas limité au profil courant. `src/lib/member/services/members.ts` s'en sert pour `activeChefs` (espace pupitre) et `AdminMembersPage` pour éditer les pupitres. Le DTO cible ne doit exposer `isChef` que là où l'écran l'utilise.
- **Ambiguïté ou conflit :** §12.3 et Q-A5 déclarent `isChef` **strictement interne** et interdisent explicitement `/dashboard/pupitre/membres`, page qui affiche pourtant les chefs. Retirer `isChef` d'autrui **viderait** ces listes : ce serait une modification d'interface, contraire à la consigne « UI strictement inchangée ».
- **Options possibles :** **A** conserver la projection actuelle, mais **uniquement** par `getPupitrePage` et `listAdminMembersPage`, jamais dans l'annuaire, l'agenda ou les notifications (comportement retenu par défaut par le plan §10) / **B** retirer totalement `isChef` d'autrui et le remplacer par une donnée dédiée `pupitreChefs` (liste de noms), ce qui exige de modifier `services/members.ts` **et** l'affichage / **C** réserver `isChef` aux rôles `secretaire`/`admin` et retirer la liste des chefs de l'espace pupitre.
- **Décision Chef (2026-11-25) : A** — conservation de la projection actuelle sans modification d'écran ; `isChef` n'apparaît que dans `getPupitrePage` (liste des chefs du pupitre) et `listAdminMembersPage` (édition des pupitres), jamais dans l'annuaire, l'agenda, le détail d'événement ou les notifications. Aucune donnée nominative supplémentaire n'est exposée.

### Question 2 : droits d'écriture sur `tests/**`

- **Réf.** : Q-2026-11-25-02.
- **Contexte :** l'étape 73 prévoit `tests/member-queries.test.ts` (clés des DTO, comptage de requêtes, refus de rôle). `tests/i18n.test.ts` et `tests/invitation.test.ts` existent mais sont **vides** (0 octet).
- **Ambiguïté ou conflit :** la répartition des rôles ne dit pas explicitement qui écrit dans `tests/**`. `AGENTS.md` §3 réserve `equipe/TESTS.md` et `equipe/essais/` au Testeur, sans nommer `tests/**`. L'étape 73 reste donc **planifiée mais non attribuable**.
- **Options possibles :** **A** Testeur (cohérent avec `equipe/TESTS.md`) / **B** dev-backend (les fonctions testées sont les siennes) / **C** dev-frontend (les DTO et le store sont les siens).
- **Décision Chef (2026-11-25) : A** — attribution au Testeur conformément à `equipe/TESTS.md` ; relecture du code testé par le Backend. La décision est consignée pour le démarrage de l'étape 73 ; aucune autre étape n'en dépend.

### Question 3 : tests vides existants (`i18n`, `invitation`)

- **Réf.** : Q-2026-11-25-03.
- **Contexte :** `tests/i18n.test.ts` doit couvrir la **parité des clés** des dictionnaires typés `fr`/`en`/`br` (pas `svelte-i18n`), et `tests/invitation.test.ts` le parcours d'invitation (jeton 1 h, usage unique, adresse concordante, révocation), conformément aux étapes 45 et 57.
- **Ambiguïté ou conflit :** ces deux fichiers ne relèvent pas du chantier « chargement ciblé ». Les remplir « au passage » élargirait le périmètre sans validation.
- **Options possibles :** **A** les traiter dans une étape dédiée après l'étape 73 / **B** les intégrer aux étapes 45 et 57 existantes / **C** les laisser ouverts.
- **Décision Chef (2026-11-25) : B** — intégrer le test de parité des clés dictionnaires (`fr`/`en`/`br`) aux étape 45 (déjà en cours) et le test parcours d'invitation à l'étape 57, sans toucher au chantier « chargement ciblé » 58 à 73. Ne pas les remplir pendant les étapes 58 à 73.

### Point documentaire — `AGENTS.md` corrigé

`AGENTS.md` §2 nomme désormais `set_config('app.profile_id', '...', true)` et déclare le contexte conforme à Q-A9. L'écart de gouvernance C9 du plan §8 est donc **levé côté client** ; il reste à en tenir compte à l'étape 57 (le test `grep` sur `app.current_user_id` doit désormais être **vert** hors commentaire).

### Point documentaire — `svelte-i18n` hors de la pile déclarée

`AGENTS.md` §0 ne cite plus `svelte-i18n` dans la pile frontend (SvelteKit 5 + Tailwind), alors que le plan §7.1 le conserve comme dépendance inerte et que `docs/questions.md` (2026-11-21) actait sa conservation. **Aucune étape du chantier 2026-11-25 ne touche à ce paquet.** Le retrait du `package.json` relèverait d'une décision du mainteneur et du client (audit de dépendance), pas d'une conséquence automatique de la formulation d'`AGENTS.md` : ne pas l'installer, ne pas le retirer sans arbitrage.

---

## 2026-11-30 — Audit statique client (`equipe/AUDIT_REPORT_client.md`)

**Contexte.** Audit statique complet du code (constats A-01 à A-38 et D-01 à D-09, verdict global **REFUSÉ pour une mise en production V1 en l'état** ; plan d'action par horizon « immédiat / moyen terme / long terme »). Précision client Q-2026-11-30-01 reçue : `wrangler.local.jsonc` = tests locaux avec bindings R2 actifs (fonctionnel en local) ; `wrangler.jsonc` = versionné sur git / production Cloudflare, **sans R2 activé** (R2 non activé sur le site Cloudflare). L'écart de noms de bindings (`R2_PUBLIC`/`R2_PRIVATE` attendus par le code vs `PUBLIC_STORAGE`/`PRIVATE_FILES` dans la config) doit être résolu dans CHAQUE fichier selon son usage. Conséquence produit : les parcours R2 (étapes 40/41/42/49, uploads documents/photos/avatar) sont livrables et testables en local/test mais **indisponibles en production jusqu'à activation de R2 sur le compte Cloudflare** — à présenter comme point de contrôle client (déployer sans R2 ou attendre l'activation). **NE PAS DÉCIDER** à la place du client : laisser la question « déploiement V1 avec ou sans R2 activé en production » ouverte ci-dessous.

### Q1 2026-11-30 — Visibilité événement créé par un chef (D-04)

- **Contexte :** `docs/brief.md` §2 bis indique : « Un chef crée un événement `pupitre` ciblé sur son pupitre ». Les décisions Q-A1/Q-A2 (2026-11-20), reprises dans `equipe/CONTRAT_API.md` §9.8, §11.2, §12.1, imposent **`interne` avec exactement 1 pupitre dirigé** et précisent que l'ancienne règle `pupitre` est abandonnée. Le formulaire client suit `interne` ; `normalizeInput()` efface les cibles si visibilité ≠ `pupitre` — le flux est incompatible avec la règle serveur.
- **Ambiguïté ou conflit :** Deux sources produit courant se contredisent : le brief (source produit) vs les décisions Q-A1/Q-A2 + contrat (source technique validée par le client le 2026-11-20).
- **Options possibles :** **A** Corriger `brief.md` §2 bis → `interne` (aligner sur décisions Q-A1/Q-A2 déjà validées) / **B** Revenir à `pupitre` pour le chef (invalider Q-A2) / **C** Arbitrage client explicite sur la règle voulue.
- **Recommandation architecte :** **A** — les décisions Q-A1/Q-A2 ont été validées par le client le 2026-11-20 et sont appliquées en base + backend + contrat. Le brief doit être aligné pour cohérence documentaire.
- **Impact :** Si **A** : mise à jour `brief.md` §2 bis, alignement formulaire (déjà `interne`), suppression branche `pupitre` dans `normalizeInput`. Si **B** : migration + code + contrat à revoir (régression Q-A2).
  REPONSE CLIENT : Recommandation **A** On retient donc la règle suivante : un chef de pupitre crée un événement avec la visibilité interne et cible exactement un pupitre qu’il dirige.
Le brief.md devra être corrigé pour s’aligner sur les décisions déjà validées dans Q-A1 et Q-A2, ainsi que sur le contrat API. On ne revient pas sur la règle pupitre.

### Q2 2026-11-30 — TTL d'invitation 1 h vs 7 j (A-33, D-05)

- **Contexte :** Le brief §3 exige un lien valable **une heure**. L'implémentation (`commands.ts` `invitation.create`/`resend`, `invitations.ts` `validateInvitationToken`, `AdminInvitationsPage.svelte`) utilise **7 jours** (168× le contrat). Des jetons ont déjà été émis sur la branche `test` avec expiration 7 jours.
- **Ambiguïté ou conflit :** Règle produit (brief) vs implémentation effective. Traitement des jetons déjà émis sur `test`.
- **Options possibles :** **A** Aligner à 1 h (création, relance, validation, libellés) + **invalider** les jetons existants sur `test` (nettoyage) / **B** Aligner à 1 h + **laisser expirer** les jetons 7 j existants (pas de nettoyage) / **C** Migrer les jetons existants (recalculer `expires_at` = `created_at` + 1 h) — complexe, risqué.
- **Recommandation architecte :** **A** — cohérence brief + sécurité (fenêtre d'exposition minimale). Nettoyage `test` trivial (suppression lignes `expires_at > now() + 1h`).
- **Impact :** Migration additive si colonnes `expires_at` modifiées en masse ; sinon simple correction code + nettoyage données `test`.
REPONSE CLIENT : Recommandation architecte :** **A** Validité des invitations : 1 heure.
Application de cette durée à la création, au renvoi et à la validation.
Correction des libellés dans l'interface.
Invalidation des anciens jetons encore valides sur la branche test.
### Q3 2026-11-30 — Périmètre V1 : uploads R2 + OneSignal + suppression compte (A-04, A-05, A-06)

- **Contexte :** Le brief rend obligatoires : partitions PDF (uploads R2), albums photos (uploads R2 + conversion WebP), notifications push OneSignal, parcours suppression de compte. Le code ne fournit que des **simulations** (A-04, A-05, A-06 = REFUSÉ par l'audit).
- **Ambiguïté ou conflit :** Livrer réellement les fonctionnalités (étapes 77–81 du plan) ou retirer proprement les écrans correspondants (liens, boutons, pages) pour une V1 réduite.
- **Options possibles :** **A** Livrer vraiment : uploads R2 documents/photos/avatar (étapes 77–79), OneSignal réel (étape 80), suppression compte complète (étape 81) — **exigé par le brief** / **B** Retirer proprement : supprimer boutons « Déposer », « Envoyer notification », « Supprimer mon compte » ; masquer pages correspondantes ; documenter comme « V2 » / **C** Livrer partiel (ex. uploads seulement) + documenter le reste comme non livré.
- **Recommandation architecte :** **A** — le brief est le contrat produit ; « simulation » n'est pas une livraison. Les étapes 77–81 du plan sont dimensionnées pour cela.
- **Impact :** Nécessite bindings R2 actifs en local/test (`wrangler.local.jsonc`), secrets OneSignal serveur, migrations `account_deletion_requests` (existante) + traitement admin.
REPONSE CLIENT : Recommandation architecte :** **A**
### Q4 2026-11-30 — Déploiement V1 avec ou sans R2 activé en production (A-12, D-08, Q-2026-11-30-01)

- **Contexte :** Décision client reçue : `wrangler.local.jsonc` = local/test avec bindings R2 **actifs** ; `wrangler.jsonc` (git/production) = bindings déclarés **sans R2 activé** sur le compte Cloudflare. Les noms de bindings attendus par le code sont `R2_PUBLIC` / `R2_PRIVATE` (alignés dans les deux fichiers). Les parcours R2 (uploads documents, photos, avatar, quota) sont **testables en local/test** mais **indisponibles en production** tant que R2 n'est pas activé sur le compte Cloudflare.
- **Ambiguïté ou conflit :** Déployer la V1 **sans** R2 production (parcours R2 inopérants en prod, mais testés en local/test) ou **attendre** l'activation R2 production avant déploiement V1.
- **Options possibles :** **A** Déployer V1 sans R2 production (point de contrôle client : « R2 non activé en prod, parcours upload indisponibles ») / **B** Attendre activation R2 production / **C** Activer R2 production maintenant (action Cloudflare).
- **Recommandation architecte :** **Ouverte** — **NE PAS DÉCIDER**. Point de contrôle client obligatoire. Présenter les deux options avec conséquences : A = V1 livrable plus tôt, mais uploads/documents/photos/avatar ne fonctionnent pas en prod ; B/C = délai selon Cloudflare, mais V1 complète.
- **Impact :** Si **A** : documentation release note « R2 non activé en production — uploads testés en local/test uniquement » ; monitoring quota inutile en prod. Si **B/C** : attendre action Cloudflare.
REPONSE CLIENT : Utilisation de R2 uniquement pour le local, et R2 production ne sera actif uniquement quand il sera activé, c'est a dire lors du deploiement en production finale.
La règle retenue est donc :
- Local : R2 actif et utilisé pour développer et tester les fonctionnalités.
- Production avant la livraison finale : R2 non activé.
- Déploiement final : activation et configuration de R2 sur Cloudflare, puis vérification des uploads en production.
- Objectif : ne pas considérer la V1 comme entièrement livrée tant que R2 n'est pas opérationnel en production.
Cela évite de confondre les tests locaux avec la disponibilité réelle en production.
### Q5 2026-11-30 — Contrainte unique partielle « un chef par pupitre » (A-17)

- **Contexte :** Le brief exige « au plus un chef par pupitre ». Le schéma a une unicité `(profile_id, pupitre_id)` mais **pas** d'index unique partiel sur `pupitre_id WHERE is_chef = true`. Des doublons sont possibles sur `test`.
- **Ambiguïté ou conflit :** Migration additive après détection/résolution des doublons existants.
- **Options possibles :** **A** Nettoyer doublons sur `test` (requête `GROUP BY pupitre_id HAVING count(*) FILTER (WHERE is_chef) > 1`) + créer index unique partiel / **B** Créer l'index seulement (échec immédiat si doublons) / **C** Reporter à post-V1.
- **Recommandation architecte :** **A** — préalable nettoyage obligatoire pour que la migration passe. Migration additive `0009_unique_chef_per_pupitre`.
- **Impact :** Une migration additive, applicable sur `test` après nettoyage, avant `production`.
REPONSE CLIENT :Recommandation architecte :** **A** On retient un seul chef par pupitre, avec une garantie au niveau PostgreSQL :
- Nettoyage des éventuels doublons sur la branche test.
- Ajout d'un index unique partiel sur pupitre_id pour les lignes où is_chef = true.
- La base empêchera ainsi toute attribution d'un deuxième chef au même pupitre.
### Q6 2026-11-30 — Singleton `storage_usage` (A-18)

- **Contexte :** La table `storage_usage` a un identifiant UUID généré, sans contrainte singleton. Les fonctions de quota (`0008`) verrouillent une ligne avec `ORDER BY updated_at LIMIT 1` ; les lecteurs admin décrivent/consomment cette table comme une ligne globale unique.
- **Ambiguïté ou conflit :** Plusieurs lignes feraient diverger compteurs/réservations et le quota global de 8 Go.
- **Options possibles :** **A** Clé constante (`'00000000-0000-0000-0000-000000000001'::uuid`) + contrainte `CHECK (id = ...)` / **B** Contrainte `UNIQUE` sur une colonne technique / **C** Reporter.
- **Recommandation architecte :** **A** — clé constante explicite, intention claire. Migration additive `0010_storage_usage_singleton` + migration données existantes vers clé unique **avant** activation upload (étape 77).
- **Impact :** Migration additive, données `test` migrées vers singleton.
REPONSE CLIENT : On retient une seule ligne globale dans storage_usage :
- UUID constant : 00000000-0000-0000-0000-000000000001.
- Contrainte CHECK pour empêcher un autre identifiant.
- Migration des données existantes sur test.
- Migration additive 0010_storage_usage_singleton.
Le quota global de 8 Go reposera ainsi sur un compteur unique.
### Q7 2026-11-30 — Suppression événement par chef — cascade réponses (SEC-RLS-M03, Question 4 2026-11-20)

- **Contexte :** Q-A4 autorise le chef à supprimer un événement mono-pupitre de son pupitre. La FK `event_responses.event_id` est en `ON DELETE CASCADE` : la suppression détruit **irréversiblement** toutes les réponses associées. §12.2 ne prévoit l'anonymisation des réponses (`profile_id = NULL`) qu'à la suppression de compte, jamais à la suppression d'événement.
- **Ambiguïté ou conflit :** Perte irréversible d'historique de présence vs restriction métier.
- **Options possibles :** **A** Aucune restriction (perte acceptée, documentée) / **B** Interdire suppression événements passés (ou porteurs de réponses) / **C** Suppression autorisée événements à venir **sans réponses** ; événements passés ou avec réponses → annulation (`cancelled_at`) seulement.
- **Recommandation architecte :** **C** — cohérent avec conservation réponses (§12.2) et évite qu'un chef efface l'historique d'une répétition passée. Implémentation : dans `events_delete`, ajouter `AND NOT EXISTS (SELECT 1 FROM event_responses r WHERE r.event_id = id)` ou vérifier date + réponses.
- **Impact :** Migration additive sur `events_delete` (fonction SECURITY DEFINER) ou garde applicative + policy.

REPONSE CLIENT : je souhaites pas conserver l'historique des événements : lorsqu'un événement est supprimé, ses réponses (présences et absences) peuvent donc être supprimées définitivement avec lui.
Concrètement :
- Suppression d'un événement : suppression définitive.
- Suppression en cascade des réponses associées (ON DELETE CASCADE).
- Pas de mécanisme d'annulation (cancelled_at) ni d'archivage pour conserver les événements passés.
ils restent modifiables par leurs créateurs, mais leur visibilité actuelle est conservée et ne peut pas être changée. Cela évite de casser les données existantes tout en appliquant la nouvelle règle aux futurs événements.
### Q8 2026-11-30 — Événements `pupitre` existants modifiables par leur chef (Question 1 2026-11-20)

- **Contexte :** 4 événements `pupitre` créés par des chefs sur `test`. Q-A2 interdit désormais la visibilité `pupitre` à un chef.
- **Ambiguïté :** Ces 4 événements restent-ils modifiables (renommage, date, description) **sans changer la visibilité** ?
- **Options possibles :** **A** Non modifiables (seul secrétaire/admin) / **B** Modifiables **sans changer la visibilité** (`OLD.visibility` figée) / **C** Campagne données → passer en `interne`.
- **Recommandation architecte :** **B** (si client confirme) — préserve la capacité de correction sans élargir les droits. Migration ne réécrit pas les données.
- **Impact :** `WITH CHECK` sur `events_update` : `visibility = OLD.visibility` pour ces cas.
REPONSE CLIENT : Les quatre événements existants conservent leur visibilité pupitre :
- Leurs créateurs peuvent toujours les modifier.
- La visibilité existante est conservée (OLD.visibility).
- Ils ne peuvent pas changer cette visibilité.
- La nouvelle règle s'applique aux événements créés après la correction.
### Q9 2026-11-30 — `can_view_event` branche `created_by` (Question 2 2026-11-20)

- **Contexte :** Q-A1 ne touche qu'à la gestion. La lecture `app.can_view_event()` conserve `OR e.created_by = app.current_profile_id()`.
- **Ambiguïté :** Un chef qui a créé un événement qu'il ne gère plus doit-il le lire ?
- **Options possibles :** **A** Conserver (aucun changement) / **B** Aligner sur visibilité seule.
- **Recommandation architecte :** **A** — ne pas masquer un événement créé par l'utilisateur lui-même. Décision explicite, documentée.
- **Impact :** Aucun changement code/base ; seulement confirmation client.
REPONSE CLIENT : Le créateur conserve le droit de consulter son événement, même s'il ne dirige plus le pupitre concerné. 
La règle e.created_by = app.current_profile_id() est donc conservée dans app.can_view_event().
### Q10 2026-11-30 — Chef multi-pupitres + événement multi-pupitres (Question 3 2026-11-20)

- **Contexte :** Q-A2 impose exactement 1 pupitre à un chef, même s'il en dirige plusieurs.
- **Ambiguïté :** Un chef bi-pupitre doit-il pouvoir créer un événement ciblant ses deux pupitres ?
- **Options possibles :** **A** Statu quo (exactement 1) / **B** Autoriser N pupitres dirigés par lui (toujours `interne`) / **C** B sans changer visibilité.
- **Recommandation architecte :** **A** — règle simple, testable, cohérente V1. **B** si friction réelle en usage.
- **Impact :** Aucun changement si A ; migration + code + contrat si B.
REPONSE CLIENT :Recommandation architecte :** **A** Un événement concerne exactement un seul pupitre.
- Le chef choisit un pupitre qu'il dirige.
- Pour organiser un événement concernant plusieurs pupitres, il faut créer plusieurs événements.
- Les règles de visibilité et de gestion restent simples et cohérentes
### Q11 2026-11-30 — Source données publiques unique (A-09)

- **Contexte :** `src/lib/data/agenda.ts` et `articles.ts` sont des tableaux statiques « provisoires » non reliés à Neon. Le brief exige agenda public (événements `public`) et actualités publiées.
- **Ambiguïté :** Implémenter source unique Neon (`visibility = 'public'` / `is_published = true`) ou valider phase éditoriale statique.
- **Options possibles :** **A** Neon seulement (cohérence admin → public) / **B** Statique provisoire validée / **C** Hybride (fallback statique si Neon vide).
- **Recommandation architecte :** **A** — même contenu édité visible publiquement, seules données publiques rendues. Données statiques retirées ou basculées en fallback.
- **Impact :** Loaders publics alignés ; modifications admin → visible publiquement sans redéploiement.
REPONSE CLIENT : Recommandation architecte :** **A** Neon sera la source unique des données publiques :
- Agenda : événements avec visibility = 'public'.
- Articles : articles avec is_published = true.
- Pas de données statiques de secours ni de doublons dans le code.
### Q12 2026-11-30 — Page `/media` vide (A-10)

- **Contexte :** Route publique `/media` existe, page Svelte vide (0 octet), loader retourne `{}`.
- **Ambiguïté :** Implémenter galerie publique (albums publiés + médias publics R2) ou retirer lien + route temporairement.
- **Options possibles :** **A** Implémenter (si R2 livré, étapes 78/84) / **B** Retirer lien nav + route 404 temporaire.
- **Recommandation architecte :** **A** (si uploads R2 livrés) — cohérence brief (albums photo publics). Sinon **B** en attendant.
- **Impact :** Si A : loaders + composants + R2 publics. Si B : suppression route + lien nav.
REPONSE CLIENT : La page /media sera une véritable galerie publique :
- Développement et tests avec R2 en local.
- Stockage des photos et médias publics dans le bucket R2 public.
- Galerie alimentée par les médias disponibles.
- Activation de R2 en production uniquement lors du déploiement final.
### Q13 2026-11-30 — TLS `rejectUnauthorized: false` (A-07)

- **Contexte :** `src/lib/db/index.ts` et `db-admin.ts` : `ssl: { rejectUnauthorized: false }`. Canal chiffré mais certificat non vérifié. Hyperdrive/Neon peuvent imposer un comportement spécifique.
- **Ambiguïté :** Comportement Hyperdrive (termination TLS Cloudflare) vs connexion directe Neon local.
- **Options possibles :** **A** `rejectUnauthorized: true` (ou CA explicite) en local + documenter chemin Hyperdrive séparément / **B** Maintenir `false` si Hyperdrive l'impose (à vérifier).
- **Recommandation architecte :** **A** — sécurité par défaut. Documenter dans `docs/database.md` §1 : local = vérification CA ; Cloudflare = terminaison TLS par Hyperdrive (de confiance).
- **Impact :** Code local corrigé ; documentation matrice environnements.
REPONSE CLIENT : La vérification TLS sera activée :
- rejectUnauthorized: true par défaut.
- En local, utiliser une CA explicite si nécessaire.
- Documenter séparément le fonctionnement de Cloudflare Hyperdrive.
- Ne pas désactiver la vérification des certificats sans justification technique démontrée.
### Q14 2026-11-30 — Clôture RSVP après minuit — `TODAY` figé (A-22)

- **Contexte :** `src/lib/member/clock.ts` : `TODAY` calculé une fois à l'import ; `isLocked()` compare à cette constante. Aussi importé côté serveur (`commands.ts` validation réponse). Au passage de minuit Paris, l'interface et la validation serveur peuvent appliquer la veille jusqu'au rechargement du module.
- **Ambiguïté :** Faire respecter la clôture par PostgreSQL (fonction SQL) en plus de l'applicatif ?
- **Options possibles :** **A** `parisToday()` calculé **à chaque appel** (côté client + serveur) + fonction SQL `app.today_paris()` pour validation base / **B** Contrainte SQL `CHECK` sur `event_responses` (complexe, heure non stockée) / **C** Laisser applicatif seulement (risque connu).
- **Recommandation architecte :** **A** — défense en profondeur : applicatif (chaque décision) + base (fonction SQL utilisée par policies/guards). `TODAY` supprimé.
- **Impact :** `clock.ts` corrigé ; `commands.ts` validation réponse utilise `parisToday()` ; policies RLS utilisent `app.today_paris()`.
REPONSE CLIENT : La gestion des dates utilisera le fuseau horaire Europe/Paris :
- Recalcul de la date à chaque appel côté client et serveur.
- Création d'une fonction SQL app.today_paris().
- Utilisation de cette fonction pour les règles RLS et les contrôles côté base de données.
- Plus de date TODAY figée au chargement de l'application.
### Q15 2026-11-30 — Limite corps JSON/multipart (A-35)

- **Contexte :** `POST /api/member/action` parse JSON sans limite ; formulaire contact `request.formData()` sans plafond. Limite Cloudflare possible mais non démontrée.
- **Ambiguïté :** Borne applicative explicite.
- **Options possibles :** **A** 1 Mo JSON / 500 Ko formulaire (refus précoce `413` / `payload_too_large`) / **B** Aligner sur limite Cloudflare seule (non documentée dans le code).
- **Recommandation architecte :** **A** — défense en profondeur. Lecture streaming avec compteur octets.
- **Impact :** Handler `api/member/action` + action contact modifiés.
REPONSE CLIENT : Recommandation architecte :** **A**
Des limites applicatives seront mises en place :
- JSON : maximum 1 Mo.
- Formulaires multipart : maximum 500 Ko.
- Dépassement : HTTP 413 payload_too_large.
- Les fichiers destinés à R2 disposeront d'un mécanisme d'envoi adapté, indépendant de ces limites générales.
### Q16 2026-11-30 — Origine invitation depuis `url.origin` (A-16)

- **Contexte :** `commands.ts` `buildInvitationUrl` utilise `url.origin` (requête) pour fabriquer le lien d'invitation. Risque `Host` non fiable.
- **Ambiguïté :** URL canonique serveur vs origine requête.
- **Options possibles :** **A** `BETTER_AUTH_URL` (variable serveur canonique) / **B** Liste blanche origines autorisées.
- **Recommandation architecte :** **A** — simplicité, une seule source de vérité. `url.origin` plus jamais transmis au service métier.
- **Impact :** `api/member/action/+server.ts` ne transmet plus l'origine ; `buildInvitationUrl` lit `BETTER_AUTH_URL`.
REPONSE CLIENT : Recommandation architecte :** **A**  Les liens d'invitation seront construits à partir de BETTER_AUTH_URL configuré côté serveur.
- URL locale pour le développement.
- URL dédiée pour l'environnement Preview.
- URL officielle pour la production.
- Ne plus utiliser directement url.origin pour générer les invitations.
### Q17 2026-11-30 — Échappement HTML noms dans e-mails (A-15)

- **Contexte :** `src/lib/server/auth.ts` `sendResetPassword`, `sendVerificationEmail` : `user.name` interpolé brut dans HTML.
- **Ambiguïté :** Injection balisage dans e-mail (pas XSS navigateur démontrée).
- **Options possibles :** **A** `escapeHtml(user.name)` systématique / **B** Template engine avec auto-échappement.
- **Recommandation architecte :** **A** — minimal, sans dépendance. URL Better Auth validée/échappée aussi.
- **Impact :** Deux fonctions `auth.ts` corrigées.
REPONSE CLIENT : Recommandation architecte :** **A** Tous les noms d'utilisateurs injectés dans les e-mails HTML seront systématiquement échappés avec escapeHtml(user.name).
Cela évite qu'un contenu HTML ou JavaScript malveillant soit interprété dans les e-mails.
### Q18 2026-11-30 — `isChef` dans RLS `profile_pupitres_select` (SEC-RLS-F06)

- **Contexte :** Q-A5 retire `is_chef` de `app.member_directory` (façade). La policy `profile_pupitres_select` autorise tout membre actif à lire toutes les lignes `profile_pupitres`, `is_chef` compris.
- **Ambiguïté :** Accepter que `isChef` reste lisible au niveau SQL par tout membre (risque faible, Q-A6 accepté) ou durcir via fonction SECURITY DEFINER.
- **Options possibles :** **A** Fonction `app.is_chef_of(p_pupitre_id)` SECURITY DEFINER + restreindre `profile_pupitres_select` à `(pupitre_id, profile_id)` pour membres / **B** Documenter limite acceptée (hors `0006`).
- **Recommandation architecte :** **A** — défense en profondeur cohérente avec « `isChef` strictement interne ». Migration additive hors `0006`.
- **Impact :** Nouvelle fonction + policy modifiée ; `is_chef` plus jamais lu directement par membres.
REPONSE CLIENT :Recommandation architecte :** **A**
La politique RLS profile_pupitres_select sera corrigée :
- Création de app.is_chef_of(p_pupitre_id) avec SECURITY DEFINER.
- Restriction de la lecture aux associations de profils et pupitres autorisées.
- Un chef ne pourra plus consulter inutilement les associations concernant d'autres pupitres.
---

*Fin des questions — `docs/questions.md`*
