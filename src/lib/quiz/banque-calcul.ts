// Compter les questions du quiz par classe et par chapitre (côté administration).
// Une question est « posable » si elle n'est pas masquée et si sa série est publiée (ou si elle est hors série).

export interface LigneQuestion {
  level: string;
  theme: string;
  hidden: boolean;
  hors_serie: boolean;
  automatism_id: string | null;
}

export interface Decompte {
  total: number;
  posables: number;
  masquees: number;
  /** Ni masquées ni posées : leur série n'est pas publiée. */
  enAttente: number;
}

export interface BanqueClasse extends Decompte {
  level: string;
  themes: ({ theme: string } & Decompte)[];
}

const vide = (): Decompte => ({ total: 0, posables: 0, masquees: 0, enAttente: 0 });

function ajouter(d: Decompte, posable: boolean, masquee: boolean) {
  d.total++;
  if (masquee) d.masquees++;
  else if (posable) d.posables++;
  else d.enAttente++;
}

const ORDRE = ["6eme", "5eme", "4eme", "3eme", "seconde", "premiere", "premiere_spe", "premiere_tc", "premiere_stmg", "terminale"];

/** Regroupe les questions par classe (dans l'ordre naturel) puis par chapitre (du plus fourni au moins fourni). */
export function compterBanque(lignes: LigneQuestion[], seriesPubliees: Set<string>): { classes: BanqueClasse[]; total: Decompte } {
  const classes = new Map<string, BanqueClasse & { parTheme: Map<string, { theme: string } & Decompte> }>();
  const total = vide();
  for (const l of lignes) {
    const posable = l.hors_serie || (l.automatism_id !== null && seriesPubliees.has(l.automatism_id));
    let c = classes.get(l.level);
    if (!c) {
      c = { level: l.level, ...vide(), themes: [], parTheme: new Map() };
      classes.set(l.level, c);
    }
    let t = c.parTheme.get(l.theme);
    if (!t) {
      t = { theme: l.theme, ...vide() };
      c.parTheme.set(l.theme, t);
    }
    for (const d of [total, c, t]) ajouter(d, posable, l.hidden);
  }
  const rang = (level: string) => (ORDRE.includes(level) ? ORDRE.indexOf(level) : ORDRE.length);
  const liste = [...classes.values()]
    .sort((a, b) => rang(a.level) - rang(b.level) || a.level.localeCompare(b.level))
    .map(({ parTheme, ...c }) => ({ ...c, themes: [...parTheme.values()].sort((a, b) => b.total - a.total || a.theme.localeCompare(b.theme, "fr")) }));
  return { classes: liste, total };
}
