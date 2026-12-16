-- MaxiJOA (16/12/2026) : Jeux Olympiques d'Automatismes, des épreuves de calcul mental (tir à l'arc, saut à la
-- perche, 110 m haies). La banque de questions (et ses réponses) n'est PAS dans ce dépôt (public) : elle est
-- importée à part. Tout passe par la fonction serveur `joa` (clé serveur) : aucune table n'est lisible par un
-- visiteur. Pas de compte : on joue, on voit sa note, son meilleur score reste sur l'appareil.

CREATE TABLE IF NOT EXISTS public.joa_fiches (
  numero INTEGER PRIMARY KEY CHECK (numero BETWEEN 1 AND 99),
  titre TEXT NOT NULL,
  methode TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.joa_questions (
  -- clé stable, par exemple joa-f01-b01
  id TEXT PRIMARY KEY,
  fiche INTEGER NOT NULL REFERENCES public.joa_fiches (numero) ON DELETE CASCADE,
  niveau TEXT NOT NULL CHECK (niveau IN ('bronze', 'argent', 'or')),
  -- 1 = la plus facile du niveau
  rang INTEGER NOT NULL CHECK (rang >= 1),
  -- texte avec formules entre $ $
  enonce TEXT NOT NULL,
  -- le texte à lire à voix haute (110 m haies)
  oral TEXT NOT NULL,
  -- [{ type, attendu, etiquette?, unite? }] comme les questions du quiz
  champs JSONB NOT NULL CHECK (jsonb_typeof(champs) = 'array' AND jsonb_array_length(champs) BETWEEN 1 AND 3),
  solution TEXT NOT NULL DEFAULT '',
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS joa_questions_fiche_niveau_idx ON public.joa_questions (fiche, niveau, rang);

ALTER TABLE public.joa_fiches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.joa_questions ENABLE ROW LEVEL SECURITY;

-- Seuls les administrateurs lisent et modifient. Les joueurs passent par la fonction serveur.
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['joa_fiches', 'joa_questions'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Admins manage %1$s" ON public.%1$s', t);
    EXECUTE format(
      'CREATE POLICY "Admins manage %1$s" ON public.%1$s FOR ALL TO authenticated '
      || 'USING (public.has_role(auth.uid(), ''admin'')) WITH CHECK (public.has_role(auth.uid(), ''admin''))', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
  END LOOP;
END $$;
