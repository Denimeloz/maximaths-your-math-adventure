// Ce que partagent tous les exercices interactifs : types, hasard reproductible, correction, barème.
// Module sans dépendance (ni React ni alias) pour pouvoir être testé directement : node --test tests/exercices/
// Chaque série est reproductible : même graine, mêmes questions. Les énoncés sont écrits pour ce site.

// ---------------------------------------------------------------- types

export interface Pt {
  x: number;
  y: number;
}

export interface PointNomme extends Pt {
  nom: string;
}

export interface VecteurDessine {
  de: Pt;
  vers: Pt;
  couleur: "bleu" | "orange" | "vert" | "rose";
  nom?: string;
}

/** Ce qu'on dessine sur le quadrillage. Les coordonnées sont celles du repère (les carreaux ont pour côté 1). */
export interface Figure {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  /** Axes gradués (sinon, un simple quadrillage sans nombres). */
  repere: boolean;
  points: PointNomme[];
  vecteurs: VecteurDessine[];
  /** Le point à placer est choisi en cliquant sur le quadrillage. */
  clic?: { depart: Pt; nom: string };
  /** Les déplacements horizontal puis vertical, montrés en indice. */
  escalier?: { de: Pt; vers: Pt };
}

/** Un dessin de géométrie (triangles, côtés annotés). Les coordonnées sont libres, l'axe des y monte. */
export interface Dessin {
  genre: "dessin";
  points: { nom: string; x: number; y: number; place?: "haut" | "bas" | "gauche" | "droite" | "hg" | "hd" | "bg" | "bd" }[];
  segments: { de: [number, number]; vers: [number, number]; label?: string; pointille?: boolean; cote?: number; couleur?: "bleu" | "orange" | "vert" | "rose" }[];
  /** Angles droits : sommet, puis un point sur chaque côté. */
  angles?: { sommet: [number, number]; a: [number, number]; b: [number, number] }[];
  /** Angles marqués d'un arc et d'une mesure (« 65° ») ou d'un « ? » : sommet, puis un point sur chaque côté. */
  arcsAngle?: { sommet: [number, number]; a: [number, number]; b: [number, number]; label: string }[];
  /** Cercles (centre et rayon, dans les coordonnées du dessin). */
  cercles?: { cx: number; cy: number; r: number }[];
  /** Ellipses (cylindres, cônes en perspective) ; `fond` : la moitié arrière est en pointillés. */
  ellipses?: { cx: number; cy: number; rx: number; ry: number; fond?: boolean }[];
}

/** Une courbe lisse passant par des points, dans un repère gradué. */
export interface Courbe {
  genre: "courbe";
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  pts: [number, number][];
  /** Si vrai, la courbe est une droite (segments droits). */
  droite?: boolean;
  marques?: { x: number; y: number; nom?: string }[];
  /** Une droite horizontale en pointillés d'équation y = k (pour chercher des antécédents). */
  horizontale?: number;
}

/** Le cercle trigonométrique : des points repérés par leur angle (en degrés), sans afficher leurs coordonnées. */
export interface CercleTrigo {
  genre: "cercle";
  points: {
    angle: number;
    nom: string;
    /** Le texte écrit près de l'arc d'angle (par exemple « π/3 » ou « x »). */
    angleNom?: string;
    /** Les projections sur les deux axes, en pointillés. */
    projections?: boolean;
  }[];
  /** Une droite verticale en pointillés d'équation x = c (pour chercher des angles de même cosinus). */
  verticale?: { x: number; label: string };
}

export type Schema = Dessin | Courbe | CercleTrigo;

export type Reponse =
  | { genre: "coords"; x: number; y: number }
  | { genre: "point"; x: number; y: number }
  | { genre: "choix"; bonne: number }
  | { genre: "nombre"; v: number }
  /** Deux nombres (racines, coefficient et ordonnée à l'origine...). `libre` : l'ordre est indifférent. */
  | { genre: "paire"; a: number; b: number; libre?: boolean };

export interface Question {
  type: string;
  /** La notion travaillée (l'exercice, et le chapitre quand la série en mélange plusieurs), pour le suivi de l'élève. */
  origine?: string;
  /** Texte avec formules entre $...$. */
  enonce: string;
  /** La forme attendue de la réponse. */
  consigne: string;
  figure?: Figure;
  schema?: Schema;
  options?: string[];
  /** Étiquettes des champs de saisie (un seul pour un nombre, deux pour une paire ou des coordonnées). */
  champs?: [string, string] | [string];
  reponse: Reponse;
  indice: string;
  explication: string;
}

export interface Exercice {
  id: string;
  titre: string;
  description: string;
}

export type Niveau = "6eme" | "5eme" | "4eme" | "3eme" | "seconde" | "premiere_spe" | "premiere_tc" | "premiere_stmg" | "terminale";

export interface Chapitre {
  id: string;
  niveau: Niveau;
  titre: string;
  description: string;
  exercices: Exercice[];
  generateurs: Record<string, (h: Hasard) => Question>;
  /** Pour les séries qui ne suivent pas la règle habituelle (le rituel du jour mélange plusieurs chapitres). */
  serie?: (id: string, graine: number, n: number) => Question[];
}

// ---------------------------------------------------------------- hasard reproductible

export type Hasard = () => number;

/** mulberry32 : un petit générateur pseudo-aléatoire à graine. */
export function hasard(graine: number): Hasard {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const entre = (h: Hasard, min: number, max: number) => min + Math.floor(h() * (max - min + 1));
export const parmi = <T,>(h: Hasard, liste: readonly T[]): T => liste[Math.floor(h() * liste.length)];
export const signe = (h: Hasard) => (h() < 0.5 ? -1 : 1);
export const vrai = (h: Hasard, p = 0.5) => h() < p;

export function melanger<T>(h: Hasard, liste: T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// ---------------------------------------------------------------- écriture

/** Un nombre entier avec le vrai signe moins (pour les formules). */
export const nb = (v: number) => (v < 0 ? `-${Math.abs(v)}` : String(v));

/** Un nombre quelconque écrit à la française (virgule décimale), sans bruit de calcul flottant. */
export const dec = (v: number) => String(Math.round(v * 1e9) / 1e9).replace(".", ",");

/** Arrondi à n décimales. */
export const arrondi = (v: number, n = 1) => Math.round(v * 10 ** n + 1e-9 * Math.sign(v)) / 10 ** n;

/** Un nombre entre parenthèses s'il est négatif (pour l'écrire dans un calcul). */
export const par = (v: number) => (v < 0 ? `(${dec(v)})` : dec(v));

/** Terme « ax » ou « ax+b » écrits proprement : coefficients 1, -1 et 0 gérés. */
export function affine(a: number, b: number, x = "x"): string {
  const ax = a === 0 ? "" : a === 1 ? x : a === -1 ? `-${x}` : `${nb(a)}${x}`;
  if (b === 0) return ax || "0";
  if (!ax) return nb(b);
  return `${ax}${b > 0 ? "+" : "-"}${Math.abs(b)}`;
}

/** Un polynôme à coefficients entiers, du plus haut degré au plus bas : [a, b, c] pour ax²+bx+c. */
export function polynome(coefs: number[], x = "x"): string {
  const n = coefs.length - 1;
  let s = "";
  coefs.forEach((c, i) => {
    if (c === 0) return;
    const d = n - i;
    const abs = Math.abs(c);
    const puiss = d === 0 ? "" : d === 1 ? x : `${x}^{${d}}`;
    const corps = d === 0 ? String(abs) : abs === 1 ? puiss : `${abs}${puiss}`;
    s += s === "" ? (c < 0 ? `-${corps}` : corps) : c < 0 ? `-${corps}` : `+${corps}`;
  });
  return s || "0";
}

/** Fraction en LaTeX. */
export const frac = (a: number, b: number) => (b === 1 ? String(a) : `\\dfrac{${a}}{${b}}`);

export const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));

/** Une question dont la réponse est un nombre : les champs d'ordinaire attendus sont déjà remplis. */
export function questionNombre(p: {
  type: string;
  enonce: string;
  v: number;
  indice: string;
  explication: string;
  consigne?: string;
  unite?: string;
  schema?: Schema;
  champ?: string;
}): Question {
  return {
    type: p.type,
    enonce: p.enonce,
    consigne: p.consigne ?? `Réponds par un nombre${p.unite ? ` (en ${p.unite})` : ""}. Tu peux écrire une virgule ou une fraction.`,
    schema: p.schema,
    champs: [p.champ ?? (p.unite ? `résultat (${p.unite})` : "résultat")],
    reponse: { genre: "nombre", v: p.v },
    indice: p.indice,
    explication: p.explication,
  };
}

/** Une question à choix unique. La bonne réponse est mélangée parmi les autres. */
export function questionChoix(
  h: Hasard,
  p: { type: string; enonce: string; bonne: string; fausses: string[]; indice: string; explication: string; schema?: Schema; consigne?: string; garderOrdre?: boolean },
): Question {
  const options = p.garderOrdre ? [...p.fausses, p.bonne] : melanger(h, [p.bonne, ...p.fausses]);
  return {
    type: p.type,
    enonce: p.enonce,
    consigne: p.consigne ?? "Choisis la bonne réponse, puis teste.",
    schema: p.schema,
    options,
    reponse: { genre: "choix", bonne: options.indexOf(p.bonne) },
    indice: p.indice,
    explication: p.explication,
  };
}

/** Une question dont la réponse est une paire de nombres. */
export function questionPaire(p: {
  type: string;
  enonce: string;
  a: number;
  b: number;
  champs: [string, string];
  libre?: boolean;
  indice: string;
  explication: string;
  consigne?: string;
  schema?: Schema;
}): Question {
  return {
    type: p.type,
    enonce: p.enonce,
    consigne: p.consigne ?? (p.libre ? "Écris les deux valeurs (dans l’ordre que tu veux). Tu peux utiliser le bouton ± pour un nombre négatif." : "Réponds par deux nombres, dans l’ordre demandé. Utilise le bouton ± pour un nombre négatif."),
    schema: p.schema,
    champs: p.champs,
    reponse: { genre: "paire", a: p.a, b: p.b, libre: p.libre },
    indice: p.indice,
    explication: p.explication,
  };
}

// ---------------------------------------------------------------- séries

export const NB_QUESTIONS = 5;
export const NB_ESSAIS = 3;

/** Ce qui distingue deux questions : l'énoncé seul ne suffit pas (la figure porte les données du premier exercice). */
export const cleQuestion = (q: Question) => {
  // l’ordre des propositions est mélangé : on compare leur contenu et le texte de la bonne réponse
  const reponse = q.reponse.genre === "choix" ? q.options?.[q.reponse.bonne] : q.reponse;
  return JSON.stringify([q.enonce, q.figure?.points, q.schema, q.options && [...q.options].sort(), reponse]);
};

/** Les cinq questions d'une série. Une même question ne revient jamais dans une série. */
export function genererSerieAvec(
  generateurs: Record<string, (h: Hasard) => Question>,
  id: string,
  graine: number,
  n = NB_QUESTIONS,
): Question[] {
  const h = hasard(graine * 7919 + 13);
  const types = Object.keys(generateurs);
  const ordre = id === "melange" ? melanger(h, [...types, ...types]).slice(0, n) : Array.from({ length: n }, () => id);
  const vus = new Set<string>();
  return ordre.map((type) => {
    for (let essai = 0; essai < 300; essai++) {
      const q = generateurs[type](h);
      const cle = cleQuestion(q);
      if (!vus.has(cle)) {
        vus.add(cle);
        return { ...q, origine: type };
      }
    }
    return { ...generateurs[type](h), origine: type };
  });
}

// ---------------------------------------------------------------- correction

export type Saisie = { champs: [string, string] } | { choix: number | null } | { point: Pt | null };

/** Lit un nombre entier ou décimal tapé par l'élève : virgule, vrai signe moins, espaces. Null si ce n'est pas un nombre. */
export function lireNombre(texte: string): number | null {
  const t = texte.replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", ".");
  if (!/^[+-]?\d+(\.\d+)?$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

/** Comme lireNombre, mais accepte aussi une fraction (3/8) et ignore une unité ou un % à la fin. */
export function lireReel(texte: string): number | null {
  const t = texte
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(/,/g, ".")
    .replace(/(%|°|€|[a-zA-Z²³]+)+$/, "");
  const f = /^([+-]?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(t);
  if (f) {
    const d = Number(f[2]);
    return d === 0 ? null : Number(f[1]) / d;
  }
  if (!/^[+-]?\d+(\.\d+)?$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export interface Verdict {
  juste: boolean;
  message?: string;
}

const proche = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)) + 1e-9;

export function corriger(question: Question, saisie: Saisie): Verdict {
  const r = question.reponse;
  if (r.genre === "choix") {
    if (!("choix" in saisie) || saisie.choix === null) return { juste: false, message: "Choisis une réponse." };
    return saisie.choix === r.bonne ? { juste: true } : { juste: false, message: "Ce n’est pas la bonne réponse." };
  }
  if (r.genre === "nombre") {
    const v = "champs" in saisie ? lireReel(saisie.champs[0]) : null;
    if (v === null) return { juste: false, message: "Écris un nombre (une virgule ou une fraction comme 3/8 sont acceptées)." };
    if (proche(v, r.v)) return { juste: true };
    if (r.v !== 0 && proche(v, -r.v)) return { juste: false, message: "Presque : vérifie le signe." };
    if (Math.abs(v - r.v) <= 0.06 * Math.max(1, Math.abs(r.v)) && Math.abs(v - r.v) > 0) return { juste: false, message: "Tu es tout près : vérifie ton calcul et l’arrondi demandé." };
    return { juste: false, message: "Ce n’est pas la bonne valeur." };
  }
  if (r.genre === "paire") {
    const a = "champs" in saisie ? lireReel(saisie.champs[0]) : null;
    const b = "champs" in saisie ? lireReel(saisie.champs[1]) : null;
    if (a === null || b === null) return { juste: false, message: "Remplis les deux cases avec des nombres." };
    if (proche(a, r.a) && proche(b, r.b)) return { juste: true };
    if (r.libre && proche(a, r.b) && proche(b, r.a)) return { juste: true };
    if (!r.libre && proche(a, r.b) && proche(b, r.a) && !proche(r.a, r.b)) return { juste: false, message: "Tu as inversé les deux valeurs : respecte l’ordre demandé." };
    if (proche(a, r.a) || proche(b, r.b) || (r.libre && (proche(a, r.b) || proche(b, r.a)))) return { juste: false, message: "Une des deux valeurs est juste, pas l’autre." };
    return { juste: false, message: "Ce n’est pas la bonne réponse." };
  }
  let x: number | null = null;
  let y: number | null = null;
  if ("champs" in saisie) {
    x = lireNombre(saisie.champs[0]);
    y = lireNombre(saisie.champs[1]);
    if (x === null || y === null) return { juste: false, message: "Écris deux nombres : l’abscisse, puis l’ordonnée." };
  } else if ("point" in saisie && saisie.point) {
    x = saisie.point.x;
    y = saisie.point.y;
  } else return { juste: false, message: "Place le point (ou écris ses coordonnées)." };
  if (x === r.x && y === r.y) return { juste: true };
  if (r.genre === "coords" && x === -r.x && y === -r.y) return { juste: false, message: "Presque : tu as pris le vecteur opposé. Vérifie le sens de la flèche." };
  if (r.genre === "coords" && x === r.y && y === r.x && r.x !== r.y) return { juste: false, message: "Tu as inversé l’abscisse et l’ordonnée : l’abscisse vient en premier." };
  if (r.genre === "point") return { juste: false, message: "Ce n’est pas le bon point." };
  return { juste: false, message: x === r.x ? "L’abscisse est juste, mais pas l’ordonnée." : y === r.y ? "L’ordonnée est juste, mais pas l’abscisse." : "Ce n’est pas la bonne réponse." };
}

// ---------------------------------------------------------------- barème

/** Un score avec la virgule française : 2,5. */
export const fr = (v: number) => String(v).replace(".", ",");

/** Points gagnés selon le numéro de l'essai réussi (1 = du premier coup). */
export function points(essaiReussi: number): number {
  return [1, 0.5, 0.25][essaiReussi - 1] ?? 0;
}

export function total(resultats: (number | null)[]): number {
  return resultats.reduce<number>((s, v) => s + (v ?? 0), 0);
}

/** Un petit mot selon le score sur le maximum. */
export function mention(score: number, max: number): string {
  const p = max ? score / max : 0;
  if (p >= 0.95) return "Parfait ! Tu maîtrises.";
  if (p >= 0.75) return "Très bien, presque sans faute.";
  if (p >= 0.5) return "Bien, avec quelques points à revoir.";
  return "Continue : refais la série, les indices t’aideront.";
}
