-- Le 07/12 la migration de sécurité a supprimé les policies SELECT publiques de storage.objects (listing des buckets).
-- Effet de bord : tout envoi avec upsert:true (et tout UPDATE/DELETE qui lit la ligne) échouait avec
-- « new row violates row-level security policy ». Les buckets restent publics (les URL publiques n'ont pas besoin de SELECT),
-- on redonne seulement la lecture aux admins (course-files) et à chaque utilisateur pour ses propres fichiers (avatars).
DROP POLICY IF EXISTS "Admins can read course files" ON storage.objects;
CREATE POLICY "Admins can read course files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'course-files' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users can read their own avatar files" ON storage.objects;
CREATE POLICY "Users can read their own avatar files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
