-- Duel de preuves et duel de mémoire (à deux, en ligne) : la banque de contenus (23/12/2026).
-- Les preuves et leurs corrections ne sont PAS dans ce dépôt (public) : elles sont importées à part.
-- Les élèves et visiteurs ne lisent jamais les tables : ils passent par les fonctions ci-dessous,
-- qui ne renvoient la correction d'une preuve qu'à la demande (une fois la réponse donnée).

-- ---------------------------------------------------------------------------
-- Preuves piégées : un énoncé, des lignes de calcul, une ligne fausse (ou aucune).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.duel_preuves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- clé stable pour réimporter sans doublon, par exemple seconde-vecteurs-01
  code TEXT NOT NULL UNIQUE,
  level TEXT NOT NULL CHECK (level IN ('6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'terminale')),
  theme TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  titre TEXT NOT NULL,
  -- type d'erreur, pour les statistiques et le tri (ex. : « Un vecteur à retourner »)
  type_erreur TEXT NOT NULL DEFAULT '',
  -- figure en SVG (petite), sans script
  figure TEXT NOT NULL DEFAULT '',
  enonce TEXT NOT NULL,
  -- [{ "t": "ligne de calcul", "r": "remarque affichée à la correction" }, ...]
  lignes JSONB NOT NULL CHECK (jsonb_typeof(lignes) = 'array' AND jsonb_array_length(lignes) > 0),
  -- numéro de la ligne fausse (à partir de 1) ; NULL si la preuve est juste
  erreur SMALLINT CHECK (erreur IS NULL OR erreur >= 1),
  explication TEXT NOT NULL,
  corrige TEXT NOT NULL DEFAULT '',
  astuce TEXT NOT NULL DEFAULT '',
  indice TEXT NOT NULL DEFAULT '',
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS duel_preuves_level_idx ON public.duel_preuves (level) WHERE NOT hidden;

ALTER TABLE public.duel_preuves ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage duel preuves" ON public.duel_preuves;
CREATE POLICY "Admins manage duel preuves" ON public.duel_preuves
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.duel_preuves FROM anon;

-- ---------------------------------------------------------------------------
-- Paires du duel de mémoire : deux cartes qui disent la même chose.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.duel_paires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level TEXT NOT NULL CHECK (level IN ('6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'terminale')),
  -- une manche regroupe les paires d'un même jeu (ex. : vec, mix)
  manche TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  carte_a TEXT NOT NULL,
  carte_b TEXT NOT NULL,
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (level, manche, position)
);

ALTER TABLE public.duel_paires ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage duel paires" ON public.duel_paires;
CREATE POLICY "Admins manage duel paires" ON public.duel_paires
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.duel_paires FROM anon;

-- ---------------------------------------------------------------------------
-- Fonctions serveur (appelées par la page du duel, sans compte).
-- ---------------------------------------------------------------------------

-- Ce que voient les deux joueurs : l'énoncé et les lignes, sans la réponse ni les remarques.
CREATE OR REPLACE FUNCTION public.duel_preuves_publiques(p_ids UUID[])
RETURNS JSONB
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE(jsonb_agg(
           jsonb_build_object(
             'id', p.id,
             'titre', p.titre,
             'figure', p.figure,
             'enonce', p.enonce,
             'indice', p.indice,
             'lignes', (SELECT jsonb_agg(l ->> 't') FROM jsonb_array_elements(p.lignes) AS l)
           ) ORDER BY u.ord
         ), '[]'::jsonb)
    FROM unnest(p_ids) WITH ORDINALITY AS u(id, ord)
    JOIN public.duel_preuves p ON p.id = u.id
   WHERE NOT p.hidden;
$$;

-- Tirage de l'hôte : n preuves au hasard pour une classe ; les deux joueurs reçoivent ensuite les mêmes.
CREATE OR REPLACE FUNCTION public.duel_tirer_preuves(p_level TEXT, p_n INTEGER DEFAULT 10)
RETURNS JSONB
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  ids UUID[];
BEGIN
  SELECT array_agg(t.id) INTO ids FROM (
    SELECT id FROM public.duel_preuves
     WHERE level = p_level AND NOT hidden
     ORDER BY random()
     LIMIT GREATEST(1, LEAST(COALESCE(p_n, 10), 20))
  ) t;
  RETURN public.duel_preuves_publiques(COALESCE(ids, ARRAY[]::UUID[]));
END;
$$;

-- Les mêmes preuves, dans le même ordre, pour le joueur invité.
CREATE OR REPLACE FUNCTION public.duel_preuves_par_ids(p_ids UUID[])
RETURNS JSONB
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT public.duel_preuves_publiques(p_ids[1:20]);
$$;

-- La correction d'une preuve, demandée une fois la réponse donnée.
CREATE OR REPLACE FUNCTION public.duel_corriger(p_id UUID)
RETURNS JSONB
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT jsonb_build_object(
           'erreur', p.erreur,
           'explication', p.explication,
           'corrige', p.corrige,
           'astuce', p.astuce,
           'remarques', (SELECT jsonb_agg(l ->> 'r') FROM jsonb_array_elements(p.lignes) AS l)
         )
    FROM public.duel_preuves p
   WHERE p.id = p_id AND NOT p.hidden;
$$;

-- Les paires d'une manche du duel de mémoire (rien de secret : ce sont des cartes à retrouver).
CREATE OR REPLACE FUNCTION public.duel_paires_manche(p_level TEXT, p_manche TEXT)
RETURNS JSONB
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE(jsonb_agg(jsonb_build_array(carte_a, carte_b) ORDER BY position), '[]'::jsonb)
    FROM public.duel_paires
   WHERE level = p_level AND manche = p_manche AND NOT hidden;
$$;

-- Ce que le site propose : les classes qui ont des preuves et le nombre de preuves.
CREATE OR REPLACE FUNCTION public.duel_classes_disponibles()
RETURNS JSONB
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE(jsonb_object_agg(level, n), '{}'::jsonb)
    FROM (SELECT level, count(*) AS n FROM public.duel_preuves WHERE NOT hidden GROUP BY level) t;
$$;

REVOKE ALL ON FUNCTION public.duel_preuves_publiques(UUID[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.duel_tirer_preuves(TEXT, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duel_preuves_par_ids(UUID[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duel_corriger(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duel_paires_manche(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duel_classes_disponibles() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.duel_tirer_preuves(TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.duel_preuves_par_ids(UUID[]) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.duel_corriger(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.duel_paires_manche(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.duel_classes_disponibles() TO anon, authenticated;
