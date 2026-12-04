// Le quiz vu du serveur : ce qu'on peut demander, et ce qu'on renvoie. Indépendant de Supabase, pour être
// testé avec Node. Règle : les réponses attendues, la solution et « À retenir » ne partent qu'avec la
// correction d'une question à laquelle on vient de répondre.
import { corrigerQuestion, type Champ } from "./correction.ts";
import { tirer, type Historique } from "./tirage.ts";

export interface Resume {
  id: string;
  level: string;
  theme: string;
}

export interface Ligne extends Resume {
  enonce: string;
  figure: string | null;
  champs: Champ[];
  solution: string;
  a_retenir: string;
}

/** D'où viennent les questions posables (série publiée, question non masquée). */
export interface Source {
  resumer(): Promise<Resume[]>;
  lire(ids: string[]): Promise<Ligne[]>;
}

export interface ChampPublic {
  type: string;
  etiquette?: string;
  unite?: string;
  /** Lettres à proposer sur le clavier. */
  variables: string[];
}

export interface QuestionPublique {
  id: string;
  theme: string;
  enonce: string;
  figure: string | null;
  champs: ChampPublic[];
}

export interface Reponse {
  statut: number;
  corps: unknown;
}

export const NOMBRES_DE_QUESTIONS = [5, 10];
const MAX_HISTORIQUE = 3000;
const MAX_SAISIE = 120;

const erreur = (message: string, statut = 400): Reponse => ({ statut, corps: { erreur: message } });
const ok = (corps: unknown): Reponse => ({ statut: 200, corps });

function lettres(champ: Champ): string[] {
  if (champ.type === "texte" || Array.isArray(champ.attendu)) return [];
  const trouvees = champ.attendu.replace(/sqrt/g, "").match(/[a-zA-Z]/g) ?? [];
  return [...new Set(trouvees)].sort();
}

export function sansReponses(ligne: Ligne): QuestionPublique {
  return {
    id: ligne.id,
    theme: ligne.theme,
    enonce: ligne.enonce,
    figure: ligne.figure,
    champs: ligne.champs.map((c) => ({
      type: c.type === "parmi" ? "nombre" : c.type,
      etiquette: c.etiquette,
      unite: c.unite,
      variables: lettres(c),
    })),
  };
}

function lireHistorique(brut: unknown): Historique {
  const historique: Historique = {};
  if (!brut || typeof brut !== "object") return historique;
  for (const [id, passage] of Object.entries(brut as Record<string, unknown>).slice(0, MAX_HISTORIQUE)) {
    const p = passage as { juste?: unknown; quand?: unknown };
    if (p && typeof p.juste === "boolean") historique[id] = { juste: p.juste, quand: Number(p.quand) || 0 };
  }
  return historique;
}

export async function traiter(source: Source, demande: unknown): Promise<Reponse> {
  const d = (demande ?? {}) as Record<string, unknown>;

  if (d.action === "infos") {
    const niveaux = new Map<string, Map<string, number>>();
    for (const q of await source.resumer()) {
      const themes = niveaux.get(q.level) ?? new Map<string, number>();
      themes.set(q.theme, (themes.get(q.theme) ?? 0) + 1);
      niveaux.set(q.level, themes);
    }
    return ok({
      niveaux: [...niveaux].map(([level, themes]) => ({
        level,
        total: [...themes.values()].reduce((a, b) => a + b, 0),
        themes: [...themes].map(([theme, nombre]) => ({ theme, nombre })).sort((a, b) => b.nombre - a.nombre),
      })),
    });
  }

  if (d.action === "tirer") {
    const nombre = Number(d.nombre);
    if (!NOMBRES_DE_QUESTIONS.includes(nombre)) return erreur("Choisis 5 ou 10 questions.");
    const themes = Array.isArray(d.themes) ? d.themes.filter((t): t is string => typeof t === "string") : [];
    const possibles = (await source.resumer()).filter(
      (q) => q.level === d.level && (!themes.length || themes.includes(q.theme)),
    );
    if (!possibles.length) return erreur("Aucune question disponible pour ce choix.", 404);
    const ids = tirer(possibles.map((q) => q.id), lireHistorique(d.historique), nombre);
    const lignes = new Map((await source.lire(ids)).map((l) => [l.id, l]));
    return ok({ questions: ids.flatMap((id) => (lignes.has(id) ? [sansReponses(lignes.get(id))] : [])) });
  }

  if (d.action === "corriger") {
    if (typeof d.id !== "string" || !d.id) return erreur("Question inconnue.", 404);
    if (!Array.isArray(d.saisies) || d.saisies.length > 10) return erreur("Réponse illisible.");
    const saisies = d.saisies.map((s) => String(s ?? "").slice(0, MAX_SAISIE));
    const [ligne] = await source.lire([d.id]);
    if (!ligne) return erreur("Cette question n’est plus disponible.", 404);
    const verdict = corrigerQuestion(ligne.champs, saisies);
    return ok({ ...verdict, solution: ligne.solution, aRetenir: ligne.a_retenir });
  }

  return erreur("Action inconnue");
}
