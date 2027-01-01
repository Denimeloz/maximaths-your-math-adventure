// Petits calculs de l'espace élève (01/01/2027) : salutation, série de jours, semaine en cours.
// Module sans dépendance d'écran (tests/espace/espace.test.ts). Les jours sont comptés en UTC, comme à Abidjan.

/** « Bonjour » le matin, « Bon après-midi » l'après-midi, « Bonsoir » le soir et la nuit. */
export function salutation(heure: number): string {
  if (heure >= 5 && heure < 12) return "Bonjour";
  if (heure >= 12 && heure < 18) return "Bon après-midi";
  return "Bonsoir";
}

const cleJour = (d: Date) => d.toISOString().slice(0, 10);
const JOUR_MS = 86_400_000;

export interface JourSemaine {
  cle: string;
  lettre: string;
  actif: boolean;
  aujourdhui: boolean;
}

const LETTRES = ["D", "L", "M", "M", "J", "V", "S"];

/**
 * Série de jours de travail d'affilée, jusqu'à aujourd'hui (ou hier : la journée n'est pas finie, la série continue),
 * et les 7 derniers jours avec ceux où l'élève a travaillé. `dates` : une date ISO par activité.
 */
export function rythme(dates: string[], maintenant: Date): { serie: number; semaine: JourSemaine[]; total: number } {
  const jours = new Set(dates.map((d) => d.slice(0, 10)));
  let serie = 0;
  let curseur = new Date(maintenant.getTime());
  if (!jours.has(cleJour(curseur))) curseur = new Date(curseur.getTime() - JOUR_MS);
  while (jours.has(cleJour(curseur))) {
    serie++;
    curseur = new Date(curseur.getTime() - JOUR_MS);
  }
  const semaine: JourSemaine[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(maintenant.getTime() - i * JOUR_MS);
    semaine.push({ cle: cleJour(d), lettre: LETTRES[d.getUTCDay()], actif: jours.has(cleJour(d)), aujourdhui: i === 0 });
  }
  return { serie, semaine, total: jours.size };
}

/** Un mot d'encouragement selon la série. */
export function encouragement(serie: number, aTravailleAujourdhui: boolean): string {
  if (serie === 0) return "Une petite série aujourd'hui pour lancer ta flamme ?";
  if (!aTravailleAujourdhui) return `${serie} jour${serie > 1 ? "s" : ""} d'affilée : fais un exercice aujourd'hui pour garder ta série !`;
  if (serie < 3) return "Bien joué, la série démarre !";
  if (serie < 7) return `${serie} jours d'affilée, continue comme ça !`;
  return `${serie} jours d'affilée : tu es en feu !`;
}
