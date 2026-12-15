// Memory des équivalences : retrouver les paires d'écritures qui valent la même chose.
import { entre, hasard, melanger, parmi, type Hasard } from "../exercices/commun.ts";
import { choisir, type NiveauJeu } from "./enquetes.ts";
import * as autres from "./contenu-memory.ts";

export interface Paire {
  a: string;
  b: string;
  /** Pour les tests : les deux faces, évaluées en x, doivent donner le même nombre. */
  fa: (x: number) => number;
  fb: (x: number) => number;
  /** Les faces sont des dérivées : on compare la dérivée numérique de fa à fb. */
  derivee?: boolean;
}

type Generateur = (h: Hasard) => Paire;

const frac = (n: number, d: number) => `$\\dfrac{${n}}{${d}}$`;
const pm = (c: number) => (c < 0 ? `- ${Math.abs(c)}` : `+ ${c}`);
const signeTerme = (c: number, v: string) => (c === 0 ? "" : `${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${v}`);

const troisieme: Generateur[] = [
  (h) => {
    const [n, d] = parmi(h, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [7, 10], [1, 20], [3, 20]] as const);
    return { a: frac(n, d), b: `$${(n / d) * 100}\\,\\%$`, fa: () => n / d, fb: () => ((n / d) * 100) / 100 };
  },
  (h) => {
    const [n, d] = parmi(h, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 8], [5, 8], [7, 10]] as const);
    return { a: frac(n, d), b: `$${String(n / d).replace(".", ",")}$`, fa: () => n / d, fb: () => n / d };
  },
  (h) => {
    const a = entre(h, 4, 15);
    return { a: `$${a}^2$`, b: `$${a * a}$`, fa: () => a * a, fb: () => a * a };
  },
  (h) => {
    const a = entre(h, 4, 15);
    return { a: `$\\sqrt{${a * a}}$`, b: `$${a}$`, fa: () => a, fb: () => a };
  },
  (h) => {
    const p = parmi(h, [10, 20, 25, 50]);
    const v = entre(h, 2, 12) * 20;
    return { a: `$${p}\\,\\%$ de $${v}$`, b: `$${(p * v) / 100}$`, fa: () => (p * v) / 100, fb: () => (p * v) / 100 };
  },
  (h) => {
    const k = entre(h, 3, 9);
    return { a: `$2^{${k}}$`, b: `$${2 ** k}$`, fa: () => 2 ** k, fb: () => 2 ** k };
  },
  (h) => {
    const a = entre(h, 2, 6);
    const b = entre(h, -5, 5);
    const x = entre(h, 2, 6);
    return { a: `$f(x) = ${a}x ${pm(b)}$ ; $f(${x})$`, b: `$${a * x + b}$`, fa: () => a * x + b, fb: () => a * x + b };
  },
  (h) => {
    const a = entre(h, 2, 9);
    return { a: `$(x + ${a})^2$`, b: `$x^2 + ${2 * a}x + ${a * a}$`, fa: (x) => (x + a) ** 2, fb: (x) => x * x + 2 * a * x + a * a };
  },
  () => ({ a: "$\\sin 30^\\circ$", b: "$0{,}5$", fa: () => Math.sin(Math.PI / 6), fb: () => 0.5 }),
  (h) => {
    const k = entre(h, 2, 6);
    return { a: `Hypoténuse d'un triangle rectangle de côtés $${3 * k}$ et $${4 * k}$`, b: `$${5 * k}$`, fa: () => Math.hypot(3 * k, 4 * k), fb: () => 5 * k };
  },
  (h) => {
    const k = entre(h, 2, 9);
    const a = entre(h, 2, 9);
    return { a: `$${k}(x + ${a})$`, b: `$${k}x + ${k * a}$`, fa: (x) => k * (x + a), fb: (x) => k * x + k * a };
  },
  (h) => {
    const a = entre(h, 1, 9);
    return { a: `$${a}{,}5 \\times 10^{3}$`, b: `$${a * 1000 + 500}$`, fa: () => (a + 0.5) * 1000, fb: () => a * 1000 + 500 };
  },
  (h) => {
    const k = entre(h, 1, 8);
    return { a: `$${18 * k}$ km/h`, b: `$${5 * k}$ m/s`, fa: () => (18 * k) / 3.6, fb: () => 5 * k };
  },
  (h) => {
    const a = entre(h, 2, 9);
    const b = entre(h, 3, 12);
    return { a: `Aire d'un triangle de base $${2 * a}$ et de hauteur $${b}$`, b: `$${a * b}$`, fa: () => (2 * a * b) / 2, fb: () => a * b };
  },
  (h) => {
    const a = entre(h, 2, 9);
    return { a: `Volume d'un cube d'arête $${a}$`, b: `$${a ** 3}$`, fa: () => a ** 3, fb: () => a ** 3 };
  },
  (h) => {
    const a = entre(h, 1, 4);
    const b = parmi(h, [10, 15, 20, 30, 45]);
    return { a: `$${a}$ h $${b}$ min`, b: `$${60 * a + b}$ min`, fa: () => 60 * a + b, fb: () => 60 * a + b };
  },
  (h) => {
    const [p, q] = parmi(h, [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [3, 7]] as const);
    const k = entre(h, 2, 7);
    return { a: frac(p * k, q * k), b: frac(p, q), fa: () => (p * k) / (q * k), fb: () => p / q };
  },
  (h) => {
    const a = entre(h, 1, 4);
    const b = entre(h, 1, 3);
    return { a: `$2^{${a}} \\times 3^{${b}}$`, b: `$${2 ** a * 3 ** b}$`, fa: () => 2 ** a * 3 ** b, fb: () => 2 ** a * 3 ** b };
  },
];

const seconde: Generateur[] = [
  (h) => {
    const a = entre(h, 2, 9);
    return { a: `$(x + ${a})^2$`, b: `$x^2 + ${2 * a}x + ${a * a}$`, fa: (x) => (x + a) ** 2, fb: (x) => x * x + 2 * a * x + a * a };
  },
  (h) => {
    const a = entre(h, 2, 9);
    return { a: `$(x - ${a})(x + ${a})$`, b: `$x^2 - ${a * a}$`, fa: (x) => (x - a) * (x + a), fb: (x) => x * x - a * a };
  },
  (h) => {
    const a = entre(h, 2, 6);
    const b = entre(h, 2, 6);
    return { a: `$${a}x + ${a * b}$ (factorisé)`, b: `$${a}(x + ${b})$`, fa: (x) => a * x + a * b, fb: (x) => a * (x + b) };
  },
  (h) => {
    const t = parmi(h, [5, 10, 20, 25, 50]);
    return { a: `Augmentation de $${t}\\,\\%$`, b: `Multiplier par $${String((100 + t) / 100).replace(".", ",")}$`, fa: () => 1 + t / 100, fb: () => (100 + t) / 100 };
  },
  (h) => {
    const t = parmi(h, [10, 20, 25, 40, 50]);
    return { a: `Baisse de $${t}\\,\\%$`, b: `Multiplier par $${String((100 - t) / 100).replace(".", ",")}$`, fa: () => 1 - t / 100, fb: () => (100 - t) / 100 };
  },
  (h) => {
    const a = entre(h, 2, 5);
    const b = entre(h, -4, 4);
    const c = entre(h, -5, 5);
    const x = entre(h, -3, 3);
    return { a: `$f(x) = ${a}x^2 ${signeTerme(b, "x")} ${pm(c)}$ ; $f(${x})$`, b: `$${a * x * x + b * x + c}$`, fa: () => a * x * x + b * x + c, fb: () => a * x * x + b * x + c };
  },
  (h) => {
    const x1 = entre(h, -3, 3);
    const y1 = entre(h, -4, 4);
    const m = entre(h, 2, 4) * parmi(h, [1, -1]);
    return { a: `Pente de la droite par $(${x1}\\,;\\,${y1})$ et $(${x1 + 2}\\,;\\,${y1 + 2 * m})$`, b: `$${m}$`, fa: () => m, fb: () => m };
  },
  (h) => {
    const n = entre(h, 3, 8);
    return { a: `PGCD de $${6 * n}$ et $${9 * n}$`, b: `$${3 * n}$`, fa: () => 3 * n, fb: () => 3 * n };
  },
  (h) => {
    const k = entre(h, 2, 7);
    const b = parmi(h, [2, 3, 5, 6, 7]);
    return { a: `$\\sqrt{${k * k * b}}$`, b: `$${k}\\sqrt{${b}}$`, fa: () => Math.sqrt(k * k * b), fb: () => k * Math.sqrt(b) };
  },
  (h) => {
    const c = entre(h, 1, 6) * parmi(h, [-1, 1]);
    const r = entre(h, 1, 5);
    return { a: `$[${c - r}\\,;\\,${c + r}]$`, b: `$|x ${c < 0 ? "+" : "-"} ${Math.abs(c)}| \\leqslant ${r}$`, fa: () => (c - r + (c + r)) / 2, fb: () => c };
  },
  (h) => {
    const [a, b] = parmi(h, [[3, 4], [5, 12], [6, 8]] as const);
    const k = entre(h, 1, 3);
    return { a: `Norme de $\\vec{u}(${a * k}\\,;\\,${b * k})$`, b: `$${Math.hypot(a, b) * k}$`, fa: () => Math.hypot(a * k, b * k), fb: () => Math.hypot(a, b) * k };
  },
  (h) => {
    const [a, b, c, d] = [entre(h, 1, 6), entre(h, 1, 6), entre(h, 1, 6), entre(h, 1, 6)];
    return { a: `$\\det(\\vec{u}, \\vec{v})$ pour $\\vec{u}(${a}\\,;\\,${b})$ et $\\vec{v}(${c}\\,;\\,${d})$`, b: `$${a * d - c * b}$`, fa: () => a * d - c * b, fb: () => a * d - c * b };
  },
  (h) => {
    const a = entre(h, -5, 2);
    const b = a + entre(h, 2, 7);
    return { a: `$${a} < x \\leqslant ${b}$`, b: `$]${a}\\,;\\,${b}]$`, fa: () => a * 100 + b, fb: () => a * 100 + b };
  },
  (h) => {
    const a = entre(h, 2, 6);
    const b = entre(h, 2, 6);
    return { a: `$10^{${a}} \\times 10^{${b}}$`, b: `$10^{${a + b}}$`, fa: () => a + b, fb: () => a + b };
  },
  (h) => {
    const k = entre(h, 2, 12);
    return { a: `$x^2 = ${k * k}$`, b: `$x = -${k}$ ou $x = ${k}$`, fa: () => k, fb: () => k };
  },
  (h) => {
    const n = entre(h, 3, 9);
    const k = entre(h, 2, 9);
    return { a: `Python : $s = 0$ puis $s = s + ${k}$ répété $${n}$ fois`, b: `$s = ${n * k}$`, fa: () => n * k, fb: () => n * k };
  },
];

const premiere: Generateur[] = [
  (h) => {
    const n = entre(h, 2, 6);
    const d = n === 2 ? "2x" : `${n}x^{${n - 1}}`;
    return { a: `$f(x) = x^{${n}}$`, b: `$f'(x) = ${d}$`, fa: (x) => x ** n, fb: (x) => n * x ** (n - 1), derivee: true };
  },
  (h) => {
    const a = entre(h, 2, 7);
    return { a: `$f(x) = ${a}x^2$`, b: `$f'(x) = ${2 * a}x$`, fa: (x) => a * x * x, fb: (x) => 2 * a * x, derivee: true };
  },
  () => ({ a: "$f(x) = \\sqrt{x}$", b: "$f'(x) = \\dfrac{1}{2\\sqrt{x}}$", fa: (x) => Math.sqrt(x), fb: (x) => 1 / (2 * Math.sqrt(x)), derivee: true }),
  () => ({ a: "$f(x) = \\dfrac{1}{x}$", b: "$f'(x) = -\\dfrac{1}{x^2}$", fa: (x) => 1 / x, fb: (x) => -1 / (x * x), derivee: true }),
  () => ({ a: "$f(x) = \\ln(x)$", b: "$f'(x) = \\dfrac{1}{x}$", fa: (x) => Math.log(x), fb: (x) => 1 / x, derivee: true }),
  () => ({ a: "$f(x) = \\sin(x)$", b: "$f'(x) = \\cos(x)$", fa: (x) => Math.sin(x), fb: (x) => Math.cos(x), derivee: true }),
  () => ({ a: "$f(x) = \\cos(x)$", b: "$f'(x) = -\\sin(x)$", fa: (x) => Math.cos(x), fb: (x) => -Math.sin(x), derivee: true }),
  (h) => {
    const a = entre(h, 2, 6);
    const b = entre(h, 2, 9);
    return { a: `$(x - ${a})^2 + ${b}$`, b: `$x^2 - ${2 * a}x + ${a * a + b}$`, fa: (x) => (x - a) ** 2 + b, fb: (x) => x * x - 2 * a * x + a * a + b };
  },
  (h) => {
    const u0 = entre(h, 1, 6);
    const r = entre(h, 2, 5);
    return { a: `Suite arithmétique $u_0 = ${u0}$, $r = ${r}$ : $u_{10}$`, b: `$${u0 + 10 * r}$`, fa: () => u0 + 10 * r, fb: () => u0 + 10 * r };
  },
  (h) => {
    const q = parmi(h, [2, 3]);
    return { a: `Suite géométrique $v_0 = 1$, $q = ${q}$ : $v_5$`, b: `$${q ** 5}$`, fa: () => q ** 5, fb: () => q ** 5 };
  },
  (h) => {
    const n = entre(h, 4, 10);
    return { a: `$\\dbinom{${n}}{2}$`, b: `$${(n * (n - 1)) / 2}$`, fa: () => (n * (n - 1)) / 2, fb: () => (n * (n - 1)) / 2 };
  },
  (h) => {
    const [a, b] = [entre(h, 1, 4), entre(h, -4, 5)];
    return { a: `$\\vec{u}(${a}\\,;\\,${b}) \\cdot \\vec{v}(${b}\\,;\\,${-a})$`, b: "$0$", fa: () => a * b + b * -a, fb: () => 0 };
  },
  (h) => {
    const a = entre(h, -4, 5);
    const b = entre(h, -4, 5);
    return { a: `$\\mathrm{e}^{${a}} \\times \\mathrm{e}^{${b}}$`, b: `$\\mathrm{e}^{${a + b}}$`, fa: () => Math.E ** (a + b), fb: () => Math.E ** (a + b) };
  },
  () => ({ a: "$f(x) = \\mathrm{e}^{x}$", b: "$f'(x) = \\mathrm{e}^{x}$", fa: (x) => Math.exp(x), fb: (x) => Math.exp(x), derivee: true }),
  (h) => {
    const a = entre(h, 2, 5);
    return { a: `$f(x) = \\mathrm{e}^{${a}x}$`, b: `$f'(x) = ${a}\\mathrm{e}^{${a}x}$`, fa: (x) => Math.exp(a * x), fb: (x) => a * Math.exp(a * x), derivee: true };
  },
  () => ({ a: "$f(x) = x\\mathrm{e}^{x}$", b: "$f'(x) = (x + 1)\\mathrm{e}^{x}$", fa: (x) => x * Math.exp(x), fb: (x) => (x + 1) * Math.exp(x), derivee: true }),
  (h) => {
    const [a, b, v] = parmi(h, [
      ["\\cos\\dfrac{\\pi}{3}", "\\dfrac{1}{2}", 0.5],
      ["\\sin\\dfrac{\\pi}{6}", "\\dfrac{1}{2}", 0.5],
      ["\\sin\\dfrac{\\pi}{4}", "\\dfrac{\\sqrt{2}}{2}", Math.SQRT2 / 2],
      ["\\cos\\dfrac{\\pi}{6}", "\\dfrac{\\sqrt{3}}{2}", Math.sqrt(3) / 2],
      ["\\cos\\dfrac{2\\pi}{3}", "-\\dfrac{1}{2}", -0.5],
      ["\\cos \\pi", "-1", -1],
      ["\\sin\\dfrac{\\pi}{2}", "1", 1],
    ] as const);
    return { a: `$${a}$`, b: `$${b}$`, fa: () => v, fb: () => v };
  },
  (h) => {
    const [d, k, b] = parmi(h, [[30, 1, 6], [45, 1, 4], [60, 1, 3], [120, 2, 3], [135, 3, 4], [150, 5, 6]] as const);
    return { a: `$${d}^\\circ$ en radians`, b: `$\\dfrac{${k === 1 ? "" : k}\\pi}{${b}}$`, fa: () => d, fb: () => (180 * k) / b };
  },
  (h) => {
    const r = entre(h, 2, 9);
    const a = entre(h, 1, 4) * parmi(h, [-1, 1]);
    const b = entre(h, 1, 4) * parmi(h, [-1, 1]);
    return { a: `Centre du cercle $(x ${a < 0 ? "+" : "-"} ${Math.abs(a)})^2 + (y ${b < 0 ? "+" : "-"} ${Math.abs(b)})^2 = ${r * r}$`, b: `$\\Omega(${a}\\,;\\,${b})$`, fa: () => a * 10 + b, fb: () => a * 10 + b };
  },
  (h) => {
    const m1 = entre(h, 1, 5);
    const v = entre(h, 1, 9);
    return { a: `$E(X^2) = ${v + m1 * m1}$ et $E(X) = ${m1}$ : $V(X)$`, b: `$${v}$`, fa: () => v + m1 * m1 - m1 * m1, fb: () => v };
  },
];

const premiereTc: Generateur[] = [...choisir(premiere, [8, 9, 10]), ...choisir(seconde, [3, 4, 5, 6])];
const premiereStmg: Generateur[] = [...choisir(premiere, [0, 1, 7, 8, 9]), ...choisir(seconde, [3, 4, 6])];

const GENERATEURS: Record<NiveauJeu, Generateur[]> = {
  "6eme": autres.sixieme,
  "5eme": autres.cinquieme,
  "4eme": autres.quatrieme,
  "3eme": troisieme,
  seconde,
  premiere_spe: premiere,
  premiere_tc: premiereTc,
  premiere_stmg: premiereStmg,
  terminale: autres.terminale,
};

export const NB_PAIRES = 6;

export interface Carte {
  id: number;
  paire: number;
  texte: string;
}

/** Les paires d'une partie (faces toutes différentes) et les douze cartes mélangées. */
export function genererMemory(niveau: NiveauJeu, graine: number): { paires: Paire[]; cartes: Carte[] } {
  const h = hasard(graine * 4999 + 3);
  const gens = GENERATEURS[niveau];
  const faces = new Set<string>();
  const paires: Paire[] = [];
  let essais = 0;
  while (paires.length < NB_PAIRES && essais++ < 500) {
    const p = parmi(h, gens)(h);
    if (faces.has(p.a) || faces.has(p.b) || p.a === p.b) continue;
    faces.add(p.a);
    faces.add(p.b);
    paires.push(p);
  }
  const cartes = melanger(h, paires.flatMap((p, i) => [{ paire: i, texte: p.a }, { paire: i, texte: p.b }])).map((c, id) => ({ id, ...c }));
  return { paires, cartes };
}

/** Étoiles selon le nombre de coups (un coup = deux cartes retournées). */
export const etoiles = (coups: number): 1 | 2 | 3 => (coups <= NB_PAIRES + 3 ? 3 : coups <= NB_PAIRES * 2 + 2 ? 2 : 1);
