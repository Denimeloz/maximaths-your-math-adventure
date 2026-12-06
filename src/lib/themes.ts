// Thèmes de couleur des pages d'entraînement (quiz, exercices, Espace Game, dossiers) : le fond et les couleurs d'accent changent,
// le texte reste sombre sur des cartes blanches, donc tout reste lisible (contrastes vérifiés dans tests/themes.test.ts).
// Un thème n'est qu'un jeu de variables CSS posé sur la page : les composants utilisent déjà ces variables.

export interface Theme {
  id: string;
  nom: string;
  /** Deux couleurs pour la pastille du sélecteur. */
  apercu: [string, string];
  /** Variables CSS, au format « teinte saturation% luminosité% » (utilisé par hsl(var(--x))). */
  vars: Record<string, string>;
}

const BLANC = "0 0% 100%";

/** Construit les variables d'un thème à partir de quelques couleurs de base. */
function theme(
  id: string,
  nom: string,
  c: {
    primary: string;
    secondary: string;
    secondaryTexte: string;
    ring: string;
    violet: string;
    bleu: string;
    rose: string;
    vert: string;
    jaune: string;
    orange: string;
    corail: string;
    texteAccent: string;
    halo: string;
    fondHaut: string;
    fondBas: string;
    bordure: string;
    discret: string;
  },
): Theme {
  return {
    id,
    nom,
    apercu: [`hsl(${c.primary})`, `hsl(${c.secondary})`],
    vars: {
      "--primary": c.primary,
      "--primary-foreground": BLANC,
      "--secondary": c.secondary,
      "--secondary-foreground": c.secondaryTexte,
      "--accent": c.secondary,
      "--accent-foreground": c.secondaryTexte,
      "--ring": c.ring,
      "--rainbow-purple": c.violet,
      "--rainbow-blue": c.bleu,
      "--rainbow-pink": c.rose,
      "--rainbow-green": c.vert,
      "--rainbow-yellow": c.jaune,
      "--rainbow-orange": c.orange,
      "--rainbow-coral": c.corail,
      "--accent-ink": c.texteAccent,
      "--border": c.bordure,
      "--input": c.bordure,
      "--muted": c.discret,
      "--theme-glow": c.halo,
      "--theme-from": c.fondHaut,
      "--theme-to": c.fondBas,
    },
  };
}

/** Le thème d'origine du site (marine et or) : aucune variable à changer. */
const JULES_VERNE: Theme = { id: "jules-verne", nom: "Jules Verne", apercu: ["hsl(218 81% 23%)", "hsl(44 100% 48%)"], vars: {} };

export const THEMES: Theme[] = [
  JULES_VERNE,
  theme("ocean", "Océan", {
    primary: "201 90% 26%",
    secondary: "174 72% 44%",
    secondaryTexte: "201 90% 12%",
    ring: "201 90% 32%",
    violet: "201 80% 32%",
    bleu: "201 90% 26%",
    rose: "201 90% 26%",
    vert: "174 80% 24%",
    jaune: "174 72% 44%",
    orange: "186 72% 44%",
    corail: "162 60% 44%",
    texteAccent: "174 90% 22%",
    halo: "190 90% 88%",
    fondHaut: "195 60% 98%",
    fondBas: "195 50% 94%",
    bordure: "195 30% 86%",
    discret: "195 35% 94%",
  }),
  theme("foret", "Forêt", {
    primary: "152 62% 22%",
    secondary: "84 62% 48%",
    secondaryTexte: "152 62% 12%",
    ring: "152 60% 30%",
    violet: "152 55% 28%",
    bleu: "152 62% 22%",
    rose: "152 62% 22%",
    vert: "152 55% 26%",
    jaune: "84 62% 48%",
    orange: "70 62% 48%",
    corail: "100 55% 44%",
    texteAccent: "90 80% 20%",
    halo: "90 70% 88%",
    fondHaut: "100 40% 97%",
    fondBas: "120 30% 94%",
    bordure: "120 20% 86%",
    discret: "120 25% 94%",
  }),
  theme("soleil", "Coucher de soleil", {
    primary: "12 78% 38%",
    secondary: "42 96% 54%",
    secondaryTexte: "12 78% 16%",
    ring: "12 78% 44%",
    violet: "350 68% 38%",
    bleu: "12 78% 38%",
    rose: "350 68% 38%",
    vert: "24 70% 30%",
    jaune: "42 96% 54%",
    orange: "28 95% 55%",
    corail: "12 85% 55%",
    texteAccent: "24 90% 27%",
    halo: "35 100% 88%",
    fondHaut: "30 100% 97%",
    fondBas: "20 60% 94%",
    bordure: "25 35% 87%",
    discret: "28 40% 94%",
  }),
  theme("cosmos", "Cosmos", {
    primary: "262 58% 36%",
    secondary: "326 78% 62%",
    secondaryTexte: "262 58% 12%",
    ring: "262 58% 44%",
    violet: "262 58% 36%",
    bleu: "240 55% 40%",
    rose: "326 70% 38%",
    vert: "262 40% 38%",
    jaune: "326 78% 62%",
    orange: "300 65% 58%",
    corail: "340 80% 62%",
    texteAccent: "326 75% 32%",
    halo: "270 80% 91%",
    fondHaut: "265 60% 98%",
    fondBas: "265 40% 95%",
    bordure: "265 25% 88%",
    discret: "265 30% 95%",
  }),
  theme("bonbon", "Bonbon", {
    primary: "332 68% 36%",
    secondary: "188 78% 46%",
    secondaryTexte: "188 80% 10%",
    ring: "332 68% 42%",
    violet: "332 60% 38%",
    bleu: "332 68% 36%",
    rose: "332 68% 36%",
    vert: "188 70% 26%",
    jaune: "188 78% 46%",
    orange: "20 90% 58%",
    corail: "332 80% 62%",
    texteAccent: "188 90% 21%",
    halo: "335 90% 92%",
    fondHaut: "335 60% 98%",
    fondBas: "330 40% 95%",
    bordure: "330 25% 88%",
    discret: "330 30% 95%",
  }),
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

/** Un thème au hasard, jamais le même que le précédent (sinon on ne verrait pas de changement). */
export function tirerTheme(hasard: () => number = Math.random, precedent?: string | null): Theme {
  const possibles = THEMES.filter((t) => t.id !== precedent);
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
