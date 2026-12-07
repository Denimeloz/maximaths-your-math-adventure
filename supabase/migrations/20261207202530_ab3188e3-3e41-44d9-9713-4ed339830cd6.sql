CREATE OR REPLACE FUNCTION public.recent_news(p_days integer DEFAULT 7)
 RETURNS TABLE(id bigint, source_table text, title text, level text, created_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT p.id, p.source_table, p.title, p.level, p.created_at
  FROM public.pending_notifications p
  WHERE p.created_at > now() - make_interval(days => LEAST(GREATEST(COALESCE(p_days, 7), 1), 30))
    AND CASE p.source_table
      WHEN 'courses' THEN EXISTS (SELECT 1 FROM public.courses t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'activities' THEN EXISTS (SELECT 1 FROM public.activities t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'assignments' THEN EXISTS (SELECT 1 FROM public.assignments t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'automatisms' THEN EXISTS (SELECT 1 FROM public.automatisms t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'chapter_podcasts' THEN EXISTS (SELECT 1 FROM public.chapter_podcasts t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'chapter_resources' THEN EXISTS (SELECT 1 FROM public.chapter_resources t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'class_info' THEN EXISTS (SELECT 1 FROM public.class_info t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'club_activities' THEN EXISTS (SELECT 1 FROM public.club_activities t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'club_subjects' THEN EXISTS (SELECT 1 FROM public.club_subjects t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'course_files' THEN EXISTS (SELECT 1 FROM public.course_files t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'dnb_content' THEN EXISTS (SELECT 1 FROM public.dnb_content t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'dnb_revision_resources' THEN EXISTS (SELECT 1 FROM public.dnb_revision_resources t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'evaluations' THEN EXISTS (SELECT 1 FROM public.evaluations t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'exercises' THEN EXISTS (SELECT 1 FROM public.exercises t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'games_genially' THEN EXISTS (SELECT 1 FROM public.games_genially t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'lessons' THEN EXISTS (SELECT 1 FROM public.lessons t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'parent_resources' THEN EXISTS (SELECT 1 FROM public.parent_resources t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'revision_path_files' THEN EXISTS (SELECT 1 FROM public.revision_path_files t WHERE t.id::text = p.row_id)
      WHEN 'revision_path_resources' THEN EXISTS (SELECT 1 FROM public.revision_path_resources t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'spiral_resources' THEN EXISTS (SELECT 1 FROM public.spiral_resources t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'training_exercises' THEN EXISTS (SELECT 1 FROM public.training_exercises t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'training_tests' THEN EXISTS (SELECT 1 FROM public.training_tests t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'videos' THEN EXISTS (SELECT 1 FROM public.videos t WHERE t.id::text = p.row_id AND t.is_published)
      WHEN 'videos_et_conseils_pour_progresser' THEN EXISTS (SELECT 1 FROM public.videos_et_conseils_pour_progresser t WHERE t.id::text = p.row_id AND t.is_published)
      ELSE false
    END
  ORDER BY p.created_at DESC
  LIMIT 100
$function$;