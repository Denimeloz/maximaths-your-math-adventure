// Côté administration : les erreurs signalées et les questions masquées. La base réserve tout cela aux
// administrateurs.
import { supabase } from "@/integrations/supabase/client";

export interface Signalement {
  id: string;
  question_id: string;
  saisies: string[];
  message: string;
  created_at: string;
}

export interface QuestionAdmin {
  id: string;
  code: string;
  theme: string;
  enonce: string;
  figure: string | null;
  solution: string;
  hidden: boolean;
}

// Tables pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;
const CHAMPS = "id, code, theme, enonce, figure, solution, hidden";

async function executer<T>(requete: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await requete;
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

/** Les signalements à traiter, les questions concernées et les questions déjà masquées. */
export async function lireATraiter() {
  const signalements = await executer<Signalement>(
    base.from("quiz_signalements").select("*").eq("traite", false).order("created_at", { ascending: false }).limit(500),
  );
  const ids = [...new Set(signalements.map((s) => s.question_id))];
  const [signalees, masquees] = await Promise.all([
    ids.length ? executer<QuestionAdmin>(base.from("quiz_questions").select(CHAMPS).in("id", ids)) : Promise.resolve([]),
    executer<QuestionAdmin>(base.from("quiz_questions").select(CHAMPS).eq("hidden", true).order("code")),
  ]);
  return { signalements, signalees, masquees };
}

export async function compterSignalements(): Promise<number> {
  const { count } = await base.from("quiz_signalements").select("id", { count: "exact", head: true }).eq("traite", false);
  return count ?? 0;
}

export async function masquerQuestion(id: string, masquee: boolean) {
  const lignes = await executer(base.from("quiz_questions").update({ hidden: masquee }).eq("id", id).select("id"));
  if (!lignes.length) throw new Error("La question n'a pas été modifiée.");
}

export const classerSignalements = async (ids: string[]) => {
  await executer(base.from("quiz_signalements").update({ traite: true }).in("id", ids).select("id"));
};
