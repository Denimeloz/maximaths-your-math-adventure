// Calcul éclair : les calculs de 6ème, 5ème, 4ème et terminale (chaque `expr` refait le calcul pour les tests).
import { entre, parmi, type Hasard } from "../exercices/commun.ts";
import type { Calcul } from "./chrono.ts";

export type GenerateurCalcul = (h: Hasard) => Calcul;

/** Un nombre relatif entre parenthèses s'il est négatif. */
const m = (x: number) => (x < 0 ? `(${String(x).replace("-", "−")})` : String(x));
/** Un décimal à une décimale, écrit avec la virgule, à partir d'un nombre de dixièmes. */
const dixiemes = (d: number) => String(d / 10).replace(".", "{,}");
const nonNul = (h: Hasard, a: number, b: number) => {
  for (;;) {
    const v = entre(h, a, b);
    if (v !== 0) return v;
  }
};

export const sixieme: GenerateurCalcul[] = [
  (h) => { const a = entre(h, 6, 12), b = entre(h, 6, 12); return { enonce: `$${a} \\times ${b}$`, reponse: a * b, expr: `${a}*${b}` }; },
  (h) => { const a = entre(h, 100, 899), b = entre(h, 100, 99 + 100); return { enonce: `$${a} + ${b}$`, reponse: a + b, expr: `${a}+${b}` }; },
  (h) => { const b = entre(h, 100, 499), a = b + entre(h, 100, 450); return { enonce: `$${a} - ${b}$`, reponse: a - b, expr: `${a}-${b}` }; },
  (h) => { const b = entre(h, 3, 9), q = entre(h, 4, 12); return { enonce: `$${b * q} \\div ${b}$`, reponse: q, expr: `${b * q}/${b}` }; },
  (h) => { const k = entre(h, 13, 99); return { enonce: `Double de $${k}$`, reponse: 2 * k, expr: `2*${k}` }; },
  (h) => { const k = entre(h, 12, 60); return { enonce: `Moitié de $${2 * k}$`, reponse: k, expr: `${2 * k}/2` }; },
  (h) => { const a = entre(h, 11, 89), b = entre(h, 11, 89); return { enonce: `$${dixiemes(a)} + ${dixiemes(b)}$`, reponse: (a + b) / 10, expr: `(${a}+${b})/10` }; },
  (h) => { const a = entre(h, 12, 99), k = parmi(h, [10, 100]); return { enonce: `$${dixiemes(a)} \\times ${k}$`, reponse: a * (k / 10), expr: `${a}/10*${k}` }; },
  (h) => { const [n, d] = parmi(h, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 10]] as const); const k = entre(h, 2, 12) * d; return { enonce: `$\\dfrac{${n}}{${d}}$ de $${k}$`, reponse: (n * k) / d, expr: `${n}*${k}/${d}` }; },
  (h) => { const c = entre(h, 3, 25); return { enonce: `Périmètre d'un carré de côté $${c}$ cm`, reponse: 4 * c, expr: `4*${c}` }; },
  (h) => { const a = entre(h, 3, 15), b = entre(h, 3, 15); return { enonce: `Aire d'un rectangle de $${a}$ cm sur $${b}$ cm`, reponse: a * b, expr: `${a}*${b}` }; },
  (h) => { const a = entre(h, 3, 12), n = entre(h, 20, 90); return { enonce: `Plus petit multiple de $${a}$ strictement supérieur à $${n}$`, reponse: (Math.floor(n / a) + 1) * a, expr: `(Math.floor(${n}/${a})+1)*${a}` }; },
  (h) => { const a = entre(h, 1, 5), b = parmi(h, [10, 15, 20, 30, 40, 45, 50]); return { enonce: `$${a}$ h $${b}$ min en minutes`, reponse: 60 * a + b, expr: `60*${a}+${b}` }; },
  (h) => { const a = entre(h, 30, 80), b = entre(h, 30, 80); return { enonce: `Un triangle a deux angles de $${a}^\\circ$ et $${b}^\\circ$ : le troisième`, reponse: 180 - a - b, expr: `180-${a}-${b}` }; },
];

export const cinquieme: GenerateurCalcul[] = [
  (h) => { const a = entre(h, -15, 15), b = entre(h, -15, 15); return { enonce: `$${a} + ${m(b)}$`, reponse: a + b, expr: `${a}+(${b})` }; },
  (h) => { const a = entre(h, -15, 15), b = entre(h, -15, 15); return { enonce: `$${a} - ${m(b)}$`, reponse: a - b, expr: `${a}-(${b})` }; },
  (h) => { const a = nonNul(h, -9, 9), b = nonNul(h, -9, 9); return { enonce: `$${m(a)} \\times ${m(b)}$`, reponse: a * b, expr: `(${a})*(${b})` }; },
  (h) => { const b = nonNul(h, -9, 9), q = nonNul(h, -9, 9); return { enonce: `$${m(b * q)} \\div ${m(b)}$`, reponse: q, expr: `(${b * q})/(${b})` }; },
  (h) => { const a = entre(h, 3, 9), b = entre(h, 2, 9), c = entre(h, 2, 9); return { enonce: `$${a} + ${b} \\times ${c}$`, reponse: a + b * c, expr: `${a}+${b}*${c}` }; },
  (h) => { const a = entre(h, 2, 5), b = entre(h, 1, 9), x = entre(h, -4, 6); return { enonce: `$${a}x + ${b}$ pour $x = ${x}$`, reponse: a * x + b, expr: `${a}*(${x})+${b}` }; },
  (h) => { const b = parmi(h, [3, 4, 5, 6, 8]), k = entre(h, 1, 6), c = entre(h, 1, b - 1); return { enonce: `$\\dfrac{${k * b - c}}{${b}} + \\dfrac{${c}}{${b}}$`, reponse: k, expr: `(${k * b - c}+${c})/${b}` }; },
  (h) => { const p = parmi(h, [1.5, 2, 2.5, 3, 4.5]), a = entre(h, 2, 5), b = entre(h, 6, 12); return { enonce: `$${a}$ cahiers coûtent $${String(a * p).replace(".", "{,}")}$ € : le prix de $${b}$ cahiers`, reponse: b * p, expr: `${b}*${p}` }; },
  (h) => { const a = entre(h, 2, 12) * 3; const b = entre(h, 2, 12) * 3; const c = entre(h, 2, 12) * 3; return { enonce: `Moyenne de $${a}$, $${b}$ et $${c}$`, reponse: (a + b + c) / 3, expr: `(${a}+${b}+${c})/3` }; },
  (h) => { const b = entre(h, 4, 20), hh = entre(h, 3, 12); return { enonce: `Aire d'un triangle de base $${2 * b}$ cm et de hauteur $${hh}$ cm`, reponse: b * hh, expr: `${2 * b}*${hh}/2` }; },
  (h) => { const a = entre(h, 20, 80); return { enonce: `Triangle isocèle dont les angles à la base mesurent $${a}^\\circ$ : l'angle au sommet`, reponse: 180 - 2 * a, expr: `180-2*${a}` }; },
  (h) => { const a = entre(h, 12, 25); return { enonce: `$${a}^2$`, reponse: a * a, expr: `${a}**2` }; },
];

const PIEDS: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]];

export const quatrieme: GenerateurCalcul[] = [
  (h) => { const a = entre(h, 2, 12); return { enonce: `$${a}^2$`, reponse: a * a, expr: `${a}**2` }; },
  (h) => { const k = entre(h, 2, 9); return { enonce: `$2^{${k}}$`, reponse: 2 ** k, expr: `2**${k}` }; },
  (h) => { const a = entre(h, 2, 9); return { enonce: `$(-${a})^2$`, reponse: a * a, expr: `(-${a})**2` }; },
  (h) => { const n = entre(h, 2, 4); return { enonce: `$10^{-${n}}$`, reponse: 10 ** -n, expr: `10**-${n}` }; },
  (h) => { const [a, b, c] = parmi(h, PIEDS); const k = entre(h, 1, 3); return { enonce: `Hypoténuse d'un triangle rectangle de côtés $${a * k}$ et $${b * k}$`, reponse: c * k, expr: `Math.sqrt(${(a * k) ** 2}+${(b * k) ** 2})` }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, -20, 30), x = entre(h, -5, 8); return { enonce: `$x = ${x}$ : $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}$`, reponse: a * x + b, expr: `${a}*(${x})+(${b})` }; },
  (h) => { const x = entre(h, -8, 12), a = entre(h, 2, 15); return { enonce: `Résous $x + ${a} = ${x + a}$ : $x$`, reponse: x, expr: `${x + a}-${a}` }; },
  (h) => { const a = entre(h, 2, 9), x = entre(h, -9, 9) || 5; return { enonce: `Résous $${a}x = ${a * x}$ : $x$`, reponse: x, expr: `${a * x}/${a}` }; },
  (h) => { const k = entre(h, 2, 9), a = entre(h, 2, 9), b = entre(h, 2, 9); return { enonce: `$${k}(${a} + ${b})$`, reponse: k * (a + b), expr: `${k}*(${a}+${b})` }; },
  (h) => { const k = entre(h, 2, 12); return { enonce: `$\\sqrt{${k * k}}$`, reponse: k, expr: `Math.sqrt(${k * k})` }; },
  (h) => { const [n, d] = parmi(h, [[2, 3], [3, 4], [3, 5], [5, 6], [2, 5], [4, 7]] as const); const k = entre(h, 2, 9); return { enonce: `$\\dfrac{${n}}{${d}} \\times ${d * k}$`, reponse: n * k, expr: `${n}/${d}*${d * k}` }; },
  (h) => { const v = entre(h, 3, 12) * 10, t = parmi(h, [2, 3, 4, 5]); return { enonce: `$${v * t}$ km en $${t}$ h : vitesse en km/h`, reponse: v, expr: `${v * t}/${t}` }; },
  (h) => { const xs = Array.from({ length: 5 }, () => entre(h, 2, 30)); return { enonce: `Médiane de $${xs.join("\\,;\\,")}$`, reponse: [...xs].sort((a, b) => a - b)[2], expr: `[${xs.join(",")}].sort((a, b) => a - b)[2]` }; },
  (h) => { const a = entre(h, 3, 8), b = entre(h, 3, 8), c = entre(h, 2, 6); return { enonce: `Volume d'un pavé de $${a}$ cm, $${b}$ cm et $${c}$ cm`, reponse: a * b * c, expr: `${a}*${b}*${c}` }; },
];

const TRIPLES_3D: [number, number, number, number][] = [[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [1, 4, 8, 9], [4, 4, 7, 9]];

export const terminale: GenerateurCalcul[] = [
  (h) => { const k = entre(h, -6, 9); return { enonce: `$\\ln\\left(\\mathrm{e}^{${k}}\\right)$`, reponse: k, expr: `${k}` }; },
  (h) => { const a = entre(h, -4, 6), b = entre(h, -4, 6); return { enonce: `$\\ln\\left(\\mathrm{e}^{${a}} \\times \\mathrm{e}^{${b}}\\right)$`, reponse: a + b, expr: `${a}+(${b})` }; },
  (h) => { const c = entre(h, 2, 5), k = entre(h, 1, 6); return { enonce: `$\\displaystyle\\lim_{n \\to +\\infty} \\dfrac{${c * k}n + 3}{${c}n - 1}$`, reponse: k, expr: `${c * k}/${c}` }; },
  (h) => { const a = entre(h, 2, 6), c = entre(h, -2, 3), b = entre(h, 1, 4) * parmi(h, [-1, 1]); return { enonce: `$f(x) = (${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)})^2$ ; $f'(${c})$`, reponse: 2 * a * (a * c + b), expr: `2*${a}*(${a}*(${c})+(${b}))` }; },
  (h) => { const a = parmi(h, [2, 4, 5, 10]); return { enonce: `$f(x) = \\ln(x)$ ; $f'(${a})$`, reponse: 1 / a, expr: `1/${a}` }; },
  (h) => { const a = nonNul(h, -5, 6); return { enonce: `$f(x) = \\mathrm{e}^{${a}x}$ ; $f'(0)$`, reponse: a, expr: `${a}` }; },
  (h) => { const b = entre(h, 2, 6); return { enonce: `$\\displaystyle\\int_{0}^{${b}} 2x \\, \\mathrm{d}x$`, reponse: b * b, expr: `${b}**2` }; },
  (h) => { const k = entre(h, 2, 8), b = entre(h, 2, 6); return { enonce: `$\\displaystyle\\int_{0}^{${b}} ${k} \\, \\mathrm{d}x$`, reponse: k * b, expr: `${k}*${b}` }; },
  (h) => { const n = entre(h, 4, 10); return { enonce: `$\\dbinom{${n}}{2}$`, reponse: (n * (n - 1)) / 2, expr: `${n}*(${n}-1)/2` }; },
  (h) => { const n = parmi(h, [20, 30, 40, 50]), p = parmi(h, [0.1, 0.2, 0.25, 0.5]); return { enonce: `$E(X)$ pour $\\mathcal{B}(${n}\\,;\\,${String(p).replace(".", "{,}")})$`, reponse: n * p, expr: `${n}*${p}` }; },
  (h) => { const [a, b, c, d] = parmi(h, TRIPLES_3D); const sa = parmi(h, [-1, 1]); return { enonce: `Norme de $\\vec{u}(${sa * a}\\,;\\,${b}\\,;\\,${c})$ dans l'espace`, reponse: d, expr: `Math.sqrt(${a * a + b * b + c * c})` }; },
  (h) => { const n = entre(h, 4, 7), k = entre(h, 2, 3); const A = (() => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; })(); return { enonce: `Nombre d'arrangements de $${k}$ éléments parmi $${n}$`, reponse: A, expr: `${Array.from({ length: k }, (_, i) => n - i).join("*")}` }; },
  (h) => { const q = parmi(h, [2, 3]), n = entre(h, 3, 6); return { enonce: `$1 + ${q} + ${q}^2 + \\dots + ${q}^{${n}}$`, reponse: (q ** (n + 1) - 1) / (q - 1), expr: `(${q}**${n + 1}-1)/(${q}-1)` }; },
];
