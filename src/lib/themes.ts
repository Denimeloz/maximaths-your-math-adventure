// Thèmes des pages d'entraînement (quiz, exercices, Espace Game, dossiers) : un décor illustré en arrière-plan.
// Les couleurs du site restent celles de Jules Verne (marine et or). Les grandes surfaces des décors restent claires
// pour que le texte se lise partout (contrastes vérifiés dans tests/themes.test.ts).

/** « sobre » : du trait fin et des maths, pour le collège et le lycée ; « aventure » : les décors illustrés façon Jules Verne. */
export type Famille = "sobre" | "aventure";

export interface Theme {
  id: string;
  nom: string;
  famille: Famille;
  /** Les grandes surfaces du décor : ciel en haut, ciel en bas, premier plan lointain, premier plan proche (HSL). */
  fonds: [string, string, string, string];
}

/** Sans image : le fond d'origine du site. */
export const SANS_IMAGE: Theme = { id: "classique", nom: "Sans image", famille: "sobre", fonds: ["210 30% 98%", "210 25% 95%", "210 25% 95%", "210 25% 95%"] };

export const THEMES: Theme[] = [
  // sobres : le tirage au hasard ne puise que parmi eux
  { id: "repere", nom: "Repères", famille: "sobre", fonds: ["210 40% 98%", "214 40% 95%", "214 35% 93%", "214 35% 91%"] },
  { id: "spirale", nom: "Spirale d'or", famille: "sobre", fonds: ["44 55% 97%", "42 50% 94%", "42 60% 90%", "42 60% 88%"] },
  { id: "niveau", nom: "Courbes de niveau", famille: "sobre", fonds: ["95 25% 97%", "100 22% 94%", "110 22% 91%", "120 22% 89%"] },
  { id: "constellations", nom: "Constellations", famille: "sobre", fonds: ["230 45% 96%", "235 40% 93%", "235 35% 90%", "235 30% 88%"] },
  { id: "solides", nom: "Solides", famille: "sobre", fonds: ["205 35% 97%", "208 38% 94%", "210 35% 91%", "212 35% 89%"] },
  { id: "aurore", nom: "Aurore", famille: "sobre", fonds: ["215 85% 92%", "265 75% 93%", "20 90% 92%", "170 65% 90%"] },
  SANS_IMAGE,
  // aventure : les décors illustrés d'origine, à choisir à la main
  { id: "mers", nom: "Sous les mers", famille: "aventure", fonds: ["194 80% 96%", "196 75% 90%", "190 55% 86%", "44 70% 87%"] },
  { id: "ballon", nom: "En ballon", famille: "aventure", fonds: ["207 90% 93%", "205 80% 97%", "130 38% 86%", "100 40% 83%"] },
  { id: "lune", nom: "Vers la Lune", famille: "aventure", fonds: ["232 60% 92%", "250 55% 96%", "225 30% 87%", "225 22% 84%"] },
  { id: "ile", nom: "L'île mystérieuse", famille: "aventure", fonds: ["200 85% 93%", "42 100% 95%", "188 65% 85%", "42 85% 85%"] },
  { id: "volcan", nom: "Le volcan", famille: "aventure", fonds: ["28 100% 94%", "44 100% 96%", "218 30% 87%", "150 28% 83%"] },
  { id: "monde", nom: "Tour du monde", famille: "aventure", fonds: ["44 90% 94%", "30 80% 96%", "218 35% 88%", "36 40% 85%"] },
  { id: "geometrie", nom: "Géométrie", famille: "aventure", fonds: ["210 40% 98%", "218 45% 94%", "44 90% 90%", "218 45% 90%"] },
];

export const THEMES_SOBRES = THEMES.filter((t) => t.famille === "sobre");
export const THEMES_AVENTURE = THEMES.filter((t) => t.famille === "aventure");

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
  // le hasard reste sobre : les décors illustrés ne s'affichent que si l'élève les choisit
  const possibles = THEMES_SOBRES.filter((t) => t.id !== precedent && t.id !== SANS_IMAGE.id);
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
