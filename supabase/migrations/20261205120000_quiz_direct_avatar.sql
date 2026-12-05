-- Quiz en direct : le personnage choisi par chaque joueur (« animal.accessoire »), 05/12/2026.
ALTER TABLE public.quiz_direct_joueurs ADD COLUMN IF NOT EXISTS avatar TEXT NOT NULL DEFAULT ''
  CHECK (char_length(avatar) <= 40);
