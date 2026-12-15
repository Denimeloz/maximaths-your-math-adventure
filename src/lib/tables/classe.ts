// Pour l'administration : ce que les élèves connectés savent de leurs tables (lecture permise aux administrateurs seulement).
import { supabase } from "@/integrations/supabase/client";
import { FACTEURS, TABLES, cle, parTable, type Progres } from "./moteur";

// Table pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;

export interface EleveTables {
  user_id: string;
  nom: string;
  classes: string[];
  progres: Progres;
  /** Dernière fois qu'il a joué. */
  dernier: string;
  /** Combien de tables (sur 12) sont sues. */
  sues: number;
  /** Calculs essayés, sur 108 (12 tables × 9 facteurs). */
  essayes: number;
}

interface Ligne {
  user_id: string;
  notion: string;
  vues: number;
  points: number | string;
  serie: number;
  updated_at: string;
}

/** Toutes les lignes « tables », page par page (la base en rend 1000 à la fois). */
async function toutesLesLignes(): Promise<Ligne[]> {
  const lignes: Ligne[] = [];
  for (let debut = 0; debut < 50000; debut += 1000) {
    const { data, error } = await base
      .from("suivi_notions")
      .select("user_id, notion, vues, points, serie, updated_at")
      .eq("domaine", "tables")
      .order("user_id")
      .order("notion")
      .range(debut, debut + 999);
    if (error) throw new Error(error.message);
    lignes.push(...((data ?? []) as Ligne[]));
    if (!data || data.length < 1000) break;
  }
  return lignes;
}

export async function lireTablesDesEleves(): Promise<EleveTables[]> {
  const lignes = await toutesLesLignes();
  if (!lignes.length) return [];
  const parEleve = new Map<string, Ligne[]>();
  for (const l of lignes) parEleve.set(l.user_id, [...(parEleve.get(l.user_id) ?? []), l]);

  const ids = [...parEleve.keys()];
  const profils: { user_id: string; first_name: string; last_name: string; classes: string[] | null }[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await base.from("profiles").select("user_id, first_name, last_name, classes").in("user_id", ids.slice(i, i + 200));
    if (error) throw new Error(error.message);
    profils.push(...(data ?? []));
  }
  const parId = new Map(profils.map((p) => [p.user_id, p]));

  return ids
    .map((id) => {
      const des = parEleve.get(id)!;
      const progres: Progres = Object.fromEntries(des.map((l) => [l.notion, { vues: l.vues, reussies: Number(l.points), serie: l.serie }]));
      const p = parId.get(id);
      return {
        user_id: id,
        nom: [p?.first_name, p?.last_name].filter(Boolean).join(" ") || "Sans nom",
        classes: p?.classes ?? [],
        progres,
        dernier: des.map((l) => l.updated_at).sort().at(-1) ?? "",
        sues: parTable(progres).filter((t) => t.statut === "fort").length,
        essayes: TABLES.reduce((n, t) => n + FACTEURS.filter((f) => progres[cle(t, f)]?.vues).length, 0),
      };
    })
    .sort((a, b) => b.dernier.localeCompare(a.dernier));
}

/** Tous les élèves mis ensemble : la table que la classe retient le moins bien ressort. */
export function progresDeLaClasse(eleves: EleveTables[]): Progres {
  const total: Progres = {};
  for (const e of eleves)
    for (const [k, s] of Object.entries(e.progres)) {
      const avant = total[k] ?? { vues: 0, reussies: 0, serie: 0 };
      total[k] = { vues: avant.vues + s.vues, reussies: avant.reussies + s.reussies, serie: Math.max(avant.serie, s.serie) };
    }
  return total;
}
