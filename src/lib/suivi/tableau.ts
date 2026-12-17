// Pour l'administration : ce que les élèves connectés réussissent dans les exercices et les jeux (calculs seulement, sans accès à la base).
// Module sans React ni alias, pour être testé directement : node --test tests/suivi/

export interface LigneSuivi {
  user_id: string;
  domaine: "exercices" | "jeux";
  niveau: string;
  notion: string;
  vues: number;
  points: number;
  serie: number;
  updated_at: string;
}

export interface EleveSuivi {
  user_id: string;
  nom: string;
  classes: string[];
  lignes: LigneSuivi[];
}

/** Part de réussite d'une notion : les points gagnés (de 0 à 1 par essai) sur les essais. */
export const taux = (points: number, vues: number) => (vues > 0 ? Math.min(1, points / vues) : 0);

export interface ResumeEleve {
  notions: number;
  vues: number;
  taux: number;
  dernier: string;
}

export function resumeEleve(e: EleveSuivi): ResumeEleve {
  const vues = e.lignes.reduce((s, l) => s + l.vues, 0);
  const points = e.lignes.reduce((s, l) => s + l.points, 0);
  return { notions: e.lignes.length, vues, taux: taux(points, vues), dernier: e.lignes.map((l) => l.updated_at).sort().at(-1) ?? "" };
}

export interface NotionDeLaClasse {
  domaine: LigneSuivi["domaine"];
  niveau: string;
  notion: string;
  vues: number;
  taux: number;
  /** Combien d'élèves l'ont travaillée. */
  eleves: number;
}

/** Toutes les notions de la classe : les élèves mis ensemble, les moins réussies en premier. Une notion vue moins de `minVues` fois n'est pas jugée. */
export function notionsDeLaClasse(eleves: EleveSuivi[], minVues = 5): NotionDeLaClasse[] {
  const cumul = new Map<string, { l: LigneSuivi; vues: number; points: number; eleves: Set<string> }>();
  for (const e of eleves) {
    for (const l of e.lignes) {
      const cle = `${l.domaine}|${l.niveau}|${l.notion}`;
      const c = cumul.get(cle) ?? { l, vues: 0, points: 0, eleves: new Set<string>() };
      c.vues += l.vues;
      c.points += l.points;
      c.eleves.add(e.user_id);
      cumul.set(cle, c);
    }
  }
  return [...cumul.values()]
    .filter((c) => c.vues >= minVues)
    .map((c) => ({ domaine: c.l.domaine, niveau: c.l.niveau, notion: c.l.notion, vues: c.vues, taux: taux(c.points, c.vues), eleves: c.eleves.size }))
    .sort((a, b) => a.taux - b.taux || b.vues - a.vues);
}

/** Les notions que cet élève réussit le moins, pour savoir où l'aider (au moins `minVues` essais). */
export function pointsFaiblesEleve(e: EleveSuivi, n = 5, minVues = 3): LigneSuivi[] {
  return e.lignes
    .filter((l) => l.vues >= minVues && taux(l.points, l.vues) < 0.7)
    .sort((a, b) => taux(a.points, a.vues) - taux(b.points, b.vues) || b.vues - a.vues)
    .slice(0, n);
}

/** Un élève sans activité depuis `jours` jours (ou jamais), pour le relancer. */
export const inactifDepuis = (e: EleveSuivi, maintenant: Date, jours = 14): boolean => {
  const dernier = resumeEleve(e).dernier;
  return !dernier || maintenant.getTime() - new Date(dernier).getTime() > jours * 86_400_000;
};
