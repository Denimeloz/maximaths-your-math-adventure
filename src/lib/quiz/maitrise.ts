// Points forts et points faibles d'un élève, chapitre par chapitre. La base donne, pour chaque chapitre, le nombre
// de questions vues et réussies (la dernière réponse à chaque question compte).

export interface ChapitreVu {
  level: string;
  theme: string;
  vues: number;
  reussies: number;
}

export interface ClasseQuiz {
  level: string;
  themes: { theme: string }[];
}

/** En dessous, on ne juge pas : une ou deux questions ne disent rien. */
export const MIN_VUES = 3;
export const SEUIL_FORT = 80;
export const SEUIL_FAIBLE = 60;

export type Statut = "faible" | "moyen" | "fort" | "peu";

export interface ChapitreJuge extends ChapitreVu {
  taux: number;
  statut: Statut;
}

export interface BilanClasse {
  level: string;
  faibles: ChapitreJuge[];
  moyens: ChapitreJuge[];
  forts: ChapitreJuge[];
  /** Vus, mais trop peu pour juger. */
  peu: ChapitreJuge[];
  /** Chapitres du quiz jamais travaillés. */
  nonVus: string[];
}

export function juger(c: ChapitreVu): ChapitreJuge {
  const taux = c.vues > 0 ? Math.round((100 * c.reussies) / c.vues) : 0;
  const statut: Statut =
    c.vues < MIN_VUES ? "peu" : taux >= SEUIL_FORT ? "fort" : taux < SEUIL_FAIBLE ? "faible" : "moyen";
  return { ...c, taux, statut };
}

/**
 * Un bilan par classe : celles où l'élève a répondu, puis les siennes (`classes`), même sans aucune réponse.
 * `quiz` (les classes et chapitres du quiz) sert à trouver ce qui n'a pas encore été vu.
 */
export function bilan(chapitres: ChapitreVu[], quiz: ClasseQuiz[], classes: string[] = []): BilanClasse[] {
  const niveaux = new Set([...chapitres.map((c) => c.level), ...classes.filter((c) => quiz.some((q) => q.level === c))]);
  const rang = (level: string) => {
    const i = quiz.findIndex((q) => q.level === level);
    return i < 0 ? quiz.length : i;
  };
  return [...niveaux]
    .sort((a, b) => rang(a) - rang(b))
    .map((level) => {
      const juges = chapitres.filter((c) => c.level === level).map(juger);
      const de = (statut: Statut) => juges.filter((c) => c.statut === statut);
      const vus = new Set(juges.map((c) => c.theme));
      return {
        level,
        faibles: de("faible").sort((a, b) => a.taux - b.taux),
        moyens: de("moyen").sort((a, b) => a.taux - b.taux),
        forts: de("fort").sort((a, b) => b.taux - a.taux),
        peu: de("peu"),
        nonVus: (quiz.find((q) => q.level === level)?.themes ?? []).map((t) => t.theme).filter((t) => !vus.has(t)),
      };
    });
}
