-- Migration 0012 : seed des données publiques initiales (agenda + articles).
--
-- Cette migration insère les événements et articles actuellement présents dans
-- `src/lib/data/agenda.ts` et `src/lib/data/articles.ts` (données provisoires
-- reprises du site officiel) dans les tables Neon, afin que les pages publiques
-- aient du contenu après suppression des fichiers statiques (Q11, A-09).
--
-- Événements : `visibility = 'public'`, `state = 'actif'` selon la date.
-- Articles : `is_published = true`, auteur = premier profil admin/secretaire trouvé.
--
-- Migration strictement additive : `0000`–`0011` non modifiées, `production`
-- non contactée. Appliquée sur Neon `test` uniquement.

DO $$
DECLARE
    v_admin_id uuid;
    v_pupitre_ids uuid[];
BEGIN
    -- Trouver un profil admin/secretaire pour être auteur des articles
    SELECT id INTO v_admin_id
    FROM public.profiles
    WHERE role IN ('admin', 'secretaire')
      AND account_status = 'active'
    ORDER BY created_at
    LIMIT 1;

    IF v_admin_id IS NULL THEN
        RAISE EXCEPTION 'Aucun profil admin/secretaire actif trouvé pour seeder les articles.';
    END IF;

    -- Récupérer les IDs des pupitres pour les événements (si nécessaire)
    SELECT array_agg(id) INTO v_pupitre_ids FROM public.pupitres;

    -- ============================================================
    -- ÉVÉNEMENTS PUBLICS (depuis src/lib/data/agenda.ts)
    -- ============================================================
    -- On insère uniquement les événements à venir (date >= aujourd'hui)
    -- ou on insère tout et on laisse la vue filtrer.
    -- Ici on insère tous les événements de l'agenda seed avec visibility='public'.

    INSERT INTO public.events (
        title, description, event_date, event_type, visibility, location, is_poll, created_by
    ) VALUES
    -- Passeurs des lumières 2026-12-12
    (
        'Passeurs des lumières',
        NULL,
        '2026-12-12'::date,
        'sortie'::public.event_type,
        'public'::public.event_visibility,
        'Quimper',
        false,
        v_admin_id
    ),
    -- Derrière les remparts 2026-08-06
    (
        'Derrière les remparts – jeudi du jardin de l''évêché',
        NULL,
        '2026-08-06'::date,
        'concert'::public.event_type,
        'public'::public.event_visibility,
        'Quimper',
        false,
        v_admin_id
    ),
    -- Derrière les remparts 2026-07-30
    (
        'Derrière les remparts – jeudi du jardin de l''évêché',
        NULL,
        '2026-07-30'::date,
        'concert'::public.event_type,
        'public'::public.event_visibility,
        'Quimper',
        false,
        v_admin_id
    ),
    -- Défilé du festival de Cornouaille 2026-07-26
    (
        'Défilé du festival de Cornouaille',
        NULL,
        '2026-07-26'::date,
        'festival'::public.event_type,
        'public'::public.event_visibility,
        'Quimper',
        false,
        v_admin_id
    ),
    -- Aubade musicale 2026-07-24
    (
        'Aubade musicale en soirée',
        NULL,
        '2026-07-24'::date,
        'concert'::public.event_type,
        'public'::public.event_visibility,
        'Quimper',
        false,
        v_admin_id
    ),
    -- Concours d'été 2026-07-11
    (
        'Concours d''été 4e catégorie',
        NULL,
        '2026-07-11'::date,
        'concours'::public.event_type,
        'public'::public.event_visibility,
        'Saint-Malo',
        false,
        v_admin_id
    ),
    -- Mondial Pupilles 2026-05-17
    (
        'Participation au Mondial Pupilles',
        NULL,
        '2026-05-17'::date,
        'sortie'::public.event_type,
        'public'::public.event_visibility,
        'Plomelin',
        false,
        v_admin_id
    ),
    -- Gouel Sonerion 2026-05-16
    (
        'Gouel Sonerion Penn Ar Bed',
        NULL,
        '2026-05-16'::date,
        'sortie'::public.event_type,
        'public'::public.event_visibility,
        'Jardin de l''évêché, Quimper',
        false,
        v_admin_id
    ),
    -- Concours Vannes 2026-02-15
    (
        'Concours 4e catégorie',
        NULL,
        '2026-02-15'::date,
        'concours'::public.event_type,
        'public'::public.event_visibility,
        'Vannes',
        false,
        v_admin_id
    ),
    -- Passeurs des lumières 2025-12-13
    (
        'Passeurs des lumières',
        NULL,
        '2025-12-13'::date,
        'sortie'::public.event_type,
        'public'::public.event_visibility,
        'Quimper',
        false,
        v_admin_id
    ),
    -- Inauguration salle 2025-10-19
    (
        'Inauguration de la nouvelle salle',
        NULL,
        '2025-10-19'::date,
        'sortie'::public.event_type,
        'public'::public.event_visibility,
        'Quimper',
        false,
        v_admin_id
    )
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- ARTICLES PUBLIÉS (depuis src/lib/data/articles.ts)
    -- ============================================================
    -- On insère les 5 articles avec is_published = true

    INSERT INTO public.articles (
        title, slug, excerpt, content, is_published, published_at, author_id
    ) VALUES
    -- Retour sur le championnat des bagadoù
    (
        'Retour sur le championnat des bagadoù',
        'retour-championnat-bagadou-2026',
        'Une saison régulière conclue à la quatrième place en première catégorie. Merci aux sonneurs, aux batteurs et au public venu nombreux.',
        '# Une saison de travail

Le rideau est tombé sur le championnat des bagadoù. Après plusieurs mois de répétitions, le Bagad Penhars termine la saison à la quatrième place de la première catégorie, avec une suite particulièrement applaudie par le public.

Ce résultat récompense un travail collectif mené depuis la rentrée : mise en place des pupitres, choix du répertoire, répétitions supplémentaires et préparation des déplacements. Les plus jeunes ont pris une part active à l''aventure.

## Merci à celles et ceux qui ont œuvré

Le bureau remercie les sonneurs, les batteurs, les encadrants et les bénévoles qui ont accompagné le groupe tout au long de l''année. Merci également au public venu nombreux soutenir le bagad.

Les répétitions reprennent dès la semaine prochaine. Le programme de la prochaine saison sera présenté aux membres lors de l''assemblée de décembre.',
        true,
        '2026-11-08 12:00:00+00'::timestamptz,
        v_admin_id
    ),
    -- Un fest-noz pour clore la saison
    (
        'Un fest-noz pour clore la saison',
        'fest-noz-fin-de-saison-2026',
        'Plus de trois cents danseurs ont répondu présent pour fêter la fin de saison avec le bagad et ses invités.',
        '# La fête avant tout

Le fest-noz de fin de saison a rassemblé plus de trois cents danseurs. Le bagad a ouvert la soirée avant de laisser la scène aux couples de sonneurs invités et aux groupes de chants.

Les danseurs ont enchaîné gavottes, plinn et cercle circassien jusque tard dans la nuit, dans une salle transformée pour l''occasion.

## Une organisation collective

L''événement a mobilisé une trentaine de bénévoles pour l''accueil, la buvette et le rangement. Le bureau remercie chaleureusement toutes les personnes qui ont donné de leur temps.

Les bénéfices de la soirée contribueront au financement des déplacements et des cours de la prochaine saison.',
        true,
        '2026-10-25 12:00:00+00'::timestamptz,
        v_admin_id
    ),
    -- Les nouveaux sonneurs ont fait leur entrée
    (
        'Les nouveaux sonneurs ont fait leur entrée',
        'nouveaux-sonneurs-2026',
        'Ils étaient sept à rejoindre le bagad cette année. Entre cours hebdomadaires et premières sorties, ils racontent leurs débuts.',
        '# Un passage en douceur

Sept nouvelles musiciennes et nouveaux musiciens ont rejoint le Bagad Penhars à la rentrée. Après plusieurs mois de cours, ils ont pu participer à leurs premières répétitions avec le groupe complet.

Les parrains et marraines de chaque pupitre ont accompagné les arrivants : choix de l''instrument, travail des gammes, découverte du répertoire et préparation des tenues.

## Déjà sur scène

Certains ont retrouvé le groupe sur scène pour la fin de saison. Une première expérience inoubliable, entre trac et fierté, que les aînés ont pris plaisir à partager.

Les cours restent ouverts toute l''année pour les débutants. Il suffit de nous contacter pour venir essayer un instrument.',
        true,
        '2026-10-12 12:00:00+00'::timestamptz,
        v_admin_id
    ),
    -- Un nouvel album enregistré à Quimper
    (
        'Un nouvel album enregistré à Quimper',
        'enregistrement-nouvel-album',
        'Le bagad a passé une semaine en studio pour enregistrer les suites de la saison. Sortie prévue au printemps.',
        '# Une semaine en studio

Pendant une semaine, le bagad s''est installé dans un studio quimpérois pour enregistrer les suites travaillées cette saison. L''occasion de fixer le son du groupe et de garder une trace du répertoire actuel.

Le travail a été mené pupitre par pupitre avant les prises d''ensemble, avec un soin particulier apporté aux équilibres entre bombardes, cornemuses et percussions.

## Une sortie au printemps

Le disque devrait paraître au printemps, accompagné d''une présentation publique. Les membres seront informés en avant-première des modalités de commande.

Ce projet a pu voir le jour grâce au soutien des partenaires du bagad et à la mobilisation des bénévoles.',
        true,
        '2026-09-28 12:00:00+00'::timestamptz,
        v_admin_id
    ),
    -- Rentrée des cours : les inscriptions sont ouvertes
    (
        'Rentrée des cours : les inscriptions sont ouvertes',
        'rentree-cours-2026',
        'Bombarde, cornemuse, caisse claire et percussion : les cours reprennent pour les débutants comme pour les confirmés.',
        '# Quatre pupitres, un même plaisir

Les cours du Bagad Penhars reprennent pour les quatre pupitres. Les débutants sont accueillis sans prérequis : l''instrument peut être prêté pour commencer, le temps de confirmer son choix.

Les cours ont lieu chaque semaine à Quimper, en petits groupes, et sont encadrés par des musiciens bénévoles du bagad.

## Comment s''inscrire

Il suffit d''écrire au bagad ou de venir nous rencontrer lors d''une répétition. Un essai gratuit est proposé avant toute inscription définitive.

Un tarif familial est appliqué lorsque plusieurs membres d''un même foyer suivent les cours.',
        true,
        '2026-09-14 12:00:00+00'::timestamptz,
        v_admin_id
    )
    ON CONFLICT (slug) DO NOTHING;

END $$;