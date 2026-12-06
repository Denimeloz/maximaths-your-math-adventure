-- Trois parcours de Première, chacun avec ses menus et ses contenus : spé maths, tronc commun, STMG.
-- Ajouts seulement : rien n'est modifié ni supprimé (la classe « premiere » existante reste valable).
-- Le quiz reste commun : il utilise toujours la banque « premiere » (quiz_questions n'est donc pas touchée).

-- Les cours utilisent la liste fermée course_level ; les autres tables de contenu stockent la classe en texte libre.
ALTER TYPE public.course_level ADD VALUE IF NOT EXISTS 'premiere_spe';
ALTER TYPE public.course_level ADD VALUE IF NOT EXISTS 'premiere_tc';
ALTER TYPE public.course_level ADD VALUE IF NOT EXISTS 'premiere_stmg';

-- Les comptes (classes suivies) et les liens d'inscription par classe acceptent les nouveaux parcours.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_classes_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_classes_check
  CHECK (classes <@ ARRAY['6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'premiere_spe', 'premiere_tc', 'premiere_stmg', 'terminale']::TEXT[]);

ALTER TABLE public.signup_links DROP CONSTRAINT IF EXISTS signup_links_classe_check;
ALTER TABLE public.signup_links ADD CONSTRAINT signup_links_classe_check
  CHECK (classe IN ('6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'premiere_spe', 'premiere_tc', 'premiere_stmg', 'terminale'));
