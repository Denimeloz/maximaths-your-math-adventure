import { supabase } from "@/integrations/supabase/client";
import type { QuestionPublique } from "../../../supabase/functions/_shared/quiz/service.ts";
import type { Historique } from "../../../supabase/functions/_shared/quiz/tirage.ts";

export type { QuestionPublique, Historique };

export interface Niveau {
  level: string;
  total: number;
  themes: { theme: string; nombre: number }[];
}

export interface Correction {
  juste: boolean;
  champs: { juste: boolean; message?: string }[];
  solution: string;
  aRetenir: string;
}

// En développement seulement : un serveur d'essai local à la place de la fonction en ligne.
const ESSAI: string | undefined = import.meta.env.DEV ? import.meta.env.VITE_QUIZ_URL : undefined;

const INDISPONIBLE = "Le quiz est indisponible pour le moment. Vérifie ta connexion et réessaie.";

async function appeler<T>(demande: Record<string, unknown>): Promise<T> {
  if (ESSAI) {
    const r = await fetch(ESSAI, { method: "POST", body: JSON.stringify(demande) });
    const corps = await r.json();
    if (!r.ok) throw new Error(corps.erreur ?? INDISPONIBLE);
    return corps as T;
  }
  const { data, error } = await supabase.functions.invoke("quiz", { body: demande });
  if (error) {
    const corps = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(corps?.erreur ?? INDISPONIBLE);
  }
  return data as T;
}

export const lireNiveaux = async () => (await appeler<{ niveaux: Niveau[] }>({ action: "infos" })).niveaux;

export const tirerQuestions = async (
  level: string,
  nombre: number,
  themes: string[],
  historique: Historique,
) => (await appeler<{ questions: QuestionPublique[] }>({ action: "tirer", level, nombre, themes, historique })).questions;

export const corrigerReponse = (id: string, saisies: string[]) =>
  appeler<Correction>({ action: "corriger", id, saisies });
