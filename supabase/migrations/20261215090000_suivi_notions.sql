-- Suivi des notions (tables de multiplication, exercices interactifs, jeux) : ce qu'un élève connecté réussit ou non.
-- Les quiz gardent leurs propres tables (quiz_reponses). Chacun lit son suivi, les administrateurs lisent tout,
-- seule la fonction `suivi_noter` écrit.

CREATE TABLE IF NOT EXISTS public.suivi_notions (
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  domaine TEXT NOT NULL CHECK (domaine IN ('tables', 'exercices', 'jeux')),
  niveau TEXT NOT NULL DEFAULT '' CHECK (length(niveau) <= 20),
  -- « 7x8 », « vecteurs/coordonnees », « enigmes:Nombre mystère »... : les libellés sont dans le code du site
  notion TEXT NOT NULL CHECK (length(notion) BETWEEN 1 AND 120),
  vues INTEGER NOT NULL DEFAULT 0,
  points NUMERIC(10, 2) NOT NULL DEFAULT 0,
  -- réussites d'affilée ; 0 : la dernière fois, rien trouvé (même après tous les essais)
  serie INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, domaine, niveau, notion)
);

ALTER TABLE public.suivi_notions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Read own notions" ON public.suivi_notions;
CREATE POLICY "Read own notions" ON public.suivi_notions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

REVOKE ALL ON public.suivi_notions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.suivi_notions TO authenticated;
GRANT ALL ON public.suivi_notions TO service_role;

-- reponses : [{"domaine": "tables", "niveau": "", "notion": "7x8", "points": 1}, ...]
-- points entre 0 (pas trouvé) et 1 (du premier coup). Comme pour le quiz, les administrateurs ne sont pas enregistrés.
CREATE OR REPLACE FUNCTION public.suivi_noter(reponses JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  moi UUID := auth.uid();
  r RECORD;
BEGIN
  IF moi IS NULL OR public.has_role(moi, 'admin') THEN
    RETURN;
  END IF;
  IF jsonb_typeof(reponses) <> 'array' OR jsonb_array_length(reponses) > 100 THEN
    RAISE EXCEPTION 'réponses refusées';
  END IF;
  -- un compte ne peut pas remplir la base de notions inventées
  IF (SELECT count(*) FROM public.suivi_notions WHERE user_id = moi) > 3000 THEN
    RETURN;
  END IF;

  FOR r IN
    SELECT e ->> 'domaine' AS domaine,
           COALESCE(e ->> 'niveau', '') AS niveau,
           e ->> 'notion' AS notion,
           LEAST(GREATEST((e ->> 'points')::NUMERIC, 0), 1) AS points
      FROM jsonb_array_elements(reponses) AS e
  LOOP
    CONTINUE WHEN r.domaine IS NULL OR r.notion IS NULL OR r.points IS NULL;
    INSERT INTO public.suivi_notions AS s (user_id, domaine, niveau, notion, vues, points, serie)
    VALUES (moi, r.domaine, r.niveau, r.notion, 1, r.points, CASE WHEN r.points > 0 THEN 1 ELSE 0 END)
    ON CONFLICT (user_id, domaine, niveau, notion) DO UPDATE
      SET vues = s.vues + 1,
          points = s.points + r.points,
          serie = CASE WHEN r.points > 0 THEN s.serie + 1 ELSE 0 END,
          updated_at = now();
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.suivi_noter(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.suivi_noter(JSONB) TO authenticated;
