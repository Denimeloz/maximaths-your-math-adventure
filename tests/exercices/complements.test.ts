// node --test tests/exercices/
// Vérification indépendante des chapitres ajoutés (3ème, seconde, première spé) : on relit l'énoncé,
// on refait le calcul d'une autre façon, et on compare avec la réponse annoncée.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPITRES, genererSerieChapitre } from "../../src/lib/exercices/catalogue.ts";
import type { Question } from "../../src/lib/exercices/commun.ts";

const NOUVEAUX = [
  "arithmetique-3e", "calculs-3e", "calcul-litteral-3e", "trigonometrie-3e", "grandeurs-3e", "transformations-3e", "algorithmique-3e",
  "nombres-intervalles", "puissances-racines", "calcul-litteral", "fonctions-reference", "vecteurs-colinearite", "python",
  "exponentielle", "trigonometrie", "variables-aleatoires", "geometrie-reperee",
];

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

// ---------------------------------------------------------------- Python et Scratch

function lancer(code: string): number {
  let js = "";
  const pile: number[] = [];
  for (const l of code.split("\n")) {
    if (!l.trim()) continue;
    const ind = (l.match(/^ */)![0].length) / 4;
    while (pile.length && pile[pile.length - 1] >= ind) {
      pile.pop();
      js += "}\n";
    }
    const t = l.trim();
    let m: RegExpMatchArray | null;
    if ((m = t.match(/^def (\w+)\((\w+)\):$/))) { js += `function ${m[1]}(${m[2]}){\n`; pile.push(ind); }
    else if (t.startsWith("if ")) { js += `if(${t.slice(3, -1)}){\n`; pile.push(ind); }
    else if (t === "else:") { js += "else{\n"; pile.push(ind); }
    else if ((m = t.match(/^for (\w+) in range\((?:(.+), )?(.+)\):$/))) { js += `for(var ${m[1]}=${m[2] ?? 0};${m[1]}<${m[3]};${m[1]}++){\n`; pile.push(ind); }
    else if (t.startsWith("while ")) { js += `while(${t.slice(6, -1)}){\n`; pile.push(ind); }
    else if (t.startsWith("return ")) js += `return ${t.slice(7)};\n`;
    else if (t.startsWith("print(")) js += `__s=${t.slice(6, -1)};\n`;
    else js += `var ${t};\n`;
  }
  while (pile.length) { pile.pop(); js += "}\n"; }
  return new Function(`var __s; ${js}; return __s;`)() as number;
}

test("Python : le programme affiché, exécuté, donne la réponse", () => {
  for (const t of ["py-affectation", "py-condition", "py-for", "py-while", "py-fonction"])
    for (const q of qs(t)) {
      assert.ok(q.code, `${t} sans programme`);
      assert.equal(lancer(q.code!), v(q), `${t} :\n${q.code}`);
    }
});

test("Scratch : scripts relus", () => {
  for (const q of qs("al3-programme")) {
    const [a, k, c] = [/\(réponse \+ (\d+)\)/, /\(x \* (\d+)\)/, /\(y - (\d+)\)/].map((r) => Number(q.code!.match(r)![1]));
    const x = Number(q.enonce.match(/\$(-?\d+)\$/)![1]);
    assert.equal(v(q), (x + a) * k - c);
  }
  for (const q of qs("al3-boucle")) {
    const [d, n, k] = [/mettre s à (\d+)/, /répéter (\d+) fois/, /ajouter (\d+) à s/].map((r) => Number(q.code!.match(r)![1]));
    assert.equal(v(q), d + n * k);
  }
  for (const q of qs("al3-angle")) assert.equal(v(q), 360 / Number(q.code!.match(/répéter (\d+) fois/)![1]));
  for (const q of qs("al3-perimetre")) {
    const [n, pas, ang] = [/répéter (\d+) fois/, /avancer de (\d+) pas/, /tourner de (\d+) degrés/].map((r) => Number(q.code!.match(r)![1]));
    assert.equal(v(q), n * pas);
    assert.equal(ang * n, 360, "la figure doit se refermer");
  }
  for (const q of qs("al3-position")) {
    const [x0, n, dx, dy] = [/x: (-?\d+)/, /répéter (\d+) fois/, /ajouter (\d+) à x/, /ajouter (\d+) à y/].map((r) => Number(q.code!.match(r)![1]));
    assert.deepEqual([ab(q).a, ab(q).b], [x0 + n * dx, n * dy]);
  }
});

// ---------------------------------------------------------------- 3ème

test("3ème : arithmétique", () => {
  for (const q of qs("ar3-divisible")) {
    const [n, d] = dollars(q.enonce).map(Number);
    assert.equal((q.reponse as { bonne: number }).bonne, n % d === 0 ? 0 : 1, q.enonce);
  }
  const premier = (n: number) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
  for (const q of qs("ar3-premier")) {
    q.options!.forEach((o, i) => assert.equal(premier(Number(o.replace(/\$/g, ""))), i === (q.reponse as { bonne: number }).bonne, q.enonce));
  }
  for (const q of qs("ar3-decomposition")) {
    const n = Number(q.enonce.match(/\$(\d+)=/)![1]);
    const cinq = /\\times 5/.test(q.enonce) ? 5 : 1;
    assert.equal(2 ** ab(q).a * 3 ** ab(q).b * cinq, n);
  }
  for (const q of qs("ar3-irreductible")) {
    const [N, D] = q.enonce.match(/\{(\d+)\}\{(\d+)\}/)!.slice(1).map(Number);
    assert.equal(pgcd(ab(q).a, ab(q).b), 1);
    assert.equal(N * ab(q).b, D * ab(q).a);
  }
  for (const q of qs("ar3-partage")) {
    const [x, y] = nums(q.enonce.replace(/\$/g, "").split("On veut")[0]);
    assert.equal(v(q), pgcd(x, y), q.enonce);
  }
});

test("3ème : calculs et calcul littéral", () => {
  for (const q of qs("cn3-priorites")) assert.equal(val(dollars(q.enonce)[0]), v(q), q.enonce);
  for (const q of qs("cn3-racine")) {
    const n = Number(q.enonce.match(/\\sqrt\{(\d+)\}/)![1]);
    assert.ok(ab(q).a ** 2 < n && n < ab(q).b ** 2 && ab(q).b === ab(q).a + 1);
  }
  for (const q of qs("cl3-evaluer")) {
    const [expr, x] = dollars(q.enonce);
    assert.equal(tex(expr)(Number(x.replace("x=", ""))), v(q), q.enonce);
  }
  for (const q of qs("cl3-distribuer")) {
    const f = tex(dollars(q.enonce)[0]);
    assert.deepEqual([f(1) - f(0), f(0)], [ab(q).a, ab(q).b], q.enonce);
  }
  for (const q of qs("cl3-double")) {
    const [a, p, c] = coefs(dollars(q.enonce)[0]);
    assert.deepEqual([a, p, c], [1, ab(q).a, ab(q).b], q.enonce);
  }
  for (const q of qs("cl3-factoriser")) assert.ok(memePolynome(dollars(q.enonce)[0], option(q)), q.enonce);
  for (const q of qs("cl3-programme")) {
    const [a, k, c] = [/ajouter (\d+)/, /multiplier le résultat par (\d+)/, /soustraire (\d+)/].map((r) => Number(q.enonce.match(r)![1]));
    const d = dollars(q.enonce)[0];
    if (/Quel nombre/.test(q.enonce)) assert.equal((v(q) + a) * k - c, Number(d), q.enonce);
    else assert.equal((Number(d) + a) * k - c, v(q), q.enonce);
  }
});

const rad = (d: number) => (d * Math.PI) / 180;
test("3ème : trigonométrie recalculée avec les longueurs d'un vrai triangle", () => {
  for (const q of qs("tr-cote")) {
    const [, A, B, C] = q.enonce.match(/triangle \$(.)(.)(.)\$/)!;
    const angle = Number(q.enonce.match(/=(\d+)\^\\circ/)![1]);
    const longueur = { [`${A}${B}`]: Math.cos(rad(angle)), [`${A}${C}`]: Math.sin(rad(angle)), [`${B}${C}`]: 1 };
    const [, connu, l, cherche] = q.enonce.match(/\$(..)=(\d+)\$ cm\. Calcule \$(..)\$/)!;
    const attendu = (Number(l) * longueur[cherche]) / longueur[connu];
    assert.equal(v(q), Math.round(attendu * 10) / 10, q.enonce);
  }
  for (const q of qs("tr-angle")) {
    const [, A, B, C] = q.enonce.match(/triangle \$(.)(.)(.)\$/)!;
    const [, n1, l1, n2, l2] = q.enonce.match(/\$(..)=(\d+)\$ cm et \$(..)=(\d+)\$ cm/)!;
    const cotes: Record<string, number> = { [n1]: Number(l1), [n2]: Number(l2) };
    const [AB, AC, BC] = [`${A}${B}`, `${A}${C}`, `${B}${C}`];
    if (BC in cotes) {
      const autre = AB in cotes ? Math.sqrt(cotes[BC] ** 2 - cotes[AB] ** 2) : 0;
      cotes[AB] ??= Math.sqrt(cotes[BC] ** 2 - cotes[AC] ** 2);
      cotes[AC] ??= autre;
    } else cotes[BC] = Math.hypot(cotes[AB], cotes[AC]);
    assert.equal(v(q), Math.round((Math.atan2(cotes[AC], cotes[AB]) * 180) / Math.PI), q.enonce);
  }
  for (const q of qs("tr-formule")) {
    const [, A, B, C] = q.enonce.match(/triangle \$(.)(.)(.)\$/)!;
    const f = q.enonce.match(/\\(cos|sin|tan)\(/)![1];
    const S = q.enonce.match(/widehat\{(.)\}/)![1];
    const adj = S === B ? `${A}${B}` : `${A}${C}`;
    const opp = S === B ? `${A}${C}` : `${A}${B}`;
    const attendu = f === "cos" ? `\\dfrac{${adj}}{${B}${C}}` : f === "sin" ? `\\dfrac{${opp}}{${B}${C}}` : `\\dfrac{${opp}}{${adj}}`;
    assert.equal(option(q), attendu);
  }
});

test("3ème : grandeurs", () => {
  for (const q of qs("gr-aire")) {
    const [a, b] = dollars(q.enonce).map(Number);
    const attendu = /rectangle/.test(q.enonce) ? a * b : /triangle/.test(q.enonce) ? (a * b) / 2 : /parallélogramme/.test(q.enonce) ? a * b : Math.round(Math.PI * a * a);
    assert.equal(v(q), attendu, q.enonce);
  }
  for (const q of qs("gr-volume")) {
    const d = dollars(q.enonce).map(Number);
    const [r, k] = d;
    const attendu = /pavé/.test(q.enonce) ? d[0] * d[1] * d[2] : /cylindre/.test(q.enonce) ? Math.PI * r * r * k : /cône/.test(q.enonce) ? (Math.PI * r * r * k) / 3 : /boule/.test(q.enonce) ? (4 / 3) * Math.PI * r ** 3 : (r * r * k) / 3;
    assert.equal(v(q), Math.round(attendu), q.enonce);
  }
  for (const q of qs("gr-conversion")) {
    const x = Number(dollars(q.enonce)[0].replace("{,}", ".").replace(",", "."));
    const attendu = /cm³ en litres/.test(q.enonce) ? x / 1000 : /m³ en litres/.test(q.enonce) ? x * 1000 : /km\/h en m\/s/.test(q.enonce) ? x / 3.6 : /m\/s en km\/h/.test(q.enonce) ? x * 3.6 : x * 60;
    assert.ok(proche(v(q), attendu), q.enonce);
  }
  for (const q of qs("gr-agrandissement")) {
    const [k, x] = dollars(q.enonce).map(Number);
    const e = /longueur/.test(q.enonce) ? 1 : /aire/.test(q.enonce) ? 2 : 3;
    assert.equal(v(q), x * k ** e);
  }
  for (const q of qs("gr-vitesse")) {
    const [x, y] = nums(q.enonce.replace(/\$/g, "").replace(/\{,\}/g, "."));
    if (/Quelle distance/.test(q.enonce)) assert.ok(proche(v(q), (x * y) / 60), q.enonce);
    else if (/vitesse moyenne/.test(q.enonce)) assert.ok(proche(v(q), x / (y / 60)), q.enonce);
    else assert.ok(proche(v(q), (y / x) * 60), q.enonce);
  }
});

test("3ème : transformations (le point à placer est bien l'image)", () => {
  const pt = (s: string, nom: string) => {
    const m = s.match(new RegExp(`${nom}\\((-?\\d+)\\\\,;(-?\\d+)\\)`))!;
    return { x: Number(m[1]), y: Number(m[2]) };
  };
  for (const q of qs("tf-axiale")) {
    const M = pt(q.enonce, "M");
    const attendu = /abscisses/.test(q.enonce) ? { x: M.x, y: -M.y } : { x: -M.x, y: M.y };
    assert.deepEqual(pointDe(q), attendu);
  }
  for (const q of qs("tf-centrale")) {
    const [M, I] = [pt(q.enonce, "M"), pt(q.enonce, "I")];
    assert.deepEqual(pointDe(q), { x: 2 * I.x - M.x, y: 2 * I.y - M.y });
  }
  for (const q of qs("tf-translation")) {
    const [M, A, B] = [pt(q.enonce, "M"), pt(q.enonce, "A"), pt(q.enonce, "B")];
    assert.deepEqual(pointDe(q), { x: M.x + B.x - A.x, y: M.y + B.y - A.y });
  }
  for (const q of qs("tf-rotation")) {
    const M = pt(q.enonce, "M");
    const attendu = /inverse/.test(q.enonce) ? { x: -M.y, y: M.x } : /180/.test(q.enonce) ? { x: -M.x, y: -M.y } : { x: M.y, y: -M.x };
    assert.deepEqual(pointDe(q), attendu);
  }
  for (const q of qs("tf-homothetie")) {
    const M = pt(q.enonce, "M");
    const k = Number(q.enonce.match(/rapport \$(-?\d+)\$/)![1]);
    assert.deepEqual(pointDe(q), { x: k * M.x, y: k * M.y });
  }
  for (const t of ["tf-axiale", "tf-centrale", "tf-translation", "tf-rotation", "tf-homothetie"])
    for (const q of qs(t)) {
      const r = q.reponse as { x: number; y: number };
      assert.ok(Math.abs(r.x) <= 6 && Math.abs(r.y) <= 5, `${q.enonce} : image hors du quadrillage`);
    }
});

// ---------------------------------------------------------------- seconde

test("seconde : nombres et intervalles", () => {
  for (const q of qs("nr-ensemble")) {
    const x = dollars(q.enonce)[0];
    const expr = q.enonce.match(/nombre \$(.+?)\$/)![1];
    const n = val(expr);
    const attendu = /pi/.test(expr) || (/sqrt/.test(expr) && !Number.isInteger(n)) ? 4 : Number.isInteger(n) ? (n >= 0 ? 0 : 1) : Math.abs(n * 1000 - Math.round(n * 1000)) < 1e-9 ? 2 : 3;
    assert.equal((q.reponse as { bonne: number }).bonne, attendu, `${q.enonce} (${x})`);
  }
  for (const q of qs("nr-appartient")) {
    const [x, I] = dollars(q.enonce);
    assert.equal((q.reponse as { bonne: number }).bonne, appartient(I, Number(x)) ? 0 : 1, q.enonce);
  }
  for (const q of qs("nr-inter")) {
    const [, I, J] = q.enonce.match(/\$I=(.+?)\$ et \$J=(.+?)\$/)!;
    const inter = /\\cap/.test(q.enonce);
    const opt = option(q);
    for (const x of ECHANTILLON) {
      const attendu = inter ? appartient(I, x) && appartient(J, x) : appartient(I, x) || appartient(J, x);
      assert.equal(appartient(opt, x), attendu, `${q.enonce} -> ${opt} en ${x}`);
    }
  }
  for (const q of qs("nr-inegalite")) {
    const e = dollars(q.enonce)[0];
    let test: (x: number) => boolean;
    let m: RegExpMatchArray | null;
    if ((m = e.match(/^(-?\d+)(\\leqslant |<)x(\\leqslant |<)(-?\d+)$/))) test = (x) => (m![2] === "<" ? x > +m![1] : x >= +m![1]) && (m![3] === "<" ? x < +m![4] : x <= +m![4]);
    else {
      m = e.match(/^x(\\geqslant |>|\\leqslant |<)(-?\d+)$/)!;
      const k = +m[2];
      test = { "\\geqslant ": (x: number) => x >= k, ">": (x: number) => x > k, "\\leqslant ": (x: number) => x <= k, "<": (x: number) => x < k }[m[1]]!;
    }
    for (const x of ECHANTILLON) assert.equal(appartient(option(q), x), test(x), `${q.enonce} -> ${option(q)} en ${x}`);
  }
  for (const q of qs("nr-abs")) {
    const e = dollars(q.enonce);
    if (/distance/.test(q.enonce)) assert.equal(v(q), Math.abs(Number(e[0]) - Number(e[1])));
    else assert.equal(v(q), val(e[0]), q.enonce);
  }
  for (const q of qs("nr-rayon")) {
    const [, s, a, r] = q.enonce.match(/\|x([+-])(\d+)\|\\leqslant (\d+)/)!;
    const centre = s === "-" ? Number(a) : -Number(a);
    assert.deepEqual([ab(q).a, ab(q).b], [centre - Number(r), centre + Number(r)]);
  }
});

test("seconde : puissances, racines, fractions", () => {
  for (const q of qs("pr-puissances")) {
    const e = dollars(q.enonce)[0];
    const base = Number(e.match(/(\d+)\^\{/)![1]);
    const expr = e.split("sous la forme")[0];
    assert.ok(proche(val(expr), base ** v(q), 1e-9), q.enonce);
  }
  for (const q of qs("pr-scientifique")) {
    const x = Number(dollars(q.enonce)[0].replace(/\\,/g, "").replace("{,}", "."));
    assert.ok(proche(x, ab(q).a * 10 ** ab(q).b, 1e-9) && ab(q).a >= 1 && ab(q).a < 10, q.enonce);
  }
  for (const q of qs("pr-racine")) {
    const n = Number(q.enonce.match(/sqrt\{(\d+)\}/)![1]);
    const { a, b } = ab(q);
    assert.equal(a * a * b, n);
    assert.ok([4, 9, 16, 25, 36, 49, 64, 81].every((c) => b % c !== 0));
  }
  for (const q of qs("pr-produit")) assert.ok(proche(val(dollars(q.enonce)[0]), v(q)), q.enonce);
  for (const q of qs("pr-fractions")) assert.ok(proche(val(dollars(q.enonce)[0]), v(q)), q.enonce);
});

test("seconde : fonctions de référence", () => {
  for (const q of qs("fr-image")) {
    const x = Number(dollars(q.enonce)[0]);
    const attendu = /carré/.test(q.enonce) ? x * x : /inverse/.test(q.enonce) ? 1 / x : Math.abs(x);
    assert.ok(proche(v(q), attendu), q.enonce);
  }
  for (const q of qs("fr-antecedents")) {
    const e = dollars(q.enonce)[0];
    const k = Number(e.split("=")[1]);
    const f = e.startsWith("|") ? Math.abs : (x: number) => x * x;
    assert.ok(f(ab(q).a) === k && f(ab(q).b) === k && ab(q).a !== ab(q).b, q.enonce);
  }
  for (const q of qs("fr-nombre")) {
    const e = dollars(q.enonce)[0];
    const k = Number(e.split("=")[1]);
    const f = e.startsWith("x^2") ? (x: number) => x * x : e.startsWith("|") ? Math.abs : (x: number) => 1 / x;
    const n = ECHANTILLON.filter((x) => x !== 0 && Math.abs(f(x) - k) < 1e-9).length + (e.startsWith("x^2") || e.startsWith("|") ? 0 : 0);
    // les solutions sont des entiers ou des racines : on vérifie par les propriétés connues
    const attendu = e.startsWith("\\dfrac") ? (k === 0 ? 0 : 1) : k > 0 ? 2 : k === 0 ? 1 : 0;
    assert.equal(v(q), attendu, `${q.enonce} (${n})`);
  }
  for (const q of qs("fr-inequation")) {
    const [, f, s, k] = q.enonce.match(/\$(\|x\||x\^2)(<|\\leqslant |>|\\geqslant )(\d+)\$/)!;
    const seuil = Number(k);
    const g = f === "|x|" ? Math.abs : (x: number) => x * x;
    const test = (x: number) => (s === "<" ? g(x) < seuil : s === ">" ? g(x) > seuil : s.includes("leq") ? g(x) <= seuil : g(x) >= seuil);
    for (const x of ECHANTILLON) assert.equal(appartient(option(q), x), test(x), `${q.enonce} -> ${option(q)} en ${x}`);
  }
  for (const q of qs("fr-encadrer")) {
    const [, a, b] = q.enonce.match(/\$(-?\d+)\\leqslant x\\leqslant (-?\d+)\$/)!.map(Number);
    const xs = Array.from({ length: 2001 }, (_, i) => a + ((b - a) * i) / 2000).map((x) => x * x);
    assert.ok(proche(ab(q).a, Math.min(...xs), 1e-5) && proche(ab(q).b, Math.max(...xs), 1e-5), q.enonce);
  }
});

const vecteurs = (s: string) => [...s.matchAll(/pmatrix\}(-?\d+)\\\\(-?\d+)\\end/g)].map((m) => [Number(m[1]), Number(m[2])]);

test("seconde : vecteurs, calcul littéral", () => {
  for (const q of qs("v2-norme")) assert.equal(v(q), Math.hypot(...vecteurs(q.enonce)[0]), q.enonce);
  for (const q of qs("v2-det")) {
    const [[x, y], [z, t]] = vecteurs(q.enonce);
    assert.equal(v(q), x * t - z * y);
  }
  for (const q of qs("v2-colineaires")) {
    const [[x, y], [z, t]] = vecteurs(q.enonce);
    assert.equal((q.reponse as { bonne: number }).bonne, x * t - z * y === 0 ? 0 : 1);
  }
  for (const q of qs("v2-x")) {
    const m = q.enonce.match(/pmatrix\}x\\\\(-?\d+)\\end.*?pmatrix\}(-?\d+)\\\\(-?\d+)\\end/)!;
    const [y, z, t] = [Number(m[1]), Number(m[2]), Number(m[3])];
    assert.equal(v(q) * t - z * y, 0, q.enonce);
  }
  for (const q of qs("v2-combinaison")) {
    const [[x, y], [z, t]] = vecteurs(q.enonce);
    const [, a, s, b] = q.enonce.match(/\$(\d+)\\vec\{u\}([+-])(\d+)\\vec\{v\}\$/)!;
    const k = s === "+" ? Number(b) : -Number(b);
    assert.deepEqual([ab(q).a, ab(q).b], [Number(a) * x + k * z, Number(a) * y + k * t]);
  }
  for (const q of qs("cl-developper")) {
    const [a, p, c] = coefs(dollars(q.enonce)[0]);
    assert.deepEqual([p, c], [ab(q).a, ab(q).b], q.enonce);
    assert.ok(a >= 1);
  }
  for (const q of qs("cl-identites")) assert.ok(memePolynome(dollars(q.enonce)[0], option(q)), q.enonce);
  for (const q of qs("cl-factoriser")) assert.ok(memePolynome(dollars(q.enonce)[0], option(q)), q.enonce);
  for (const q of qs("cl-interdite")) {
    const den = q.enonce.match(/\}\{(.+?)\}\$ \?/)![1];
    assert.ok(Math.abs(tex(den)(v(q))) < 1e-9, q.enonce);
  }
});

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
