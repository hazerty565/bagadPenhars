-- Migration 0009 : index unique partiel « un seul chef par pupitre » (Q5, A-17).
--
-- La règle métier (brief, `database.md` §6) exige qu'un pupitre ne puisse avoir
-- qu'un seul chef (`profile_pupitres.is_chef = true`). Le schéma actuel a une
-- unicité sur `(profile_id, pupitre_id)` mais pas de contrainte sur le
-- prédicat `is_chef`. Des doublons sont possibles sur la branche `test`.
--
-- Cette migration :
--   1. Nettoie **uniquement** les lignes en doublon `is_chef = true` : pour
--      chaque `pupitre_id` qui compte plusieurs chefs, seule la ligne au plus
--      petit `ctid` est conservée. Aucune affectation non-chef n'est supprimée.
--   2. Crée l'index unique partiel `profile_pupitres_one_chef_per_pupitre` sur
--      `pupitre_id` avec le prédicat `WHERE is_chef = true`.
--   3. Ne touche à aucune autre table, policy ni donnée.
--
-- Migration strictement additive : `0000`–`0008` non modifiées, `production`
-- non contactée. Appliquée sur Neon `test` uniquement.
--
-- Correctif 2026-12-01 : la première version du `DELETE` ne portait pas le
-- prédicat `pp.is_chef = true` sur la cible et supprimait donc toutes les
-- affectations (perte de données constatée sur `test`, réparée par
-- `scripts/repair-profile-pupitres.mjs`). Le prédicat est désormais explicite
-- et la sous-requête ne renvoie que les pupitres réellement en doublon.

-- 1. Nettoyage des doublons `is_chef = true` par `pupitre_id` (garde le plus ancien)
DELETE FROM public.profile_pupitres pp
WHERE pp.is_chef = true
  AND pp.ctid NOT IN (
    SELECT min(ctid)
    FROM public.profile_pupitres
    WHERE is_chef = true
    GROUP BY pupitre_id
  );

-- 2. Index unique partiel : un seul chef par pupitre
DROP INDEX IF EXISTS public.profile_pupitres_one_chef_per_pupitre;
CREATE UNIQUE INDEX profile_pupitres_one_chef_per_pupitre
    ON public.profile_pupitres (pupitre_id)
    WHERE is_chef = true;

-- 3. L'index `profile_pupitres_is_chef_idx` (0001) devient redondant pour la
--    recherche des chefs, mais on le conserve pour d'autres requêtes (ex. liste
--    des chefs). Aucune suppression n'est faite ici.
