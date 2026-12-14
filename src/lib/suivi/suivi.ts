// Ce qu'un élève connecté réussit ou non, activité par activité, gardé dans son compte.
// Tant que la base n'a pas la table `suivi_notions`, rien n'est gardé et rien ne casse.
import { useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { LigneSuivi, Trace } from "./bilan";

// Table et fonction pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;

export function envoyer(traces: Trace[]) {
  if (traces.length) void base.rpc("suivi_noter", { reponses: traces }).then(() => undefined, () => undefined);
}

/** Les lignes d'un compte ; `null` si elles ne sont pas lisibles. */
export async function lireSuivi(userId: string, domaine?: Trace["domaine"]): Promise<LigneSuivi[] | null> {
  let requete = base.from("suivi_notions").select("domaine, niveau, notion, vues, points, serie").eq("user_id", userId);
  if (domaine) requete = requete.eq("domaine", domaine);
  const { data, error } = await requete.limit(3000);
  return error ? null : ((data ?? []) as LigneSuivi[]).map((l) => ({ ...l, points: Number(l.points) }));
}

/** Pour les exercices et les jeux : garde une réponse dans le compte de l'élève connecté (pas des administrateurs). */
export function useSuivi() {
  const { user, isAdmin } = useAuth();
  const eleve = !!user && !isAdmin;
  return useCallback(
    (domaine: Trace["domaine"], niveau: string, notion: string, points: number) => {
      if (eleve) envoyer([{ domaine, niveau, notion, points }]);
    },
    [eleve],
  );
}
