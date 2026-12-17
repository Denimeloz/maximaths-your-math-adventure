-- Le planning des lives : des séances en direct (Meet, YouTube...) que le professeur annonce par classe.
-- Rien de secret : le lien est affiché aux élèves de la classe ; seuls les administrateurs écrivent.

CREATE TABLE IF NOT EXISTS public.lives_planning (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  level TEXT NOT NULL,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  description TEXT CHECK (description IS NULL OR char_length(description) <= 600),
  starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK (duration_minutes BETWEEN 5 AND 360),
  link TEXT NOT NULL CHECK (link ~* '^https://[^[:space:]]+$' AND char_length(link) <= 500),
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lives_planning_level_debut ON public.lives_planning (level, starts_at);

ALTER TABLE public.lives_planning ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage lives_planning" ON public.lives_planning;
CREATE POLICY "Admins can manage lives_planning"
ON public.lives_planning FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Anyone can view published lives_planning" ON public.lives_planning;
CREATE POLICY "Anyone can view published lives_planning"
ON public.lives_planning FOR SELECT
USING (is_published = true);
