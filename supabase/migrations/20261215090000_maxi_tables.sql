-- Maxi Tables : la progression d'un élève, calcul par calcul (7 × 8 et 8 × 7 confondus).
-- Chacun lit la sienne, les administrateurs lisent tout. Seule la fonction `tables_noter` écrit.

CREATE TABLE IF NOT EXISTS public.tables_faits (
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  a SMALLINT NOT NULL CHECK (a BETWEEN 2 AND 13),
  b SMALLINT NOT NULL CHECK (b BETWEEN 2 AND 13),
  vues INTEGER NOT NULL DEFAULT 0,
  reussies INTEGER NOT NULL DEFAULT 0,
  serie INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, a, b),
  CHECK (a <= b)
);

ALTER TABLE public.tables_faits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Read own table facts" ON public.tables_faits;
CREATE POLICY "Read own table facts" ON public.tables_faits
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

REVOKE ALL ON public.tables_faits FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.tables_faits TO authenticated;
GRANT ALL ON public.tables_faits TO service_role;

-- reponses : [{"a": 7, "b": 8, "juste": true}, ...]. Comme pour le quiz, les administrateurs ne sont pas enregistrés.
CREATE OR REPLACE FUNCTION public.tables_noter(reponses JSONB)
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

  FOR r IN
    SELECT LEAST((e ->> 'a')::INTEGER, (e ->> 'b')::INTEGER) AS a,
           GREATEST((e ->> 'a')::INTEGER, (e ->> 'b')::INTEGER) AS b,
           CASE WHEN (e ->> 'juste')::BOOLEAN THEN 1 ELSE 0 END AS juste
      FROM jsonb_array_elements(reponses) AS e
  LOOP
    CONTINUE WHEN r.a IS NULL OR r.a < 2 OR r.b > 13;
    INSERT INTO public.tables_faits AS t (user_id, a, b, vues, reussies, serie)
    VALUES (moi, r.a, r.b, 1, r.juste, r.juste)
    ON CONFLICT (user_id, a, b) DO UPDATE
      SET vues = t.vues + 1,
          reussies = t.reussies + r.juste,
          serie = CASE WHEN r.juste = 1 THEN t.serie + 1 ELSE 0 END,
          updated_at = now();
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.tables_noter(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tables_noter(JSONB) TO authenticated;
