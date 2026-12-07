-- Quiz : les professeurs corrigent eux-mêmes les questions (demande de l'oncle, 07/12/2026).
--  * l'ancienne version d'une question corrigée est gardée, pour pouvoir y revenir ;
--  * une question corrigée à la main n'est plus écrasée par un réimport de la banque.

ALTER TABLE public.quiz_questions ADD COLUMN IF NOT EXISTS corrigee_le TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.quiz_questions_historique (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES public.quiz_questions (id) ON DELETE CASCADE,
  enonce TEXT NOT NULL,
  figure TEXT,
  champs JSONB NOT NULL,
  solution TEXT NOT NULL,
  a_retenir TEXT NOT NULL DEFAULT '',
  auteur UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS quiz_questions_historique_idx ON public.quiz_questions_historique (question_id, created_at DESC);

ALTER TABLE public.quiz_questions_historique ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins read quiz history" ON public.quiz_questions_historique;
CREATE POLICY "Admins read quiz history" ON public.quiz_questions_historique
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- seul le déclencheur ci-dessous écrit dans l'historique
REVOKE ALL ON public.quiz_questions_historique FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.quiz_questions_historique TO authenticated;

CREATE OR REPLACE FUNCTION public.quiz_garder_corrections()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.enonce, NEW.figure, NEW.champs, NEW.solution, NEW.a_retenir)
     IS NOT DISTINCT FROM (OLD.enonce, OLD.figure, OLD.champs, OLD.solution, OLD.a_retenir) THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    -- correction faite par un administrateur connecté
    INSERT INTO public.quiz_questions_historique (question_id, enonce, figure, champs, solution, a_retenir, auteur)
    VALUES (OLD.id, OLD.enonce, OLD.figure, OLD.champs, OLD.solution, OLD.a_retenir, auth.uid());
    NEW.corrigee_le := now();
  ELSIF OLD.corrigee_le IS NOT NULL AND NEW.corrigee_le IS NOT DISTINCT FROM OLD.corrigee_le THEN
    -- réimport de la banque : la correction faite à la main est conservée
    -- (pour la remplacer volontairement, changer aussi corrigee_le dans la même requête)
    NEW.enonce := OLD.enonce;
    NEW.figure := OLD.figure;
    NEW.champs := OLD.champs;
    NEW.solution := OLD.solution;
    NEW.a_retenir := OLD.a_retenir;
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS quiz_garder_corrections ON public.quiz_questions;
CREATE TRIGGER quiz_garder_corrections
  BEFORE UPDATE ON public.quiz_questions
  FOR EACH ROW EXECUTE FUNCTION public.quiz_garder_corrections();
