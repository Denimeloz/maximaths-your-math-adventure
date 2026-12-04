// Lecture des quiz gardés. La base ne renvoie à chacun que ses lignes (tout aux administrateurs).
import { supabase } from "@/integrations/supabase/client";

export interface Note {
  id: string;
  level: string;
  created_at: string;
  nombre: number;
  repondues: number;
  justes: number;
}

export interface Chapitre {
  level: string;
  theme: string;
  vues: number;
  reussies: number;
}

export interface Eleve {
  user_id: string;
  quiz: number;
  moyenne: number;
  dernier: string;
  nom: string;
  classes: string[];
}

// Tables pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;

async function lire<T>(requete: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await requete;
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

export const lireNotes = (userId: string, combien = 10) =>
  lire<Note>(base.from("quiz_notes").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(combien));

export const lireChapitres = (userId: string) =>
  lire<Chapitre>(base.from("quiz_chapitres").select("level, theme, vues, reussies").eq("user_id", userId).order("theme"));

/** Pour l'administration : un élève par ligne, le plus récent en premier. */
export async function lireEleves(): Promise<Eleve[]> {
  const resumes = await lire<Omit<Eleve, "nom" | "classes">>(
    base.from("quiz_eleves").select("*").order("dernier", { ascending: false }).limit(1000),
  );
  if (!resumes.length) return [];
  const profils = await lire<{ user_id: string; first_name: string; last_name: string; classes: string[] | null }>(
    base.from("profiles").select("user_id, first_name, last_name, classes").in("user_id", resumes.map((r) => r.user_id)),
  );
  const parId = new Map(profils.map((p) => [p.user_id, p]));
  return resumes.map((r) => {
    const p = parId.get(r.user_id);
    return { ...r, nom: [p?.first_name, p?.last_name].filter(Boolean).join(" ") || "Sans nom", classes: p?.classes ?? [] };
  });
}
