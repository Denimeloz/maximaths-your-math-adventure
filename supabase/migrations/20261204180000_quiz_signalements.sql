-- Quiz d'automatismes, étape 4 : les erreurs signalées (04/12/2026).
-- Un signalement est anonyme : la question, ce qui avait été tapé, un message facultatif et la date.
-- Seule la fonction serveur `quiz` en crée ; seuls les administrateurs les lisent et les classent.
-- Masquer une question se fait avec la colonne `hidden` de quiz_questions (étape 1).

CREATE TABLE IF NOT EXISTS public.quiz_signalements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES public.quiz_questions (id) ON DELETE CASCADE,
  saisies TEXT[] NOT NULL DEFAULT '{}',
  message TEXT NOT NULL DEFAULT '' CHECK (char_length(message) <= 300),
  traite BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS quiz_signalements_ouverts_idx ON public.quiz_signalements (question_id) WHERE NOT traite;
CREATE INDEX IF NOT EXISTS quiz_signalements_date_idx ON public.quiz_signalements (created_at DESC);

ALTER TABLE public.quiz_signalements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage quiz reports" ON public.quiz_signalements;
CREATE POLICY "Admins manage quiz reports" ON public.quiz_signalements
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

REVOKE ALL ON public.quiz_signalements FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.quiz_signalements TO authenticated;
GRANT ALL ON public.quiz_signalements TO service_role;
