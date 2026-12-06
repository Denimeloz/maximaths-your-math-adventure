// Le quiz vu du serveur : ce qu'on peut demander, et ce qu'on renvoie. Indépendant de Supabase, pour être
// testé avec Node. Règle : les réponses attendues, la solution et « À retenir » ne partent qu'avec la
// correction d'une question à laquelle on vient de répondre.
import { corrigerQuestion, type Champ } from "./correction.ts";
import { tirer, type Historique } from "./tirage.ts";

export interface Resume {
  id: string;
  level: string;
  theme: string;
  /** Clé stable de la question : elle porte la ceinture de calcul mental, s'il y en a une. */
  code?: string;
}

/** Les ceintures de calcul mental, de la plus facile à la plus avancée. */
export const CEINTURES = ["blanche", "jaune", "orange", "verte", "bleue", "marron", "noire"] as const;

/** La ceinture d'une question (`6e-auto-cb-jaune-q3` : jaune), ou null. */
export function ceintureDe(code?: string): string | null {
  const m = /-cb-([a-z]+)-q\d+$/.exec(code ?? "");
  return m && (CEINTURES as readonly string[]).includes(m[1]) ? m[1] : null;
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
  /** Garde une erreur signalée. « deja » : la question l'a assez été ; « plein » : trop de signalements ce jour. */
  signaler(question: string, saisies: string[], message: string): Promise<"garde" | "deja" | "plein">;
  /** Quiz d'essai laissés à un visiteur, ou null quand le quiz est libre (interrupteur éteint). */
  essais(): Promise<number | null>;
}

/**
 * Un élève connecté : ses quiz sont gardés. Absent pour un visiteur ou un administrateur.
 */
export interface Membre {
  /** Sa dernière réponse à chaque question déjà vue. */
  historique(): Promise<Historique>;
  /** Ouvre un quiz et renvoie son identifiant. */
  ouvrir(level: string, ids: string[], reprise: boolean): Promise<string>;
  /** Garde la réponse. Faux si le quiz n'est pas à lui, ou la question absente ou déjà répondue. */
  noter(partie: string, question: Resume, juste: boolean, saisies: string[]): Promise<boolean>;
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

// 15 et 20 : pour les compétitions
export const NOMBRES_DE_QUESTIONS = [5, 10, 15, 20];
const MAX_HISTORIQUE = 3000;
const MAX_SAISIE = 120;
const MAX_MESSAGE = 300;

/** Un ennui d'enregistrement ne doit jamais empêcher de jouer. */
async function sansBloquer<T>(action: () => Promise<T>, secours: T): Promise<T> {
  try {
    return await action();
  } catch (e) {
    console.error("quiz, enregistrement", (e as Error).message);
    return secours;
  }
}

const erreur = (message: string, statut = 400): Reponse => ({ statut, corps: { erreur: message } });
const ok = (corps: unknown): Reponse => ({ statut: 200, corps });

function lettres(champ: Champ): string[] {
  if (champ.type === "texte" || Array.isArray(champ.attendu)) return [];
  const trouvees = champ.attendu.replace(/sqrt/g, "").match(/[a-zA-Zπ]/g) ?? [];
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

/**
 * `connecte` : la personne a un compte, administrateurs compris. `membre` : ses quiz sont en plus gardés.
 */
export async function traiter(source: Source, demande: unknown, membre?: Membre, connecte = !!membre): Promise<Reponse> {
  const d = (demande ?? {}) as Record<string, unknown>;

  if (d.action === "infos") {
    const niveaux = new Map<string, Map<string, number>>();
    const ceintures = new Map<string, Map<string, number>>();
    for (const q of await source.resumer()) {
      const themes = niveaux.get(q.level) ?? new Map<string, number>();
      themes.set(q.theme, (themes.get(q.theme) ?? 0) + 1);
      niveaux.set(q.level, themes);
      const c = ceintureDe(q.code);
      if (c) {
        const parCeinture = ceintures.get(q.level) ?? new Map<string, number>();
        parCeinture.set(c, (parCeinture.get(c) ?? 0) + 1);
        ceintures.set(q.level, parCeinture);
      }
    }
    return ok({
      essais: await source.essais(),
      niveaux: [...niveaux].map(([level, themes]) => ({
        level,
        total: [...themes.values()].reduce((a, b) => a + b, 0),
        themes: [...themes].map(([theme, nombre]) => ({ theme, nombre })).sort((a, b) => b.nombre - a.nombre),
        // les ceintures de calcul mental de cette classe, dans l'ordre des couleurs
        ceintures: CEINTURES.flatMap((ceinture) => {
          const nombre = ceintures.get(level)?.get(ceinture);
          return nombre ? [{ ceinture, nombre }] : [];
        }),
      })),
    });
  }

  if (d.action === "tirer") {
    const nombre = Number(d.nombre);
    if (!NOMBRES_DE_QUESTIONS.includes(nombre)) return erreur("Choisis 5, 10, 15 ou 20 questions.");
    // interrupteur allumé : un visiteur n'a que ses quiz d'essai, comptés sur son appareil
    if (!connecte) {
      const limite = await source.essais();
      if (limite !== null && (Number(d.essais) || 0) >= limite) {
        return erreur("Connecte-toi pour continuer les quiz.", 403);
      }
    }
    const themes = Array.isArray(d.themes) ? d.themes.filter((t): t is string => typeof t === "string") : [];
    // mode « ceintures » : une seule ceinture de calcul mental, les chapitres ne comptent plus
    const ceinture = typeof d.ceinture === "string" && (CEINTURES as readonly string[]).includes(d.ceinture) ? d.ceinture : null;
    const possibles = (await source.resumer()).filter((q) =>
      q.level === d.level && (ceinture ? ceintureDe(q.code) === ceinture : !themes.length || themes.includes(q.theme)),
    );
    if (!possibles.length) return erreur("Aucune question disponible pour ce choix.", 404);
    // pour un élève connecté, ce que dit son compte l'emporte sur ce que dit l'appareil
    const deja = membre ? await sansBloquer(() => membre.historique(), {} as Historique) : {};
    const ids = tirer(possibles.map((q) => q.id), { ...lireHistorique(d.historique), ...deja }, nombre);
    const lignes = new Map((await source.lire(ids)).map((l) => [l.id, l]));
    const questions = ids.flatMap((id) => (lignes.has(id) ? [sansReponses(lignes.get(id))] : []));
    const partie =
      membre && questions.length
        ? await sansBloquer(() => membre.ouvrir(String(d.level), questions.map((q) => q.id), false), undefined)
        : undefined;
    return ok({ questions, partie });
  }

  // « Refaire mes erreurs » : un nouveau quiz sur des questions déjà posées, sans note
  if (d.action === "reprendre") {
    const ids = Array.isArray(d.ids) ? d.ids.filter((i): i is string => typeof i === "string") : [];
    if (!ids.length || ids.length > Math.max(...NOMBRES_DE_QUESTIONS)) return erreur("Rien à reprendre.");
    if (!membre) return ok({});
    const lignes = await source.lire(ids);
    if (!lignes.length) return erreur("Ces questions ne sont plus disponibles.", 404);
    const partie = await sansBloquer(() => membre.ouvrir(lignes[0].level, lignes.map((l) => l.id), true), undefined);
    return ok({ partie });
  }

  // Erreur signalée par n'importe qui, sans nom ni compte
  if (d.action === "signaler") {
    if (typeof d.id !== "string" || !d.id) return erreur("Question inconnue.", 404);
    if (!Array.isArray(d.saisies) || d.saisies.length > 10) return erreur("Réponse illisible.");
    const [ligne] = await source.lire([d.id]);
    if (!ligne) return erreur("Cette question n’est plus disponible.", 404);
    const etat = await source.signaler(
      ligne.id,
      d.saisies.map((x) => String(x ?? "").slice(0, MAX_SAISIE)),
      String(d.message ?? "").trim().slice(0, MAX_MESSAGE),
    );
    if (etat === "plein") return erreur("Trop de signalements pour le moment. Réessaie demain.", 429);
    return ok({ recu: true });
  }

  if (d.action === "corriger") {
    if (typeof d.id !== "string" || !d.id) return erreur("Question inconnue.", 404);
    if (!Array.isArray(d.saisies) || d.saisies.length > 10) return erreur("Réponse illisible.");
    const saisies = d.saisies.map((s) => String(s ?? "").slice(0, MAX_SAISIE));
    const [ligne] = await source.lire([d.id]);
    if (!ligne) return erreur("Cette question n’est plus disponible.", 404);
    const verdict = corrigerQuestion(ligne.champs, saisies);
    const enregistree =
      membre && typeof d.partie === "string"
        ? await sansBloquer(() => membre.noter(d.partie as string, ligne, verdict.juste, saisies), false)
        : false;
    return ok({ ...verdict, solution: ligne.solution, aRetenir: ligne.a_retenir, enregistree });
  }

  return erreur("Action inconnue");
}
