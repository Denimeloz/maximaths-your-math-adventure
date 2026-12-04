// Les réglages du quiz, côté administration. La base les réserve aux administrateurs.
import { supabase } from "@/integrations/supabase/client";

export interface Reglages {
  connexion: boolean;
  essais: number;
}

// Table pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;

export async function lireReglages(): Promise<Reglages> {
  const { data, error } = await base.from("quiz_reglages").select("connexion_obligatoire, essais").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("réglages introuvables");
  return { connexion: data.connexion_obligatoire, essais: data.essais };
}

export async function enregistrerReglages({ connexion, essais }: Reglages) {
  const { data, error } = await base
    .from("quiz_reglages")
    .update({ connexion_obligatoire: connexion, essais, updated_at: new Date().toISOString() })
    .eq("id", true)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("Rien n'a été enregistré.");
}
