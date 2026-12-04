-- Quiz d'automatismes, étape 3 : les notes des élèves connectés (04/12/2026).
-- Seule la fonction serveur `quiz` écrit. Chacun lit ses propres quiz, les administrateurs lisent tout.
-- Les comptes administrateurs et les visiteurs sans compte ne sont pas enregistrés.

-- Un quiz commencé
CREATE TABLE IF NOT EXISTS public.quiz_parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  level TEXT NOT NULL,
  -- les questions tirées : seules leurs réponses sont acceptées
  question_ids UUID[] NOT NULL CHECK (cardinality(question_ids) > 0),
  -- « Refaire mes erreurs » : sert à savoir quoi revoir, ne compte pas dans les notes
  reprise BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Une réponse par question et par quiz : la première compte
CREATE TABLE IF NOT EXISTS public.quiz_reponses (
  partie_id UUID NOT NULL REFERENCES public.quiz_parties (id) ON DELETE CASCADE,
  -- sans clé étrangère : l'historique reste si une question est retirée de la banque
  question_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  theme TEXT NOT NULL,
  juste BOOLEAN NOT NULL,
  saisies TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (partie_id, question_id)
);

CREATE INDEX IF NOT EXISTS quiz_parties_user_idx ON public.quiz_parties (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS quiz_reponses_user_idx ON public.quiz_reponses (user_id, question_id, created_at DESC);

ALTER TABLE public.quiz_parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_reponses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Read own quiz sessions" ON public.quiz_parties;
CREATE POLICY "Read own quiz sessions" ON public.quiz_parties
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Read own quiz answers" ON public.quiz_reponses;
CREATE POLICY "Read own quiz answers" ON public.quiz_reponses
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Une note par quiz : bonnes réponses sur le nombre de questions tirées (une question sans réponse compte)
CREATE OR REPLACE VIEW public.quiz_notes
WITH (security_invoker = true) AS
  SELECT p.id, p.user_id, p.level, p.created_at,
         cardinality(p.question_ids) AS nombre,
         count(r.question_id)::INTEGER AS repondues,
         (count(r.question_id) FILTER (WHERE r.juste))::INTEGER AS justes
    FROM public.quiz_parties p
    JOIN public.quiz_reponses r ON r.partie_id = p.id
   WHERE NOT p.reprise
   GROUP BY p.id;

-- Où en est chaque élève sur chaque question : sa dernière réponse
CREATE OR REPLACE VIEW public.quiz_etat_questions
WITH (security_invoker = true) AS
  SELECT DISTINCT ON (r.user_id, r.question_id)
         r.user_id, r.question_id, p.level, r.theme, r.juste, r.created_at
    FROM public.quiz_reponses r
    JOIN public.quiz_parties p ON p.id = r.partie_id
   ORDER BY r.user_id, r.question_id, r.created_at DESC;

CREATE OR REPLACE VIEW public.quiz_chapitres
WITH (security_invoker = true) AS
  SELECT user_id, level, theme,
         count(*)::INTEGER AS vues,
         (count(*) FILTER (WHERE juste))::INTEGER AS reussies
    FROM public.quiz_etat_questions
   GROUP BY user_id, level, theme;

-- Une ligne par élève, pour l'administration
CREATE OR REPLACE VIEW public.quiz_eleves
WITH (security_invoker = true) AS
  SELECT user_id,
         count(*)::INTEGER AS quiz,
         round(avg(100.0 * justes / nombre))::INTEGER AS moyenne,
         max(created_at) AS dernier
    FROM public.quiz_notes
   GROUP BY user_id;

REVOKE ALL ON public.quiz_parties, public.quiz_reponses, public.quiz_notes, public.quiz_etat_questions,
  public.quiz_chapitres, public.quiz_eleves FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.quiz_parties, public.quiz_reponses, public.quiz_notes, public.quiz_etat_questions,
  public.quiz_chapitres, public.quiz_eleves TO authenticated;
GRANT ALL ON public.quiz_parties, public.quiz_reponses TO service_role;
GRANT SELECT ON public.quiz_notes, public.quiz_etat_questions, public.quiz_chapitres, public.quiz_eleves TO service_role;
