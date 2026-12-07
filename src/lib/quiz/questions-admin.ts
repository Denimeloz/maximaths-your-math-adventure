// Côté administration : parcourir la banque de questions et enregistrer une correction.
// La base réserve la table aux administrateurs et garde l'ancienne version (déclencheur).
import { supabase } from "@/integrations/supabase/client";
import { codesLies, memeContenu, type Contenu } from "./edition";

export interface QuestionComplete extends Contenu {
  id: string;
  code: string;
  level: string;
  theme: string;
  hidden: boolean;
  corrigee_le: string | null;
}

export interface Version extends Contenu {
  id: string;
  created_at: string;
}

// Tables pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;
const CHAMPS = "id, code, level, theme, enonce, figure, champs, solution, a_retenir, hidden, corrigee_le";
export const PAR_PAGE = 20;

export interface Filtre {
  level?: string;
  theme?: string;
  recherche?: string;
  page: number;
}

export async function listerQuestions({ level, theme, recherche, page }: Filtre) {
  let requete = base.from("quiz_questions").select(CHAMPS, { count: "exact" });
  if (level) requete = requete.eq("level", level);
  if (theme) requete = requete.eq("theme", theme);
  // virgules, parenthèses et jokers casseraient le filtre : on les remplace par « n'importe quoi »
  const mots = (recherche ?? "").trim().replace(/[,()%*\\]+/g, "%");
  if (mots) requete = requete.or(`enonce.ilike.%${mots}%,code.ilike.%${mots}%`);
  const { data, error, count } = await requete.order("code").range(page * PAR_PAGE, page * PAR_PAGE + PAR_PAGE - 1);
  if (error) throw new Error(error.message);
  return { questions: (data ?? []) as QuestionComplete[], total: (count ?? 0) as number };
}

/** La question, ses exemplaires identiques (parcours de Première) et ses anciennes versions. */
export async function lirePourCorriger(id: string) {
  const { data, error } = await base.from("quiz_questions").select(CHAMPS).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Question introuvable.");
  const question = data as QuestionComplete;

  let copies: QuestionComplete[] = [];
  const codes = codesLies(question.code);
  if (codes.length) {
    const r = await base.from("quiz_questions").select(CHAMPS).in("code", codes);
    if (r.error) throw new Error(r.error.message);
    copies = ((r.data ?? []) as QuestionComplete[]).filter((c) => memeContenu(c, question));
  }

  const h = await base
    .from("quiz_questions_historique")
    .select("id, enonce, figure, champs, solution, a_retenir, created_at")
    .eq("question_id", id)
    .order("created_at", { ascending: false })
    .limit(5);
  if (h.error) throw new Error(h.error.message);
  return { question, copies, versions: (h.data ?? []) as Version[] };
}

export async function enregistrerQuestion(ids: string[], contenu: Contenu) {
  const { data, error } = await base
    .from("quiz_questions")
    .update({
      enonce: contenu.enonce.trim(),
      figure: contenu.figure,
      champs: contenu.champs,
      solution: contenu.solution.trim(),
      a_retenir: contenu.a_retenir.trim(),
    })
    .in("id", ids)
    .select("id");
  if (error) throw new Error(error.message);
  if ((data ?? []).length !== ids.length) throw new Error("La question n'a pas été modifiée. Es-tu bien connecté en administrateur ?");
}
