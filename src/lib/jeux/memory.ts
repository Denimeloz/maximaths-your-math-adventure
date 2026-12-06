// Memory des équivalences : retrouver les paires d'écritures qui valent la même chose.
import { entre, hasard, melanger, parmi, type Hasard } from "../exercices/commun.ts";
import { choisir, type NiveauJeu } from "./enquetes.ts";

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
];

const premiereTc: Generateur[] = [...choisir(premiere, [8, 9, 10]), ...choisir(seconde, [3, 4, 5, 6])];
const premiereStmg: Generateur[] = [...choisir(premiere, [0, 1, 7, 8, 9]), ...choisir(seconde, [3, 4, 6])];

const GENERATEURS: Record<NiveauJeu, Generateur[]> = { "3eme": troisieme, seconde, premiere_spe: premiere, premiere_tc: premiereTc, premiere_stmg: premiereStmg };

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
