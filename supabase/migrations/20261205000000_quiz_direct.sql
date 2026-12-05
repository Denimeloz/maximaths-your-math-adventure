-- Quiz en direct, à plusieurs (05/12/2026).
-- Aucun compte n'est demandé aux joueurs : un pseudo et un jeton d'appareil (seule son empreinte est gardée).
-- Seule la fonction serveur `quiz` lit et écrit ces tables. Les parties de plus d'un jour sont supprimées.

CREATE TABLE IF NOT EXISTS public.quiz_directs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  level TEXT NOT NULL,
  question_ids UUID[] NOT NULL CHECK (cardinality(question_ids) > 0),
  secondes INTEGER NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('joue', 'anime')),
  createur TEXT NOT NULL,
  -- question en cours, et ses heures de début et de fin en millisecondes (0 : pas commencé)
  numero INTEGER NOT NULL DEFAULT 0,
  debut BIGINT NOT NULL DEFAULT 0,
  fin BIGINT NOT NULL DEFAULT 0,
  fini BOOLEAN NOT NULL DEFAULT FALSE,
  cree BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS quiz_directs_cree_idx ON public.quiz_directs (cree);

CREATE TABLE IF NOT EXISTS public.quiz_direct_joueurs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  direct_id UUID NOT NULL REFERENCES public.quiz_directs (id) ON DELETE CASCADE,
  pseudo TEXT NOT NULL CHECK (char_length(pseudo) BETWEEN 2 AND 16),
  jeton TEXT NOT NULL,
  retire BOOLEAN NOT NULL DEFAULT FALSE,
  score INTEGER NOT NULL DEFAULT 0,
  serie INTEGER NOT NULL DEFAULT 0,
  serie_index INTEGER NOT NULL DEFAULT -1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS quiz_direct_pseudo_idx ON public.quiz_direct_joueurs (direct_id, lower(pseudo));

CREATE TABLE IF NOT EXISTS public.quiz_direct_reponses (
  joueur_id UUID NOT NULL REFERENCES public.quiz_direct_joueurs (id) ON DELETE CASCADE,
  direct_id UUID NOT NULL REFERENCES public.quiz_directs (id) ON DELETE CASCADE,
  numero INTEGER NOT NULL,
  juste BOOLEAN NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (joueur_id, numero)
);

CREATE INDEX IF NOT EXISTS quiz_direct_reponses_idx ON public.quiz_direct_reponses (direct_id, numero);

-- Aucune règle d'accès : ni les visiteurs ni les élèves ne touchent à ces tables.
ALTER TABLE public.quiz_directs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_direct_joueurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_direct_reponses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.quiz_directs, public.quiz_direct_joueurs, public.quiz_direct_reponses FROM anon, authenticated;
