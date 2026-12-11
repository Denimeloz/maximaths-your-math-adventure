-- Audit de sécurité du 11/12/2026 : la policy « System can insert notifications » (WITH CHECK true) laissait n'importe quel compte connecté
-- créer une notification pour n'importe quel utilisateur (faux messages, liens piégés). Aucun code de l'application n'insère dans cette table
-- côté client ; les déclencheurs SECURITY DEFINER contournent la RLS. Les admins gardent « Admins can manage all notifications ».
DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
