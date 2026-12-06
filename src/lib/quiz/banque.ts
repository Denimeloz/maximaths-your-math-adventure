// Côté administration : lire la banque de questions du quiz pour la compter. La base réserve la table aux administrateurs.
import { supabase } from "@/integrations/supabase/client";
import { compterBanque, type LigneQuestion } from "./banque-calcul";

// Tables pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;
const PAGE = 1000;

export async function lireBanque() {
  const lignes: LigneQuestion[] = [];
  for (let debut = 0; ; debut += PAGE) {
    const { data, error } = await base
      .from("quiz_questions")
      .select("level, theme, hidden, hors_serie, automatism_id")
      .order("id")
      .range(debut, debut + PAGE - 1);
    if (error) throw new Error(error.message);
    lignes.push(...((data ?? []) as LigneQuestion[]));
    if (!data || data.length < PAGE) break;
  }
  const { data: series, error } = await base.from("automatisms").select("id").eq("is_published", true);
  if (error) throw new Error(error.message);
  const publiees = new Set<string>(((series ?? []) as { id: string }[]).map((s) => s.id));
  return compterBanque(lignes, publiees);
}
