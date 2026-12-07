// Thèmes des pages d'entraînement (quiz, exercices, Espace Game, dossiers) : un décor illustré en arrière-plan.
// Les couleurs du site restent celles de Jules Verne (marine et or). Les grandes surfaces des décors restent claires
// pour que le texte se lise partout (contrastes vérifiés dans tests/themes.test.ts).

export interface Theme {
  id: string;
  nom: string;
  /** Les grandes surfaces du décor : ciel en haut, ciel en bas, premier plan lointain, premier plan proche (HSL). */
  fonds: [string, string, string, string];
}

/** Sans image : le fond d'origine du site. */
export const SANS_IMAGE: Theme = { id: "classique", nom: "Sans image", fonds: ["210 30% 98%", "210 25% 95%", "210 25% 95%", "210 25% 95%"] };

export const THEMES: Theme[] = [
  { id: "mers", nom: "Sous les mers", fonds: ["194 80% 96%", "196 75% 90%", "190 55% 86%", "44 70% 87%"] },
  { id: "ballon", nom: "En ballon", fonds: ["207 90% 93%", "205 80% 97%", "130 38% 86%", "100 40% 83%"] },
  { id: "lune", nom: "Vers la Lune", fonds: ["232 60% 92%", "250 55% 96%", "225 30% 87%", "225 22% 84%"] },
  { id: "ile", nom: "L'île mystérieuse", fonds: ["200 85% 93%", "42 100% 95%", "188 65% 85%", "42 85% 85%"] },
  { id: "volcan", nom: "Le volcan", fonds: ["28 100% 94%", "44 100% 96%", "218 30% 87%", "150 28% 83%"] },
  { id: "monde", nom: "Tour du monde", fonds: ["44 90% 94%", "30 80% 96%", "218 35% 88%", "36 40% 85%"] },
  { id: "geometrie", nom: "Géométrie", fonds: ["210 40% 98%", "218 45% 94%", "44 90% 90%", "218 45% 90%"] },
  SANS_IMAGE,
];

export const THEME_ALEATOIRE = "aleatoire";

const CLE_CHOIX = "maximaths:theme";
const CLE_DERNIER = "maximaths:theme:dernier";

export const trouverTheme = (id: string | null | undefined): Theme | undefined => THEMES.find((t) => t.id === id);

/** Le choix de l'élève : un thème fixe, ou « au hasard » (par défaut). */
export function lireChoix(): string {
  try {
    const v = window.localStorage.getItem(CLE_CHOIX);
    return trouverTheme(v) ? (v as string) : THEME_ALEATOIRE;
  } catch {
    return THEME_ALEATOIRE;
  }
}

export function enregistrerChoix(choix: string): void {
  try {
    window.localStorage.setItem(CLE_CHOIX, choix);
  } catch {
    /* stockage indisponible (navigation privée) : le thème ne sera pas retenu */
  }
}

/** Un décor au hasard, jamais le même que le précédent (sinon on ne verrait pas de changement). */
export function tirerTheme(hasard: () => number = Math.random, precedent?: string | null): Theme {
  const possibles = THEMES.filter((t) => t.id !== precedent && t.id !== SANS_IMAGE.id);
  return possibles[Math.min(possibles.length - 1, Math.floor(hasard() * possibles.length))];
}

export function dernierTheme(): string | null {
  try {
    return window.sessionStorage.getItem(CLE_DERNIER);
  } catch {
    return null;
  }
}

export function retenirDernier(id: string): void {
  try {
    window.sessionStorage.setItem(CLE_DERNIER, id);
  } catch {
    /* ignoré */
  }
}

/** Le thème à afficher à l'ouverture d'une page, selon le choix de l'élève. */
export function themeDeDepart(choix: string = lireChoix(), hasard: () => number = Math.random): Theme {
  const fixe = trouverTheme(choix);
  if (fixe) return fixe;
  const t = tirerTheme(hasard, dernierTheme());
  retenirDernier(t.id);
  return t;
}
