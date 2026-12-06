// Exercices interactifs sur les vecteurs de seconde : générateurs de questions.
// Module sans dépendance d'interface pour pouvoir être testé directement : node --test tests/exercices/
import { entre, genererSerieAvec, melanger, nb, parmi, signe, NB_QUESTIONS, type Chapitre, type Exercice, type Hasard, type Pt, type Question } from "./commun.ts";

export * from "./commun.ts";

export type TypeExercice = "lire" | "tracer" | "coords" | "operations" | "relation" | "parallelogramme";

// ---------------------------------------------------------------- écriture
// ---------------------------------------------------------------- écriture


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


/** Les cinq questions d'une série (compatibilité : les vecteurs d'abord). */
export function genererSerie(id: Exercice["id"], graine: number, n = NB_QUESTIONS): Question[] {
  return genererSerieAvec(GENERATEURS, id, graine, n);
}

export const chapitre: Chapitre = {
  id: "vecteurs",
  niveau: "seconde",
  titre: "Vecteurs",
  description: "Lire, tracer et calculer avec des vecteurs",
  exercices: EXERCICES,
  generateurs: GENERATEURS,
};
