// Le bilan de tout ce que l'élève a fait sur le site : quiz, exercices interactifs, tables et jeux.
// Module sans dépendance d'écran (tests/quiz/bilan-suivi.test.ts).
import { MIN_VUES, SEUIL_FAIBLE, SEUIL_FORT, juger, type ChapitreVu } from "../quiz/maitrise.ts";
import { parTable, type Progres } from "../tables/moteur.ts";

export interface Trace {
  domaine: "tables" | "exercices" | "jeux";
  niveau: string;
  notion: string;
  /** 0 : pas trouvé ; 1 : du premier coup. */
  points: number;
}

export interface LigneSuivi {
  domaine: Trace["domaine"];
  niveau: string;
  notion: string;
  vues: number;
  points: number;
  serie: number;
}

/** Une série d'exercices terminée, gardée depuis le 08/12/2026. */
export interface SeriePassee {
  chapitre_id: string;
  exercice_id: string;
  score: number;
  score_max: number;
  created_at: string;
}

export type Source = "MaxiQuiz" | "Exercices" | "MaxiTables" | "Jeux";

export interface Notion {
  cle: string;
  source: Source;
  titre: string;
  detail: string;
  taux: number;
  statut: "faible" | "moyen" | "fort" | "peu";
  lien: string;
}

/** Raté la dernière fois (même après tous les essais) : point faible, quel que soit le reste. */
export function statutNotion(vues: number, points: number, serie: number): Notion["statut"] {
  if (vues > 0 && serie === 0) return "faible";
  if (vues < MIN_VUES) return "peu";
  const taux = (100 * points) / vues;
  return taux >= SEUIL_FORT ? "fort" : taux < SEUIL_FAIBLE ? "faible" : "moyen";
}

export interface Libelles {
  /** « vecteurs/coordonnees » : le chapitre et l'exercice, et l'adresse pour s'y entraîner. */
  exercice: (notion: string) => { titre: string; detail: string; lien: string } | undefined;
  classe: (level: string) => string;
}

const taux = (points: number, vues: number) => (vues ? Math.round((100 * points) / vues) : 0);

export function bilanGeneral(
  donnees: { chapitres: ChapitreVu[]; suivi: LigneSuivi[]; series: SeriePassee[]; tables: Progres },
  libelles: Libelles,
): Notion[] {
  const notions: Notion[] = [];

  for (const c of donnees.chapitres) {
    const j = juger(c);
    notions.push({
      cle: `quiz:${c.level}:${c.theme}`, source: "MaxiQuiz", titre: c.theme, detail: libelles.classe(c.level),
      taux: j.taux, statut: j.statut, lien: `/quiz?classe=${c.level}`,
    });
  }

  const exercices = new Map<string, { vues: number; points: number; serie: number }>();
  // les séries déjà gardées avant le suivi question par question
  for (const s of [...donnees.series].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const cle = `${s.chapitre_id}/${s.exercice_id}`;
    const e = exercices.get(cle) ?? { vues: 0, points: 0, serie: 0 };
    e.vues += Number(s.score_max);
    e.points += Number(s.score);
    e.serie = Number(s.score) > 0 ? e.serie + 1 : 0;
    exercices.set(cle, e);
  }
  // le suivi question par question, plus précis, remplace l'historique du même exercice
  for (const l of donnees.suivi) if (l.domaine === "exercices") exercices.set(l.notion, l);
  for (const [notion, e] of exercices) {
    const libelle = libelles.exercice(notion);
    if (!libelle) continue; // exercice retiré du site, ou rituel du jour entier
    notions.push({
      cle: `exercices:${notion}`, source: "Exercices", ...libelle,
      taux: taux(e.points, e.vues), statut: statutNotion(e.vues, e.points, e.serie),
    });
  }

  for (const t of parTable(donnees.tables)) {
    if (t.statut === "nonVu") continue;
    notions.push({
      cle: `tables:${t.table}`, source: "MaxiTables", titre: `Table de ${t.table}`, detail: "MaxiTables",
      taux: t.taux, statut: t.statut, lien: "/tables?jeu=echauffement",
    });
  }

  for (const l of donnees.suivi) {
    if (l.domaine !== "jeux") continue;
    notions.push({
      cle: `jeux:${l.niveau}:${l.notion}`, source: "Jeux", titre: l.notion, detail: libelles.classe(l.niveau),
      taux: taux(l.points, l.vues), statut: statutNotion(l.vues, l.points, l.serie), lien: `/espace-game?classe=${l.niveau}`,
    });
  }

  // les plus fragiles d'abord
  return notions.sort((a, b) => a.taux - b.taux);
}
