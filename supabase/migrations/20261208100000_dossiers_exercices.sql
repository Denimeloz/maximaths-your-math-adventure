-- Espace professeur : les dossiers d'exercices (comme LaboMEP) et le suivi des séries (08/12/2026).
-- 1. Un dossier = une liste d'exercices interactifs, donnée à une classe, avec une date limite.
-- 2. Chaque série d'exercice terminée par un élève connecté est gardée : l'enseignant voit qui a fait quoi, avec quel score et quand.
-- Ajouts seulement : rien n'est modifié ni supprimé. Les comptes administrateurs ne sont pas enregistrés côté site.

CREATE TABLE IF NOT EXISTS public.dossiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titre TEXT NOT NULL CHECK (length(btrim(titre)) > 0),
  description TEXT NOT NULL DEFAULT '',
  classe TEXT NOT NULL CHECK (classe IN ('6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'premiere_spe', 'premiere_tc', 'premiere_stmg', 'terminale')),
  date_limite TIMESTAMPTZ,
  -- tant qu'un dossier n'est pas publié, seuls les administrateurs le voient
  publie BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dossier_exercices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dossier_id UUID NOT NULL REFERENCES public.dossiers (id) ON DELETE CASCADE,
  -- identifiants du catalogue des exercices interactifs (src/lib/exercices) : pas de clé étrangère, le catalogue est dans le code
  chapitre_id TEXT NOT NULL,
  exercice_id TEXT NOT NULL,
  ordre INTEGER NOT NULL DEFAULT 0,
  UNIQUE (dossier_id, chapitre_id, exercice_id)
);

CREATE TABLE IF NOT EXISTS public.exercice_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  chapitre_id TEXT NOT NULL,
  exercice_id TEXT NOT NULL,
  graine INTEGER,
  -- score sur score_max (5 questions, 1 point du premier coup, 0,5 au deuxième essai, 0,25 au troisième)
  score NUMERIC(4, 2) NOT NULL CHECK (score >= 0),
  score_max NUMERIC(4, 2) NOT NULL CHECK (score_max > 0),
  dossier_id UUID REFERENCES public.dossiers (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (score <= score_max)
);

CREATE INDEX IF NOT EXISTS dossier_exercices_dossier_idx ON public.dossier_exercices (dossier_id, ordre);
CREATE INDEX IF NOT EXISTS exercice_series_user_idx ON public.exercice_series (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS exercice_series_exercice_idx ON public.exercice_series (chapitre_id, exercice_id, created_at DESC);
CREATE INDEX IF NOT EXISTS dossiers_classe_idx ON public.dossiers (classe, created_at DESC);

ALTER TABLE public.dossiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dossier_exercices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercice_series ENABLE ROW LEVEL SECURITY;

-- Les administrateurs gèrent tout
DROP POLICY IF EXISTS "Admins manage dossiers" ON public.dossiers;
CREATE POLICY "Admins manage dossiers" ON public.dossiers
  FOR ALL USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins manage dossier exercises" ON public.dossier_exercices;
CREATE POLICY "Admins manage dossier exercises" ON public.dossier_exercices
  FOR ALL USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Un élève voit les dossiers publiés de sa classe (celles de son profil)
DROP POLICY IF EXISTS "Students read their class dossiers" ON public.dossiers;
CREATE POLICY "Students read their class dossiers" ON public.dossiers
  FOR SELECT TO authenticated
  USING (
    publie
    AND classe = ANY (
      SELECT unnest(p.classes) FROM public.profiles p WHERE p.user_id = auth.uid()
    )
  );

-- ... et leurs exercices (la lecture du dossier applique déjà la règle ci-dessus)
DROP POLICY IF EXISTS "Students read their dossier exercises" ON public.dossier_exercices;
CREATE POLICY "Students read their dossier exercises" ON public.dossier_exercices
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.dossiers d WHERE d.id = dossier_id));

-- Chacun lit et enregistre ses propres séries ; les administrateurs lisent tout
DROP POLICY IF EXISTS "Read own exercise series" ON public.exercice_series;
CREATE POLICY "Read own exercise series" ON public.exercice_series
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Insert own exercise series" ON public.exercice_series;
CREATE POLICY "Insert own exercise series" ON public.exercice_series
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dossiers, public.dossier_exercices TO authenticated;
GRANT SELECT, INSERT ON public.exercice_series TO authenticated;
