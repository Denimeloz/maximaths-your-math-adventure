// Première spé maths : exponentielle, trigonométrie, variables aléatoires, géométrie repérée.
import { arrondi, dec, entre, melanger, nb, par, parmi, questionNombre, questionPaire, signe, vrai, type Hasard, type Question } from "./commun.ts";
import { choixFormules, monterChapitre, nonNul, ouiNon } from "./outils.ts";
import type { CercleTrigo } from "./commun.ts";

/** « 3x+2 » écrit proprement, avec x = lettre. */
const lin = (a: number, b: number, x = "x") => {
  const ax = a === 1 ? x : a === -1 ? `-${x}` : `${nb(a)}${x}`;
  return b === 0 ? ax : `${ax}${b > 0 ? "+" : "-"}${Math.abs(b)}`;
};
const cf = (c: number) => (c === 1 ? "" : c === -1 ? "-" : String(c));
const ab = (c: number) => (Math.abs(c) === 1 ? "" : String(Math.abs(c)));
const expo = (e: string) => `\\mathrm{e}^{${e}}`;

// ================================================================ Exponentielle

function expRegles(h: Hasard): Question {
  const m = nonNul(h, -6, 7);
  const n = nonNul(h, -6, 7);
  const forme = entre(h, 0, 2);
  const ecrit = [`${expo(String(m))}\\times ${expo(String(n))}`, `\\dfrac{${expo(String(m))}}{${expo(String(n))}}`, `\\left(${expo(String(m))}\\right)^{${n}}`][forme];
  const k = [m + n, m - n, m * n][forme];
  return questionNombre({
    type: "ex-regles",
    enonce: `On écrit $${ecrit}$ sous la forme $\\mathrm{e}^{k}$. Combien vaut $k$ ?`,
    v: k,
    champ: "exposant k",
    indice: ["e^a × e^b = e^(a+b).", "e^a ÷ e^b = e^(a−b).", "(e^a)^n = e^(n×a)."][forme],
    explication: `On applique la règle sur les exposants : $k=${[`${nb(m)}+${par(n)}`, `${nb(m)}-${par(n)}`, `${nb(m)}\\times ${par(n)}`][forme]}=${nb(k)}$.`,
  });
}

function expSimplifier(h: Hasard): Question {
  const a = nonNul(h, -3, 4);
  const b = entre(h, -5, 5);
  const c = nonNul(h, -3, 4);
  const d = entre(h, -5, 5);
  const quotient = vrai(h);
  const p = quotient ? a - c : a + c;
  const q = quotient ? b - d : b + d;
  if (p === 0) return expSimplifier(h);
  return questionPaire({
    type: "ex-simplifier",
    enonce: `Simplifie $${quotient ? `\\dfrac{${expo(lin(a, b))}}{${expo(lin(c, d))}}` : `${expo(lin(a, b))}\\times ${expo(lin(c, d))}`}$ en $\\mathrm{e}^{px+q}$. Donne $p$ et $q$.`,
    a: p,
    b: q,
    champs: ["p", "q"],
    indice: quotient ? "Un quotient de puissances de e : on soustrait les exposants entiers de x et les constantes." : "Un produit de puissances de e : on additionne les exposants.",
    explication: `L’exposant devient $${lin(p, q)}$ : on a $p=${nb(p)}$ et $q=${nb(q)}$.`,
  });
}

function expDerivee(h: Hasard): Question {
  const a = nonNul(h, -4, 5);
  const b = nonNul(h, -5, 6);
  const forme = vrai(h);
  if (forme) {
    return questionPaire({
      type: "ex-derivee",
      enonce: `Soit $f(x)=(${lin(a, b)})\\mathrm{e}^{x}$. On a $f'(x)=(px+q)\\mathrm{e}^{x}$. Donne $p$ et $q$.`,
      a,
      b: a + b,
      champs: ["p", "q"],
      indice: "Formule du produit (uv)′ = u′v + uv′, avec u(x) = ax + b et v(x) = eˣ.",
      explication: `$f'(x)=${nb(a)}\\mathrm{e}^{x}+(${lin(a, b)})\\mathrm{e}^{x}=(${lin(a, a + b)})\\mathrm{e}^{x}$.`,
    });
  }
  const k = parmi(h, [-4, -3, -2, 2, 3, 4, 5]);
  return questionNombre({
    type: "ex-derivee",
    enonce: `Soit $f(x)=${nb(k)}\\mathrm{e}^{${lin(a, 0)}}$. On a $f'(x)=c\\,\\mathrm{e}^{${lin(a, 0)}}$. Quelle est la valeur de $c$ ?`,
    v: k * a,
    champ: "c",
    indice: "La dérivée de e^(ax) est a·e^(ax) : le coefficient a du x se multiplie.",
    explication: `$c=${nb(k)}\\times ${par(a)}=${nb(k * a)}$.`,
  });
}

function expEquation(h: Hasard): Question {
  const a = parmi(h, [1, 2, 3, -1, -2]);
  const x = nonNul(h, -5, 6);
  const b = entre(h, -6, 6);
  const c = a * x + b;
  return questionNombre({
    type: "ex-equation",
    enonce: `Résous $${expo(lin(a, b))}=${expo(String(c))}$.`,
    v: x,
    champ: "solution x",
    indice: "L’exponentielle est strictement croissante : deux exponentielles sont égales seulement si leurs exposants le sont.",
    explication: `$${lin(a, b)}=${nb(c)}$ donne $x=${nb(x)}$.`,
  });
}

function expTangente(h: Hasard): Question {
  const a = nonNul(h, -3, 4);
  const b = nonNul(h, -4, 5);
  if (a + b === 0) return expTangente(h);
  return questionPaire({
    type: "ex-tangente",
    enonce: `Soit $f(x)=(${lin(a, b)})\\mathrm{e}^{x}$. La tangente à la courbe en $0$ a pour équation $y=mx+p$. Donne $m$ et $p$.`,
    a: a + b,
    b,
    champs: ["m", "p"],
    indice: "Calcule f(0) et f′(0) : l’équation est y = f′(0)(x − 0) + f(0).",
    explication: `$f(0)=${nb(b)}$ et $f'(x)=(${lin(a, a + b)})\\mathrm{e}^{x}$, donc $f'(0)=${nb(a + b)}$ : $y=${lin(a + b, b)}$.`,
  });
}

function expVariations(h: Hasard): Question {
  const a = parmi(h, [-5, -4, -3, -2, 1, 2, 3, 4, 5]);
  const mini = vrai(h);
  const x0 = -a - 1;
  return questionNombre({
    type: "ex-variations",
    enonce: `Soit $f(x)=(x${a >= 0 ? "+" : "-"}${Math.abs(a)})\\mathrm{e}^{x}$. Sa dérivée est $f'(x)=(x${a + 1 >= 0 ? "+" : "-"}${Math.abs(a + 1)})\\mathrm{e}^{x}$. En quelle valeur de $x$ la fonction ${mini ? "atteint-elle son minimum" : "change-t-elle de sens de variation"} ?`,
    v: x0,
    champ: "x",
    indice: "eˣ est toujours positif : le signe de f′(x) est celui de x + a + 1.",
    explication: `$f'(x)=0$ pour $x=${nb(x0)}$ ; f′ est négative avant et positive après : $f$ décroît puis croît, avec un minimum en $${nb(x0)}$.`,
  });
}

export const exponentielle = monterChapitre("premiere_spe", "exponentielle", "Fonction exponentielle", "Règles de calcul, dérivée, équations, tangente, variations.", [
  ["regles", "Règles de calcul", "Produit, quotient et puissance", expRegles],
  ["simplifier", "Simplifier", "Écrire e^(px+q)", expSimplifier],
  ["derivee", "Dériver", "Avec e^x et e^(ax)", expDerivee],
  ["equation", "Équations", "Égaler les exposants", expEquation],
  ["tangente", "Tangente en 0", "Équation réduite", expTangente],
  ["variations", "Variations", "Où f′ s’annule", expVariations],
]);

// ================================================================ Trigonométrie

const VALEURS = ["0", "1", "-1", "\\dfrac{1}{2}", "-\\dfrac{1}{2}", "\\dfrac{\\sqrt{2}}{2}", "-\\dfrac{\\sqrt{2}}{2}", "\\dfrac{\\sqrt{3}}{2}", "-\\dfrac{\\sqrt{3}}{2}"];
const RACINE2 = "\\dfrac{\\sqrt{2}}{2}";
const RACINE3 = "\\dfrac{\\sqrt{3}}{2}";
const DEMI = "\\dfrac{1}{2}";
/** angle, cosinus, sinus */
const REMARQUABLES: [string, string, string][] = [
  ["0", "1", "0"],
  ["\\dfrac{\\pi}{6}", RACINE3, DEMI],
  ["\\dfrac{\\pi}{4}", RACINE2, RACINE2],
  ["\\dfrac{\\pi}{3}", DEMI, RACINE3],
  ["\\dfrac{\\pi}{2}", "0", "1"],
  ["\\dfrac{2\\pi}{3}", `-${DEMI}`, RACINE3],
  ["\\dfrac{3\\pi}{4}", `-${RACINE2}`, RACINE2],
  ["\\dfrac{5\\pi}{6}", `-${RACINE3}`, DEMI],
  ["\\pi", "-1", "0"],
  ["-\\dfrac{\\pi}{3}", DEMI, `-${RACINE3}`],
  ["-\\dfrac{\\pi}{4}", RACINE2, `-${RACINE2}`],
  ["-\\dfrac{\\pi}{6}", RACINE3, `-${DEMI}`],
  ["-\\dfrac{\\pi}{2}", "0", "-1"],
];

/** Les angles de REMARQUABLES, en degrés (même ordre). */
const DEGRES_REMARQUABLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, -60, -45, -30, -90];

const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));

/** Un angle en degrés écrit en radians, en texte simple : 30 donne « π/6 ». */
function radiansTexte(deg: number): string {
  if (deg === 0) return "0";
  const g = pgcd(deg, 180);
  const p = Math.abs(deg) / g;
  const q = 180 / g;
  return `${deg < 0 ? "−" : ""}${p === 1 ? "" : p}π${q === 1 ? "" : `/${q}`}`;
}

/** Une valeur écrite en LaTeX, en texte simple : \dfrac{\sqrt{2}}{2} donne « √2/2 ». */
function valeurTexte(latex: string): string {
  return latex
    .replace(/\\sqrt\{(\d+)\}/g, "√$1")
    .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/^-/, "−");
}

const cercle = (points: CercleTrigo["points"], verticale?: CercleTrigo["verticale"]): CercleTrigo => ({ genre: "cercle", points, verticale });

function trigValeur(h: Hasard): Question {
  const choisi = parmi(h, REMARQUABLES);
  const [angle, c, s] = choisi;
  const degres = DEGRES_REMARQUABLES[REMARQUABLES.indexOf(choisi)];
  const cos = vrai(h);
  const bonne = cos ? c : s;
  return choixFormules(h, {
    type: "tg-valeur",
    schema: cercle([{ angle: degres, nom: "M", angleNom: radiansTexte(degres), projections: true }]),
    enonce: `Quelle est la valeur exacte de $\\${cos ? "cos" : "sin"}\\left(${angle}\\right)$ ?`,
    bonne,
    fausses: melanger(h, VALEURS.filter((v) => v !== bonne)),
    indice: "Appuie-toi sur le cercle trigonométrique : cosinus sur l’axe horizontal, sinus sur l’axe vertical.",
    explication: `$\\${cos ? "cos" : "sin"}\\left(${angle}\\right)=${bonne}$.`,
  });
}

const DEGRES: [number, number, number][] = [[30, 1, 6], [45, 1, 4], [60, 1, 3], [90, 1, 2], [120, 2, 3], [135, 3, 4], [150, 5, 6], [210, 7, 6], [225, 5, 4], [240, 4, 3], [270, 3, 2], [300, 5, 3], [315, 7, 4]];

function trigConversion(h: Hasard): Question {
  const [d, a, b] = parmi(h, DEGRES);
  if (vrai(h)) {
    return questionPaire({
      type: "tg-conversion",
      enonce: `Exprime $${d}^\\circ$ en radians sous la forme $\\dfrac{a}{b}\\pi$ (fraction irréductible). Donne $a$ et $b$.`,
      a,
      b,
      champs: ["a", "b"],
      indice: "180° correspond à π radians : multiplie par π/180 puis simplifie.",
      explication: `$${d}\\times\\dfrac{\\pi}{180}=\\dfrac{${a}}{${b}}\\pi$.`,
    });
  }
  return questionNombre({
    type: "tg-conversion",
    enonce: `Exprime en degrés l’angle $\\dfrac{${a === 1 ? "" : a}\\pi}{${b}}$ radians.`,
    v: d,
    unite: "degrés",
    indice: "π radians correspond à 180° : remplace π par 180.",
    explication: `$\\dfrac{${a}}{${b}}\\times 180=${d}$ degrés.`,
  });
}

function trigPrincipale(h: Hasard): Question {
  const b = parmi(h, [2, 3, 4, 6]);
  const principale = entre(h, -b + 1, b);
  const tours = nonNul(h, -3, 3);
  const a = principale + 2 * b * tours;
  return questionNombre({
    type: "tg-principale",
    enonce: `La mesure principale de $\\dfrac{${nb(a)}\\pi}{${b}}$ s’écrit $\\dfrac{k\\pi}{${b}}$ avec $-${b}<k\\leqslant ${b}$. Quelle est la valeur de $k$ ?`,
    v: principale,
    champ: "k",
    indice: `Un tour complet vaut 2π, soit ${2 * b}π/${b} : ajoute ou retire ${2 * b} au numérateur jusqu’à entrer dans l’intervalle.`,
    explication: `${nb(a)} ${tours > 0 ? "−" : "+"} ${Math.abs(tours)} × ${2 * b} = ${nb(principale)}.`,
  });
}

const FORMULES: [string, string][] = [
  ["\\cos(\\pi-x)", "-\\cos x"],
  ["\\sin(\\pi-x)", "\\sin x"],
  ["\\cos(\\pi+x)", "-\\cos x"],
  ["\\sin(\\pi+x)", "-\\sin x"],
  ["\\cos(-x)", "\\cos x"],
  ["\\sin(-x)", "-\\sin x"],
  ["\\cos\\left(\\dfrac{\\pi}{2}-x\\right)", "\\sin x"],
  ["\\sin\\left(\\dfrac{\\pi}{2}-x\\right)", "\\cos x"],
  ["\\cos\\left(x+\\dfrac{\\pi}{2}\\right)", "-\\sin x"],
  ["\\sin\\left(x+\\dfrac{\\pi}{2}\\right)", "\\cos x"],
];

function trigSymetries(h: Hasard): Question {
  const [ecrit, bonne] = parmi(h, FORMULES);
  return choixFormules(h, {
    type: "tg-symetries",
    schema: cercle([{ angle: 35, nom: "M", angleNom: "x", projections: true }]),
    enonce: `À quoi est égal $${ecrit}$ ?`,
    bonne,
    fausses: ["\\cos x", "-\\cos x", "\\sin x", "-\\sin x"],
    indice: "Place x sur le cercle trigonométrique, puis regarde où va le point image par la symétrie ou la rotation.",
    explication: `$${ecrit}=${bonne}$.`,
  });
}

/** angle de [0 ; π], son supplémentaire */
const ANGLES_COS: [string, string][] = [["\\dfrac{\\pi}{6}", "\\dfrac{5\\pi}{6}"], ["\\dfrac{\\pi}{4}", "\\dfrac{3\\pi}{4}"], ["\\dfrac{\\pi}{3}", "\\dfrac{2\\pi}{3}"], ["\\dfrac{2\\pi}{3}", "\\dfrac{\\pi}{3}"], ["\\dfrac{3\\pi}{4}", "\\dfrac{\\pi}{4}"]];

function trigEquation(h: Hasard): Question {
  const [theta, supp] = parmi(h, ANGLES_COS);
  const c = REMARQUABLES.find((r) => r[0] === theta)![1];
  const ens = (...x: string[]) => `\\left\\{${x.join("\\,;\\,")}\\right\\}`;
  const bonne = ens(`-${theta}`, theta);
  return choixFormules(h, {
    type: "tg-equation",
    schema: cercle([], { x: Math.cos((DEGRES_REMARQUABLES[REMARQUABLES.findIndex((r) => r[0] === theta)] * Math.PI) / 180), label: valeurTexte(c) }),
    enonce: `Quelles sont les solutions de $\\cos x=${c}$ dans l’intervalle $]-\\pi\\,;\\pi]$ ?`,
    bonne,
    fausses: [ens(theta, supp), ens(theta), ens(`-${supp}`, supp), ens(theta, `-${supp}`)],
    indice: "Le cosinus est l’abscisse du point sur le cercle : deux points symétriques par rapport à l’axe horizontal ont le même cosinus.",
    explication: `Comme $\\cos x=\\cos\\left(${theta}\\right)$, on a $x=${theta}$ ou $x=-${theta}$ : $${bonne}$.`,
  });
}

export const trigonometrie1 = monterChapitre("premiere_spe", "trigonometrie", "Trigonométrie", "Radians, valeurs remarquables, angles associés, équations.", [
  ["valeur", "Valeurs remarquables", "Cosinus et sinus des angles usuels", trigValeur],
  ["conversion", "Degrés et radians", "Passer de l’un à l’autre", trigConversion],
  ["principale", "Mesure principale", "Revenir dans ]−π ; π]", trigPrincipale],
  ["symetries", "Angles associés", "cos(π − x), sin(−x)...", trigSymetries],
  ["equation", "Équation cos x = c", "Solutions dans ]−π ; π]", trigEquation],
]);

// ================================================================ Variables aléatoires

function loiManquante(h: Hasard): Question {
  const [a, b] = [parmi(h, [0.1, 0.15, 0.2, 0.25]), parmi(h, [0.2, 0.25, 0.3, 0.35])];
  const c = arrondi(1 - a - b, 4);
  const valeurs = melanger(h, [-2, -1, 0, 1, 2, 3, 5, 10]).slice(0, 3).sort((x, y) => x - y);
  const trou = entre(h, 0, 2);
  const ps = [a, b, c];
  const connu = valeurs.map((v, i) => (i === trou ? `$P(X=${nb(v)})=p$` : `$P(X=${nb(v)})=${dec(ps[i])}$`)).join(", ");
  return questionNombre({
    type: "va-manquante",
    enonce: `La variable aléatoire $X$ prend les valeurs $${valeurs.map(nb).join("\\,;\\,")}$. On sait que ${connu}. Calcule $p$.`,
    v: ps[trou],
    consigne: "Écris un nombre décimal.",
    indice: "La somme des trois probabilités vaut 1.",
    explication: `$p=1-${dec(arrondi(1 - ps[trou], 4))}=${dec(ps[trou])}$.`,
  });
}

function loiEtVariance(h: Hasard, variance: boolean): Question {
  const pdix = parmi(h, [[1, 2, 7], [2, 3, 5], [3, 3, 4], [2, 2, 6], [1, 4, 5], [4, 4, 2]]);
  const valeurs = melanger(h, [-3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3).sort((x, y) => x - y);
  const ps = pdix.map((p) => p / 10);
  const esp = arrondi(valeurs.reduce((s, v, i) => s + v * ps[i], 0), 4);
  const e2 = arrondi(valeurs.reduce((s, v, i) => s + v * v * ps[i], 0), 4);
  const v = arrondi(e2 - esp * esp, 4);
  const lignes = valeurs.map((x, i) => `$P(X=${nb(x)})=${dec(ps[i])}$`).join(", ");
  const calc = valeurs.map((x, i) => `${dec(ps[i])}\\times ${par(x)}${variance ? "^2" : ""}`).join("+");
  return questionNombre({
    type: variance ? "va-variance" : "va-esperance",
    enonce: `La loi de $X$ est : ${lignes}. Calcule ${variance ? "la variance $V(X)$" : "l’espérance $E(X)$"}.`,
    v: variance ? v : esp,
    consigne: "Écris un nombre décimal (ou une fraction).",
    indice: variance ? "V(X) = E(X²) − (E(X))² : calcule d’abord E(X), puis E(X²)." : "E(X) = somme des valeurs multipliées par leur probabilité.",
    explication: variance ? `$E(X)=${dec(esp)}$ et $E(X^2)=${calc}=${dec(e2)}$, donc $V(X)=${dec(e2)}-${par(esp)}^2=${dec(v)}$.` : `$E(X)=${calc}=${dec(esp)}$.`,
  });
}
const vaEsperance = (h: Hasard) => loiEtVariance(h, false);
const vaVariance = (h: Hasard) => loiEtVariance(h, true);

function vaJeu(h: Hasard): Question {
  const g1 = parmi(h, [5, 8, 10, 12, 15, 20]);
  const g2 = parmi(h, [2, 3, 4]);
  const p1 = parmi(h, [0.1, 0.2, 0.25]);
  const p2 = parmi(h, [0.3, 0.4, 0.5]);
  const e = arrondi(g1 * p1 + g2 * p2, 4);
  return questionNombre({
    type: "va-jeu",
    enonce: `Un jeu rapporte $${g1}$ € avec la probabilité $${dec(p1)}$, $${g2}$ € avec la probabilité $${dec(p2)}$, et $0$ € sinon. Quelle mise rend le jeu équitable ?`,
    v: e,
    unite: "€",
    indice: "Un jeu est équitable quand la mise est égale à l’espérance du gain.",
    explication: `$E=${g1}\\times${dec(p1)}+${g2}\\times${dec(p2)}=${dec(e)}$ : la mise équitable est ${dec(e)} €.`,
  });
}

const parmiN = (n: number, k: number): number => (k === 0 || k === n ? 1 : parmiN(n - 1, k - 1) + parmiN(n - 1, k));

function vaCombinaison(h: Hasard): Question {
  const n = entre(h, 4, 9);
  const k = entre(h, 1, n - 1);
  return questionNombre({
    type: "va-combinaison",
    enonce: `Combien vaut $\\dbinom{${n}}{${k}}$ ?`,
    v: parmiN(n, k),
    indice: "Triangle de Pascal, ou formule n! ÷ (k! × (n−k)!).",
    explication: `$\\dbinom{${n}}{${k}}=${parmiN(n, k)}$.`,
  });
}

function vaBinomiale(h: Hasard): Question {
  const n = parmi(h, [3, 4, 5]);
  const p = parmi(h, [0.5, 0.1, 0.2]);
  const k = entre(h, 0, n);
  const v = arrondi(parmiN(n, k) * p ** k * (1 - p) ** (n - k), 6);
  return questionNombre({
    type: "va-binomiale",
    enonce: `$X$ suit la loi binomiale $\\mathcal{B}(${n}\\,;\\,${dec(p)})$. Calcule $P(X=${k})$.`,
    v,
    consigne: "Écris la valeur exacte, sous forme décimale.",
    indice: "P(X = k) = (n parmi k) × p^k × (1 − p)^(n − k).",
    explication: `$P(X=${k})=\\dbinom{${n}}{${k}}\\times ${dec(p)}^{${k}}\\times ${dec(arrondi(1 - p, 4))}^{${n - k}}=${dec(v)}$.`,
  });
}

export const variables = monterChapitre("premiere_spe", "variables-aleatoires", "Variables aléatoires", "Loi, espérance, variance, jeu équitable, loi binomiale.", [
  ["manquante", "Probabilité manquante", "Compléter une loi", loiManquante],
  ["esperance", "Espérance", "E(X) à partir de la loi", vaEsperance],
  ["variance", "Variance", "V(X) = E(X²) − E(X)²", vaVariance],
  ["jeu", "Jeu équitable", "Trouver la mise", vaJeu],
  ["combinaison", "Coefficients binomiaux", "Calculer (n parmi k)", vaCombinaison],
  ["binomiale", "P(X = k)", "Loi binomiale", vaBinomiale],
]);

// ================================================================ Géométrie repérée

const TRIPLETS: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]];

function cercleCentre(h: Hasard): Question {
  const a = nonNul(h, -6, 6);
  const b = nonNul(h, -6, 6);
  const r = entre(h, 2, 9);
  const terme = (c: number, v: string) => (c < 0 ? `(${v}+${-c})^2` : `(${v}-${c})^2`);
  return questionPaire({
    type: "gr-centre",
    enonce: `Le cercle $\\mathcal{C}$ a pour équation $${terme(a, "x")}+${terme(b, "y")}=${r * r}$. Donne les coordonnées de son centre.`,
    a,
    b,
    champs: ["abscisse", "ordonnée"],
    indice: "L’équation d’un cercle est (x − a)² + (y − b)² = r² : le centre est (a ; b).",
    explication: `Le centre est $\\Omega(${nb(a)}\\,;\\,${nb(b)})$ et le rayon vaut $${r}$.`,
  });
}

function cercleDeveloppe(h: Hasard): Question {
  const a = nonNul(h, -5, 5);
  const b = nonNul(h, -5, 5);
  const r = entre(h, 2, 6);
  const c = a * a + b * b - r * r;
  const eq = `x^2+y^2${a === 0 ? "" : `${-2 * a > 0 ? "+" : "-"}${Math.abs(2 * a)}x`}${-2 * b > 0 ? "+" : "-"}${Math.abs(2 * b)}y${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=0`;
  return questionNombre({
    type: "gr-rayon",
    enonce: `Le cercle $\\mathcal{C}$ a pour équation $${eq}$. Quel est son rayon ?`,
    v: r,
    unite: "unités",
    indice: "Mets l’équation sous la forme (x − a)² + (y − b)² = r² en reconnaissant des débuts d’identités remarquables.",
    explication: `$(x${a > 0 ? "-" : "+"}${Math.abs(a)})^2+(y${b > 0 ? "-" : "+"}${Math.abs(b)})^2=${r * r}$ : le rayon vaut ${r}.`,
  });
}

function cercleAppartient(h: Hasard): Question {
  const [p, q, r] = parmi(h, TRIPLETS);
  const a = entre(h, -3, 3);
  const b = entre(h, -3, 3);
  const oui = vrai(h);
  const [dx, dy] = vrai(h) ? [p * signe(h), q * signe(h)] : [q * signe(h), p * signe(h)];
  const x = a + dx + (oui ? 0 : 1);
  const y = b + dy;
  const d2 = (x - a) ** 2 + (y - b) ** 2;
  const dessus = d2 === r * r;
  return ouiNon(h, {
    type: "gr-appartient",
    enonce: `Le point $M(${nb(x)}\\,;\\,${nb(y)})$ appartient-il au cercle de centre $\\Omega(${nb(a)}\\,;\\,${nb(b)})$ et de rayon $${r}$ ?`,
    oui: dessus,
    indice: "Compare la distance ΩM² avec r².",
    explication: `$\\Omega M^2=${par(x - a)}^2+${par(y - b)}^2=${d2}$ et $r^2=${r * r}$ : le point ${dessus ? "appartient" : "n’appartient pas"} au cercle.`,
  });
}

function droiteDirecteur(h: Hasard): Question {
  const a = nonNul(h, -6, 6);
  const b = nonNul(h, -6, 6);
  const c = entre(h, -8, 8);
  const eq = `${a === 1 ? "" : a === -1 ? "-" : a}x${b > 0 ? "+" : "-"}${Math.abs(b) === 1 ? "" : Math.abs(b)}y${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=0`;
  return questionPaire({
    type: "gr-directeur",
    enonce: `Une droite a pour équation cartésienne $${eq}$. Donne les coordonnées d’un vecteur directeur de la forme $(-b\\,;\\,a)$.`,
    a: -b,
    b: a,
    champs: ["abscisse", "ordonnée"],
    indice: "Pour ax + by + c = 0, le vecteur (−b ; a) dirige la droite, et (a ; b) lui est orthogonal.",
    explication: `Ici $a=${nb(a)}$ et $b=${nb(b)}$ : $\\vec{u}(${nb(-b)}\\,;\\,${nb(a)})$.`,
  });
}

function droiteNormale(h: Hasard): Question {
  const a = nonNul(h, -5, 5);
  const b = nonNul(h, -5, 5);
  const x0 = entre(h, -5, 5);
  const y0 = entre(h, -5, 5);
  const c = -(a * x0 + b * y0);
  return questionNombre({
    type: "gr-normale",
    enonce: `La droite $d$ passe par $A(${nb(x0)}\\,;\\,${nb(y0)})$ et admet $\\vec{n}(${nb(a)}\\,;\\,${nb(b)})$ pour vecteur normal. Son équation est $${cf(a)}x${b > 0 ? "+" : "-"}${ab(b)}y+c=0$. Calcule $c$.`,
    v: c,
    champ: "c",
    indice: "Remplace x et y par les coordonnées de A pour que l’équation soit vérifiée.",
    explication: `$${nb(a)}\\times ${par(x0)}${b > 0 ? "+" : "-"}${Math.abs(b)}\\times ${par(y0)}+c=0$ donne $c=${nb(c)}$.`,
  });
}

function droiteParallele(h: Hasard): Question {
  const a = nonNul(h, -4, 5);
  const b = nonNul(h, -4, 5);
  const k = parmi(h, [-3, -2, 2, 3]);
  const perp = vrai(h);
  // parallèle : (ka)x + m y + ... ; perpendiculaire : m x + (n) y ...
  if (!perp) {
    return questionNombre({
      type: "gr-parallele",
      enonce: `Les droites $${cf(a)}x${b > 0 ? "+" : "-"}${ab(b)}y+1=0$ et $${nb(k * a)}x+my-4=0$ sont parallèles. Quelle est la valeur de $m$ ?`,
      v: k * b,
      champ: "m",
      indice: "Deux droites sont parallèles quand leurs vecteurs normaux (a ; b) sont colinéaires.",
      explication: `Le deuxième vecteur normal est $${k}$ fois le premier : $m=${k}\\times ${par(b)}=${nb(k * b)}$.`,
    });
  }
  const n = k * a;
  return questionNombre({
    type: "gr-parallele",
    enonce: `Les droites $${cf(a)}x${b > 0 ? "+" : "-"}${ab(b)}y+1=0$ et $mx${n > 0 ? "+" : "-"}${Math.abs(n)}y-4=0$ sont perpendiculaires. Quelle est la valeur de $m$ ?`,
    v: (-b * n) / a,
    champ: "m",
    consigne: "Réponds par un nombre entier ou une fraction.",
    indice: "Deux droites sont perpendiculaires quand leurs vecteurs normaux (a ; b) et (m ; n) sont orthogonaux : am + bn = 0.",
    explication: `$${nb(a)}\\times m${b > 0 ? "+" : "-"}${Math.abs(b)}\\times ${par(n)}=0$ donne $m=${dec((-b * n) / a)}$.`,
  });
}

export const geometrie = monterChapitre("premiere_spe", "geometrie-reperee", "Géométrie repérée", "Cercles, droites, vecteurs normaux et directeurs.", [
  ["centre", "Centre d’un cercle", "Lire (x − a)² + (y − b)² = r²", cercleCentre],
  ["rayon", "Rayon d’un cercle", "Équation développée", cercleDeveloppe],
  ["appartient", "Point et cercle", "Appartient-il au cercle ?", cercleAppartient],
  ["directeur", "Vecteur directeur", "À partir de ax + by + c = 0", droiteDirecteur],
  ["normale", "Vecteur normal", "Trouver c", droiteNormale],
  ["parallele", "Parallèles et perpendiculaires", "Trouver m", droiteParallele],
]);
