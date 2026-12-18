-- « Examens blancs » : rubrique des classes d'examen (Première spé maths, Terminale).
-- Comme « Prépa DNB » en 3ème : un sujet en PDF, son corrigé en PDF, des liens. Par année scolaire et par classe.
-- Un examen est masqué par défaut : on le publie quand on le décide (la publication prévient les abonnés).

CREATE TABLE IF NOT EXISTS public.examens_blancs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  academic_year_id uuid REFERENCES public.academic_years(id) ON DELETE SET NULL,
  level text NOT NULL,
  title text NOT NULL,
  description text,
  session_label text,
  file_url text,
  correction_url text,
  resource_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT false,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS examens_blancs_annee_classe_idx
  ON public.examens_blancs (academic_year_id, level, order_index);

GRANT SELECT ON public.examens_blancs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.examens_blancs TO authenticated;
GRANT ALL ON public.examens_blancs TO service_role;

ALTER TABLE public.examens_blancs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view published mock exams" ON public.examens_blancs;
CREATE POLICY "Anyone can view published mock exams"
ON public.examens_blancs FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Admins can manage all mock exams" ON public.examens_blancs;
CREATE POLICY "Admins can manage all mock exams"
ON public.examens_blancs FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP TRIGGER IF EXISTS update_examens_blancs_updated_at ON public.examens_blancs;
CREATE TRIGGER update_examens_blancs_updated_at
BEFORE UPDATE ON public.examens_blancs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Notification push à la publication, comme pour les autres documents
DROP TRIGGER IF EXISTS queue_new_content ON public.examens_blancs;
CREATE TRIGGER queue_new_content
AFTER INSERT OR UPDATE OF is_published ON public.examens_blancs
FOR EACH ROW EXECUTE FUNCTION public.queue_new_content();
