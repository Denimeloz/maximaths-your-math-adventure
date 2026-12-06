// Le catalogue des exercices interactifs : les chapitres de chaque classe et leurs séries.
import { genererSerieAvec, NB_QUESTIONS, type Chapitre, type Niveau, type Question } from "./commun.ts";
import { chapitre as vecteurs } from "./vecteurs.ts";
import { CHAPITRES_3EME } from "./troisieme.ts";
import { CHAPITRES_2NDE } from "./seconde.ts";
import { CHAPITRES_1RE } from "./premiere.ts";

export const CHAPITRES: Chapitre[] = [...CHAPITRES_3EME, vecteurs, ...CHAPITRES_2NDE, ...CHAPITRES_1RE];

export const NIVEAUX: { id: Niveau; titre: string }[] = [
  { id: "3eme", titre: "3ème" },
  { id: "seconde", titre: "Seconde" },
  { id: "premiere", titre: "Première" },
];

export const chapitresDuNiveau = (niveau: Niveau) => CHAPITRES.filter((c) => c.niveau === niveau);

export const trouverChapitre = (id: string | null | undefined) => CHAPITRES.find((c) => c.id === id);

export const niveauValide = (v: string | null | undefined): v is Niveau => NIVEAUX.some((n) => n.id === v);

/** Les questions d'une série d'un chapitre (reproductibles à partir de la graine). */
export function genererSerieChapitre(chapitre: Chapitre, exerciceId: string, graine: number, n = NB_QUESTIONS): Question[] {
  return genererSerieAvec(chapitre.generateurs, exerciceId, graine, n);
}
