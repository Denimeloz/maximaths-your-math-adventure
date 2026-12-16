-- MaxiEnquête (16/12/2026) : une enquête de maths par saison de deux semaines, un épisode par jour.
-- Les récits, les énigmes et leurs réponses ne sont PAS dans ce dépôt (public) : ils sont importés à part.
-- Tout passe par la fonction serveur `enquete` (clé serveur) : aucune table n'est lisible par un visiteur.
-- Le joueur n'a pas de compte : un pseudo et un code secret gardé sur son appareil (les comptes élèves
-- arrivent en janvier 2027).

CREATE TABLE IF NOT EXISTS public.enquete_saisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- clé stable, par exemple 3e-saison-1
  code TEXT NOT NULL UNIQUE,
  level TEXT NOT NULL CHECK (level IN ('6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'terminale')),
  titre TEXT NOT NULL,
  accroche TEXT NOT NULL DEFAULT '',
  -- premier jour de la saison (heure d'Abidjan = UTC) ; l'épisode n s'ouvre `jour` jours plus tard
  debut DATE NOT NULL,
  fin DATE NOT NULL,
  -- test : tout est ouvert d'un coup (les joueurs d'une saison de test sont écartés du classement)
  tout_debloque BOOLEAN NOT NULL DEFAULT FALSE,
  publiee BOOLEAN NOT NULL DEFAULT FALSE,
  -- mot de passe d'aperçu : ouvre une saison non publiée, en mode test
  code_apercu TEXT,
  -- les suspects, les armes et les lieux : [{ id, nom, detail }]
  cadre JSONB NOT NULL CHECK (jsonb_typeof(cadre) = 'object'),
  -- la solution : { suspect, arme, lieu } : ne sort qu'après une accusation juste ou la fin de la saison
  coupable JSONB NOT NULL CHECK (jsonb_typeof(coupable) = 'object'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enquete_episodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  saison_id UUID NOT NULL REFERENCES public.enquete_saisons (id) ON DELETE CASCADE,
  numero INTEGER NOT NULL,
  -- jours après le début de la saison
  jour INTEGER NOT NULL CHECK (jour >= 0),
  titre TEXT NOT NULL,
  recit TEXT NOT NULL,
  -- l'indice donné quand l'épisode est terminé, et ce qu'il écarte : { suspects: [], armes: [], lieux: [] }
  indice TEXT NOT NULL DEFAULT '',
  elimine JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (saison_id, numero)
);

CREATE TABLE IF NOT EXISTS public.enquete_enigmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id UUID NOT NULL REFERENCES public.enquete_episodes (id) ON DELETE CASCADE,
  -- clé stable pour réimporter sans doublon, par exemple 3e-s1-e2-q1
  code TEXT NOT NULL UNIQUE,
  position INTEGER NOT NULL DEFAULT 0,
  enonce TEXT NOT NULL,
  figure TEXT,
  -- champs de réponse, avec les réponses attendues : ne sortent jamais du serveur
  champs JSONB NOT NULL CHECK (jsonb_typeof(champs) = 'array' AND jsonb_array_length(champs) > 0),
  solution TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 10 CHECK (points > 0),
  hidden BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.enquete_joueurs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  saison_id UUID NOT NULL REFERENCES public.enquete_saisons (id) ON DELETE CASCADE,
  pseudo TEXT NOT NULL,
  -- pseudo en minuscules, sans accents : deux pseudos ne diffèrent pas par la casse
  pseudo_cle TEXT NOT NULL,
  -- empreinte du code secret gardé sur l'appareil
  jeton_hash TEXT NOT NULL,
  test BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (saison_id, pseudo_cle)
);

-- une ligne par énigme travaillée : essais utilisés, résolue ou solution révélée, points gagnés
CREATE TABLE IF NOT EXISTS public.enquete_resultats (
  joueur_id UUID NOT NULL REFERENCES public.enquete_joueurs (id) ON DELETE CASCADE,
  enigme_id UUID NOT NULL REFERENCES public.enquete_enigmes (id) ON DELETE CASCADE,
  essais INTEGER NOT NULL DEFAULT 0,
  resolue BOOLEAN NOT NULL DEFAULT FALSE,
  revelee BOOLEAN NOT NULL DEFAULT FALSE,
  points INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (joueur_id, enigme_id)
);

CREATE TABLE IF NOT EXISTS public.enquete_accusations (
  joueur_id UUID NOT NULL REFERENCES public.enquete_joueurs (id) ON DELETE CASCADE,
  essai INTEGER NOT NULL,
  suspect TEXT NOT NULL,
  arme TEXT NOT NULL,
  lieu TEXT NOT NULL,
  juste BOOLEAN NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (joueur_id, essai)
);

CREATE INDEX IF NOT EXISTS enquete_episodes_saison_idx ON public.enquete_episodes (saison_id);
CREATE INDEX IF NOT EXISTS enquete_enigmes_episode_idx ON public.enquete_enigmes (episode_id);
CREATE INDEX IF NOT EXISTS enquete_joueurs_saison_idx ON public.enquete_joueurs (saison_id);

-- Le classement : points, énigmes terminées et dernier résultat (pour départager).
CREATE OR REPLACE VIEW public.enquete_scores
WITH (security_invoker = true) AS
  SELECT j.id AS joueur_id, j.saison_id, j.pseudo, j.test,
         COALESCE(r.points, 0) + COALESCE(a.points, 0) AS points,
         COALESCE(r.nb, 0) AS enigmes,
         COALESCE(GREATEST(r.dernier, a.dernier), r.dernier, a.dernier, j.created_at) AS dernier
    FROM public.enquete_joueurs j
    LEFT JOIN (SELECT joueur_id, SUM(points) AS points, COUNT(*) AS nb, MAX(updated_at) AS dernier
                 FROM public.enquete_resultats WHERE resolue OR revelee GROUP BY joueur_id) r ON r.joueur_id = j.id
    LEFT JOIN (SELECT joueur_id, SUM(points) AS points, MAX(created_at) AS dernier
                 FROM public.enquete_accusations GROUP BY joueur_id) a ON a.joueur_id = j.id;

ALTER TABLE public.enquete_saisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquete_episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquete_enigmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquete_joueurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquete_resultats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquete_accusations ENABLE ROW LEVEL SECURITY;

-- Seuls les administrateurs lisent et modifient. Les joueurs passent par la fonction serveur.
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['enquete_saisons', 'enquete_episodes', 'enquete_enigmes',
                           'enquete_joueurs', 'enquete_resultats', 'enquete_accusations'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Admins manage %1$s" ON public.%1$s', t);
    EXECUTE format(
      'CREATE POLICY "Admins manage %1$s" ON public.%1$s FOR ALL TO authenticated '
      || 'USING (public.has_role(auth.uid(), ''admin'')) WITH CHECK (public.has_role(auth.uid(), ''admin''))', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
  END LOOP;
END $$;

REVOKE ALL ON public.enquete_scores FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.enquete_scores TO service_role;
