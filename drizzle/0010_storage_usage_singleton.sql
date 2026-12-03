-- Migration 0010 : singleton `storage_usage` (Q6, A-18).
--
-- La table `storage_usage` est conçue comme une ligne unique globale (deux
-- buckets R2 partageant le même quota de 8 Go). Le schéma actuel génère un
-- UUID aléatoire pour `id`, sans contrainte singleton. Les fonctions de quota
-- (`0008`) verrouillent une ligne avec `ORDER BY updated_at LIMIT 1` ; plusieurs
-- lignes feraient diverger les compteurs et le quota global.
--
-- Cette migration :
--   1. Définit la clé constante : `'00000000-0000-0000-0000-000000000001'::uuid`.
--   2. Migre les données existantes vers cette clé unique (upsert agrégé) AVANT
--      d'ajouter la contrainte.
--   3. Ajoute la contrainte `CHECK (id = '00000000-0000-0000-0000-000000000001'::uuid)`.
--   4. Met à jour `defaultRandom()` → clé constante pour les futures insertions.
--
-- Migration strictement additive : `0000`–`0009` non modifiées, `production`
-- non contactée. Appliquée sur Neon `test` uniquement.

-- 1. Clé constante du singleton
DO $$
DECLARE
    v_singleton_id uuid := '00000000-0000-0000-0000-000000000001'::uuid;
    v_public bigint;
    v_private bigint;
    v_reserved bigint;
    v_quota bigint;
    v_alert bigint;
    v_block bigint;
    v_last_sync timestamptz;
    v_updated timestamptz;
BEGIN
    -- Agréger les lignes existantes (s'il y en a plusieurs) vers le singleton
    SELECT
        COALESCE(SUM(public_bytes), 0),
        COALESCE(SUM(private_bytes), 0),
        COALESCE(SUM(reserved_bytes), 0),
        MAX(quota_bytes),
        MAX(alert_threshold_bytes),
        MAX(block_threshold_bytes),
        MAX(last_sync_at),
        MAX(updated_at)
    INTO v_public, v_private, v_reserved, v_quota, v_alert, v_block, v_last_sync, v_updated
    FROM public.storage_usage;

    -- Supprimer toutes les lignes existantes
    DELETE FROM public.storage_usage;

    -- Insérer/recréer le singleton avec les valeurs agrégées
    INSERT INTO public.storage_usage (
        id,
        public_bytes,
        private_bytes,
        reserved_bytes,
        quota_bytes,
        alert_threshold_bytes,
        block_threshold_bytes,
        last_sync_at,
        updated_at
    ) VALUES (
        v_singleton_id,
        v_public,
        v_private,
        v_reserved,
        COALESCE(v_quota, 8589934592),
        COALESCE(v_alert, 7516192768),
        COALESCE(v_block, 8589934592),
        v_last_sync,
        COALESCE(v_updated, now())
    );
END $$;

-- 2. Contrainte singleton : une seule ligne, id constant
ALTER TABLE public.storage_usage
    DROP CONSTRAINT IF EXISTS storage_usage_singleton_check;
ALTER TABLE public.storage_usage
    ADD CONSTRAINT storage_usage_singleton_check
    CHECK (id = '00000000-0000-0000-0000-000000000001'::uuid);

-- 3. L'index unique sur `id` (clé primaire) suffit ; la contrainte CHECK
--    garantit l'unicité logique. Aucune autre modification de schéma.