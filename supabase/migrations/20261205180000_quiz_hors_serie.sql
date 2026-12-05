-- Quiz : des questions posées sans série sur le site (05/12/2026).
-- Une question « hors série » est posée sans support publié. Les autres suivent toujours la règle :
-- posées seulement si leur série est publiée (une série supprimée retire ses questions).
-- Les questions et leurs réponses ne sont PAS dans ce dépôt (public) : elles sont importées à part.

ALTER TABLE public.quiz_questions ADD COLUMN IF NOT EXISTS hors_serie BOOLEAN NOT NULL DEFAULT FALSE;

-- mêmes colonnes et mêmes droits qu'avant (réservée à la fonction serveur)
CREATE OR REPLACE VIEW public.quiz_questions_publiees
WITH (security_invoker = true) AS
  SELECT q.id, q.code, q.automatism_id, q.level, q.theme, q.position, q.enonce, q.figure,
         q.champs, q.solution, q.a_retenir, a.academic_year_id
    FROM public.quiz_questions q
    LEFT JOIN public.automatisms a ON a.id = q.automatism_id
   WHERE NOT q.hidden AND (q.hors_serie OR a.is_published);
