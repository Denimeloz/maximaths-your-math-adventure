-- Lives : le lien du replay (ajouté après la séance) et la date du rappel envoyé aux abonnés (une seule fois par séance).
ALTER TABLE public.lives_planning
  ADD COLUMN IF NOT EXISTS replay_link TEXT
    CHECK (replay_link IS NULL OR (replay_link ~* '^https://[^[:space:]]+$' AND char_length(replay_link) <= 500)),
  ADD COLUMN IF NOT EXISTS rappel_envoye_at TIMESTAMP WITH TIME ZONE;
