// Calcul éclair : le plus de bonnes réponses possible en 60 secondes.
import { entre, hasard, melanger, parmi, type Hasard } from "../exercices/commun.ts";
import { choisir, type NiveauJeu } from "./enquetes.ts";
import * as autres from "./contenu-chrono.ts";

export const DUREE_CHRONO = 60;

export interface Calcul {
  /** Énoncé court, avec $...$ pour les formules. */
  enonce: string;
  reponse: number;
  /** La même opération écrite en JavaScript : sert aux tests pour recalculer la réponse autrement. */
  expr: string;
}

const m = (x: number) => (x < 0 ? `(${String(x).replace("-", "−")})` : String(x));

type Generateur = (h: Hasard) => Calcul;

const troisieme: Generateur[] = [
  (h) => { const a = entre(h, 6, 12), b = entre(h, 6, 12); return { enonce: `$${a} \\times ${b}$`, reponse: a * b, expr: `${a}*${b}` }; },
  (h) => { const a = entre(h, 11, 25); return { enonce: `$${a}^2$`, reponse: a * a, expr: `${a}**2` }; },
  (h) => { const a = entre(h, 3, 15); return { enonce: `$\\sqrt{${a * a}}$`, reponse: a, expr: `Math.sqrt(${a * a})` }; },
  (h) => { const p = parmi(h, [10, 20, 25, 50, 75]); const v = entre(h, 2, 20) * 4; return { enonce: `$${p}\\,\\%$ de $${v}$`, reponse: (p * v) / 100, expr: `${p}*${v}/100` }; },
  (h) => { const a = entre(h, -9, 9) || 4, b = entre(h, -9, 9) || -3; return { enonce: `$${m(a)} \\times ${m(b)}$`, reponse: a * b, expr: `(${a})*(${b})` }; },
  (h) => { const a = entre(h, -15, 15), b = entre(h, -15, 15); return { enonce: `$${a} - ${m(b)}$`, reponse: a - b, expr: `${a}-(${b})` }; },
  (h) => { const k = entre(h, 2, 9); return { enonce: `$2^{${k}}$`, reponse: 2 ** k, expr: `2**${k}` }; },
  (h) => { const d = parmi(h, [2, 3, 4, 5, 10]); const v = entre(h, 3, 12) * d; return { enonce: `$\\dfrac{1}{${d}}$ de $${v}$`, reponse: v / d, expr: `${v}/${d}` }; },
  (h) => { const a = entre(h, 3, 9), b = entre(h, 2, 9), c = entre(h, 2, 9); return { enonce: `$${a} + ${b} \\times ${c}$`, reponse: a + b * c, expr: `${a}+${b}*${c}` }; },
  (h) => { const a = entre(h, 2, 9), n = entre(h, 3, 9); return { enonce: `$${a}(${n} + ${a})$`, reponse: a * (n + a), expr: `${a}*(${n}+${a})` }; },
  (h) => { const [a, b] = parmi(h, [[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5], [3, 7], [5, 7], [4, 7], [7, 8]] as const); const k = entre(h, 2, 9); return { enonce: `PGCD de $${a * k}$ et $${b * k}$`, reponse: k, expr: `((a, b) => { while (b) { [a, b] = [b, a % b]; } return a; })(${a * k}, ${b * k})` }; },
  (h) => { const [a, b] = parmi(h, [[3, 4], [5, 12], [8, 15]] as const); const k = entre(h, 1, 4); return { enonce: `Hypoténuse d'un triangle rectangle de côtés $${a * k}$ et $${b * k}$`, reponse: Math.hypot(a * k, b * k), expr: `Math.hypot(${a * k}, ${b * k})` }; },
  (h) => { const a = entre(h, 2, 9); return { enonce: `Volume d'un cube d'arête $${a}$ cm`, reponse: a ** 3, expr: `${a}**3` }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, 3, 12); return { enonce: `Aire d'un triangle de base $${2 * a}$ et de hauteur $${b}$`, reponse: a * b, expr: `${2 * a}*${b}/2` }; },
  (h) => { const v = entre(h, 3, 12) * 10, t = parmi(h, [2, 3, 4, 5]); return { enonce: `$${v * t}$ km en $${t}$ h : vitesse en km/h`, reponse: v, expr: `${v * t}/${t}` }; },
  (h) => { const k = entre(h, 2, 9), a = entre(h, 2, 6); return { enonce: `$x = ${k}$ : $(x + ${a})^2$`, reponse: (k + a) ** 2, expr: `(${k}+${a})**2` }; },
  (h) => { const a = entre(h, 1, 4), b = parmi(h, [10, 15, 20, 30, 40, 45, 50]); return { enonce: `$${a}$ h $${b}$ min en minutes`, reponse: 60 * a + b, expr: `60*${a}+${b}` }; },
  (h) => { const a = entre(h, -4, 6), b = entre(h, -4, 6); return { enonce: `$10^{${a}} \\times 10^{${b}} = 10^{n}$ : $n$`, reponse: a + b, expr: `${a}+${b}` }; },
  (h) => { const k = entre(h, 2, 4), s = entre(h, 2, 7); return { enonce: `Agrandissement de rapport $${k}$ : aire de $${s}$ cm² devient (en cm²)`, reponse: s * k * k, expr: `${s}*${k}**2` }; },
  (h) => { const a = entre(h, -9, 5), b = entre(h, -9, 9); return { enonce: `Distance entre $${a}$ et $${b}$ sur une droite graduée`, reponse: Math.abs(a - b), expr: `Math.abs(${a}-(${b}))` }; },
];

const seconde: Generateur[] = [
  (h) => { const a = entre(h, 12, 25); return { enonce: `$${a}^2$`, reponse: a * a, expr: `${a}**2` }; },
  (h) => { const a = entre(h, -5, 5) || 2, b = entre(h, -9, 9), x = entre(h, -4, 6); return { enonce: `$f(x) = ${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}$ ; $f(${x})$`, reponse: a * x + b, expr: `${a}*(${x})+(${b})` }; },
  (h) => { const t = parmi(h, [10, 20, 25, 50]); const v = entre(h, 2, 20) * 20; return { enonce: `${v} augmenté de $${t}\\,\\%$`, reponse: (v * (100 + t)) / 100, expr: `${v}*(100+${t})/100` }; },
  (h) => { const a = entre(h, 3, 12), b = entre(h, 3, 12); return { enonce: `$${a}^2 + ${b}^2$`, reponse: a * a + b * b, expr: `${a}**2+${b}**2` }; },
  (h) => { const a = entre(h, 11, 20); return { enonce: `$\\sqrt{${a * a}}$`, reponse: a, expr: `Math.sqrt(${a * a})` }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, 2, 9), c = entre(h, 2, 9); return { enonce: `Moyenne de $${a * 3}$, $${b * 3}$ et $${c * 3}$`, reponse: a + b + c, expr: `(${a * 3}+${b * 3}+${c * 3})/3` }; },
  (h) => { const [n, d, r] = parmi(h, [[1, 2, 0.5], [3, 4, 0.75], [1, 4, 0.25], [3, 5, 0.6], [7, 10, 0.7], [1, 5, 0.2], [5, 8, 0.625]] as const); return { enonce: `$\\dfrac{${n}}{${d}}$ en décimal`, reponse: r, expr: `${n}/${d}` }; },
  (h) => { const a = entre(h, 2, 6), b = entre(h, 2, 5); return { enonce: `$${a}^3 - ${b}^2$`, reponse: a ** 3 - b * b, expr: `${a}**3-${b}**2` }; },
  (h) => { const a = entre(h, 2, 9), b = entre(h, 2, 5), pente = entre(h, -4, 5) || 2; return { enonce: `Pente de la droite par $(0\\,;\\,${a})$ et $(${b}\\,;\\,${a + b * pente})$`, reponse: pente, expr: `((${a + b * pente})-(${a}))/${b}` }; },
  (h) => { const a = entre(h, 3, 12), b = entre(h, 3, 12); return { enonce: `$(${a} + ${b})^2 - 2 \\times ${a} \\times ${b}$`, reponse: a * a + b * b, expr: `(${a}+${b})**2-2*${a}*${b}` }; },
  (h) => { const a = entre(h, -9, 9), b = entre(h, -9, 9); return { enonce: `Distance entre $${a}$ et $${b}$`, reponse: Math.abs(a - b), expr: `Math.abs(${a}-(${b}))` }; },
  (h) => { const [a, b] = parmi(h, [[3, 4], [5, 12], [6, 8]] as const); const k = entre(h, 1, 3); const sa = parmi(h, [-1, 1]), sb = parmi(h, [-1, 1]); return { enonce: `Norme de $\\vec{u}(${sa * a * k}\\,;\\,${sb * b * k})$`, reponse: Math.hypot(a * k, b * k), expr: `Math.hypot(${a * k}, ${b * k})` }; },
  (h) => { const [a, b, c, d] = [entre(h, -5, 5), entre(h, -5, 5), entre(h, -5, 5), entre(h, -5, 5)]; return { enonce: `Déterminant de $\\vec{u}(${a}\\,;\\,${b})$ et $\\vec{v}(${c}\\,;\\,${d})$`, reponse: a * d - c * b, expr: `(${a})*(${d})-(${c})*(${b})` }; },
  (h) => { const a = entre(h, -8, 4), b = a + 2 * entre(h, 1, 7); return { enonce: `Abscisse du milieu de $[AB]$ avec $x_A = ${a}$ et $x_B = ${b}$`, reponse: (a + b) / 2, expr: `(${a}+${b})/2` }; },
  (h) => { const k = entre(h, 2, 7), b = parmi(h, [2, 3, 5, 6, 7]); return { enonce: `$\\sqrt{${k * k * b}} = a\\sqrt{${b}}$ : $a$`, reponse: k, expr: `Math.sqrt(${k * k * b}/${b})` }; },
  (h) => { const a = entre(h, 2, 9), n = entre(h, 2, 7), p = entre(h, 2, 7); return { enonce: `$${a}^{${n}} \\times ${a}^{${p}} = ${a}^{k}$ : $k$`, reponse: n + p, expr: `${n}+${p}` }; },
  (h) => { const d = parmi(h, [2, 4, 5, 8, 10, 20, 25, 50]); return { enonce: `Inverse de $${d}$ en décimal`, reponse: 1 / d, expr: `1/${d}` }; },
  (h) => { const n = entre(h, 3, 9), k = entre(h, 2, 9); return { enonce: `Python : $s = 0$ puis $s = s + ${k}$ répété $${n}$ fois ; valeur de $s$`, reponse: n * k, expr: `${n}*${k}` }; },
  (h) => { const a = entre(h, -8, 2), b = a + entre(h, 3, 12); return { enonce: `Longueur de l'intervalle $[${a}\\,;\\,${b}]$`, reponse: b - a, expr: `${b}-(${a})` }; },
  (h) => { const a = entre(h, 2, 6), b = entre(h, 2, 6), k = parmi(h, [-3, -2, 2, 3]); return { enonce: `$\\vec{u}(${a}\\,;\\,${b})$ et $\\vec{v}(x\\,;\\,${k * b})$ colinéaires : $x$`, reponse: k * a, expr: `${k}*${a}` }; },
];

const premiere: Generateur[] = [
  (h) => { const a = entre(h, 1, 5), b = entre(h, -6, 6), n = entre(h, -3, 5); return { enonce: `$f(x) = ${a}x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x$ ; $f'(${n})$`, reponse: 2 * a * n + b, expr: `2*${a}*(${n})+(${b})` }; },
  (h) => { const a = entre(h, 1, 3), b = entre(h, -6, 6), c = entre(h, -4, 2); return { enonce: `Discriminant de $${a}x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x ${c < 0 ? "-" : "+"} ${Math.abs(c)}$`, reponse: b * b - 4 * a * c, expr: `(${b})**2-4*${a}*(${c})` }; },
  (h) => { const u0 = entre(h, -5, 9), r = entre(h, 2, 7), n = entre(h, 5, 15); return { enonce: `$u_0 = ${u0}$, $r = ${r}$ : $u_{${n}}$`, reponse: u0 + n * r, expr: `${u0}+${n}*${r}` }; },
  (h) => { const n = entre(h, 3, 6); return { enonce: `$${n}\\,!$`, reponse: [1, 1, 2, 6, 24, 120, 720][n], expr: `[1,1,2,6,24,120,720][${n}]` }; },
  (h) => { const n = entre(h, 4, 12); return { enonce: `Nombre de poignées de main entre $${n}$ personnes`, reponse: (n * (n - 1)) / 2, expr: `${n}*(${n}-1)/2` }; },
  (h) => { const n = entre(h, 8, 14); return { enonce: `$2^{${n}}$`, reponse: 2 ** n, expr: `2**${n}` }; },
  (h) => { const n = parmi(h, [20, 30, 40, 50]); const p = parmi(h, [0.1, 0.2, 0.25, 0.5]); return { enonce: `$E(X)$ pour $B(${n}\\,;\\,${String(p).replace(".", ",")})$`, reponse: n * p, expr: `${n}*${p}` }; },
  (h) => { const [a1, a2, b1, b2] = [entre(h, -4, 5), entre(h, -4, 5), entre(h, -4, 5), entre(h, -4, 5)]; return { enonce: `$\\vec{u}(${a1}\\,;\\,${a2}) \\cdot \\vec{v}(${b1}\\,;\\,${b2})$`, reponse: a1 * b1 + a2 * b2, expr: `(${a1})*(${b1})+(${a2})*(${b2})` }; },
  (h) => { const r1 = entre(h, -5, 5), r2 = entre(h, -5, 5); return { enonce: `Somme des racines de $x^2 ${-(r1 + r2) < 0 ? "-" : "+"} ${Math.abs(r1 + r2)}x ${r1 * r2 < 0 ? "-" : "+"} ${Math.abs(r1 * r2)}$`, reponse: r1 + r2, expr: `${r1}+${r2}` }; },
  (h) => { const q = parmi(h, [2, 3]); const n = entre(h, 3, 6); return { enonce: `$v_0 = 1$, $q = ${q}$ : $v_{${n}}$`, reponse: q ** n, expr: `${q}**${n}` }; },
  (h) => { const a = entre(h, -4, 6), b = entre(h, -4, 6); return { enonce: `$\\mathrm{e}^{${a}} \\times \\mathrm{e}^{${b}} = \\mathrm{e}^{n}$ : $n$`, reponse: a + b, expr: `${a}+${b}` }; },
  (h) => { const [k, b] = parmi(h, [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [3, 2]] as const); return { enonce: `$\\dfrac{${k === 1 ? "" : k}\\pi}{${b}}$ radians en degrés`, reponse: (180 * k) / b, expr: `180*${k}/${b}` }; },
  (h) => { const a = entre(h, 1, 6), b = entre(h, 1, 6); return { enonce: `$X$ vaut $${4 * a}$ avec la probabilité $0{,}25$ et $${4 * b}$ avec la probabilité $0{,}75$ : $E(X)$`, reponse: a + 3 * b, expr: `${4 * a}*0.25+${4 * b}*0.75` }; },
  (h) => { const n = entre(h, 5, 10); return { enonce: `$\\dbinom{${n}}{3}$`, reponse: (n * (n - 1) * (n - 2)) / 6, expr: `${n}*(${n}-1)*(${n}-2)/6` }; },
  (h) => { const r = entre(h, 2, 9); return { enonce: `Rayon du cercle d'équation $(x - 1)^2 + (y + 2)^2 = ${r * r}$`, reponse: r, expr: `Math.sqrt(${r * r})` }; },
  (h) => { const [a, b] = parmi(h, [[3, 4], [5, 12], [6, 8]] as const); const k = entre(h, 1, 3); return { enonce: `Norme d'un vecteur normal à la droite $${a * k}x + ${b * k}y - 7 = 0$`, reponse: Math.hypot(a * k, b * k), expr: `Math.hypot(${a * k}, ${b * k})` }; },
  (h) => { const m1 = entre(h, 1, 5), v = entre(h, 1, 9); return { enonce: `$E(X^2) = ${v + m1 * m1}$ et $E(X) = ${m1}$ : $V(X)$`, reponse: v, expr: `${v + m1 * m1}-${m1}**2` }; },
  (h) => { const n = entre(h, -4, 5); return { enonce: `$f(x) = x^3$ ; $f'(${n})$`, reponse: 3 * n * n, expr: `3*(${n})**2` }; },
  (h) => { const a = entre(h, -5, 6); return { enonce: `$f(x) = (x + ${a})\\mathrm{e}^{x}$ ; $f'(0)$`, reponse: a + 1, expr: `${a}+1` }; },
];

const premiereTc: Generateur[] = [...choisir(premiere, [2, 4, 5, 9]), ...choisir(seconde, [1, 2, 5, 6, 8])];
const premiereStmg: Generateur[] = [...choisir(premiere, [0, 1, 2, 4, 5, 8, 9]), ...choisir(seconde, [2, 5])];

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

/** La suite de calculs d'une partie : assez longue pour ne jamais s'arrêter avant la fin du temps, sans répétition. */
export function genererCalculs(niveau: NiveauJeu, graine: number, n = 80): Calcul[] {
  const h = hasard(graine * 6151 + 5);
  const gens = GENERATEURS[niveau];
  const vus = new Set<string>();
  const liste: Calcul[] = [];
  let essais = 0;
  while (liste.length < n && essais++ < n * 40) {
    // on alterne les types pour que la partie reste variée
    const g = melanger(h, gens)[0];
    const c = g(h);
    if (vus.has(c.enonce)) continue;
    vus.add(c.enonce);
    liste.push(c);
  }
  return liste;
}
