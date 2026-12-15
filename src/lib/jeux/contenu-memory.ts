// Memory : les paires de 6ème, 5ème, 4ème et terminale. Les deux faces d'une paire valent la même chose (les tests le vérifient).
import { entre, parmi, type Hasard } from "../exercices/commun.ts";
import type { Paire } from "./memory.ts";

export type GenerateurPaire = (h: Hasard) => Paire;

const frac = (n: number, d: number) => `$\\dfrac{${n}}{${d}}$`;
const virgule = (v: number) => String(v).replace(".", "{,}");
const pm = (c: number) => (c < 0 ? `- ${Math.abs(c)}` : `+ ${c}`);
const FRACTIONS: (readonly [number, number])[] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [7, 10], [1, 20], [3, 20], [1, 8], [5, 8]];

export const sixieme: GenerateurPaire[] = [
  (h) => { const [n, d] = parmi(h, FRACTIONS); return { a: frac(n, d), b: `$${virgule(n / d)}$`, fa: () => n / d, fb: () => n / d }; },
  (h) => { const a = entre(h, 4, 12), b = entre(h, 4, 12); return { a: `$${a} \\times ${b}$`, b: `$${a * b}$`, fa: () => a * b, fb: () => a * b }; },
  (h) => { const b = entre(h, 3, 9), q = entre(h, 4, 12); return { a: `$${b * q} \\div ${b}$`, b: `$${q}$`, fa: () => q, fb: () => q }; },
  (h) => { const k = entre(h, 12, 49); return { a: `Double de $${k}$`, b: `$${2 * k}$`, fa: () => 2 * k, fb: () => 2 * k }; },
  (h) => { const a = entre(h, 1, 4), b = parmi(h, [10, 15, 20, 30, 45]); return { a: `$${a}$ h $${b}$ min`, b: `$${60 * a + b}$ min`, fa: () => 60 * a + b, fb: () => 60 * a + b }; },
  (h) => { const a = entre(h, 12, 99), k = parmi(h, [10, 100]); return { a: `$${virgule(a / 10)} \\times ${k}$`, b: `$${(a * k) / 10}$`, fa: () => (a * k) / 10, fb: () => (a * k) / 10 }; },
  (h) => { const c = entre(h, 3, 25); return { a: `Périmètre d'un carré de côté $${c}$ cm`, b: `$${4 * c}$ cm`, fa: () => 4 * c, fb: () => 4 * c }; },
  (h) => { const a = entre(h, 2, 40); return { a: `$${a}$ cm`, b: `$${10 * a}$ mm`, fa: () => 10 * a, fb: () => 10 * a }; },
  (h) => { const a = entre(h, 2, 9); return { a: `$${a}$ kg`, b: `$${1000 * a}$ g`, fa: () => 1000 * a, fb: () => 1000 * a }; },
  (h) => { const [n, d] = parmi(h, [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]] as const); const k = entre(h, 2, 6); return { a: frac(n, d), b: frac(n * k, d * k), fa: () => n / d, fb: () => (n * k) / (d * k) }; },
  (h) => { const [p, n, d] = parmi(h, [[50, 1, 2], [25, 1, 4], [75, 3, 4], [10, 1, 10], [20, 1, 5], [40, 2, 5]] as const); return { a: `$${p}\\,\\%$`, b: frac(n, d), fa: () => p / 100, fb: () => n / d }; },
  (h) => { const a = entre(h, 2, 9); return { a: `$${a}$ L`, b: `$${100 * a}$ cL`, fa: () => 100 * a, fb: () => 100 * a }; },
];

export const cinquieme: GenerateurPaire[] = [
  (h) => { const a = entre(h, -12, 12), b = entre(h, -12, 12); return { a: `$${a} + (${b})$`, b: `$${a + b}$`, fa: () => a + b, fb: () => a + b }; },
  (h) => { const a = entre(h, -12, 12), b = entre(h, -12, 12); return { a: `$${a} - (${b})$`, b: `$${a - b}$`, fa: () => a - b, fb: () => a - b }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, 2, 9); return { a: `$(-${a}) \\times ${b}$`, b: `$-${a * b}$`, fa: () => -a * b, fb: () => -a * b }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, 2, 9); return { a: `$${a}x + ${b}x$`, b: `$${a + b}x$`, fa: (x) => a * x + b * x, fb: (x) => (a + b) * x }; },
  (h) => { const k = entre(h, 2, 9), a = entre(h, 2, 9); return { a: `$${k}(x + ${a})$`, b: `$${k}x + ${k * a}$`, fa: (x) => k * (x + a), fb: (x) => k * x + k * a }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, 2, 6), c = entre(h, 2, 6); return { a: `$${a} + ${b} \\times ${c}$`, b: `$${a + b * c}$`, fa: () => a + b * c, fb: () => a + b * c }; },
  (h) => { const x = entre(h, 2, 12), a = entre(h, 2, 12); return { a: `$x + ${a} = ${x + a}$`, b: `$x = ${x}$`, fa: () => x, fb: () => x }; },
  (h) => { const [p, n, d] = parmi(h, [[50, 1, 2], [25, 1, 4], [75, 3, 4], [10, 1, 10], [20, 1, 5], [40, 2, 5]] as const); return { a: `$${p}\\,\\%$ de $${20 * d}$`, b: `$${(n * 20 * d) / d}$`, fa: () => (p * 20 * d) / 100, fb: () => (n * 20 * d) / d }; },
  (h) => { const a = entre(h, 30, 80), b = entre(h, 30, 80); return { a: `Triangle : angles de $${a}^\\circ$ et $${b}^\\circ$, troisième angle`, b: `$${180 - a - b}^\\circ$`, fa: () => 180 - a - b, fb: () => 180 - a - b }; },
  (h) => { const b = entre(h, 4, 20), hh = entre(h, 3, 12); return { a: `Aire d'un triangle de base $${2 * b}$ et de hauteur $${hh}$`, b: `$${b * hh}$`, fa: () => (2 * b * hh) / 2, fb: () => b * hh }; },
  (h) => { const [n, d] = parmi(h, FRACTIONS); return { a: frac(n, d), b: `$${(n / d) * 100}\\,\\%$`, fa: () => n / d, fb: () => ((n / d) * 100) / 100 }; },
  (h) => { const a = entre(h, 2, 9); return { a: `Opposé de $${a}$`, b: `$-${a}$`, fa: () => -a, fb: () => -a }; },
];

export const quatrieme: GenerateurPaire[] = [
  (h) => { const a = entre(h, 2, 9), m = entre(h, 2, 6), n = entre(h, 2, 6); return { a: `$${a}^{${m}} \\times ${a}^{${n}}$`, b: `$${a}^{${m + n}}$`, fa: () => a ** (m + n), fb: () => a ** (m + n) }; },
  (h) => { const n = entre(h, 2, 5); return { a: `$10^{-${n}}$`, b: `$0{,}${"0".repeat(n - 1)}1$`, fa: () => 10 ** -n, fb: () => 10 ** -n }; },
  (h) => { const a = entre(h, 1, 9), b = entre(h, 1, 9); return { a: `$(x + ${a})(x + ${b})$`, b: `$x^2 + ${a + b}x + ${a * b}$`, fa: (x) => (x + a) * (x + b), fb: (x) => x * x + (a + b) * x + a * b }; },
  (h) => { const a = entre(h, 2, 9); return { a: `$x^2 - ${a * a}$`, b: `$(x - ${a})(x + ${a})$`, fa: (x) => x * x - a * a, fb: (x) => (x - a) * (x + a) }; },
  (h) => { const [a, b, c] = parmi(h, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]); return { a: `Hypoténuse d'un triangle rectangle de côtés $${a}$ et $${b}$`, b: `$${c}$`, fa: () => Math.sqrt(a * a + b * b), fb: () => c }; },
  (h) => { const k = entre(h, 2, 12); return { a: `$\\sqrt{${k * k}}$`, b: `$${k}$`, fa: () => k, fb: () => k }; },
  (h) => { const a = entre(h, 2, 9), x = entre(h, 2, 9), b = entre(h, 1, 9); return { a: `$${a}x + ${b} = ${a * x + b}$`, b: `$x = ${x}$`, fa: () => x, fb: () => x }; },
  (h) => { const k = entre(h, 2, 9), a = entre(h, 2, 9); return { a: `$${k}(x - ${a})$`, b: `$${k}x - ${k * a}$`, fa: (x) => k * (x - a), fb: (x) => k * x - k * a }; },
  (h) => { const a = entre(h, 2, 9); return { a: `$(-${a})^2$`, b: `$${a * a}$`, fa: () => a * a, fb: () => a * a }; },
  (h) => { const a = entre(h, 2, 9); return { a: `$-${a}^2$`, b: `$-${a * a}$`, fa: () => -(a * a), fb: () => -(a * a) }; },
  (h) => { const [n, d] = parmi(h, [[2, 3], [3, 4], [3, 5], [5, 6], [2, 5]] as const); const k = entre(h, 2, 9); return { a: `$\\dfrac{${n}}{${d}} \\times ${d * k}$`, b: `$${n * k}$`, fa: () => (n / d) * d * k, fb: () => n * k }; },
  (h) => { const v = entre(h, 3, 12) * 10, t = parmi(h, [2, 3, 4, 5]); return { a: `$${v * t}$ km en $${t}$ h`, b: `$${v}$ km/h`, fa: () => (v * t) / t, fb: () => v }; },
];

export const terminale: GenerateurPaire[] = [
  (h) => { const k = entre(h, -5, 8); return { a: `$\\ln\\left(\\mathrm{e}^{${k}}\\right)$`, b: `$${k}$`, fa: () => k, fb: () => k }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, 2, 9); return { a: `$\\ln ${a} + \\ln ${b}$`, b: `$\\ln ${a * b}$`, fa: () => Math.log(a) + Math.log(b), fb: () => Math.log(a * b) }; },
  (h) => { const a = entre(h, 2, 6), b = entre(h, 1, 5); return { a: `$f(x) = \\mathrm{e}^{${a}x + ${b}}$`, b: `$f'(x) = ${a}\\mathrm{e}^{${a}x + ${b}}$`, fa: (x) => Math.exp(a * x + b), fb: (x) => a * Math.exp(a * x + b), derivee: true }; },
  (h) => { const a = entre(h, 2, 5), b = entre(h, -3, 4); return { a: `$f(x) = (${a}x ${pm(b)})^3$`, b: `$f'(x) = ${3 * a}(${a}x ${pm(b)})^2$`, fa: (x) => (a * x + b) ** 3, fb: (x) => 3 * a * (a * x + b) ** 2, derivee: true }; },
  () => ({ a: "$f(x) = \\ln(2x)$", b: "$f'(x) = \\dfrac{1}{x}$", fa: (x) => Math.log(2 * x), fb: (x) => 1 / x, derivee: true }),
  (h) => { const k = parmi(h, [3, 6, 9, 12]); return { a: `$F(x) = ${k / 3}x^3$`, b: `$F'(x) = ${k}x^2$`, fa: (x) => (k / 3) * x ** 3, fb: (x) => k * x * x, derivee: true }; },
  (h) => { const a = entre(h, 2, 6); return { a: `$\\displaystyle\\int_{0}^{${a}} 2x \\, \\mathrm{d}x$`, b: `$${a * a}$`, fa: () => a * a, fb: () => a * a }; },
  (h) => { const n = entre(h, 4, 9); return { a: `$\\dbinom{${n}}{2}$`, b: `$${(n * (n - 1)) / 2}$`, fa: () => (n * (n - 1)) / 2, fb: () => (n * (n - 1)) / 2 }; },
  (h) => { const n = parmi(h, [20, 30, 40, 50]), p = parmi(h, [0.1, 0.2, 0.25, 0.5]); return { a: `$E(X)$ pour $\\mathcal{B}(${n}\\,;\\,${virgule(p)})$`, b: `$${virgule(n * p)}$`, fa: () => n * p, fb: () => n * p }; },
  (h) => { const q = parmi(h, [2, 3]), n = entre(h, 3, 6); return { a: `$1 + ${q} + \\dots + ${q}^{${n}}$`, b: `$${(q ** (n + 1) - 1) / (q - 1)}$`, fa: () => (q ** (n + 1) - 1) / (q - 1), fb: () => (q ** (n + 1) - 1) / (q - 1) }; },
  (h) => { const [a, b, c, d] = parmi(h, [[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [1, 4, 8, 9]] as const); return { a: `Norme de $\\vec{u}(${a}\\,;\\,${b}\\,;\\,${c})$`, b: `$${d}$`, fa: () => Math.sqrt(a * a + b * b + c * c), fb: () => d }; },
  (h) => { const c = entre(h, 2, 5), k = entre(h, 1, 6); return { a: `$\\displaystyle\\lim_{n \\to +\\infty} \\dfrac{${c * k}n + 1}{${c}n + 2}$`, b: `$${k}$`, fa: () => (c * k) / c, fb: () => k }; },
];
