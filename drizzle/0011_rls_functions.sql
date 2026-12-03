-- Migration 0011 : fonctions SECURITY DEFINER pour RLS (Q18, Q14, A-22, SEC-RLS-F06).
--
-- Cette migration ajoute **uniquement** deux fonctions :
--   1. `app.is_chef_of(p_pupitre uuid)` — lecture de `is_chef` sans exposer la
--      colonne aux membres (Q18, SEC-RLS-F06). `SECURITY DEFINER` : la fonction
--      lit `profile_pupitres` avec les droits du propriétaire, donc elle reste
--      correcte quelle que soit la policy de lecture de la table.
--   2. `app.today_paris()` — date courante en Europe/Paris pour la clôture RSVP
--      (Q14, A-22). La version de `0002` est conservée en signature identique,
--      seule la robustesse change (`SECURITY DEFINER` + `search_path` figé).
--
-- `EXECUTE` est retiré à `PUBLIC` et accordé à `bagad_app` pour les deux
-- fonctions.
--
-- ⚠️ La restriction de la policy `profile_pupitres_select` (initialement prévue
-- dans cette migration) est **gelée** : mesurée sur `test`, elle réduit la
-- visibilité des lignes d'autrui à zéro pour un membre ou un chef de pupitre,
-- ce qui vide la section « Membres » du pupitre (`queries/pupitre.ts`), les
-- bandeaux « pupitre · chef » des autres membres et les pupitres affichés pour
-- l'auteur d'un article (`queries/articles.ts`). Arbitrage du Chef attendu
-- (options A/B/C) avant toute nouvelle policy. La policy de `0002` reste donc
-- en vigueur.
--
-- Migration strictement additive : `0000`–`0010` non modifiées, `production`
-- non contactée. Appliquée sur Neon `test` uniquement.

-- ============================================================================
-- 1. app.is_chef_of(p_pupitre uuid) — SECURITY DEFINER
-- ============================================================================
-- Le paramètre s'appelle `p_pupitre` (et non `p_pupitre_id`) pour correspondre
-- à la signature existante (0002/0006) et éviter de casser les policies qui en
-- dépendent (documents_update, documents_delete, notification_pupitres_delete,
-- can_target_profile, can_view_presence…). `CREATE OR REPLACE` ne permet pas de
-- changer le nom du paramètre.
CREATE OR REPLACE FUNCTION app.is_chef_of(p_pupitre uuid)
RETURNS boolean
SECURITY DEFINER
SET search_path = pg_catalog, public
LANGUAGE sql
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profile_pupitres
        WHERE profile_id = app.current_profile_id()
          AND pupitre_id = p_pupitre
          AND is_chef = true
    )
$$;

REVOKE EXECUTE ON FUNCTION app.is_chef_of(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.is_chef_of(uuid) TO bagad_app;

-- ============================================================================
-- 2. app.today_paris() — SECURITY DEFINER
-- ============================================================================
CREATE OR REPLACE FUNCTION app.today_paris()
RETURNS date
SECURITY DEFINER
SET search_path = pg_catalog, public
LANGUAGE sql
STABLE
AS $$
    SELECT (now() AT TIME ZONE 'Europe/Paris')::date
$$;

REVOKE EXECUTE ON FUNCTION app.today_paris() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.today_paris() TO bagad_app;
