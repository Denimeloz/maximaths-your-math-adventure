-- Quiz : chaque parcours de Première a sa propre banque de questions (demande de l'oncle, 07/12/2026).
-- Avant, les trois parcours partageaient la classe « premiere » (qui suivait la spé maths).
--
-- Règle de séparation :
--   * premiere_stmg : le livret de 1re STMG (codes 1re-auto-livrets-*), déplacé, plus une copie des questions
--     communes de calcul, fonctions, pourcentages, statistiques, probabilités, suites, dérivation et second degré ;
--   * premiere_tc (tronc commun) : une copie des questions communes (mêmes thèmes, sans le second degré) ;
--   * premiere_spe : tout le reste, déplacé (les élèves déjà enregistrés gardent leur historique, les identifiants ne changent pas).
-- Dans les copies, on laisse de côté les questions « lourdes » (trigonométrie, produit scalaire, exponentielle, loi binomiale,
-- espérance, variance, discriminant, racines carrées...) : elles relèvent de la spé maths.
-- Les copies prennent un code à part (1re-tc-..., 1re-stmg-...) et gardent la série (publiée ou non) et le masquage de l'original.
-- Retour en arrière : UPDATE level = 'premiere' pour premiere_spe et premiere_stmg (codes 1re-auto-livrets), puis supprimer
-- les copies (codes 1re-tc-% et 1re-stmg-%).

BEGIN;

ALTER TABLE public.quiz_questions DROP CONSTRAINT IF EXISTS quiz_questions_level_check;
ALTER TABLE public.quiz_questions ADD CONSTRAINT quiz_questions_level_check
  CHECK (level IN ('6eme', '5eme', '4eme', '3eme', 'seconde', 'premiere', 'premiere_spe', 'premiere_tc', 'premiere_stmg', 'terminale'));

-- 1) copies pour le tronc commun
INSERT INTO public.quiz_questions (code, automatism_id, level, theme, position, enonce, figure, champs, solution, a_retenir, hidden, hors_serie)
SELECT '1re-tc-' || substr(code, 5), automatism_id, 'premiere_tc', theme, position, enonce, figure, champs, solution, a_retenir, hidden, hors_serie
  FROM public.quiz_questions
 WHERE level = 'premiere'
   AND code NOT LIKE '1re-auto-livrets-%'
   AND theme IN ('Nombres et calculs', 'Calcul littéral', 'Équations', 'Équations de droites', 'Fonctions', 'Pourcentages et évolutions',
                 'Statistiques', 'Probabilités', 'Suites', 'Dérivation')
   AND NOT ((enonce || ' ' || solution) ~* '(binomial|bernoulli|esp[ée]rance|variance|[ée]cart.type|convex|exponentiel|\\exp|e\^|\\ln|\\cos|\\sin|\\tan|radian|scalaire|discriminant|\\Delta|\\vec|trigonom|sqrt)')
ON CONFLICT (code) DO NOTHING;

-- 2) copies pour la STMG (les mêmes thèmes, plus le second degré)
INSERT INTO public.quiz_questions (code, automatism_id, level, theme, position, enonce, figure, champs, solution, a_retenir, hidden, hors_serie)
SELECT '1re-stmg-' || substr(code, 5), automatism_id, 'premiere_stmg', theme, position, enonce, figure, champs, solution, a_retenir, hidden, hors_serie
  FROM public.quiz_questions
 WHERE level = 'premiere'
   AND code NOT LIKE '1re-auto-livrets-%'
   AND theme IN ('Nombres et calculs', 'Calcul littéral', 'Équations', 'Équations de droites', 'Fonctions', 'Pourcentages et évolutions',
                 'Statistiques', 'Probabilités', 'Suites', 'Dérivation', 'Second degré')
   AND NOT ((enonce || ' ' || solution) ~* '(binomial|bernoulli|esp[ée]rance|variance|[ée]cart.type|convex|exponentiel|\\exp|e\^|\\ln|\\cos|\\sin|\\tan|radian|scalaire|discriminant|\\Delta|\\vec|trigonom|sqrt)')
ON CONFLICT (code) DO NOTHING;

-- 3) le livret de 1re STMG passe en STMG, tout le reste de l'ancienne banque en spé maths
UPDATE public.quiz_questions SET level = 'premiere_stmg' WHERE level = 'premiere' AND code LIKE '1re-auto-livrets-%';
UPDATE public.quiz_questions SET level = 'premiere_spe' WHERE level = 'premiere';

COMMIT;
