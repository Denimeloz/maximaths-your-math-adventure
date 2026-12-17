// Exercices interactifs de 3ème : Pythagore, Thalès, fonctions affines, pourcentages, équations, statistiques et probabilités.
// Toutes les réponses sont calculées par le code (jamais recopiées) ; les nombres sont choisis pour que les calculs restent propres.
import {
  affine,
  arrondi,
  dec,
  entre,
  melanger,
  nb,
  par,
  parmi,
  questionChoix,
  questionNombre,
  questionPaire,
  signe,
  vrai,
  type Chapitre,
  type Dessin,
  type Hasard,
  type Question,
} from "./commun.ts";

const MELANGE = { id: "melange", titre: "Série mixte", description: "Un peu de tout : cinq questions de types différents." };

// ================================================================ Pythagore

const NOMS_TRIANGLES: [string, string, string][] = [
  ["A", "B", "C"],
  ["E", "F", "G"],
  ["K", "L", "M"],
  ["R", "S", "T"],
  ["D", "E", "F"],
  ["P", "Q", "R"],
  ["H", "I", "J"],
];
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
];

function triple(h: Hasard, kmax = 3): [number, number, number] {
  const [a, b, c] = parmi(h, TRIPLES);
  const k = entre(h, 1, kmax);
  return vrai(h) ? [a * k, b * k, c * k] : [b * k, a * k, c * k];
}

/** Triangle rectangle au premier sommet, jambes horizontale puis verticale, à l'échelle. */
function dessinRectangle(n: [string, string, string], a: number, b: number, labels: { ab?: string; ac?: string; bc?: string }): Dessin {
  return {
    genre: "dessin",
    points: [
      { nom: n[0], x: 0, y: 0, place: "bg" },
      { nom: n[1], x: a, y: 0, place: "bd" },
      { nom: n[2], x: 0, y: b, place: "hg" },
    ],
    segments: [
      { de: [0, 0], vers: [a, 0], label: labels.ab },
      { de: [0, 0], vers: [0, b], label: labels.ac },
      { de: [a, 0], vers: [0, b], label: labels.bc, couleur: "orange" },
    ],
    angles: [{ sommet: [0, 0], a: [a, 0], b: [0, b] }],
  };
}

const racine = (v: number) => `\\sqrt{${v}}`;

export function pythHypotenuse(h: Hasard): Question {
  const n = parmi(h, NOMS_TRIANGLES);
  let a: number, b: number, c2: number;
  let v: number;
  let exact = false;
  if (vrai(h, 0.45)) {
    [a, b] = triple(h);
    c2 = a * a + b * b;
    v = Math.sqrt(c2);
    exact = true;
  } else {
    for (;;) {
      a = entre(h, 3, 14);
      b = entre(h, 3, 14);
      c2 = a * a + b * b;
      if (a !== b && !Number.isInteger(Math.sqrt(c2))) break;
    }
    v = arrondi(Math.sqrt(c2), 1);
  }
  const [A, B, C] = n;
  return questionNombre({
    type: "pyth-hypotenuse",
    enonce: `Le triangle $${A}${B}${C}$ est rectangle en $${A}$, avec $${A}${B}=${a}$ cm et $${A}${C}=${b}$ cm. Calcule $${B}${C}$${exact ? "" : ", arrondi au dixième"}.`,
    v,
    unite: "cm",
    schema: dessinRectangle(n, a, b, { ab: `${a} cm`, ac: `${b} cm`, bc: "?" }),
    consigne: exact ? "Réponds en cm (nombre entier)." : "Réponds en cm, arrondi au dixième (une décimale).",
    indice: `Le triangle est rectangle en ${A} : l’hypoténuse est le côté opposé à l’angle droit. Écris ${B}${C}² = ${A}${B}² + ${A}${C}².`,
    explication: `$${A}${B}${C}$ est rectangle en $${A}$, donc d’après le théorème de Pythagore : $${B}${C}^2=${A}${B}^2+${A}${C}^2=${a}^2+${b}^2=${c2}$. Donc $${B}${C}=${racine(c2)}${exact ? `=${v}` : `\\approx${dec(v)}`}$ cm.`,
  });
}

export function pythCote(h: Hasard): Question {
  const n = parmi(h, NOMS_TRIANGLES);
  const [A, B, C] = n;
  let jambe: number, autre: number, hyp: number;
  let exact = false;
  if (vrai(h, 0.45)) {
    const [x, y, z] = triple(h);
    [jambe, autre, hyp] = [x, y, z];
    exact = true;
  } else {
    for (;;) {
      jambe = entre(h, 3, 12);
      hyp = entre(h, jambe + 1, 16);
      const r = Math.sqrt(hyp * hyp - jambe * jambe);
      if (!Number.isInteger(r) && hyp * hyp - jambe * jambe > 8) {
        autre = r;
        break;
      }
    }
  }
  const v = exact ? autre : arrondi(autre, 1);
  const carre = hyp * hyp - jambe * jambe;
  // la jambe connue est AB ou AC
  const connueAB = vrai(h);
  const [la, lb] = connueAB ? [jambe, v] : [v, jambe];
  const dessin = connueAB ? dessinRectangle(n, jambe, autre, { ab: `${jambe} cm`, ac: "?", bc: `${hyp} cm` }) : dessinRectangle(n, autre, jambe, { ab: "?", ac: `${jambe} cm`, bc: `${hyp} cm` });
  void la;
  void lb;
  const connu = connueAB ? `${A}${B}` : `${A}${C}`;
  const cherche = connueAB ? `${A}${C}` : `${A}${B}`;
  return questionNombre({
    type: "pyth-cote",
    enonce: `Le triangle $${A}${B}${C}$ est rectangle en $${A}$, avec $${connu}=${jambe}$ cm et $${B}${C}=${hyp}$ cm. Calcule $${cherche}$${exact ? "" : ", arrondi au dixième"}.`,
    v,
    unite: "cm",
    schema: dessin,
    consigne: exact ? "Réponds en cm (nombre entier)." : "Réponds en cm, arrondi au dixième (une décimale).",
    indice: `L’hypoténuse est ${B}${C}. On connaît l’hypoténuse et un côté de l’angle droit : ${cherche}² = ${B}${C}² − ${connu}².`,
    explication: `Dans le triangle $${A}${B}${C}$ rectangle en $${A}$ : $${B}${C}^2=${A}${B}^2+${A}${C}^2$. Donc $${cherche}^2=${hyp}^2-${jambe}^2=${hyp * hyp}-${jambe * jambe}=${carre}$ et $${cherche}=${racine(carre)}${exact ? `=${v}` : `\\approx${dec(v)}`}$ cm.`,
  });
}

/** Un triangle à main levée dont on donne les trois côtés (aucun angle droit n'est marqué : c'est ce qu'on cherche). */
function dessinTriangleTroisCotes(n: [string, string, string], ab: number, ac: number, bc: number): Dessin {
  const a: [number, number] = [1.1, 2.7];
  const b: [number, number] = [0, 0];
  const c: [number, number] = [4.8, 0];
  return {
    genre: "dessin",
    points: [
      { nom: n[0], x: a[0], y: a[1], place: "haut" },
      { nom: n[1], x: b[0], y: b[1], place: "bg" },
      { nom: n[2], x: c[0], y: c[1], place: "bd" },
    ],
    segments: [
      { de: a, vers: b, label: `${ab} cm` },
      { de: a, vers: c, label: `${ac} cm` },
      { de: b, vers: c, label: `${bc} cm` },
    ],
  };
}

export function pythReciproque(h: Hasard): Question {
  const [A, B, C] = parmi(h, NOMS_TRIANGLES);
  const [x, y, z] = triple(h, 3);
  const rect = vrai(h);
  const grand = rect ? z : z + (vrai(h) ? 1 : -1) * entre(h, 1, 2);
  const ab = x;
  const ac = y;
  const bc = grand;
  const somme = ab * ab + ac * ac;
  const carre = bc * bc;
  const ordre = melanger(h, [[`${A}${B}`, ab], [`${A}${C}`, ac]] as [string, number][]);
  void ordre;
  return questionChoix(h, {
    type: "pyth-reciproque",
    schema: dessinTriangleTroisCotes([A, B, C], ab, ac, bc),
    enonce: `Dans le triangle $${A}${B}${C}$, on a $${A}${B}=${ab}$ cm, $${A}${C}=${ac}$ cm et $${B}${C}=${bc}$ cm. Ce triangle est-il rectangle ?`,
    bonne: rect ? `Oui, rectangle en ${A}` : "Non, il n’est pas rectangle",
    fausses: [rect ? "Non, il n’est pas rectangle" : `Oui, rectangle en ${A}`],
    garderOrdre: true,
    indice: `Compare le carré du plus grand côté (${B}${C}) avec la somme des carrés des deux autres côtés.`,
    explication: rect
      ? `$${B}${C}^2=${bc}^2=${carre}$ et $${A}${B}^2+${A}${C}^2=${ab}^2+${ac}^2=${somme}$. Les deux sont égaux : d’après la réciproque du théorème de Pythagore, $${A}${B}${C}$ est rectangle en $${A}$.`
      : `$${B}${C}^2=${bc}^2=${carre}$ mais $${A}${B}^2+${A}${C}^2=${ab}^2+${ac}^2=${somme}$. Les deux sont différents : d’après la contraposée du théorème de Pythagore, le triangle n’est pas rectangle.`,
  });
}

function pythProbleme(h: Hasard): Question {
  const t = entre(h, 0, 3);
  if (t === 0) {
    const [d, hauteur, L] = parmi(h, [
      [1.5, 2, 2.5],
      [3, 4, 5],
      [6, 8, 10],
      [2.5, 6, 6.5],
      [0.9, 1.2, 1.5],
      [1.2, 1.6, 2],
    ] as [number, number, number][]);
    return questionNombre({
      type: "pyth-probleme",
      enonce: `Une échelle de ${dec(L)} m est appuyée contre un mur vertical. Son pied est à ${dec(d)} m du mur, sur un sol horizontal. À quelle hauteur l’échelle touche-t-elle le mur ?`,
      v: hauteur,
      unite: "m",
      indice: "Le mur, le sol et l’échelle forment un triangle rectangle. L’échelle est l’hypoténuse.",
      explication: `Le triangle est rectangle (mur vertical, sol horizontal) et l’échelle est l’hypoténuse : $h^2=${dec(L)}^2-${dec(d)}^2=${dec(L * L)}-${dec(d * d)}=${dec(hauteur * hauteur)}$. Donc $h=${dec(hauteur)}$ m.`,
    });
  }
  if (t === 1) {
    const [a, b, c] = triple(h, 2);
    return questionNombre({
      type: "pyth-probleme",
      enonce: `Un rectangle mesure ${a} cm de long et ${b} cm de large. Quelle est la longueur de sa diagonale ?`,
      v: c,
      unite: "cm",
      indice: "Une diagonale partage le rectangle en deux triangles rectangles.",
      explication: `Le rectangle a quatre angles droits : la diagonale est l’hypoténuse d’un triangle rectangle de côtés ${a} et ${b}. $d^2=${a}^2+${b}^2=${a * a + b * b}$, donc $d=${c}$ cm.`,
    });
  }
  if (t === 2) {
    const [a, b, c] = triple(h, 2);
    return questionNombre({
      type: "pyth-probleme",
      enonce: `Un triangle isocèle a une base de ${2 * a} cm et deux côtés égaux de ${c} cm. Quelle est la hauteur issue du sommet principal ?`,
      v: b,
      unite: "cm",
      indice: "La hauteur coupe la base en son milieu : elle forme avec un côté égal un triangle rectangle.",
      explication: `La hauteur coupe la base en deux segments de ${a} cm. Dans un des triangles rectangles : $h^2=${c}^2-${a}^2=${c * c - a * a}$, donc $h=${b}$ cm.`,
    });
  }
  const [a, b, c] = triple(h, 2);
  return questionNombre({
    type: "pyth-probleme",
    enonce: `Pour aller du point A au point B, on peut marcher ${a} m vers l’est puis ${b} m vers le nord, ou aller tout droit. Quelle distance parcourt-on en allant tout droit ?`,
    v: c,
    unite: "m",
    indice: "Les directions est et nord forment un angle droit : le trajet direct est l’hypoténuse.",
    explication: `Le trajet direct est l’hypoténuse d’un triangle rectangle de côtés ${a} et ${b} : $d^2=${a}^2+${b}^2=${a * a + b * b}$, donc $d=${c}$ m.`,
  });
}

export const pythagore: Chapitre = {
  id: "pythagore",
  niveau: "3eme",
  titre: "Théorème de Pythagore",
  description: "Calculer un côté, reconnaître un triangle rectangle, résoudre un problème",
  exercices: [
    { id: "hypotenuse", titre: "Calculer l’hypoténuse", description: "Les deux côtés de l’angle droit sont donnés : trouve le troisième côté." },
    { id: "cote", titre: "Calculer un côté de l’angle droit", description: "On connaît l’hypoténuse et un côté : trouve l’autre." },
    { id: "reciproque", titre: "Rectangle ou pas ?", description: "Les trois côtés sont donnés : le triangle est-il rectangle ?" },
    { id: "probleme", titre: "Problèmes", description: "Échelle, rectangle, hauteur, chemin : repère le triangle rectangle." },
    MELANGE,
  ],
  generateurs: { hypotenuse: pythHypotenuse, cote: pythCote, reciproque: pythReciproque, probleme: pythProbleme },
};

// ================================================================ Thalès

const RATIOS: [number, number][] = [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [1, 3], [1, 4], [3, 7], [4, 5]];

function dessinThalesTriangle(n: [string, string, string, string, string], p: number, q: number): Dessin {
  const [A, B, C, M, N] = n;
  const a: [number, number] = [2.6, 4.2];
  const b: [number, number] = [0, 0];
  const c: [number, number] = [5.2, 0];
  const r = p / q;
  const m: [number, number] = [a[0] + r * (b[0] - a[0]), a[1] + r * (b[1] - a[1])];
  const nn: [number, number] = [a[0] + r * (c[0] - a[0]), a[1] + r * (c[1] - a[1])];
  return {
    genre: "dessin",
    points: [
      { nom: A, x: a[0], y: a[1], place: "haut" },
      { nom: B, x: b[0], y: b[1], place: "bg" },
      { nom: C, x: c[0], y: c[1], place: "bd" },
      { nom: M, x: m[0], y: m[1], place: "gauche" },
      { nom: N, x: nn[0], y: nn[1], place: "droite" },
    ],
    segments: [
      { de: a, vers: b },
      { de: a, vers: c },
      { de: b, vers: c },
      { de: m, vers: nn, couleur: "orange" },
    ],
  };
}

function thalesTriangle(h: Hasard): Question {
  const [A, B, C] = parmi(h, [["A", "B", "C"], ["O", "P", "Q"], ["E", "F", "G"], ["R", "S", "T"]] as [string, string, string][]);
  const [M, N] = parmi(h, ([["M", "N"], ["D", "E"], ["I", "J"], ["U", "V"]] as [string, string][]).filter((x) => !x.some((l) => [A, B, C].includes(l))));
  for (;;) {
    const [p, q] = parmi(h, RATIOS);
    const t = entre(h, 1, 4);
    const u = entre(h, 1, 4);
    const w = entre(h, 1, 4);
    const AB = q * t, AM = p * t, AC = q * u, AN = p * u, BC = q * w, MN = p * w;
    if (AB + AC <= BC || AB + BC <= AC || AC + BC <= AB) continue;
    // deux rapports égaux : on donne un rapport complet et la moitié de l'autre
    const rapports = [
      { num: `${A}${M}`, den: `${A}${B}`, nv: AM, dv: AB },
      { num: `${A}${N}`, den: `${A}${C}`, nv: AN, dv: AC },
      { num: `${M}${N}`, den: `${B}${C}`, nv: MN, dv: BC },
    ];
    const [r1, r2] = melanger(h, rapports).slice(0, 2);
    const cherchedenominateur = vrai(h);
    const donne = cherchedenominateur ? `${r2.num} = ${r2.nv} cm` : `${r2.den} = ${r2.dv} cm`;
    const cherche = cherchedenominateur ? r2.den : r2.num;
    const v = cherchedenominateur ? r2.dv : r2.nv;
    return questionNombre({
      type: "thales-triangle",
      enonce: `Dans le triangle $${A}${B}${C}$, le point $${M}$ est sur $[${A}${B}]$, le point $${N}$ est sur $[${A}${C}]$ et les droites $(${M}${N})$ et $(${B}${C})$ sont parallèles. On sait que $${r1.num}=${r1.nv}$ cm, $${r1.den}=${r1.dv}$ cm et que $${donne.replace(" = ", "=").replace(" cm", "")}$ cm. Calcule $${cherche}$. (Figure non à l’échelle.)`,
      v,
      unite: "cm",
      schema: dessinThalesTriangle([A, B, C, M, N], p, q),
      indice: `Les droites $(${M}${N})$ et $(${B}${C})$ sont parallèles : d’après le théorème de Thalès, $\\dfrac{${A}${M}}{${A}${B}}=\\dfrac{${A}${N}}{${A}${C}}=\\dfrac{${M}${N}}{${B}${C}}$. Utilise les deux rapports qui contiennent ${cherche}.`,
      explication: `D’après le théorème de Thalès : $\\dfrac{${r1.num}}{${r1.den}}=\\dfrac{${r2.num}}{${r2.den}}$, soit $\\dfrac{${r1.nv}}{${r1.dv}}=\\dfrac{${cherchedenominateur ? r2.nv : "?"}}{${cherchedenominateur ? "?" : r2.dv}}$. Donc $${cherche}=${cherchedenominateur ? `\\dfrac{${r2.nv}\\times${r1.dv}}{${r1.nv}}` : `\\dfrac{${r1.nv}\\times${r2.dv}}{${r1.dv}}`}=${v}$ cm.`,
    });
  }
}

function thalesPapillon(h: Hasard): Question {
  const [p, q] = parmi(h, RATIOS.filter(([x, y]) => x !== y));
  const noms = parmi(h, [["A", "B", "C", "D", "E"], ["O", "M", "N", "P", "Q"], ["I", "J", "K", "L", "S"]] as string[][]);
  // noms[0] = centre ; B et D alignés avec le centre, C et E aussi ; (BC) // (DE)
  const [Ce, B, Cc, D, E] = [noms[0], noms[1], noms[2], noms[3], noms[4]];
  for (;;) {
    const t = entre(h, 1, 4);
    const u = entre(h, 1, 4);
    const w = entre(h, 1, 4);
    const AB = p * t, AD = q * t, AC = p * u, AE = q * u, BC = p * w, DE = q * w;
    if (AB + AC <= BC || AB + BC <= AC || AC + BC <= AB) continue;
    if (AD + AE <= DE || AD + DE <= AE || AE + DE <= AD) continue;
    const rapports = [
      { num: `${Ce}${B}`, den: `${Ce}${D}`, nv: AB, dv: AD },
      { num: `${Ce}${Cc}`, den: `${Ce}${E}`, nv: AC, dv: AE },
      { num: `${B}${Cc}`, den: `${D}${E}`, nv: BC, dv: DE },
    ];
    const [r1, r2] = melanger(h, rapports).slice(0, 2);
    const cherchedenominateur = vrai(h);
    const donne = cherchedenominateur ? `${r2.num}=${r2.nv}` : `${r2.den}=${r2.dv}`;
    const cherche = cherchedenominateur ? r2.den : r2.num;
    const v = cherchedenominateur ? r2.dv : r2.nv;
    const s = 2.3 / Math.max(p, q);
    const pt = (k: number, sx: number, sy: number): [number, number] => [5 + sx * k * s, 3 + sy * k * s];
    const dessin: Dessin = {
      genre: "dessin",
      points: [
        { nom: Ce, x: 5, y: 3, place: "haut" },
        { nom: B, x: pt(p, -1, 0.8)[0], y: pt(p, -1, 0.8)[1], place: "hg" },
        { nom: Cc, x: pt(p, 1, 0.8)[0], y: pt(p, 1, 0.8)[1], place: "hd" },
        { nom: D, x: pt(q, 1, -0.8)[0], y: pt(q, 1, -0.8)[1], place: "bd" },
        { nom: E, x: pt(q, -1, -0.8)[0], y: pt(q, -1, -0.8)[1], place: "bg" },
      ],
      segments: [
        { de: pt(p, -1, 0.8), vers: pt(q, 1, -0.8) },
        { de: pt(p, 1, 0.8), vers: pt(q, -1, -0.8) },
        { de: pt(p, -1, 0.8), vers: pt(p, 1, 0.8), couleur: "orange" },
        { de: pt(q, 1, -0.8), vers: pt(q, -1, -0.8), couleur: "orange" },
      ],
    };
    return questionNombre({
      type: "thales-papillon",
      enonce: `Les droites $(${B}${D})$ et $(${Cc}${E})$ se coupent en $${Ce}$. Les droites $(${B}${Cc})$ et $(${D}${E})$ sont parallèles. On sait que $${r1.num}=${r1.nv}$ cm, $${r1.den}=${r1.dv}$ cm et $${donne}$ cm. Calcule $${cherche}$. (Figure non à l’échelle.)`,
      v,
      unite: "cm",
      schema: dessin,
      indice: `Les droites $(${B}${Cc})$ et $(${D}${E})$ sont parallèles, avec $${Ce}$ entre $${B}$ et $${D}$ et entre $${Cc}$ et $${E}$ : $\\dfrac{${Ce}${B}}{${Ce}${D}}=\\dfrac{${Ce}${Cc}}{${Ce}${E}}=\\dfrac{${B}${Cc}}{${D}${E}}$.`,
      explication: `D’après le théorème de Thalès (configuration en papillon) : $\\dfrac{${r1.num}}{${r1.den}}=\\dfrac{${r2.num}}{${r2.den}}$. Donc $${cherche}=${cherchedenominateur ? `\\dfrac{${r2.nv}\\times${r1.dv}}{${r1.nv}}` : `\\dfrac{${r1.nv}\\times${r2.dv}}{${r1.dv}}`}=${v}$ cm.`,
    });
  }
}

/** La figure de la réciproque : à main levée, donc M et N sont placés au même endroit quelle que soit la réponse. */
function dessinThalesReciproque(n: [string, string, string, string, string], l: { am: number; ab: number; an: number; ac: number }): Dessin {
  const [A, B, C, M, N] = n;
  const a: [number, number] = [2.6, 4.2];
  const b: [number, number] = [0, 0];
  const c: [number, number] = [5.2, 0];
  const point = (de: [number, number], vers: [number, number], r: number): [number, number] => [de[0] + r * (vers[0] - de[0]), de[1] + r * (vers[1] - de[1])];
  const m = point(a, b, 0.36);
  const nn = point(a, c, 0.41);
  return {
    genre: "dessin",
    points: [
      { nom: A, x: a[0], y: a[1], place: "haut" },
      { nom: B, x: b[0], y: b[1], place: "bg" },
      { nom: C, x: c[0], y: c[1], place: "bd" },
      { nom: M, x: m[0], y: m[1], place: "gauche" },
      { nom: N, x: nn[0], y: nn[1], place: "droite" },
    ],
    segments: [
      { de: a, vers: b, label: `${l.ab} cm`, cote: 2 },
      { de: a, vers: c, label: `${l.ac} cm`, cote: -2 },
      { de: b, vers: c },
      { de: a, vers: m, couleur: "bleu", label: `${l.am} cm`, cote: -1 },
      { de: a, vers: nn, couleur: "bleu", label: `${l.an} cm`, cote: 1 },
      { de: m, vers: nn, couleur: "orange", pointille: true },
    ],
  };
}

function thalesReciproque(h: Hasard): Question {
  const [A, B, C] = parmi(h, [["A", "B", "C"], ["O", "P", "Q"], ["E", "F", "G"]] as [string, string, string][]);
  const [M, N] = parmi(h, [["M", "N"], ["I", "J"]] as [string, string][]);
  const [p, q] = parmi(h, RATIOS);
  const t = entre(h, 2, 5);
  const u = entre(h, 2, 5);
  const par = vrai(h);
  const AB = q * t, AM = p * t, AC = q * u;
  let AN = p * u;
  if (!par) AN += parmi(h, [-1, 1]) * entre(h, 1, 2);
  if (AN <= 0) AN = p * u + 1;
  const egaux = AM * AC === AN * AB;
  return questionChoix(h, {
    type: "thales-reciproque",
    schema: dessinThalesReciproque([A, B, C, M, N], { am: AM, ab: AB, an: AN, ac: AC }),
    enonce: `Dans le triangle $${A}${B}${C}$, $${M}$ est sur $[${A}${B}]$ et $${N}$ est sur $[${A}${C}]$. On a $${A}${M}=${AM}$ cm, $${A}${B}=${AB}$ cm, $${A}${N}=${AN}$ cm et $${A}${C}=${AC}$ cm. Les droites $(${M}${N})$ et $(${B}${C})$ sont-elles parallèles ?`,
    bonne: egaux ? "Oui, elles sont parallèles" : "Non, elles ne sont pas parallèles",
    fausses: [egaux ? "Non, elles ne sont pas parallèles" : "Oui, elles sont parallèles"],
    garderOrdre: true,
    indice: `Compare les deux rapports $\\dfrac{${A}${M}}{${A}${B}}$ et $\\dfrac{${A}${N}}{${A}${C}}$ (par exemple avec les produits en croix).`,
    explication: `$\\dfrac{${A}${M}}{${A}${B}}=\\dfrac{${AM}}{${AB}}$ et $\\dfrac{${A}${N}}{${A}${C}}=\\dfrac{${AN}}{${AC}}$. Produits en croix : $${AM}\\times${AC}=${AM * AC}$ et $${AN}\\times${AB}=${AN * AB}$. ${egaux ? "Ils sont égaux : d’après la réciproque du théorème de Thalès (points alignés dans le même ordre), les droites sont parallèles." : "Ils sont différents : d’après la contraposée du théorème de Thalès, les droites ne sont pas parallèles."}`,
  });
}

export const thales: Chapitre = {
  id: "thales",
  niveau: "3eme",
  titre: "Théorème de Thalès",
  description: "Calculer une longueur, reconnaître des droites parallèles",
  exercices: [
    { id: "triangle", titre: "Thalès dans un triangle", description: "Une droite parallèle à un côté coupe les deux autres : calcule la longueur." },
    { id: "papillon", titre: "Thalès en papillon", description: "Deux sécantes et deux droites parallèles : calcule la longueur." },
    { id: "reciproque", titre: "Parallèles ou pas ?", description: "Compare deux rapports pour savoir si les droites sont parallèles." },
    MELANGE,
  ],
  generateurs: { triangle: thalesTriangle, papillon: thalesPapillon, reciproque: thalesReciproque },
};

// ================================================================ Fonctions affines

function nonNul(h: Hasard, min: number, max: number) {
  for (;;) {
    const v = entre(h, min, max);
    if (v !== 0) return v;
  }
}

const NOM_F = ["f", "g", "h"];

function affImage(h: Hasard): Question {
  const f = parmi(h, NOM_F);
  const a = nonNul(h, -7, 7);
  const b = entre(h, -9, 9);
  const x = entre(h, -6, 6);
  return questionNombre({
    type: "aff-image",
    enonce: `Soit $${f}$ la fonction définie par $${f}(x)=${affine(a, b)}$. Calcule l’image de $${x}$ par $${f}$.`,
    v: a * x + b,
    indice: `L’image de ${x} est $${f}(${x})$ : remplace $x$ par ${x} dans l’expression.`,
    explication: `$${f}(${x})=${a}\\times${par(x)}${b === 0 ? "" : `${b > 0 ? "+" : "-"}${Math.abs(b)}`}=${a * x + b}$.`,
  });
}

function affAntecedent(h: Hasard): Question {
  const f = parmi(h, NOM_F);
  const a = nonNul(h, -6, 6);
  const b = entre(h, -9, 9);
  const x = entre(h, -7, 7);
  const c = a * x + b;
  return questionNombre({
    type: "aff-antecedent",
    enonce: `Soit $${f}$ la fonction définie par $${f}(x)=${affine(a, b)}$. Quel est l’antécédent de $${c}$ par $${f}$ ?`,
    v: x,
    indice: `Un antécédent de ${c} est un nombre $x$ tel que $${f}(x)=${c}$. Résous l’équation $${affine(a, b)}=${c}$.`,
    explication: `On résout $${affine(a, b)}=${c}$ : $${affine(a, 0)}=${b === 0 ? c : `${c}${b > 0 ? "-" : "+"}${Math.abs(b)}=${c - b}`}$, donc $x=${c - b}\\div${par(a)}=${x}$.`,
  });
}

function affCoefficient(h: Hasard): Question {
  const f = parmi(h, NOM_F);
  const a = nonNul(h, -5, 5);
  const b = entre(h, -6, 6);
  const x1 = entre(h, -5, 3);
  const x2 = x1 + entre(h, 1, 4);
  const y1 = a * x1 + b;
  const y2 = a * x2 + b;
  return questionNombre({
    type: "aff-coefficient",
    enonce: `La fonction affine $${f}$ vérifie $${f}(${x1})=${y1}$ et $${f}(${x2})=${y2}$. Quel est son coefficient directeur $a$ ?`,
    v: a,
    indice: "Pour une fonction affine, $a=\\dfrac{f(x_2)-f(x_1)}{x_2-x_1}$.",
    explication: `$a=\\dfrac{${y2}-${par(y1)}}{${x2}-${par(x1)}}=\\dfrac{${y2 - y1}}{${x2 - x1}}=${a}$.`,
  });
}

function affExpression(h: Hasard): Question {
  const f = parmi(h, NOM_F);
  const a = nonNul(h, -5, 5);
  const b = entre(h, -8, 8);
  const x1 = entre(h, -4, 2);
  const x2 = x1 + entre(h, 1, 4);
  const y1 = a * x1 + b;
  const y2 = a * x2 + b;
  return questionPaire({
    type: "aff-expression",
    enonce: `La fonction affine $${f}$ est définie par $${f}(x)=ax+b$. On sait que $${f}(${x1})=${y1}$ et $${f}(${x2})=${y2}$. Détermine $a$ puis $b$.`,
    a,
    b,
    champs: ["a", "b"],
    indice: `Calcule d’abord $a=\\dfrac{${y2}-${par(y1)}}{${x2}-${par(x1)}}$, puis utilise $${f}(${x1})=${y1}$ pour trouver $b$.`,
    explication: `$a=\\dfrac{${y2 - y1}}{${x2 - x1}}=${a}$. Puis $${f}(${x1})=${a}\\times${par(x1)}+b=${y1}$ donne $b=${y1}-${par(a * x1)}=${b}$. Donc $${f}(x)=${affine(a, b)}$.`,
  });
}

function affGraphique(h: Hasard): Question {
  for (;;) {
    const a = parmi(h, [-2, -1, 1, 2, -1, 1, 3, -3]);
    const b = entre(h, -3, 3);
    const xe = Math.floor((6 - Math.abs(b)) / Math.abs(a));
    if (xe < 2) continue;
    const x = Math.min(xe, 4);
    return questionPaire({
      type: "aff-graphique",
      enonce: "La droite $(d)$ ci-dessous est la représentation graphique d’une fonction affine $f(x)=ax+b$. Lis graphiquement $a$ puis $b$.",
      schema: { genre: "courbe", xmin: -5, xmax: 5, ymin: -6, ymax: 6, pts: [[-x, -a * x + b], [x, a * x + b]], droite: true },
      a,
      b,
      champs: ["a", "b"],
      indice: "$b$ est l’ordonnée du point où la droite coupe l’axe des ordonnées. Pour $a$, avance de 1 carreau vers la droite et regarde de combien la droite monte (ou descend).",
      explication: `La droite coupe l’axe des ordonnées en $${b}$ : $b=${b}$. Quand $x$ augmente de 1, $y$ ${a > 0 ? "augmente" : "diminue"} de ${Math.abs(a)} : $a=${a}$. Donc $f(x)=${affine(a, b)}$.`,
    });
  }
}

export const affines: Chapitre = {
  id: "fonctions-affines",
  niveau: "3eme",
  titre: "Fonctions affines",
  description: "Image, antécédent, coefficient directeur, lecture graphique",
  exercices: [
    { id: "image", titre: "Calculer une image", description: "Remplace x par un nombre dans f(x) = ax + b." },
    { id: "antecedent", titre: "Trouver un antécédent", description: "Résous une équation pour retrouver le nombre de départ." },
    { id: "coefficient", titre: "Coefficient directeur", description: "À partir de deux images, calcule a." },
    { id: "expression", titre: "Retrouver l’expression", description: "Détermine a et b à partir de deux images." },
    { id: "graphique", titre: "Lecture graphique", description: "Lis a et b sur la représentation graphique d’une droite." },
    MELANGE,
  ],
  generateurs: { image: affImage, antecedent: affAntecedent, coefficient: affCoefficient, expression: affExpression, graphique: affGraphique },
};

// ================================================================ Pourcentages

const PARTS: [string, string, string, string][] = [
  ["élèves", "Une classe compte", "d’entre eux", "ont un vélo"],
  ["billes", "Un sac contient", "d’entre elles", "sont rouges"],
  ["clients", "Un magasin a reçu", "d’entre eux", "paient par carte"],
  ["visiteurs", "Un musée a accueilli", "d’entre eux", "ont moins de 18 ans"],
];

function pctPartie(h: Hasard): Question {
  for (;;) {
    const N = parmi(h, [20, 25, 30, 40, 50, 60, 80, 120, 150, 200, 250, 400]);
    const p = parmi(h, [5, 10, 15, 20, 25, 30, 40, 60, 75, 80]);
    if ((N * p) % 100 !== 0) continue;
    const [objet, debut, pron, verbe] = parmi(h, PARTS);
    const v = (N * p) / 100;
    return questionNombre({
      type: "pct-partie",
      enonce: `${debut} ${N} ${objet}. ${p} % ${pron} ${verbe}. Combien cela fait-il de ${objet} ?`,
      v,
      indice: `Prendre ${p} % d’une quantité, c’est la multiplier par $\\dfrac{${p}}{100}$.`,
      explication: `$${N}\\times\\dfrac{${p}}{100}=${N}\\times${dec(p / 100)}=${v}$.`,
    });
  }
}

function pctEvolution(h: Hasard): Question {
  const V = parmi(h, [20, 40, 50, 60, 80, 120, 150, 200, 250, 320, 400]);
  const p = parmi(h, [5, 10, 15, 20, 25, 30, 40, 50]);
  const hausse = vrai(h);
  const c = hausse ? 1 + p / 100 : 1 - p / 100;
  const v = arrondi(V * c, 2);
  const obj = parmi(h, ["Un article coûte", "Un vélo coûte", "Un jeu vidéo coûte"]);
  return questionNombre({
    type: "pct-evolution",
    enonce: `${obj} ${V} €. Son prix ${hausse ? "augmente" : "baisse"} de ${p} %. Quel est son nouveau prix, en euros ?`,
    v,
    unite: "€",
    indice: `${hausse ? "Augmenter" : "Diminuer"} de ${p} %, c’est multiplier par ${dec(c)}.`,
    explication: `Coefficient multiplicateur : $1${hausse ? "+" : "-"}\\dfrac{${p}}{100}=${dec(c)}$. Nouveau prix : $${V}\\times${dec(c)}=${dec(v)}$ €.`,
  });
}

function pctTaux(h: Hasard): Question {
  const V0 = parmi(h, [20, 40, 50, 60, 80, 100, 120, 200, 250]);
  const p = parmi(h, [5, 10, 20, 25, 30, 40, 50, 60, 75, 100]);
  const s = vrai(h) ? 1 : -1;
  if (s === -1 && p >= 100) return pctTaux(h);
  const V1 = arrondi(V0 * (1 + (s * p) / 100), 2);
  const taux = s * p;
  return questionNombre({
    type: "pct-taux",
    enonce: `Le prix d’un article passe de ${V0} € à ${dec(V1)} €. Quel est le taux d’évolution, en pourcentage ?`,
    v: taux,
    unite: "%",
    consigne: "Réponds en pourcentage. Écris un nombre négatif pour une baisse (bouton ±).",
    indice: "Taux d’évolution = (valeur finale − valeur initiale) ÷ valeur initiale, puis × 100.",
    explication: `$\\dfrac{${dec(V1)}-${V0}}{${V0}}=\\dfrac{${dec(arrondi(V1 - V0, 2))}}{${V0}}=${dec(taux / 100)}$, soit ${dec(taux)} %.`,
  });
}

function pctInitial(h: Hasard): Question {
  const V0 = parmi(h, [20, 40, 50, 60, 80, 120, 200, 250]);
  const p = parmi(h, [10, 20, 25, 50]);
  const hausse = vrai(h);
  const c = hausse ? 1 + p / 100 : 1 - p / 100;
  const V1 = arrondi(V0 * c, 2);
  return questionNombre({
    type: "pct-initial",
    enonce: `Après une ${hausse ? "hausse" : "baisse"} de ${p} %, le prix d’un objet est de ${dec(V1)} €. Quel était son prix avant ${hausse ? "l’augmentation" : "la réduction"} ?`,
    v: V0,
    unite: "€",
    indice: `Le prix de départ multiplié par ${dec(c)} donne ${dec(V1)}. Pour revenir en arrière, on divise.`,
    explication: `Le coefficient multiplicateur est ${dec(c)}. Prix initial : $${dec(V1)}\\div${dec(c)}=${V0}$ €.`,
  });
}

function pctSuccessives(h: Hasard): Question {
  for (;;) {
    const t1 = parmi(h, [10, 20, 25, 50, -10, -20, -25, -50]);
    const t2 = parmi(h, [10, 20, 25, 50, -10, -20, -25, -50]);
    const c1 = 1 + t1 / 100;
    const c2 = 1 + t2 / 100;
    const g = arrondi((c1 * c2 - 1) * 100, 2);
    if (Math.abs(g * 10 - Math.round(g * 10)) > 1e-9) continue;
    const mot = (t: number) => `${t > 0 ? "une hausse" : "une baisse"} de ${Math.abs(t)} %`;
    return questionNombre({
      type: "pct-successives",
      enonce: `Un prix subit ${mot(t1)}, puis ${mot(t2)}. Quel est le taux d’évolution global, en pourcentage ?`,
      v: g,
      unite: "%",
      consigne: "Réponds en pourcentage. Écris un nombre négatif pour une baisse (bouton ±).",
      indice: "Les pourcentages ne s’additionnent pas : multiplie les deux coefficients multiplicateurs, puis retire 1.",
      explication: `Coefficients : ${dec(c1)} et ${dec(c2)}. Coefficient global : $${dec(c1)}\\times${dec(c2)}=${dec(arrondi(c1 * c2, 4))}$. Taux global : $${dec(arrondi(c1 * c2, 4))}-1=${dec(arrondi(c1 * c2 - 1, 4))}$, soit ${dec(g)} %.`,
    });
  }
}

export const pourcentages: Chapitre = {
  id: "pourcentages",
  niveau: "3eme",
  titre: "Pourcentages",
  description: "Calculer une part, une évolution, un taux, enchaîner deux évolutions",
  exercices: [
    { id: "partie", titre: "Calculer une part", description: "Quel nombre représente un pourcentage d’une quantité ?" },
    { id: "evolution", titre: "Hausse et baisse", description: "Calcule un nouveau prix après une évolution." },
    { id: "taux", titre: "Calculer un taux d’évolution", description: "À partir de deux valeurs, trouve le pourcentage." },
    { id: "initial", titre: "Retrouver le prix de départ", description: "On connaît le prix après l’évolution : remonte à la valeur initiale." },
    { id: "successives", titre: "Deux évolutions successives", description: "Hausse puis baisse : quel est le taux global ?" },
    MELANGE,
  ],
  generateurs: { partie: pctPartie, evolution: pctEvolution, taux: pctTaux, initial: pctInitial, successives: pctSuccessives },
};

// ================================================================ Équations

function eqSimple(h: Hasard): Question {
  const x = entre(h, -9, 9);
  const a = nonNul(h, -9, 9);
  if (Math.abs(a) === 1) return eqSimple(h);
  const b = nonNul(h, -15, 15);
  const c = a * x + b;
  return questionNombre({
    type: "eq-simple",
    enonce: `Résous l’équation $${affine(a, b)}=${c}$.`,
    v: x,
    consigne: "Réponds par la valeur de $x$ (nombre entier, bouton ± pour un négatif).",
    indice: `Isole le terme en $x$ : ${b > 0 ? "soustrais" : "ajoute"} ${Math.abs(b)} aux deux membres, puis divise par ${a}.`,
    explication: `$${affine(a, b)}=${c}$ donne $${nb(a)}x=${c}${b > 0 ? "-" : "+"}${Math.abs(b)}=${c - b}$, donc $x=\\dfrac{${c - b}}{${nb(a)}}=${x}$.`,
  });
}

function eqDeuxMembres(h: Hasard): Question {
  for (;;) {
    const x = entre(h, -8, 8);
    const a = nonNul(h, -8, 8);
    const c = nonNul(h, -8, 8);
    if (a === c) continue;
    const b = entre(h, -12, 12);
    const d = a * x + b - c * x;
    if (Math.abs(d) > 20) continue;
    return questionNombre({
      type: "eq-deux-membres",
      enonce: `Résous l’équation $${affine(a, b)}=${affine(c, d)}$.`,
      v: x,
      consigne: "Réponds par la valeur de $x$ (nombre entier, bouton ± pour un négatif).",
      indice: "Regroupe les $x$ d’un côté et les nombres de l’autre côté, puis divise.",
      explication: `On regroupe : $${a}x${c < 0 ? "+" : "-"}${Math.abs(c) === 1 ? "" : Math.abs(c)}x=${d}-${par(b)}$ donne $${a - c}x=${d - b}$, donc $x=\\dfrac{${d - b}}{${nb(a - c)}}=${x}$.`,
    });
  }
}

function eqParentheses(h: Hasard): Question {
  for (;;) {
    const x = entre(h, -8, 8);
    const a = nonNul(h, -6, 6);
    if (Math.abs(a) === 1) continue;
    const b = nonNul(h, -8, 8);
    const d = entre(h, -10, 10);
    const e = a * (x + b) + d;
    return questionNombre({
      type: "eq-parentheses",
      enonce: `Résous l’équation $${a}(x${b > 0 ? "+" : "-"}${Math.abs(b)})${d === 0 ? "" : `${d > 0 ? "+" : "-"}${Math.abs(d)}`}=${e}$.`,
      v: x,
      consigne: "Réponds par la valeur de $x$ (nombre entier, bouton ± pour un négatif).",
      indice: `Développe d’abord : $${a}(x${b > 0 ? "+" : "-"}${Math.abs(b)})=${affine(a, a * b)}$.`,
      explication: `$${affine(a, a * b)}${d === 0 ? "" : `${d > 0 ? "+" : "-"}${Math.abs(d)}`}=${e}$, soit $${nb(a)}x=${e - d - a * b}$ et $x=${x}$.`,
    });
  }
}

function eqProduitNul(h: Hasard): Question {
  for (;;) {
    const p = nonNul(h, -9, 9);
    const q = nonNul(h, -9, 9);
    if (p === q) continue;
    return questionPaire({
      type: "eq-produit-nul",
      enonce: `Résous l’équation $(x${p > 0 ? "+" : "-"}${Math.abs(p)})(x${q > 0 ? "+" : "-"}${Math.abs(q)})=0$. Écris les deux solutions.`,
      a: -p,
      b: -q,
      libre: true,
      champs: ["une solution", "l’autre solution"],
      indice: "Un produit est nul si et seulement si l’un de ses facteurs est nul.",
      explication: `$x${p > 0 ? "+" : "-"}${Math.abs(p)}=0$ donne $x=${-p}$ et $x${q > 0 ? "+" : "-"}${Math.abs(q)}=0$ donne $x=${-q}$. Les solutions sont $${-p}$ et $${-q}$.`,
    });
  }
}

function eqProbleme(h: Hasard): Question {
  const x = entre(h, 2, 15);
  const a = entre(h, 2, 7);
  const b = entre(h, 1, 12);
  const t = entre(h, 0, 2);
  if (t === 0) {
    const c = a * x + b;
    return questionNombre({
      type: "eq-probleme",
      enonce: `Je pense à un nombre. Je le multiplie par ${a}, puis j’ajoute ${b}. J’obtiens ${c}. Quel est ce nombre ?`,
      v: x,
      indice: "Appelle $x$ le nombre cherché et écris l’équation correspondante.",
      explication: `On résout $${a}x+${b}=${c}$ : $${a}x=${c - b}$, donc $x=${x}$.`,
    });
  }
  if (t === 1) {
    const c = a * x - b;
    return questionNombre({
      type: "eq-probleme",
      enonce: `Le ${a === 2 ? "double" : a === 3 ? "triple" : `produit par ${a}`} d’un nombre, diminué de ${b}, est égal à ${c}. Quel est ce nombre ?`,
      v: x,
      indice: "Appelle $x$ le nombre cherché et écris l’équation correspondante.",
      explication: `On résout $${a}x-${b}=${c}$ : $${a}x=${c + b}$, donc $x=${x}$.`,
    });
  }
  const total = (x + x + a) * 2;
  return questionNombre({
    type: "eq-probleme",
    enonce: `Un rectangle a pour largeur $x$ cm et pour longueur $x+${a}$ cm. Son périmètre est de ${total} cm. Quelle est sa largeur, en cm ?`,
    v: x,
    unite: "cm",
    indice: "Le périmètre est $2\\times(\\text{longueur}+\\text{largeur})$.",
    explication: `$2\\times(x+x+${a})=${total}$ donne $4x+${2 * a}=${total}$, soit $4x=${total - 2 * a}$ et $x=${x}$ cm.`,
  });
}

export const equations: Chapitre = {
  id: "equations",
  niveau: "3eme",
  titre: "Équations du 1er degré",
  description: "Résoudre ax + b = c, des équations avec parenthèses, un produit nul, un problème",
  exercices: [
    { id: "simple", titre: "ax + b = c", description: "Isole x en deux étapes." },
    { id: "deux-membres", titre: "x des deux côtés", description: "Regroupe les x, puis résous." },
    { id: "parentheses", titre: "Avec des parenthèses", description: "Développe, puis résous." },
    { id: "produit-nul", titre: "Produit nul", description: "Résous (x + a)(x + b) = 0." },
    { id: "probleme", titre: "Mettre en équation", description: "Traduis un énoncé par une équation, puis résous-la." },
    MELANGE,
  ],
  generateurs: { simple: eqSimple, "deux-membres": eqDeuxMembres, parentheses: eqParentheses, "produit-nul": eqProduitNul, probleme: eqProbleme },
};

// ================================================================ Statistiques et probabilités

function liste(h: Hasard, n: number, min: number, max: number) {
  return Array.from({ length: n }, () => entre(h, min, max));
}

function statMoyenne(h: Hasard): Question {
  const n = parmi(h, [5, 6, 8]);
  const v = liste(h, n, 4, 19);
  const reste = v.reduce((s, x) => s + x, 0) % n;
  v[n - 1] = Math.min(20, Math.max(0, v[n - 1] - reste));
  // on corrige jusqu'à ce que la somme soit divisible par n
  while (v.reduce((s, x) => s + x, 0) % n !== 0) v[0] += 1;
  const somme = v.reduce((s, x) => s + x, 0);
  return questionNombre({
    type: "stat-moyenne",
    enonce: `Voici les notes d’un élève sur 20 : ${v.join(" ; ")}. Quelle est sa moyenne ?`,
    v: somme / n,
    indice: "La moyenne, c’est la somme de toutes les valeurs divisée par leur nombre.",
    explication: `Somme : $${v.join("+")}=${somme}$. Il y a ${n} notes : $\\dfrac{${somme}}{${n}}=${somme / n}$.`,
  });
}

function statMediane(h: Hasard): Question {
  const n = parmi(h, [5, 6, 7, 8, 9]);
  const v = melanger(h, Array.from(new Set(liste(h, n + 3, 1, 30))).slice(0, n));
  if (v.length < n) return statMediane(h);
  const tri = [...v].sort((a, b) => a - b);
  const med = n % 2 ? tri[(n - 1) / 2] : (tri[n / 2 - 1] + tri[n / 2]) / 2;
  return questionNombre({
    type: "stat-mediane",
    enonce: `Voici une série de valeurs : ${v.join(" ; ")}. Quelle est sa médiane ?`,
    v: med,
    indice: "Range d’abord les valeurs dans l’ordre croissant. La médiane partage la série en deux groupes de même effectif.",
    explication: `Dans l’ordre : ${tri.join(" ; ")}. ${n % 2 ? `Il y a ${n} valeurs : la médiane est la ${(n + 1) / 2}ᵉ, soit ${med}.` : `Il y a ${n} valeurs : la médiane est la moyenne de la ${n / 2}ᵉ (${tri[n / 2 - 1]}) et de la ${n / 2 + 1}ᵉ (${tri[n / 2]}), soit ${dec(med)}.`}`,
  });
}

function statEtendue(h: Hasard): Question {
  const n = entre(h, 6, 9);
  const v = liste(h, n, 3, 60);
  const mx = Math.max(...v);
  const mn = Math.min(...v);
  if (mx === mn) return statEtendue(h);
  return questionNombre({
    type: "stat-etendue",
    enonce: `Voici les tailles (en cm) de quelques plantes : ${v.join(" ; ")}. Quelle est l’étendue de cette série ?`,
    v: mx - mn,
    unite: "cm",
    indice: "L’étendue est la différence entre la plus grande et la plus petite valeur.",
    explication: `Plus grande valeur : ${mx}. Plus petite valeur : ${mn}. Étendue : $${mx}-${mn}=${mx - mn}$ cm.`,
  });
}

function statProba(h: Hasard): Question {
  const t = entre(h, 0, 2);
  if (t === 0) {
    for (;;) {
      const total = parmi(h, [8, 10, 20, 25, 40]);
      const r = entre(h, 1, total - 3);
      const b = entre(h, 1, total - r - 1);
      const v = total - r - b;
      if (v < 1) continue;
      const [nom, k] = parmi(h, [["rouge", r], ["bleue", b], ["verte", v]] as [string, number][]);
      return questionNombre({
        type: "stat-proba",
        enonce: `Un sac contient ${r} boules rouges, ${b} boules bleues et ${v} boules vertes, indiscernables au toucher. On tire une boule au hasard. Quelle est la probabilité d’obtenir une boule ${nom} ?`,
        v: k / total,
        consigne: "Écris une fraction (comme 3/8) ou un nombre décimal.",
        indice: "Probabilité = nombre de cas favorables ÷ nombre de cas possibles.",
        explication: `Il y a ${total} boules en tout, dont ${k} ${nom}${k > 1 ? "s" : ""}. $P=\\dfrac{${k}}{${total}}=${dec(k / total)}$.`,
      });
    }
  }
  if (t === 1) {
    const [txt, k, fr] = parmi(h, [
      ["un nombre pair", 3, "\\dfrac{3}{6}=\\dfrac{1}{2}"],
      ["un nombre supérieur ou égal à 5", 2, "\\dfrac{2}{6}=\\dfrac{1}{3}"],
      ["le nombre 6", 1, "\\dfrac{1}{6}"],
      ["un multiple de 3", 2, "\\dfrac{2}{6}=\\dfrac{1}{3}"],
      ["un nombre impair", 3, "\\dfrac{3}{6}=\\dfrac{1}{2}"],
      ["un nombre strictement inférieur à 3", 2, "\\dfrac{2}{6}=\\dfrac{1}{3}"],
    ] as [string, number, string][]);
    return questionNombre({
      type: "stat-proba",
      enonce: `On lance un dé équilibré à 6 faces. Quelle est la probabilité d’obtenir ${txt} ?`,
      v: k / 6,
      consigne: "Écris une fraction (comme 1/3).",
      indice: "Compte les faces qui conviennent, puis divise par 6.",
      explication: `${k} faces sur 6 conviennent : $P=${fr}$.`,
    });
  }
  const total = parmi(h, [20, 25, 40, 50]);
  const k = entre(h, 1, total - 1);
  return questionNombre({
    type: "stat-proba",
    enonce: `La probabilité qu’un élève choisi au hasard soit demi-pensionnaire est de ${dec(k / total)}. Quelle est la probabilité qu’il ne le soit pas ?`,
    v: arrondi(1 - k / total, 4),
    consigne: "Écris un nombre décimal ou une fraction.",
    indice: "Les événements « être demi-pensionnaire » et « ne pas l’être » sont contraires : leurs probabilités ont pour somme 1.",
    explication: `$1-${dec(k / total)}=${dec(arrondi(1 - k / total, 4))}$.`,
  });
}

export const statsProbas: Chapitre = {
  id: "stats-probas",
  niveau: "3eme",
  titre: "Statistiques et probabilités",
  description: "Moyenne, médiane, étendue et probabilités simples",
  exercices: [
    { id: "moyenne", titre: "Calculer une moyenne", description: "Additionne, puis divise par le nombre de valeurs." },
    { id: "mediane", titre: "Trouver une médiane", description: "Range les valeurs, puis partage la série en deux." },
    { id: "etendue", titre: "Calculer l’étendue", description: "Plus grande valeur moins plus petite valeur." },
    { id: "proba", titre: "Probabilités", description: "Sac de boules, dé, événement contraire." },
    MELANGE,
  ],
  generateurs: { moyenne: statMoyenne, mediane: statMediane, etendue: statEtendue, proba: statProba },
};

export const CHAPITRES_3EME: Chapitre[] = [pythagore, thales, affines, pourcentages, equations, statsProbas];
void signe;
