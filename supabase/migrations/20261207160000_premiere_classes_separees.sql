-- La classe « Première » se divise en trois parcours dans les menus (demande de l'oncle, 07/12/2026) :
-- Première spé maths, Première tronc commun, Première STMG.
--
-- Règle : tout le contenu déjà publié sous « Première » (dérivation, suites, second degré, probabilités conditionnelles,
-- automatismes « Dérivabilité », fiches de révision) est de la spé maths : il passe en premiere_spe, les identifiants ne changent pas.
-- Les parcours tronc commun et STMG commencent vides, prêts à recevoir leurs contenus depuis l'administration.
--
-- Retour en arrière : UPDATE ... SET level = 'premiere' WHERE level = 'premiere_spe' sur les mêmes tables (aucun contenu spé n'existait avant),
-- supprimer les lignes premiere_tc et premiere_stmg de year_classes, et remettre class_level = 'premiere' sur la ligne premiere_spe.

BEGIN;

-- 1) le menu : la ligne « premiere » devient « premiere_spe », puis on ajoute les deux autres parcours dans chaque année concernée
UPDATE public.year_classes SET class_level = 'premiere_spe', display_order = 6 WHERE class_level = 'premiere';

INSERT INTO public.year_classes (academic_year_id, class_level, display_order)
SELECT a.academic_year_id, v.niveau, v.ordre
  FROM (SELECT DISTINCT academic_year_id FROM public.year_classes WHERE class_level = 'premiere_spe') a
 CROSS JOIN (VALUES ('premiere_tc', 7), ('premiere_stmg', 8)) AS v(niveau, ordre)
ON CONFLICT (academic_year_id, class_level) DO NOTHING;

-- 2) les contenus
UPDATE public.activities SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.assignments SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.automatisms SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.class_info SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.class_photos SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.courses SET level = 'premiere_spe' WHERE level::text = 'premiere';
UPDATE public.evaluations SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.games_genially SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.pending_notifications SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.revision_path_files SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.revision_path_resources SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.spiral_resources SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.tab_chapters SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.training_exercises SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.training_tests SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.videos_et_conseils_pour_progresser SET level = 'premiere_spe' WHERE level = 'premiere';

-- 3) les comptes et les abonnements (aucun élève n'était inscrit en « premiere » au 07/12/2026 : par précaution)
UPDATE public.profiles SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.profiles SET classes = array_replace(classes, 'premiere', 'premiere_spe') WHERE 'premiere' = ANY(classes);
UPDATE public.push_subscriptions SET level = 'premiere_spe' WHERE level = 'premiere';
UPDATE public.signup_links SET classe = 'premiere_spe' WHERE classe = 'premiere';

COMMIT;
