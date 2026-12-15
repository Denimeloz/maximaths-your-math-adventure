// node --test tests/exercices/
// Vérification indépendante des chapitres ajoutés en première spé : on relit l'énoncé,
// on refait le calcul d'une autre façon, et on compare avec la réponse annoncée.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPITRES, genererSerieChapitre } from "../../src/lib/exercices/catalogue.ts";
import type { Question } from "../../src/lib/exercices/commun.ts";

const NOUVEAUX = ["exponentielle", "trigonometrie", "variables-aleatoires", "geometrie-reperee"];

const PAR_TYPE = new Map<string, Question[]>();
for (const id of NOUVEAUX) {
  const c = CHAPITRES.find((x) => x.id === id);
  assert.ok(c, `chapitre ${id} absent du catalogue`);
  for (const e of c.exercices.filter((e) => e.id !== "melange"))
    for (let g = 1; g <= 40; g++)
      for (const q of genererSerieChapitre(c, e.id, g)) {
        if (!PAR_TYPE.has(q.type)) PAR_TYPE.set(q.type, []);
        PAR_TYPE.get(q.type)!.push(q);
      }
}
const qs = (type: string) => {
  const l = PAR_TYPE.get(type);
  assert.ok(l && l.length > 20, `type ${type} introuvable`);
  return l;
};

// ---------------------------------------------------------------- outils de relecture

/** LaTeX simple -> fonction de x. Petit analyseur : on ne passe pas par eval (le moins unaire et les puissances s'y gênent). */
function tex(source: string): (x?: number) => number {
  const t = source.replace(/\\left|\\right|\\,|\\leqslant|\\geqslant/g, "").replace(/\{,\}/g, ".").replace(/\\mathrm\{e\}/g, "e").replace(/\s+/g, "");
  const jetons = [...t.matchAll(/\\dfrac|\\sqrt|\\cos|\\sin|\\pi|\\times|\d+(?:\.\d+)?|[a-z]|[-+()^{}|*]/g)].map((m) => m[0]);
  assert.equal(jetons.join("").length >= 0, true);
  let p = 0;
  type F = (x: number) => number;
  const debutAtome = (j: string | undefined) => j !== undefined && (/^(\d|[a-z]|\()/.test(j) || ["\\dfrac", "\\sqrt", "\\cos", "\\sin", "\\pi"].includes(j));
  function expr(): F {
    let g = terme();
    while (jetons[p] === "+" || jetons[p] === "-") {
      const op = jetons[p++];
      const d = terme();
      const c = g;
      g = op === "+" ? (x) => c(x) + d(x) : (x) => c(x) - d(x);
    }
    return g;
  }
  function terme(): F {
    let g = unaire();
    while (jetons[p] === "*" || jetons[p] === "\\times" || debutAtome(jetons[p])) {
      if (jetons[p] === "*" || jetons[p] === "\\times") p++;
      const d = unaire();
      const c = g;
      g = (x) => c(x) * d(x);
    }
    return g;
  }
  function unaire(): F {
    if (jetons[p] === "-") {
      p++;
      const g = unaire();
      return (x) => -g(x);
    }
    return puissance();
  }
  function puissance(): F {
    const b = atome();
    if (jetons[p] !== "^") return b;
    p++;
    let e: F;
    if (jetons[p] === "{") {
      p++;
      e = expr();
      p++;
    } else e = atome();
    return (x) => b(x) ** e(x);
  }
  function groupe(): F {
    assert.equal(jetons[p], "{", `accolade attendue dans ${source}`);
    p++;
    const g = expr();
    p++;
    return g;
  }
  function atome(): F {
    const j = jetons[p++];
    if (/^\d/.test(j)) return () => Number(j);
    if (j === "x") return (x) => x;
    if (j === "e") return () => Math.E;
    if (j === "\\pi") return () => Math.PI;
    if (j === "(") {
      const g = expr();
      p++;
      return g;
    }
    if (j === "|") {
      const g = expr();
      p++;
      return (x) => Math.abs(g(x));
    }
    if (j === "\\dfrac") {
      const a = groupe();
      const b = groupe();
      return (x) => a(x) / b(x);
    }
    if (j === "\\sqrt") {
      const a = groupe();
      return (x) => Math.sqrt(a(x));
    }
    if (j === "\\cos" || j === "\\sin") {
      const a = atome();
      return j === "\\cos" ? (x) => Math.cos(a(x)) : (x) => Math.sin(a(x));
    }
    throw new Error(`jeton inattendu « ${j} » dans ${source}`);
  }
  const f = expr();
  assert.equal(p, jetons.length, `expression mal lue : ${source}`);
  return (x = 0) => f(x);
}
const val = (s: string) => tex(s)();
const dollars = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const proche = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const v = (q: Question) => (q.reponse as { v: number }).v;
const pointDe = (q: Question) => ({ x: (q.reponse as { x: number }).x, y: (q.reponse as { y: number }).y });
const ab = (q: Question) => q.reponse as { a: number; b: number };
const option = (q: Question) => q.options![(q.reponse as { bonne: number }).bonne].replace(/^\$|\$$/g, "");
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
const nums = (s: string) => [...s.matchAll(/-?\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(",", ".")));

/** Un intervalle (ou une réunion) écrit en LaTeX : appartenance d'un nombre. */
function appartient(texte: string, x: number): boolean {
  return [...texte.matchAll(/([[\]])\s*(-?\\infty|-?\d+(?:\.\d+)?)\\,;\\,\s*(\+?\\infty|-?\d+(?:\.\d+)?)\s*([[\]])/g)].some((m) => {
    const bas = m[2].includes("infty") ? -Infinity : Number(m[2]);
    const haut = m[3].includes("infty") ? Infinity : Number(m[3]);
    const okBas = m[1] === "[" ? x >= bas : x > bas;
    const okHaut = m[4] === "]" ? x <= haut : x < haut;
    return okBas && okHaut;
  });
}
const ECHANTILLON = Array.from({ length: 81 }, (_, i) => -20 + i * 0.5);

/** Développe (ax+b)(cx+d)... : coefficients du polynôme de degré 2 par évaluation en 0, 1, -1. */
function coefs(expr: string): [number, number, number] {
  const f = tex(expr);
  const [f0, f1, fm] = [f(0), f(1), f(-1)];
  return [(f1 + fm) / 2 - f0, (f1 - fm) / 2, f0];
}
const memePolynome = (a: string, b: string) => [-2, -1.5, 0.5, 2, 3].every((x) => proche(tex(a)(x), tex(b)(x)));

// ---------------------------------------------------------------- première spé

/** Fonction (ax+b) écrite en LaTeX, évaluée en x. */
const lin = (s: string, x: number) => tex(s)(x);

test("première : exponentielle", () => {
  for (const q of qs("ex-regles")) {
    const e = dollars(q.enonce)[0].split("sous la forme")[0];
    assert.ok(proche(val(e), Math.E ** v(q), 1e-9), q.enonce);
  }
  for (const q of qs("ex-simplifier")) {
    const e = dollars(q.enonce)[0];
    const num = e.match(/^\\dfrac\{(.+)\}\{(.+)\}$/);
    const [g, d] = num ? [num[1], num[2]] : e.split("\\times ");
    const exposant = (s: string) => s.match(/\^\{(.+)\}$/)![1];
    for (const x of [-1, 0.5, 2]) {
      const attendu = num ? lin(exposant(g), x) - lin(exposant(d), x) : lin(exposant(g), x) + lin(exposant(d), x);
      assert.ok(proche(attendu, ab(q).a * x + ab(q).b), q.enonce);
    }
  }
  for (const q of qs("ex-derivee")) {
    const e = dollars(q.enonce)[0];
    let f: (x: number) => number;
    let g: (x: number) => number;
    if (/^f\(x\)=\(/.test(e)) {
      const lineaire = e.match(/=\((.+?)\)\\mathrm/)![1];
      f = (x) => lin(lineaire, x) * Math.exp(x);
      g = (x) => (ab(q).a * x + ab(q).b) * Math.exp(x);
    } else {
      const [, k, a] = e.match(/^f\(x\)=(-?\d+)\\mathrm\{e\}\^\{(.+?)\}$/)!;
      f = (x) => Number(k) * Math.exp(lin(a, x));
      const c = v(q);
      g = (x) => c * Math.exp(lin(a, x));
    }
    for (const x of [-0.7, 0.3, 1.1]) assert.ok(Math.abs((f(x + 1e-6) - f(x - 1e-6)) / 2e-6 - g(x)) < 1e-4, q.enonce);
  }
  for (const q of qs("ex-equation")) {
    const [, g, d] = q.enonce.match(/\$\\mathrm\{e\}\^\{(.+?)\}=\\mathrm\{e\}\^\{(.+?)\}\$/)!;
    assert.ok(proche(lin(g, v(q)), lin(d, 0)), q.enonce);
  }
  for (const q of qs("ex-tangente")) {
    const lineaire = dollars(q.enonce)[0].match(/=\((.+?)\)\\mathrm/)![1];
    const f = (x: number) => lin(lineaire, x) * Math.exp(x);
    const pente = (f(1e-6) - f(-1e-6)) / 2e-6;
    assert.ok(Math.abs(pente - ab(q).a) < 1e-4 && Math.abs(f(0) - ab(q).b) < 1e-9, q.enonce);
  }
  for (const q of qs("ex-variations")) {
    const [, d] = q.enonce.match(/f'\(x\)=\((.+?)\)\\mathrm/)!;
    assert.ok(Math.abs(lin(d, v(q))) < 1e-9, q.enonce);
    const f = (x: number) => lin(q.enonce.match(/f\(x\)=\((.+?)\)\\mathrm/)![1], x) * Math.exp(x);
    assert.ok(f(v(q) - 0.01) > f(v(q)) && f(v(q) + 0.01) > f(v(q)), "minimum");
  }
});

test("première : trigonométrie", () => {
  for (const q of qs("tg-valeur")) {
    const [, f, angle] = q.enonce.match(/\\(cos|sin)\\left\((.+)\\right\)/)!;
    const attendu = f === "cos" ? Math.cos(val(angle)) : Math.sin(val(angle));
    assert.ok(Math.abs(val(option(q)) - attendu) < 1e-9, q.enonce);
  }
  for (const q of qs("tg-conversion")) {
    if (/en radians/.test(q.enonce)) assert.ok(proche((ab(q).a / ab(q).b) * 180, Number(q.enonce.match(/\$(\d+)\^\\circ\$/)![1])), q.enonce);
    else {
      const angle = val(q.enonce.match(/\$(.+?)\$ radians/)![1].replace(/^\\dfrac\{(.*)\\pi\}\{(\d+)\}$/, (_, a, b) => `\\dfrac{${a || 1}\\pi}{${b}}`));
      assert.ok(proche((angle * 180) / Math.PI, v(q), 1e-9), q.enonce);
    }
  }
  for (const q of qs("tg-principale")) {
    const [, a, b] = q.enonce.match(/\\dfrac\{(-?\d+)\\pi\}\{(\d+)\}\$ s/)!.map(Number);
    const k = v(q);
    assert.ok(k > -b && k <= b && ((a - k) / (2 * b)) % 1 === 0, q.enonce);
  }
  for (const q of qs("tg-symetries")) {
    const f = tex(dollars(q.enonce)[0]);
    const g = (x: number) => {
      const o = option(q);
      const s = o.startsWith("-") ? -1 : 1;
      return s * (o.includes("cos") ? Math.cos(x) : Math.sin(x));
    };
    for (const x of [0.4, 1.3, 2.2]) assert.ok(Math.abs(f(x) - g(x)) < 1e-9, `${q.enonce} -> ${option(q)}`);
  }
  for (const q of qs("tg-equation")) {
    const c = val(q.enonce.match(/\\cos x=(.+?)\$ dans/)![1]);
    const sols = option(q).replace(/\\left\\\{|\\right\\\}/g, "").split("\\,;\\,");
    assert.equal(sols.length, 2);
    for (const s of sols) {
      const x = val(s);
      assert.ok(Math.abs(Math.cos(x) - c) < 1e-9 && x > -Math.PI && x <= Math.PI, q.enonce);
    }
  }
});

test("première : variables aléatoires", () => {
  const loi = (s: string) => [...s.matchAll(/P\(X=(-?\d+)\)=([\d,]+)\$/g)].map((m) => [Number(m[1]), Number(m[2].replace(",", "."))]);
  for (const q of qs("va-esperance")) {
    const l = loi(q.enonce);
    assert.ok(proche(l.reduce((s, [x, p]) => s + x * p, 0), v(q), 1e-9) && proche(l.reduce((s, [, p]) => s + p, 0), 1), q.enonce);
  }
  for (const q of qs("va-variance")) {
    const l = loi(q.enonce);
    const e = l.reduce((s, [x, p]) => s + x * p, 0);
    assert.ok(proche(l.reduce((s, [x, p]) => s + (x - e) ** 2 * p, 0), v(q), 1e-9), q.enonce);
  }
  for (const q of qs("va-manquante")) {
    const connus = [...q.enonce.matchAll(/=([\d,]+)\$/g)].map((m) => Number(m[1].replace(",", ".")));
    assert.ok(proche(connus.reduce((s, p) => s + p, 0) + v(q), 1, 1e-9), q.enonce);
  }
  for (const q of qs("va-jeu")) {
    const [g1, p1, g2, p2] = [...q.enonce.matchAll(/(\d+(?:,\d+)?)/g)].map((m) => Number(m[1].replace(",", ".")));
    assert.ok(proche(v(q), g1 * p1 + g2 * p2, 1e-9), q.enonce);
  }
  const c = (n: number, k: number): number => (k === 0 || k === n ? 1 : c(n - 1, k - 1) + c(n - 1, k));
  for (const q of qs("va-combinaison")) {
    const [, n, k] = q.enonce.match(/dbinom\{(\d+)\}\{(\d+)\}/)!.map(Number);
    const fact = (m: number): number => (m <= 1 ? 1 : m * fact(m - 1));
    assert.equal(v(q), fact(n) / (fact(k) * fact(n - k)));
    assert.equal(v(q), c(n, k));
  }
  for (const q of qs("va-binomiale")) {
    const [, n, p, k] = q.enonce.match(/\\mathcal\{B\}\((\d+)\\,;\\,([\d,]+)\)\$\. Calcule \$P\(X=(\d+)\)/)!;
    const pp = Number(p.replace(",", "."));
    assert.ok(proche(v(q), c(+n, +k) * pp ** +k * (1 - pp) ** (+n - +k), 1e-6), q.enonce);
  }
});

test("première : géométrie repérée", () => {
  for (const q of qs("gr-centre")) {
    const [, s1, a, s2, b, r2] = q.enonce.match(/\(x([+-])(\d+)\)\^2\+\(y([+-])(\d+)\)\^2=(\d+)/)!;
    assert.deepEqual([ab(q).a, ab(q).b], [s1 === "-" ? +a : -a, s2 === "-" ? +b : -b]);
    assert.ok(Number.isInteger(Math.sqrt(+r2)));
  }
  for (const q of qs("gr-rayon")) {
    // x² + y² + Px + Qy + C = 0 : le rayon vérifie r² = (P² + Q²) / 4 - C
    const e = dollars(q.enonce)[1].split("=0")[0];
    const t = e.match(/^x\^2\+y\^2([+-]\d+)x([+-]\d+)y([+-]\d+)?$/)!;
    const [P, Q, C] = [Number(t[1]), Number(t[2]), Number(t[3] ?? 0)];
    assert.equal((P * P + Q * Q) / 4 - C, v(q) ** 2, q.enonce);
  }
  for (const q of qs("gr-appartient")) {
    const [M, O] = [...q.enonce.matchAll(/\((-?\d+)\\,;\\,(-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const r = Number(q.enonce.match(/rayon \$(\d+)\$/)![1]);
    assert.equal((q.reponse as { bonne: number }).bonne, (M[0] - O[0]) ** 2 + (M[1] - O[1]) ** 2 === r * r ? 0 : 1, q.enonce);
  }
  /** « ax+by+c=0 » avec m à la place d'un coefficient : renvoie (a, b) en remplaçant m. */
  const normale = (d: string, m: number) => {
    const t = d.match(/^(-?\d*|m)x([+-])(\d*|m)y/)!;
    const lire = (c: string) => (c === "m" ? m : c === "" ? 1 : c === "-" ? -1 : Number(c));
    return [lire(t[1]), (t[2] === "-" ? -1 : 1) * lire(t[3])];
  };
  for (const q of qs("gr-directeur")) {
    const [a, b] = normale(dollars(q.enonce)[0], 0);
    assert.deepEqual([ab(q).a, ab(q).b], [-b, a]);
  }
  for (const q of qs("gr-normale")) {
    const [x0, y0, a, b] = [...q.enonce.matchAll(/\((-?\d+)\\,;\\,(-?\d+)\)/g)].flatMap((m) => [Number(m[1]), Number(m[2])]);
    assert.equal(a * x0 + b * y0 + v(q), 0, q.enonce);
  }
  for (const q of qs("gr-parallele")) {
    const [d1, d2] = dollars(q.enonce);
    const [a, b] = normale(d1, 0);
    const [p, r] = normale(d2, v(q));
    if (/parallèles/.test(q.enonce)) assert.equal(a * r - p * b, 0, q.enonce);
    else assert.equal(a * p + b * r, 0, q.enonce);
  }
});
