-- Profil élève verrouillé (01/01/2027).
-- Jusqu'ici, un élève pouvait changer lui-même son type de compte, sa classe, son prénom et son nom : il
-- disparaissait alors de la liste de sa classe (elle garde les comptes « élève » de cette classe), voyait les
-- dossiers d'une autre classe ou brouillait le suivi du professeur. Le verrou est ici, dans la base, pour qu'on ne
-- puisse pas le contourner en appelant directement l'API ; l'écran grise les mêmes champs.
--
-- Pour tout le monde sauf l'administration (les fonctions serveur passent, auth.uid() est alors vide) :
--   - pseudo et lien d'inscription : figés (comme avant) ;
--   - type de compte : figé dès qu'il est renseigné (on peut le renseigner une fois s'il est vide) ;
-- et, pour un compte « élève » :
--   - prénom et nom : figés ;
--   - classe : figée dès qu'elle est renseignée (on peut la renseigner une fois si elle est vide).
-- Un parent ou un enseignant garde la main sur ses classes et sur son nom.
--
-- Pour annuler : remettre la version de 20261028000000_inscription_par_classe.sql (pseudo et lien seulement).
CREATE OR REPLACE FUNCTION public.protect_profile_identity_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    NEW.username := OLD.username;
    NEW.signup_link_id := OLD.signup_link_id;

    IF OLD.account_type IS NOT NULL THEN
      NEW.account_type := OLD.account_type;
    END IF;

    IF OLD.account_type = 'eleve' THEN
      NEW.first_name := OLD.first_name;
      NEW.last_name := OLD.last_name;
      IF COALESCE(cardinality(OLD.classes), 0) > 0 THEN
        NEW.classes := OLD.classes;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
