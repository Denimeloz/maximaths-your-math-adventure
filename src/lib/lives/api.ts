// Le planning des lives : lecture pour les élèves, écriture pour l'administrateur (les règles sont dans la base).
import { supabase } from "@/integrations/supabase/client";
import type { Live } from "./lives";

// la table est récente : elle n'est pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const table = () => (supabase as any).from("lives_planning");

/** Les séances publiées d'une classe, des dernières semaines aux prochaines. */
export async function livesDeLaClasse(niveau: string): Promise<Live[]> {
  const depuis = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data, error } = await table().select("*").eq("level", niveau).eq("is_published", true).gte("starts_at", depuis).order("starts_at");
  if (error) throw new Error("Le planning est indisponible pour le moment.");
  return (data ?? []) as Live[];
}

/** Toutes les séances (d'une classe si elle est donnée), publiées ou non (administrateur). */
export async function livesAdmin(niveau?: string): Promise<Live[]> {
  const requete = table().select("*");
  const { data, error } = await (niveau ? requete.eq("level", niveau) : requete).order("starts_at", { ascending: false });
  if (error) throw new Error("Impossible de charger les lives.");
  return (data ?? []) as Live[];
}

export type LiveSaisi = Omit<Live, "id">;

export async function enregistrerLive(id: string | null, live: LiveSaisi): Promise<void> {
  const { error } = id ? await table().update({ ...live, updated_at: new Date().toISOString() }).eq("id", id) : await table().insert(live);
  if (error) throw new Error("Enregistrement impossible : vérifie le lien (https) et la date.");
}

export async function supprimerLive(id: string): Promise<void> {
  const { error } = await table().delete().eq("id", id);
  if (error) throw new Error("Suppression impossible.");
}
