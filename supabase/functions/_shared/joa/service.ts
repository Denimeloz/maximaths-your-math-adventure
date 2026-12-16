// MaxiJOA vu du serveur : ce qu'on peut demander, et ce qu'on renvoie. Indépendant de Supabase, pour être testé
// avec Node. Règles :
// - on tire 20 questions pour une épreuve (arc, perche, haies), un niveau (bronze, argent, or, progressif) et des
//   fiches ; elles montent en difficulté ;
// - les réponses attendues ne partent qu'avec la correction, quand le joueur a rendu sa feuille ;
// - saut à la perche : seules comptent les bonnes réponses consécutives depuis la première (la première erreur ou
//   case vide arrête la correction) ; tir à l'arc et haies : une bonne réponse = 1 point.
import { corrigerQuestion, type Champ } from "../quiz/correction.ts";

export type { Champ };

export type Epreuve = "arc" | "perche" | "haies";
export type Niveau = "bronze" | "argent" | "or";
export type Choix = Niveau | "progressif";

export const NOMBRE_DE_QUESTIONS = 20;
export const NIVEAUX: Niveau[] = ["bronze", "argent", "or"];
const PROGRESSIF: [Niveau, number][] = [["bronze", 7], ["argent", 7], ["or", 6]];

export const EPREUVES: Record<Epreuve, { titre: string; objet: string; temps: number; parQuestion: boolean; regle: string }> = {
  arc: {
    titre: "Tir à l'arc", objet: "Flèche", temps: 210, parQuestion: false,
    regle: "20 calculs classés du plus facile au plus difficile, 3 min 30 s pour donner le plus de bonnes réponses. Brouillon permis.",
  },
  perche: {
    titre: "Saut à la perche", objet: "Barre", temps: 210, parQuestion: false,
    regle: "20 calculs de difficulté croissante, 3 min 30 s. Réponds dans l'ordre : la première barre qui tombe (première erreur) arrête la correction.",
  },
  haies: {
    titre: "110 m haies", objet: "Haie", temps: 12, parQuestion: true,
    regle: "20 questions, 12 secondes chacune. Pas de retour en arrière et pas de brouillon : tout se fait de tête.",
  },
};

export interface Fiche {
  numero: number;
  titre: string;
  methode: string;
}
export interface Index {
  id: string;
  fiche: number;
  niveau: Niveau;
  rang: number;
}
export interface Ligne extends Index {
  enonce: string;
  oral: string;
  champs: Champ[];
  solution: string;
}

export interface Depot {
  fiches(): Promise<Fiche[]>;
  /** Les questions visibles de ces fiches et niveaux : seulement de quoi les tirer (pas de texte ni de réponse). */
  index(fiches: number[], niveaux: Niveau[]): Promise<Index[]>;
  parIds(ids: string[]): Promise<Ligne[]>;
}

export interface Reponse {
  statut: number;
  corps: unknown;
}

const erreur = (message: string, statut = 400): Reponse => ({ statut, corps: { erreur: message } });
const ok = (corps: unknown): Reponse => ({ statut: 200, corps });

const MAX_SAISIE = 40;

// ---------- le tirage ----------

/** Le niveau et la place relative (0 à 1) de chacune des 20 questions. */
export function plan(choix: Choix): { niveau: Niveau; t: number }[] {
  if (choix === "progressif") {
    return PROGRESSIF.flatMap(([niveau, combien]) =>
      Array.from({ length: combien }, (_, i) => ({ niveau, t: combien > 1 ? i / (combien - 1) : 0 })));
  }
  return Array.from({ length: NOMBRE_DE_QUESTIONS }, (_, i) => ({ niveau: choix, t: i / (NOMBRE_DE_QUESTIONS - 1) }));
}

function melanger<T>(liste: T[], aleatoire: () => number): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 20 questions qui montent en difficulté ; chaque fiche revient à peu près autant de fois. */
export function tirer(index: Index[], fiches: number[], choix: Choix, aleatoire: () => number = Math.random): Index[] {
  const cycle = melanger(Array.from({ length: NOMBRE_DE_QUESTIONS }, (_, i) => fiches[i % fiches.length]), aleatoire);
  const pris = new Set<string>();
  const sortie: Index[] = [];
  plan(choix).forEach(({ niveau, t }, i) => {
    const liste = index.filter((q) => q.fiche === cycle[i] && q.niveau === niveau).sort((a, b) => a.rang - b.rang);
    const cible = 1 + t * (liste.length - 1);
    const libres = liste.filter((q) => !pris.has(q.id)).sort((a, b) => Math.abs(a.rang - cible) - Math.abs(b.rang - cible));
    const choisie = libres[Math.floor(aleatoire() * Math.min(3, libres.length))];
    if (!choisie) return;
    pris.add(choisie.id);
    sortie.push(choisie);
  });
  // le tirage au sort parmi les plus proches peut inverser deux voisines : on remet dans l'ordre de difficulté
  const ordre = (n: Niveau) => NIVEAUX.indexOf(n);
  return sortie.sort((x, y) => ordre(x.niveau) - ordre(y.niveau) || x.rang - y.rang);
}

// ---------- ce qui part vers le joueur ----------

export interface ChampPublic {
  type: string;
  etiquette?: string;
  unite?: string;
}
export interface QuestionJeu {
  numero: number;
  id: string;
  enonce: string;
  oral: string;
  champs: ChampPublic[];
}

const sansReponse = (l: Ligne, numero: number): QuestionJeu => ({
  numero,
  id: l.id,
  enonce: l.enonce,
  oral: l.oral,
  champs: l.champs.map((c) => ({ type: "nombre", etiquette: c.etiquette, unite: c.unite })),
});

/** La réponse attendue, écrite pour être lue : virgule décimale, durée en heures et minutes. */
export function attenduLisible(champs: Champ[]): string {
  return champs
    .map((c) => {
      const a = Array.isArray(c.attendu) ? c.attendu[0] : c.attendu;
      const [entier, decimales] = a.split(".");
      const groupe = entier.length >= 4 ? entier.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : entier;
      return `${groupe}${decimales ? "," + decimales : ""}${c.unite ? " " + c.unite : ""}`;
    })
    .join(" ");
}

// ---------- les demandes ----------

function lireFiches(brut: unknown, existantes: Set<number>): number[] | null {
  if (!Array.isArray(brut) || brut.length === 0 || brut.length > 99) return null;
  const numeros = [...new Set(brut.map(Number))];
  return numeros.every((n) => Number.isInteger(n) && existantes.has(n)) ? numeros : null;
}

export async function traiter(depot: Depot, demande: unknown, aleatoire: () => number = Math.random): Promise<Reponse> {
  const d = (demande ?? {}) as Record<string, unknown>;

  // Ce qu'on peut jouer : les fiches, les épreuves
  if (d.action === "fiches") {
    return ok({
      fiches: await depot.fiches(),
      epreuves: Object.entries(EPREUVES).map(([code, e]) => ({ code, ...e })),
      niveaux: [...NIVEAUX, "progressif"],
      questions: NOMBRE_DE_QUESTIONS,
    });
  }

  // Tirer une épreuve : les questions, sans réponses
  if (d.action === "epreuve") {
    const epreuve = d.epreuve as Epreuve;
    const choix = d.niveau as Choix;
    if (!(epreuve in EPREUVES)) return erreur("Cette épreuve n'existe pas.");
    if (!NIVEAUX.includes(choix as Niveau) && choix !== "progressif") return erreur("Ce niveau n'existe pas.");
    const fiches = lireFiches(d.fiches, new Set((await depot.fiches()).map((f) => f.numero)));
    if (!fiches) return erreur("Choisis au moins une fiche.");

    const niveaux = choix === "progressif" ? NIVEAUX : [choix as Niveau];
    const tirees = tirer(await depot.index(fiches, niveaux), fiches, choix, aleatoire);
    if (tirees.length < NOMBRE_DE_QUESTIONS) return erreur("Il n'y a pas assez de questions pour ce choix.", 409);
    const lignes = new Map((await depot.parIds(tirees.map((q) => q.id))).map((l) => [l.id, l]));
    const questions = tirees.map((q, i) => sansReponse(lignes.get(q.id)!, i + 1));
    const e = EPREUVES[epreuve];
    return ok({ epreuve, niveau: choix, fiches, temps: e.temps, parQuestion: e.parQuestion, questions });
  }

  // Corriger la feuille rendue : dans l'ordre où les questions ont été données
  if (d.action === "corriger") {
    const epreuve = d.epreuve as Epreuve;
    if (!(epreuve in EPREUVES)) return erreur("Cette épreuve n'existe pas.");
    const reponses = d.reponses;
    if (!Array.isArray(reponses) || reponses.length === 0 || reponses.length > NOMBRE_DE_QUESTIONS) return erreur("Feuille illisible.");
    const ids = reponses.map((r) => (r as { id?: unknown })?.id);
    if (ids.some((id) => typeof id !== "string") || new Set(ids).size !== ids.length) return erreur("Feuille illisible.");

    const lignes = new Map((await depot.parIds(ids as string[])).map((l) => [l.id, l]));
    if (lignes.size !== ids.length) return erreur("Question inconnue.");

    const fichesDeLaFeuille = await depot.fiches();
    const resultats = reponses.map((r, i) => {
      const ligne = lignes.get((r as { id: string }).id)!;
      const brutes = (r as { saisies?: unknown }).saisies;
      const saisies = ligne.champs.map((_, k) => (Array.isArray(brutes) && typeof brutes[k] === "string" ? brutes[k].slice(0, MAX_SAISIE) : ""));
      const juste = saisies.every((s) => s.trim() !== "") && corrigerQuestion(ligne.champs, saisies).juste;
      return {
        numero: i + 1, id: ligne.id, fiche: ligne.fiche, niveau: ligne.niveau, enonce: ligne.enonce,
        saisies, juste, attendu: attenduLisible(ligne.champs), solution: ligne.solution,
      };
    });

    let score = 0;
    if (epreuve === "perche") {
      while (score < resultats.length && resultats[score].juste) score++;
    } else {
      score = resultats.filter((r) => r.juste).length;
    }
    const presentes = new Set(resultats.map((r) => r.fiche));
    return ok({
      epreuve, score, sur: resultats.length, note: Math.round((score / Math.max(1, resultats.length)) * 200) / 10,
      resultats,
      methodes: fichesDeLaFeuille.filter((f) => presentes.has(f.numero)),
    });
  }

  return erreur("Demande inconnue.");
}
