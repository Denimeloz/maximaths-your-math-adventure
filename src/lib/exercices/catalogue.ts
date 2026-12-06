// Le catalogue des exercices interactifs : les chapitres de chaque classe et leurs séries.
import { cleQuestion, genererSerieAvec, hasard, melanger, NB_QUESTIONS, parmi, type Chapitre, type Niveau, type Question } from "./commun.ts";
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
  if (chapitre.serie) return chapitre.serie(exerciceId, graine, n);
  return genererSerieAvec(chapitre.generateurs, exerciceId, graine, n);
}

/** Le rituel du jour : une question dans chacun de cinq chapitres différents de la classe. */
export function rituelDuJour(niveau: Niveau, graine: number, n = NB_QUESTIONS): Question[] {
  const h = hasard(graine * 104729 + 17);
  const chapitres = melanger(h, chapitresDuNiveau(niveau)).slice(0, n);
  const vues = new Set<string>();
  return chapitres.map((c) => {
    const generateurs = Object.values(c.generateurs);
    for (let essai = 0; essai < 300; essai++) {
      const q = parmi(h, generateurs)(h);
      const cle = cleQuestion(q);
      if (!vues.has(cle)) {
        vues.add(cle);
        return q;
      }
    }
    return parmi(h, generateurs)(h);
  });
}

/** Un « chapitre » à part pour le rituel du jour, afin de réutiliser l'écran des séries. */
export function chapitreRituel(niveau: Niveau): Chapitre {
  return {
    id: `rituel-${niveau}`,
    niveau,
    titre: "Rituel du jour",
    description: "Cinq questions courtes, une dans chaque chapitre : le même rituel pour tous les élèves de la classe aujourd'hui.",
    exercices: [{ id: "melange", titre: "Rituel du jour", description: "Cinq questions courtes de chapitres différents" }],
    generateurs: {},
    serie: (_id, graine, n) => rituelDuJour(niveau, graine, n),
  };
}

