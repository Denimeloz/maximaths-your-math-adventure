-- Quiz d'automatismes, étape 5 : l'interrupteur de connexion obligatoire (04/12/2026).
-- Il est créé ÉTEINT. Allumé depuis l'administration, un visiteur sans compte n'a plus qu'un nombre limité
-- de quiz d'essai. Le compte des essais est tenu sur l'appareil : il incite à se connecter, il ne protège
-- pas un contenu payant.

CREATE TABLE IF NOT EXISTS public.quiz_reglages (
  -- une seule ligne
  id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
  connexion_obligatoire BOOLEAN NOT NULL DEFAULT FALSE,
  essais INTEGER NOT NULL DEFAULT 5 CHECK (essais BETWEEN 0 AND 50),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.quiz_reglages (id) VALUES (TRUE) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.quiz_reglages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage quiz settings" ON public.quiz_reglages;
CREATE POLICY "Admins manage quiz settings" ON public.quiz_reglages
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

REVOKE ALL ON public.quiz_reglages FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.quiz_reglages TO authenticated;
GRANT SELECT ON public.quiz_reglages TO service_role;
