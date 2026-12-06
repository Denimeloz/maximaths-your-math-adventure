// Exercices interactifs sur les vecteurs de seconde : générateurs de questions, correction et barème.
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

export type Reponse =
  | { genre: "coords"; x: number; y: number }
  | { genre: "point"; x: number; y: number }
  | { genre: "choix"; bonne: number };

export type TypeExercice = "lire" | "tracer" | "coords" | "operations" | "relation" | "parallelogramme";

export interface Question {
  type: TypeExercice;
  /** Texte avec formules entre $...$. */
  enonce: string;
  /** La forme attendue de la réponse. */
  consigne: string;
  figure?: Figure;
  options?: string[];
  /** Étiquettes des deux champs (réponses en coordonnées). */
  champs?: [string, string];
  reponse: Reponse;
  indice: string;
  explication: string;
}

export interface Exercice {
  id: TypeExercice | "melange";
  titre: string;
  description: string;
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

const entre = (h: Hasard, min: number, max: number) => min + Math.floor(h() * (max - min + 1));
const parmi = <T,>(h: Hasard, liste: readonly T[]): T => liste[Math.floor(h() * liste.length)];
const signe = (h: Hasard) => (h() < 0.5 ? -1 : 1);

// ---------------------------------------------------------------- écriture

/** Un nombre avec le vrai signe moins. */
export const nb = (v: number) => (v < 0 ? `-${Math.abs(v)}` : String(v));

/** Vecteur en colonne, en LaTeX. */
export const colonne = (x: number, y: number) => `\\begin{pmatrix}${nb(x)}\\\\${nb(y)}\\end{pmatrix}`;

const vec = (nom: string) => `\\overrightarrow{${nom}}`;
const pointTex = (nom: string, p: Pt) => `${nom}(${nb(p.x)}\\,;${nb(p.y)})`;
const coordsTex = (x: number, y: number) => `\\left(${nb(x)}\\,;${nb(y)}\\right)`;
const egal = (a: Pt, b: Pt) => a.x === b.x && a.y === b.y;

// ---------------------------------------------------------------- les six types d'exercices

const CONSIGNE_COORDS = "Réponds par deux nombres entiers (abscisse puis ordonnée). Utilise le bouton ± pour un nombre négatif.";

function lire(h: Hasard): Question {
  // quadrillage de 12 sur 8 carreaux, sans axes : on lit les déplacements
  const largeur = 12;
  const hauteur = 8;
  for (;;) {
    const dx = entre(h, -5, 5);
    const dy = entre(h, -4, 4);
    if (dx === 0 && dy === 0) continue;
    const a = { x: entre(h, 1, largeur - 1), y: entre(h, 1, hauteur - 1) };
    const b = { x: a.x + dx, y: a.y + dy };
    if (b.x < 0 || b.x > largeur || b.y < 0 || b.y > hauteur) continue;
    const droite = dx === 0 ? "" : dx > 0 ? `${dx} carreau${dx > 1 ? "x" : ""} vers la droite` : `${-dx} carreau${dx < -1 ? "x" : ""} vers la gauche`;
    const haut = dy === 0 ? "" : dy > 0 ? `${dy} carreau${dy > 1 ? "x" : ""} vers le haut` : `${-dy} carreau${dy < -1 ? "x" : ""} vers le bas`;
    const trajet = [droite, haut].filter(Boolean).join(", puis ");
    return {
      type: "lire",
      enonce: `Lis sur le quadrillage les coordonnées du vecteur $${vec("AB")}$.`,
      consigne: CONSIGNE_COORDS,
      figure: {
        xmin: 0,
        xmax: largeur,
        ymin: 0,
        ymax: hauteur,
        repere: false,
        points: [
          { nom: "A", ...a },
          { nom: "B", ...b },
        ],
        vecteurs: [{ de: a, vers: b, couleur: "bleu" }],
        escalier: { de: a, vers: b },
      },
      champs: ["abscisse", "ordonnée"],
      reponse: { genre: "coords", x: dx, y: dy },
      indice: "Pars de A. Combien de carreaux faut-il avancer horizontalement, puis verticalement, pour arriver en B ? Vers la droite et vers le haut, c’est positif ; vers la gauche et vers le bas, c’est négatif.",
      explication: `De A à B : ${trajet || "aucun déplacement"}. Donc $${vec("AB")}${colonne(dx, dy)}$.`,
    };
  }
}

function tracer(h: Hasard): Question {
  for (;;) {
    const dx = entre(h, -5, 5);
    const dy = entre(h, -4, 4);
    if (dx === 0 && dy === 0) continue;
    const a = { x: entre(h, -4, 4), y: entre(h, -3, 3) };
    const b = { x: a.x + dx, y: a.y + dy };
    if (Math.abs(b.x) > 6 || Math.abs(b.y) > 4) continue;
    return {
      type: "tracer",
      enonce: `Place le point $B$ tel que $${vec("AB")}=\\vec u${colonne(dx, dy)}$, avec $${pointTex("A", a)}$. Clique sur le quadrillage, ou écris les coordonnées de $B$.`,
      consigne: "Clique sur le nœud du quadrillage voulu (le point se colle au nœud le plus proche), puis teste.",
      figure: {
        xmin: -6,
        xmax: 6,
        ymin: -4,
        ymax: 4,
        repere: true,
        points: [{ nom: "A", ...a }],
        vecteurs: [],
        clic: { depart: a, nom: "B" },
        escalier: { de: a, vers: b },
      },
      champs: ["abscisse de B", "ordonnée de B"],
      reponse: { genre: "point", x: b.x, y: b.y },
      indice: "Pars de A : avance de la première coordonnée vers la droite (ou la gauche si elle est négative), puis de la seconde vers le haut (ou le bas si elle est négative).",
      explication: `$B=A+\\vec u$ : $x_B=${nb(a.x)}${dx < 0 ? "-" : "+"}${Math.abs(dx)}=${nb(b.x)}$ et $y_B=${nb(a.y)}${dy < 0 ? "-" : "+"}${Math.abs(dy)}=${nb(b.y)}$. Donc $${pointTex("B", b)}$.`,
    };
  }
}

function coords(h: Hasard): Question {
  for (;;) {
    const a = { x: entre(h, -6, 6), y: entre(h, -5, 5) };
    const b = { x: entre(h, -6, 6), y: entre(h, -5, 5) };
    if (egal(a, b)) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const avecFigure = h() < 0.4;
    return {
      type: "coords",
      enonce: `On donne $${pointTex("A", a)}$ et $${pointTex("B", b)}$. Quelles sont les coordonnées du vecteur $${vec("AB")}$ ?`,
      consigne: CONSIGNE_COORDS,
      figure: avecFigure
        ? {
            xmin: -7,
            xmax: 7,
            ymin: -6,
            ymax: 6,
            repere: true,
            points: [
              { nom: "A", ...a },
              { nom: "B", ...b },
            ],
            vecteurs: [{ de: a, vers: b, couleur: "bleu" }],
          }
        : undefined,
      champs: ["abscisse", "ordonnée"],
      reponse: { genre: "coords", x: dx, y: dy },
      indice: "Les coordonnées de $\\overrightarrow{AB}$ sont $(x_B-x_A\\,;\\,y_B-y_A)$ : l’arrivée moins le départ.",
      explication: `$x=${nb(b.x)}-${a.x < 0 ? `(${a.x})` : a.x}=${nb(dx)}$ et $y=${nb(b.y)}-${a.y < 0 ? `(${a.y})` : a.y}=${nb(dy)}$. Donc $${vec("AB")}${colonne(dx, dy)}$.`,
    };
  }
}

function operations(h: Hasard): Question {
  const u = { x: entre(h, -6, 6), y: entre(h, -6, 6) };
  const v = { x: entre(h, -6, 6), y: entre(h, -6, 6) };
  const k = parmi(h, [2, 3, -1, -2, 3] as const);
  const cas = parmi(h, ["somme", "difference", "multiple", "combinaison"] as const);
  let r: Pt;
  let enonce: string;
  let explication: string;
  const U = `\\vec u${colonne(u.x, u.y)}`;
  const V = `\\vec v${colonne(v.x, v.y)}`;
  if (cas === "somme") {
    r = { x: u.x + v.x, y: u.y + v.y };
    enonce = `On donne $${U}$ et $${V}$. Quelles sont les coordonnées de $\\vec u+\\vec v$ ?`;
    explication = `On additionne les coordonnées : $${nb(u.x)}+${v.x < 0 ? `(${v.x})` : v.x}=${nb(r.x)}$ et $${nb(u.y)}+${v.y < 0 ? `(${v.y})` : v.y}=${nb(r.y)}$.`;
  } else if (cas === "difference") {
    r = { x: u.x - v.x, y: u.y - v.y };
    enonce = `On donne $${U}$ et $${V}$. Quelles sont les coordonnées de $\\vec u-\\vec v$ ?`;
    explication = `On soustrait les coordonnées : $${nb(u.x)}-${v.x < 0 ? `(${v.x})` : v.x}=${nb(r.x)}$ et $${nb(u.y)}-${v.y < 0 ? `(${v.y})` : v.y}=${nb(r.y)}$.`;
  } else if (cas === "multiple") {
    r = { x: k * u.x, y: k * u.y };
    enonce = `On donne $${U}$. Quelles sont les coordonnées de $${k === -1 ? "-" : k}\\vec u$ ?`;
    explication = `On multiplie chaque coordonnée par $${nb(k)}$ : $${nb(k)}\\times${u.x < 0 ? `(${u.x})` : u.x}=${nb(r.x)}$ et $${nb(k)}\\times${u.y < 0 ? `(${u.y})` : u.y}=${nb(r.y)}$.`;
  } else {
    const m = parmi(h, [2, 3] as const);
    r = { x: m * u.x + v.x, y: m * u.y + v.y };
    enonce = `On donne $${U}$ et $${V}$. Quelles sont les coordonnées de $${m}\\vec u+\\vec v$ ?`;
    explication = `$${m}\\vec u$ a pour coordonnées $(${nb(m * u.x)}\\,;${nb(m * u.y)})$, puis on ajoute $\\vec v$ : $(${nb(r.x)}\\,;${nb(r.y)})$.`;
  }
  return {
    type: "operations",
    enonce,
    consigne: CONSIGNE_COORDS,
    champs: ["abscisse", "ordonnée"],
    reponse: { genre: "coords", x: r.x, y: r.y },
    indice: "On calcule coordonnée par coordonnée : d’abord l’abscisse, puis l’ordonnée. Attention aux signes.",
    explication: `${explication} Donc le résultat est $${colonne(r.x, r.y)}$.`,
  };
}

const RELATIONS = ["égaux", "opposés", "colinéaires, mais ni égaux ni opposés", "non colinéaires"] as const;

function relation(h: Hasard): Question {
  const cas = entre(h, 0, 3);
  for (;;) {
    const u = { x: entre(h, -6, 6), y: entre(h, -6, 6) };
    if (u.x === 0 && u.y === 0) continue;
    let v: Pt;
    if (cas === 0) v = { ...u };
    else if (cas === 1) v = { x: -u.x, y: -u.y };
    else if (cas === 2) {
      const k = parmi(h, [2, 3, -2, -3] as const);
      v = { x: k * u.x, y: k * u.y };
      if (Math.abs(v.x) > 12 || Math.abs(v.y) > 12) continue;
    } else {
      v = { x: entre(h, -6, 6), y: entre(h, -6, 6) };
      if (u.x * v.y - u.y * v.x === 0) continue;
    }
    const det = u.x * v.y - u.y * v.x;
    const verite = det !== 0 ? 3 : egal(u, v) ? 0 : egal(u, { x: -v.x, y: -v.y }) ? 1 : 2;
    const explications = [
      "Les deux vecteurs ont les mêmes coordonnées : ils sont égaux.",
      "Les coordonnées sont opposées : $\\vec v=-\\vec u$.",
      `Le déterminant $xy'-yx'=${nb(u.x)}\\times${nb(v.y)}-${u.y < 0 ? `(${u.y})` : u.y}\\times${nb(v.x)}=0$ : les vecteurs sont colinéaires, sans être égaux ni opposés.`,
      `Le déterminant $xy'-yx'=${nb(u.x)}\\times${nb(v.y)}-${u.y < 0 ? `(${u.y})` : u.y}\\times${nb(v.x)}=${nb(det)}$ n’est pas nul : les vecteurs ne sont pas colinéaires.`,
    ];
    return {
      type: "relation",
      enonce: `On donne $\\vec u${colonne(u.x, u.y)}$ et $\\vec v${colonne(v.x, v.y)}$. Les vecteurs $\\vec u$ et $\\vec v$ sont…`,
      consigne: "Choisis la réponse la plus précise.",
      options: [...RELATIONS],
      reponse: { genre: "choix", bonne: verite },
      indice: "Deux vecteurs sont colinéaires quand leurs coordonnées sont proportionnelles, c’est-à-dire quand $xy'-yx'=0$. S’ils sont colinéaires, regarde si le rapport vaut $1$ (égaux) ou $-1$ (opposés).",
      explication: explications[verite],
    };
  }
}

function parallelogramme(h: Hasard): Question {
  for (;;) {
    const a = { x: entre(h, -4, 3), y: entre(h, -3, 2) };
    const b = { x: a.x + entre(h, 2, 5), y: a.y + entre(h, -2, 2) };
    const c = { x: b.x + entre(h, -2, 2), y: b.y + entre(h, 1, 4) };
    const d = { x: a.x + c.x - b.x, y: a.y + c.y - b.y };
    if (Math.abs(d.x) > 6 || Math.abs(d.y) > 5 || Math.abs(c.x) > 6 || Math.abs(c.y) > 5 || Math.abs(b.x) > 6 || Math.abs(b.y) > 5) continue;
    // les trois points ne doivent pas être alignés
    if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) === 0) continue;
    return {
      type: "parallelogramme",
      enonce: `$${pointTex("A", a)}$, $${pointTex("B", b)}$ et $${pointTex("C", c)}$ sont trois points. $ABCD$ est un parallélogramme. Quelles sont les coordonnées de $D$ ?`,
      consigne: "Réponds par les deux coordonnées de $D$ (abscisse puis ordonnée), en nombres entiers.",
      figure: {
        xmin: -7,
        xmax: 7,
        ymin: -6,
        ymax: 6,
        repere: true,
        points: [
          { nom: "A", ...a },
          { nom: "B", ...b },
          { nom: "C", ...c },
        ],
        vecteurs: [],
      },
      champs: ["abscisse de D", "ordonnée de D"],
      reponse: { genre: "point", x: d.x, y: d.y },
      indice: "$ABCD$ est un parallélogramme si et seulement si $\\overrightarrow{AB}=\\overrightarrow{DC}$. Calcule d’abord les coordonnées de $\\overrightarrow{AB}$, puis écris que $\\overrightarrow{DC}$ a les mêmes coordonnées.",
      explication: `$\\overrightarrow{AB}${colonne(b.x - a.x, b.y - a.y)}$ et $\\overrightarrow{DC}$ a pour coordonnées $(${nb(c.x)}-x_D\\,;${nb(c.y)}-y_D)$. En égalant : $x_D=${nb(c.x)}-${b.x - a.x < 0 ? `(${b.x - a.x})` : b.x - a.x}=${nb(d.x)}$ et $y_D=${nb(c.y)}-${b.y - a.y < 0 ? `(${b.y - a.y})` : b.y - a.y}=${nb(d.y)}$. Donc $${pointTex("D", d)}$.`,
    };
  }
}

const GENERATEURS: Record<TypeExercice, (h: Hasard) => Question> = { lire, tracer, coords, operations, relation, parallelogramme };

export const EXERCICES: Exercice[] = [
  { id: "lire", titre: "Lire les coordonnées d’un vecteur", description: "Un vecteur est tracé sur un quadrillage : lis ses coordonnées." },
  { id: "tracer", titre: "Tracer un vecteur", description: "Place l’extrémité d’un vecteur en cliquant sur le quadrillage." },
  { id: "coords", titre: "Coordonnées de $\\overrightarrow{AB}$", description: "À partir des coordonnées de deux points, calcule celles du vecteur." },
  { id: "operations", titre: "Somme, différence, multiple", description: "Calcule avec les coordonnées de vecteurs." },
  { id: "relation", titre: "Égaux, opposés, colinéaires ?", description: "Reconnais la relation entre deux vecteurs donnés par leurs coordonnées." },
  { id: "parallelogramme", titre: "Parallélogramme", description: "Trouve le quatrième sommet d’un parallélogramme." },
  { id: "melange", titre: "Série mixte", description: "Un peu de tout : cinq questions de types différents." },
];

export const NB_QUESTIONS = 5;
export const NB_ESSAIS = 3;

/** Les cinq questions d'une série. Une même question ne revient jamais dans une série. */
export function genererSerie(id: Exercice["id"], graine: number, n = NB_QUESTIONS): Question[] {
  const h = hasard(graine * 7919 + 13);
  const types = Object.keys(GENERATEURS) as TypeExercice[];
  const ordre = id === "melange" ? melanger(h, [...types, ...types]).slice(0, n) : Array.from({ length: n }, () => id);
  const vus = new Set<string>();
  return ordre.map((type) => {
    for (let essai = 0; essai < 200; essai++) {
      const q = GENERATEURS[type](h);
      const cle = cleQuestion(q);
      if (!vus.has(cle)) {
        vus.add(cle);
        return q;
      }
    }
    return GENERATEURS[type](h);
  });
}

/** Ce qui distingue deux questions : l'énoncé seul ne suffit pas (la figure porte les données du premier exercice). */
export const cleQuestion = (q: Question) => JSON.stringify([q.enonce, q.figure?.points, q.reponse]);

function melanger<T>(h: Hasard, liste: T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// ---------------------------------------------------------------- correction

export type Saisie = { champs: [string, string] } | { choix: number | null } | { point: Pt | null };

/** Lit un nombre tapé par l'élève : virgule, vrai signe moins, espaces. Null si ce n'est pas un nombre. */
export function lireNombre(texte: string): number | null {
  const t = texte.replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", ".");
  if (!/^[+-]?\d+(\.\d+)?$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export interface Verdict {
  juste: boolean;
  message?: string;
}

export function corriger(question: Question, saisie: Saisie): Verdict {
  const r = question.reponse;
  if (r.genre === "choix") {
    if (!("choix" in saisie) || saisie.choix === null) return { juste: false, message: "Choisis une réponse." };
    return saisie.choix === r.bonne ? { juste: true } : { juste: false, message: "Ce n’est pas la bonne relation." };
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
