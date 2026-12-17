// Petits outils communs aux chapitres ajoutés ensuite (nombres, puissances, trigonométrie, Python...).
import { entre, questionChoix, type Chapitre, type Hasard, type Niveau, type Question, type Schema } from "./commun.ts";

const MELANGE = { id: "melange", titre: "Série mixte", description: "Un peu de tout : cinq questions de types différents." };

/** Monte un chapitre à partir de la liste de ses exercices : [identifiant, titre, description, générateur]. */
export function monterChapitre(
  niveau: Niveau,
  id: string,
  titre: string,
  description: string,
  liste: [string, string, string, (h: Hasard) => Question][],
): Chapitre {
  return {
    id,
    niveau,
    titre,
    description,
    exercices: [...liste.map(([i, t, d]) => ({ id: i, titre: t, description: d })), MELANGE],
    generateurs: Object.fromEntries(liste.map(([i, , , g]) => [i, g])),
  };
}

export function nonNul(h: Hasard, min: number, max: number) {
  for (;;) {
    const v = entre(h, min, max);
    if (v !== 0) return v;
  }
}

/** Question « oui ou non ». */
export function ouiNon(h: Hasard, p: { type: string; enonce: string; oui: boolean; indice: string; explication: string; code?: string }): Question {
  return {
    type: p.type,
    enonce: p.enonce,
    consigne: "Choisis la bonne réponse, puis teste.",
    options: ["Oui", "Non"],
    reponse: { genre: "choix", bonne: p.oui ? 0 : 1 },
    indice: p.indice,
    explication: p.explication,
  };
}

/** Choix unique dont les propositions sont des formules ; les doublons avec la bonne réponse sont retirés. */
export function choixFormules(
  h: Hasard,
  p: { type: string; enonce: string; bonne: string; fausses: string[]; indice: string; explication: string; schema?: Schema },
): Question {
  const fausses = [...new Set(p.fausses.filter((f) => f !== p.bonne))].slice(0, 3);
  return questionChoix(h, { ...p, bonne: `$${p.bonne}$`, fausses: fausses.map((f) => `$${f}$`) });
}

/** Vrai si l'arrondi à n décimales ne dépend pas d'un cas limite. */
export const arrondiNet = (v: number, n: number) => Math.abs(v * 10 ** n - Math.floor(v * 10 ** n) - 0.5) > 0.03;
