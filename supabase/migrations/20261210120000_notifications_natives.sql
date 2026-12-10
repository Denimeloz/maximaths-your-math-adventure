-- Notifications de l'application iPhone (10/12/2026)
-- Les iPhone qui acceptent les notifications dans l'application donnent un jeton APNs (Apple),
-- différent des abonnements web (push_subscriptions). La fonction send-push-notifications
-- envoie la même annonce aux deux.
-- Ajouts seulement : rien n'est modifié ni supprimé.

CREATE TABLE IF NOT EXISTS public.push_appareils_natifs (
  jeton TEXT PRIMARY KEY,
  plateforme TEXT NOT NULL CHECK (plateforme IN ('ios', 'android')),
  -- La classe choisie par l'élève, comme pour les abonnements web
  level TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.push_appareils_natifs ENABLE ROW LEVEL SECURITY;

-- Personne ne lit les jetons depuis le site, sauf l'administrateur (pour compter les abonnés)
CREATE POLICY "Admins can view native push devices"
  ON public.push_appareils_natifs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- L'application enregistre et retire son jeton par ces deux fonctions, sans accès direct à la table
CREATE OR REPLACE FUNCTION public.enregistrer_appareil_natif(
  p_jeton TEXT, p_plateforme TEXT, p_level TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Un jeton APNs est une suite hexadécimale (64 caractères aujourd'hui, jusqu'à 200 par prudence)
  IF p_jeton IS NULL OR p_jeton !~ '^[0-9a-fA-F]{32,200}$' THEN
    RAISE EXCEPTION 'jeton invalide';
  END IF;
  INSERT INTO public.push_appareils_natifs (jeton, plateforme, level)
  VALUES (lower(p_jeton), p_plateforme, left(p_level, 40))
  ON CONFLICT (jeton) DO UPDATE
    SET plateforme = EXCLUDED.plateforme,
        level = COALESCE(EXCLUDED.level, push_appareils_natifs.level),
        last_seen_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.supprimer_appareil_natif(p_jeton TEXT)
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.push_appareils_natifs WHERE jeton = lower(p_jeton);
$$;

GRANT EXECUTE ON FUNCTION public.enregistrer_appareil_natif(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.supprimer_appareil_natif(TEXT) TO anon, authenticated;
