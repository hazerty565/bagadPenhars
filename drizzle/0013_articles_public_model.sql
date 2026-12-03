-- Migration 0013 : modèle public des articles (A1 + A2, décisions client 2026-12-02).
--
-- Cette migration est strictement additive : elle ne modifie ni ne supprime
-- aucun objet existant, `0000`–`0012` restent inchangées et la branche
-- `production` n'est pas contactée (application sur Neon `test` uniquement).
--
-- Trois lots :
--   1. Colonnes éditoriales facultatives de `articles` (A2) :
--      `category`, `image_url`, `image_alt`, toutes nullables. Une valeur
--      absente n'est jamais affichée, aucune valeur de remplacement n'est
--      inventée.
--   2. Colonnes de stockage i18n M1 (A1) : `title_en`, `title_br`,
--      `excerpt_en`, `excerpt_br`, `content_en`, `content_br`, toutes
--      nullables. Le français reste dans `title` / `excerpt` / `content` ;
--      aucune traduction n'est inventée et aucune donnée n'est réécrite. Le
--      repli `COALESCE(NULLIF(col_lang, ''), col_fr)` est appliqué à la
--      lecture (`src/lib/server/data/public.ts`).
--   3. Vue `app.public_authors(id, first_name, last_name)` : seule voie de
--      lecture publique de l'identité d'un auteur d'article. Elle n'expose que
--      ces trois colonnes et uniquement pour les profils réellement
--      affichables publiquement (auteurs d'au moins un article publié).
--      `email`, `phone`, `address`, `role` et `is_chef` ne sont jamais exposés.
--      La policy `profiles_select` (0002) interdit toute lecture anonyme
--      directe de `profiles` : la vue est la seule surface publique.
--
-- Seed : `category` / `image_url` / `image_alt` sont renseignés **uniquement**
-- avec les valeurs qui existaient réellement dans l'ancien fichier statique
-- `src/lib/data/articles.ts` (supprimé par Q11). Aucune URL ni aucun libellé
-- n'est inventé. L'article `cornouaille-2026-merci`, présent dans l'ancien
-- fichier mais jamais inséré par `0012`, n'a pas de ligne : rien à mettre à
-- jour.

-- ============================================================================
-- 1. Colonnes éditoriales facultatives (A2)
-- ============================================================================
ALTER TABLE "articles" ADD COLUMN "category" varchar(50);--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "image_url" varchar(500);--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "image_alt" varchar(300);--> statement-breakpoint

-- ============================================================================
-- 2. Colonnes de stockage i18n M1 (A1)
-- ============================================================================
ALTER TABLE "articles" ADD COLUMN "title_en" varchar(200);--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "title_br" varchar(200);--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "excerpt_en" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "excerpt_br" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "content_en" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "content_br" text;--> statement-breakpoint

-- ============================================================================
-- 3. Vue publique des auteurs (id, first_name, last_name uniquement)
-- ============================================================================
-- `security_invoker = false` : la vue s'exécute avec les droits de son
-- propriétaire, ce qui permet au rôle applicatif anonyme de lire l'identité
-- publique de l'auteur sans jamais accéder à `public.profiles`.
CREATE OR REPLACE VIEW app.public_authors
WITH (security_invoker = false)
AS
SELECT
	p.id,
	p.first_name,
	p.last_name
FROM public.profiles p
WHERE EXISTS (
	SELECT 1
	FROM public.articles a
	WHERE a.author_id = p.id
		AND a.is_published = true
);--> statement-breakpoint

COMMENT ON VIEW app.public_authors IS
	'Auteurs affichables publiquement : identifiant, prénom et nom des profils ayant au moins un article publié. Aucune autre colonne de profiles n''est exposée.';--> statement-breakpoint

REVOKE ALL ON app.public_authors FROM PUBLIC;--> statement-breakpoint
GRANT SELECT ON app.public_authors TO bagad_app;--> statement-breakpoint

-- ============================================================================
-- 4. Seed éditorial depuis l'ancien fichier statique `src/lib/data/articles.ts`
-- ============================================================================
UPDATE public.articles AS a
SET
	category = v.category,
	image_url = v.image_url,
	image_alt = v.image_alt
FROM (
	VALUES
		(
			'retour-championnat-bagadou-2026',
			'Concours',
			'/IMG_0877.webp',
			'Sonneurs et batteurs du Bagad Penhars sur scène'
		),
		(
			'fest-noz-fin-de-saison-2026',
			'Vie du bagad',
			'/groupe_bagad.webp',
			'Le Bagad Penhars réuni en formation complète'
		),
		(
			'nouveaux-sonneurs-2026',
			'Vie du bagad',
			'/IMG_0881.webp',
			'Membres du Bagad Penhars répétant les rudiments de percussion'
		),
		(
			'enregistrement-nouvel-album',
			'Musique',
			'/hero.webp',
			'Le Bagad Penhars jouant en plein air'
		),
		(
			'rentree-cours-2026',
			'Formation',
			'/Formation_bombarde.webp',
			'Cours de bombarde au Bagad Penhars'
		)
) AS v(slug, category, image_url, image_alt)
WHERE a.slug = v.slug;
