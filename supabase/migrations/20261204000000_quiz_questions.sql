-- Quiz d'automatismes, étape 1 : la banque de questions (03/12/2026).
-- Les questions et leurs réponses ne sont PAS dans ce dépôt (public) : elles sont importées à part.
-- Règle : une question n'est posée que si sa série (ligne de `automatisms`) est publiée.

CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- clé stable pour réimporter sans doublon, par exemple 3e-fiche-01-q3
  code TEXT NOT NULL UNIQUE,
  -- la série sur le site ; sans série (supprimée), la question n'est plus posée mais l'historique reste
  automatism_id UUID REFERENCES public.automatisms (id) ON DELETE SET NULL,
  level TEXT NOT NULL CHECK (level IN ('6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'terminale')),
  theme TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  enonce TEXT NOT NULL,
  -- image en data URI (les figures sont petites)
  figure TEXT,
  -- champs de réponse, avec les réponses attendues : ne sortent jamais du serveur
  champs JSONB NOT NULL CHECK (jsonb_typeof(champs) = 'array' AND jsonb_array_length(champs) > 0),
  solution TEXT NOT NULL,
  a_retenir TEXT NOT NULL DEFAULT '',
  -- question masquée par un administrateur (erreur signalée par exemple)
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS quiz_questions_automatism_idx ON public.quiz_questions (automatism_id);
CREATE INDEX IF NOT EXISTS quiz_questions_level_idx ON public.quiz_questions (level) WHERE NOT hidden;

ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;

-- Seuls les administrateurs lisent la table. Les élèves et visiteurs passent par la fonction serveur,
-- qui ne renvoie jamais les réponses avant que l'élève ait répondu.
DROP POLICY IF EXISTS "Admins manage quiz questions" ON public.quiz_questions;
CREATE POLICY "Admins manage quiz questions" ON public.quiz_questions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

REVOKE ALL ON public.quiz_questions FROM anon;

-- Les questions qui peuvent être posées : non masquées, d'une série publiée.
-- Réservée à la fonction serveur (rôle service_role).
CREATE OR REPLACE VIEW public.quiz_questions_publiees
WITH (security_invoker = true) AS
  SELECT q.id, q.code, q.automatism_id, q.level, q.theme, q.position, q.enonce, q.figure,
         q.champs, q.solution, q.a_retenir, a.academic_year_id
    FROM public.quiz_questions q
    JOIN public.automatisms a ON a.id = q.automatism_id
   WHERE a.is_published AND NOT q.hidden;

REVOKE ALL ON public.quiz_questions_publiees FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.quiz_questions_publiees TO service_role;
