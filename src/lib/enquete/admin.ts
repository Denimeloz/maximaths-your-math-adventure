// L'enquête vue par l'administrateur : lecture directe des tables (les règles de la base ne les ouvrent qu'aux administrateurs).
// Les tables sont récentes : elles ne sont pas encore dans les types générés.
import { supabase } from "@/integrations/supabase/client";
import type { AccusationBilan, EnigmeBilan, JoueurBilan, ResultatBilan } from "./bilan";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const table = (nom: string) => (supabase as any).from(nom);

const PAGE = 1000;

/** Lit toute une table par pages de 1000 lignes. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function toutLire<T>(requete: (debut: number, fin: number) => PromiseLike<{ data: any[] | null; error: unknown }>): Promise<T[]> {
  const tout: T[] = [];
  for (let debut = 0; ; debut += PAGE) {
    const { data, error } = await requete(debut, debut + PAGE - 1);
    if (error) throw new Error("Lecture impossible.");
    tout.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) return tout;
  }
}

export interface SaisonAdmin {
  id: string;
  code: string;
  level: string;
  titre: string;
  debut: string;
  fin: string;
  publiee: boolean;
  tout_debloque: boolean;
  code_apercu: string | null;
}

export async function saisonsAdmin(): Promise<SaisonAdmin[]> {
  const { data, error } = await table("enquete_saisons")
    .select("id, code, level, titre, debut, fin, publiee, tout_debloque, code_apercu")
    .order("debut", { ascending: false });
  if (error) throw new Error("Impossible de charger les enquêtes.");
  return (data ?? []) as SaisonAdmin[];
}

/** Publier ou cacher une saison (le seul réglage modifiable ici). */
export async function publierSaison(id: string, publiee: boolean): Promise<void> {
  const { error } = await table("enquete_saisons").update({ publiee }).eq("id", id);
  if (error) throw new Error("Modification impossible.");
}

export interface DonneesSaison {
  joueurs: JoueurBilan[];
  enigmes: EnigmeBilan[];
  resultats: ResultatBilan[];
  accusations: AccusationBilan[];
}

/** Tout ce qu'il faut pour le bilan d'une saison. */
export async function donneesSaison(saison: string): Promise<DonneesSaison> {
  const joueurs = await toutLire<JoueurBilan>((d, f) =>
    table("enquete_joueurs").select("id, pseudo, test").eq("saison_id", saison).order("id").range(d, f));
  const { data: episodes, error } = await table("enquete_episodes").select("id, numero").eq("saison_id", saison);
  if (error) throw new Error("Lecture impossible.");
  const numero = new Map<string, number>((episodes ?? []).map((e: { id: string; numero: number }) => [e.id, e.numero]));
  const lignes = await toutLire<{ id: string; code: string; position: number; episode_id: string }>((d, f) =>
    table("enquete_enigmes").select("id, code, position, episode_id").in("episode_id", [...numero.keys()]).order("id").range(d, f));
  const enigmes = lignes.map((e) => ({ id: e.id, code: e.code, position: e.position, episode: numero.get(e.episode_id) ?? 0 }));
  const resultats = await toutLire<ResultatBilan>((d, f) =>
    table("enquete_resultats")
      .select("joueur_id, enigme_id, essais, resolue, revelee, points, enquete_joueurs!inner(saison_id)")
      .eq("enquete_joueurs.saison_id", saison).order("joueur_id").order("enigme_id").range(d, f));
  const accusations = await toutLire<AccusationBilan>((d, f) =>
    table("enquete_accusations")
      .select("joueur_id, essai, juste, points, enquete_joueurs!inner(saison_id)")
      .eq("enquete_joueurs.saison_id", saison).order("joueur_id").order("essai").range(d, f));
  return { joueurs, enigmes, resultats, accusations };
}
