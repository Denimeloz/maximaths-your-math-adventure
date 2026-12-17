// Pour l'administration : lit dans la base les exercices et les jeux des élèves connectés (lecture permise aux administrateurs seulement).
import { supabase } from "@/integrations/supabase/client";
import type { EleveSuivi, LigneSuivi } from "./tableau";

// Table pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;

async function toutesLesLignes(): Promise<LigneSuivi[]> {
  const lignes: LigneSuivi[] = [];
  for (let debut = 0; debut < 100000; debut += 1000) {
    const { data, error } = await base
      .from("suivi_notions")
      .select("user_id, domaine, niveau, notion, vues, points, serie, updated_at")
      .in("domaine", ["exercices", "jeux"])
      .order("user_id")
      .order("notion")
      .range(debut, debut + 999);
    if (error) throw new Error(error.message);
    lignes.push(...((data ?? []) as (Omit<LigneSuivi, "points"> & { points: number | string })[]).map((l) => ({ ...l, points: Number(l.points) })));
    if (!data || data.length < 1000) break;
  }
  return lignes;
}

export async function lireSuiviDesEleves(): Promise<EleveSuivi[]> {
  const lignes = await toutesLesLignes();
  if (!lignes.length) return [];
  const parEleve = new Map<string, LigneSuivi[]>();
  for (const l of lignes) parEleve.set(l.user_id, [...(parEleve.get(l.user_id) ?? []), l]);

  const ids = [...parEleve.keys()];
  const profils: { user_id: string; first_name: string; last_name: string; classes: string[] | null }[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await base.from("profiles").select("user_id, first_name, last_name, classes").in("user_id", ids.slice(i, i + 200));
    if (error) throw new Error(error.message);
    profils.push(...(data ?? []));
  }
  const parId = new Map(profils.map((p) => [p.user_id, p]));
  return ids.map((id) => {
    const p = parId.get(id);
    return { user_id: id, nom: [p?.first_name, p?.last_name].filter(Boolean).join(" ") || "Sans nom", classes: p?.classes ?? [], lignes: parEleve.get(id)! };
  });
}
