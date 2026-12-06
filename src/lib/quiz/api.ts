import { supabase } from "@/integrations/supabase/client";
import type { QuestionPublique } from "../../../supabase/functions/_shared/quiz/service.ts";
import type { Historique } from "../../../supabase/functions/_shared/quiz/tirage.ts";

export type { QuestionPublique, Historique };

export interface Niveau {
  level: string;
  total: number;
  themes: { theme: string; nombre: number }[];
  /** Les ceintures de calcul mental de la classe (vide s'il n'y en a pas). */
  ceintures?: { ceinture: string; nombre: number }[];
}

export interface Correction {
  juste: boolean;
  champs: { juste: boolean; message?: string }[];
  solution: string;
  aRetenir: string;
  /** Vrai si la réponse est gardée dans le compte. */
  enregistree?: boolean;
}

// En développement seulement : un serveur d'essai local à la place de la fonction en ligne.
const ESSAI: string | undefined = import.meta.env.DEV ? import.meta.env.VITE_QUIZ_URL : undefined;

const INDISPONIBLE = "Le quiz est indisponible pour le moment. Vérifie ta connexion et réessaie.";

/** Vrai sur le PC avec le serveur d’essai : pas de signal en direct, l’état est redemandé. */
export const EN_ESSAI = !!ESSAI;

export async function appeler<T>(demande: Record<string, unknown>): Promise<T> {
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

/** Les classes et chapitres, et le nombre de quiz d'essai quand la connexion est obligatoire (sinon null). */
export const lireInfos = () => appeler<{ niveaux: Niveau[]; essais?: number | null }>({ action: "infos" });

export const tirerQuestions = async (
  level: string,
  nombre: number,
  themes: string[],
  historique: Historique,
  essais: number,
  ceinture?: string | null,
) =>
  // `partie` n'est renvoyé qu'à un élève connecté
  appeler<{ questions: QuestionPublique[]; partie?: string }>({ action: "tirer", level, nombre, themes, ceinture: ceinture ?? undefined, historique, essais });

export const corrigerReponse = (id: string, saisies: string[], partie?: string) =>
  appeler<Correction>({ action: "corriger", id, saisies, partie });

export const signalerErreur = async (id: string, saisies: string[], message: string) => {
  await appeler({ action: "signaler", id, saisies, message });
};

export const reprendreQuestions = async (ids: string[]) =>
  (await appeler<{ partie?: string }>({ action: "reprendre", ids })).partie;
