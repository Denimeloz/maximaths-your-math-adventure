DROP POLICY IF EXISTS "automatisms_public_read" ON public.automatisms;
CREATE POLICY "automatisms_public_read" ON public.automatisms FOR SELECT USING (is_published OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(),'admin')));
DROP POLICY IF EXISTS "tabch_public_read" ON public.tab_chapters;
CREATE POLICY "tabch_public_read" ON public.tab_chapters FOR SELECT USING (is_published OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(),'admin')));
DROP POLICY IF EXISTS "chres_public_read" ON public.chapter_resources;
CREATE POLICY "chres_public_read" ON public.chapter_resources FOR SELECT USING (is_published OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(),'admin')));
DROP POLICY IF EXISTS "rpres_public_read" ON public.revision_path_resources;
CREATE POLICY "rpres_public_read" ON public.revision_path_resources FOR SELECT USING (is_published OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(),'admin')));

ALTER FUNCTION public.admin_dashboard_stats() SECURITY INVOKER;
REVOKE EXECUTE ON FUNCTION public.admin_dashboard_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_dashboard_stats() TO authenticated;

CREATE OR REPLACE FUNCTION public.recent_news(p_days integer DEFAULT 7)
 RETURNS TABLE(id bigint, source_table text, title text, level text, created_at timestamp with time zone)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
#variable_conflict use_column
DECLARE
  n RECORD;
  visible BOOLEAN;
  autorisees CONSTANT TEXT[] := ARRAY['courses','activities','assignments','automatisms','chapter_podcasts','chapter_resources','class_info','club_activities','club_subjects','course_files','dnb_content','dnb_revision_resources','evaluations','exercises','games_genially','lessons','parent_resources','revision_path_files','revision_path_resources','spiral_resources','training_exercises','training_tests','videos','videos_et_conseils_pour_progresser'];
BEGIN
  FOR n IN
    SELECT p.id, p.source_table, p.row_id, p.title, p.level, p.created_at
    FROM public.pending_notifications p
    WHERE p.created_at > now() - make_interval(days => LEAST(GREATEST(COALESCE(p_days, 7), 1), 30))
      AND p.source_table = ANY(autorisees)
    ORDER BY p.created_at DESC
    LIMIT 100
  LOOP
    BEGIN
      EXECUTE format(
        'SELECT EXISTS (SELECT 1 FROM public.%I t WHERE t.id::text = $1 '
        'AND COALESCE((to_jsonb(t)->>''is_published'')::boolean, true))', n.source_table)
        INTO visible USING n.row_id;
    EXCEPTION WHEN OTHERS THEN
      visible := FALSE;
    END;
    IF visible THEN
      id := n.id; source_table := n.source_table; title := n.title; level := n.level; created_at := n.created_at;
      RETURN NEXT;
    END IF;
  END LOOP;
END;
$function$;

DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Course files are publicly accessible" ON storage.objects;