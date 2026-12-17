// Le catalogue des exercices interactifs : les chapitres de chaque classe et leurs séries.
import { cleQuestion, genererSerieAvec, hasard, melanger, NB_QUESTIONS, parmi, type Chapitre, type Niveau, type Question } from "./commun.ts";
import { chapitre as vecteurs } from "./vecteurs.ts";
import { CHAPITRES_4EME } from "./quatrieme.ts";
import { CHAPITRES_5EME } from "./cinquieme.ts";
import { CHAPITRES_6EME } from "./sixieme.ts";
import { CHAPITRES_3EME } from "./troisieme.ts";
import { CHAPITRES_2NDE } from "./seconde.ts";
import { CHAPITRES_1RE, CHAPITRES_1RE_STMG, CHAPITRES_1RE_TC } from "./premiere.ts";
import { exponentielle, trigonometrie1, variables, geometrie } from "./premiere-compl.ts";
import { CHAPITRES_TERMINALE } from "./terminale.ts";


const [secondDegre, derivation, suites, produitScalaire, probabilites] = CHAPITRES_1RE;
// Dans l'ordre où on les rencontre dans l'année.
const CHAPITRES_1RE_TOUS = [secondDegre, derivation, exponentielle, suites, trigonometrie1, produitScalaire, geometrie, probabilites, variables];

export const CHAPITRES: Chapitre[] = [...CHAPITRES_6EME, ...CHAPITRES_5EME, ...CHAPITRES_4EME, ...CHAPITRES_3EME, vecteurs, ...CHAPITRES_2NDE, ...CHAPITRES_1RE_TOUS, ...CHAPITRES_1RE_TC, ...CHAPITRES_1RE_STMG, ...CHAPITRES_TERMINALE];

export const NIVEAUX: { id: Niveau; titre: string }[] = [
  { id: "6eme", titre: "6ème" },
  { id: "5eme", titre: "5ème" },
  { id: "4eme", titre: "4ème" },
  { id: "3eme", titre: "3ème" },
  { id: "seconde", titre: "Seconde" },
  { id: "premiere_spe", titre: "Première spé maths" },
  { id: "premiere_tc", titre: "Première tronc commun" },
  { id: "premiere_stmg", titre: "Première STMG" },
  { id: "terminale", titre: "Terminale" },
];

export const chapitresDuNiveau = (niveau: Niveau) => CHAPITRES.filter((c) => c.niveau === niveau);

export const trouverChapitre = (id: string | null | undefined) => CHAPITRES.find((c) => c.id === id);

export const niveauValide = (v: string | null | undefined): v is Niveau => NIVEAUX.some((n) => n.id === v);

/** Le niveau d'un lien : les anciens liens « premiere » (avant la séparation des parcours) mènent à la spé maths. */
export const niveauDepuis = (v: string | null | undefined): Niveau | null => (v === "premiere" ? "premiere_spe" : niveauValide(v) ? v : null);

/** Les questions d'une série d'un chapitre (reproductibles à partir de la graine). */
export function genererSerieChapitre(chapitre: Chapitre, exerciceId: string, graine: number, n = NB_QUESTIONS): Question[] {
  if (chapitre.serie) return chapitre.serie(exerciceId, graine, n);
  return genererSerieAvec(chapitre.generateurs, exerciceId, graine, n).map((q) => ({ ...q, origine: `${chapitre.id}/${q.origine}` }));
}

/** Le rituel du jour : une question dans chacun de cinq chapitres différents de la classe (si la classe en a moins de cinq, on les reprend à tour de rôle). */
export function rituelDuJour(niveau: Niveau, graine: number, n = NB_QUESTIONS): Question[] {
  const h = hasard(graine * 104729 + 17);
  const lesChapitres = melanger(h, chapitresDuNiveau(niveau));
  const chapitres = Array.from({ length: n }, (_, i) => lesChapitres[i % lesChapitres.length]);
  const vues = new Set<string>();
  return chapitres.map((c) => {
    const generateurs = Object.entries(c.generateurs);
    const tirer = () => {
      const [id, generer] = parmi(h, generateurs);
      return { ...generer(h), origine: `${c.id}/${id}` };
    };
    for (let essai = 0; essai < 300; essai++) {
      const q = tirer();
      const cle = cleQuestion(q);
      if (!vues.has(cle)) {
        vues.add(cle);
        return q;
      }
    }
    return tirer();
  });
}

/** Un « chapitre » à part pour le rituel du jour, afin de réutiliser l'écran des séries. */
export function chapitreRituel(niveau: Niveau): Chapitre {
  return {
    id: `rituel-${niveau}`,
    niveau,
    titre: "Rituel du jour",
    description: "Cinq questions courtes de chapitres différents : le même rituel pour tous les élèves de la classe aujourd'hui.",
    exercices: [{ id: "melange", titre: "Rituel du jour", description: "Cinq questions courtes de chapitres différents" }],
    generateurs: {},
    serie: (_id, graine, n) => rituelDuJour(niveau, graine, n),
  };
}

