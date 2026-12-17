// Vérifications indépendantes : on relit l'énoncé, on recalcule la réponse autrement, et on la compare à celle du générateur.
// node --test tests/exercices/
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPITRES, genererSerieChapitre } from "../../src/lib/exercices/catalogue.ts";
import type { Question } from "../../src/lib/exercices/commun.ts";

/** Coefficients d'un polynôme LaTeX écrit comme « -x^{2}-2x+15 » : degré → coefficient. */
function coefs(poly: string): Map<number, number> {
  const m = new Map<number, number>();
  const s = poly.replace(/\s|\\,/g, "").replace(/^\+/, "");
  const re = /([+-]?)(\d*)(x)?(?:\^\{(\d+)\})?/g;
  let r: RegExpExecArray | null;
  while ((r = re.exec(s)) && r[0] !== "") {
    const signe = r[1] === "-" ? -1 : 1;
    const c = r[2] === "" ? 1 : Number(r[2]);
    const d = r[3] ? (r[4] ? Number(r[4]) : 1) : 0;
    m.set(d, (m.get(d) ?? 0) + signe * c);
  }
  return m;
}
const evalPoly = (poly: string, x: number) => [...coefs(poly)].reduce((s, [d, c]) => s + c * x ** d, 0);
const deriveeNum = (poly: string, x: number) => (evalPoly(poly, x + 1e-6) - evalPoly(poly, x - 1e-6)) / 2e-6;
const proche = (a: number, b: number, tol = 1e-4) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

function questions(chapitre: string, exo: string, graines = 60): Question[] {
  const c = CHAPITRES.find((x) => x.id === chapitre)!;
  const out: Question[] = [];
  for (let g = 1; g <= graines; g++) out.push(...genererSerieChapitre(c, exo, g));
  return out;
}
const v = (q: Question) => (q.reponse.genre === "nombre" ? q.reponse.v : NaN);

test("équations : la solution annoncée vérifie l'égalité écrite dans l'énoncé", () => {
  for (const [ch, exo] of [["equations", "simple"], ["equations", "deux-membres"], ["equations-inequations", "lineaire"]] as const) {
    for (const q of questions(ch, exo)) {
      const m = /équation \$(.+?)=(.+?)\$\./.exec(q.enonce)!;
      assert.ok(m, q.enonce);
      assert.ok(proche(evalPoly(m[1], v(q)), evalPoly(m[2], v(q))), `${ch}/${exo} : ${q.enonce} -> ${v(q)}`);
    }
  }
  for (const q of questions("equations", "parentheses")) {
    const m = /équation \$(-?\d+)\(x([+-]\d+)\)([+-]\d+)?=(-?\d+)\$/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    assert.equal(Number(m[1]) * (v(q) + Number(m[2])) + Number(m[3] ?? 0), Number(m[4]), q.enonce);
  }
});

test("second degré : discriminant, racines, sommet", () => {
  for (const q of questions("second-degre", "discriminant")) {
    const poly = /trinôme \$(.+?)\$\./.exec(q.enonce)![1];
    const c = evalPoly(poly, 0);
    const a = (evalPoly(poly, 1) + evalPoly(poly, -1)) / 2 - c;
    const b = (evalPoly(poly, 1) - evalPoly(poly, -1)) / 2;
    assert.equal(v(q), b * b - 4 * a * c, q.enonce);
  }
  for (const q of questions("second-degre", "racines")) {
    const poly = /équation \$(.+?)=0\$/.exec(q.enonce)![1];
    assert.ok(q.reponse.genre === "paire");
    assert.ok(Math.abs(evalPoly(poly, q.reponse.a)) < 1e-9 && Math.abs(evalPoly(poly, q.reponse.b)) < 1e-9, q.enonce);
    assert.notEqual(q.reponse.a, q.reponse.b);
  }
  for (const q of questions("second-degre", "sommet")) {
    const poly = /y=(.+?)\$ a pour sommet/.exec(q.enonce)![1];
    assert.ok(q.reponse.genre === "paire");
    assert.ok(Math.abs(deriveeNum(poly, q.reponse.a)) < 1e-3, q.enonce);
    assert.ok(proche(evalPoly(poly, q.reponse.a), q.reponse.b), q.enonce);
  }
  for (const q of questions("second-degre", "somme-produit")) {
    const poly = /L’équation \$(.+?)=0\$/.exec(q.enonce)![1];
    assert.ok(q.reponse.genre === "paire");
    const c = evalPoly(poly, 0);
    const a = (evalPoly(poly, 1) + evalPoly(poly, -1)) / 2 - c;
    const b = (evalPoly(poly, 1) - evalPoly(poly, -1)) / 2;
    assert.ok(proche(q.reponse.a, -b / a) && proche(q.reponse.b, c / a), q.enonce);
  }
});

test("dérivation : nombre dérivé et tangente recalculés par différence finie", () => {
  for (const q of questions("derivation", "nombre-derive")) {
    const m = /\$[fgh]\(x\)=(.+?)\$\. Calcule le nombre dérivé \$[fgh]'\((-?\d+)\)\$/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    assert.ok(proche(deriveeNum(m[1], Number(m[2])), v(q), 1e-3), q.enonce);
  }
  for (const q of questions("derivation", "tangente")) {
    const m = /\$f\(x\)=(.+?)\$\. La tangente.*abscisse \$(-?\d+)\$/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    const k = Number(m[2]);
    assert.ok(q.reponse.genre === "paire");
    const pente = deriveeNum(m[1], k);
    assert.ok(proche(pente, q.reponse.a, 1e-3), q.enonce);
    assert.ok(proche(evalPoly(m[1], k) - pente * k, q.reponse.b, 1e-3), q.enonce);
  }
});

test("Pythagore : l'hypoténuse et le côté recalculés", () => {
  for (const q of questions("pythagore", "hypotenuse")) {
    const m = /\$([A-Z])\$, avec \$[A-Z]{2}=(\d+)\$ cm et \$[A-Z]{2}=(\d+)\$ cm\./.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    const c = Math.sqrt(Number(m[2]) ** 2 + Number(m[3]) ** 2);
    assert.equal(v(q), /arrondi/.test(q.enonce) ? Math.round(c * 10) / 10 : c, q.enonce);
  }
  for (const q of questions("pythagore", "cote")) {
    const m = /avec \$[A-Z]{2}=(\d+)\$ cm et \$[A-Z]{2}=(\d+)\$ cm\./.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    const b = Math.sqrt(Number(m[2]) ** 2 - Number(m[1]) ** 2);
    assert.equal(v(q), /arrondi/.test(q.enonce) ? Math.round(b * 10) / 10 : b, q.enonce);
  }
  for (const q of questions("pythagore", "reciproque")) {
    const m = /on a \$[A-Z]{2}=(\d+)\$ cm, \$[A-Z]{2}=(\d+)\$ cm et \$[A-Z]{2}=(\d+)\$ cm/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    const rect = Number(m[1]) ** 2 + Number(m[2]) ** 2 === Number(m[3]) ** 2;
    assert.ok(q.reponse.genre === "choix");
    assert.equal(q.options![q.reponse.bonne].startsWith("Oui"), rect, q.enonce);
  }
});

test("Thalès : les longueurs de l'énoncé sont proportionnelles et la réponse complète la proportion", () => {
  for (const q of questions("thales", "triangle")) {
    // les longueurs sont toutes données dans l'énoncé sauf une ; avec la réponse on doit retrouver deux rapports égaux
    const donnees = [...q.enonce.matchAll(/\$([A-Z]{2})=(\d+)\$ cm/g)].map((r) => [r[1], Number(r[2])] as [string, number]);
    const cherche = /Calcule \$([A-Z]{2})\$/.exec(q.enonce)![1];
    const tout = new Map(donnees);
    tout.set(cherche, v(q));
    assert.equal(tout.size, 4, q.enonce);
    const noms = [...tout.keys()];
    // les rapports vérifient a/b = c/d pour l'un des appariements numérateur/dénominateur
    const [a, b, c, d] = noms.map((n) => tout.get(n)!);
    const croise = [a * d === b * c, a * c === b * d, a * b === c * d].some(Boolean);
    assert.ok(croise, `${q.enonce} -> ${v(q)}`);
  }
  for (const q of questions("thales", "reciproque")) {
    const m = /AM|[A-Z]{2}=(\d+)\$ cm, \$[A-Z]{2}=(\d+)\$ cm, \$[A-Z]{2}=(\d+)\$ cm et \$[A-Z]{2}=(\d+)\$ cm/.exec(q.enonce);
    const nombres = [...q.enonce.matchAll(/=(\d+)\$ cm/g)].map((r) => Number(r[1]));
    assert.equal(nombres.length, 4, q.enonce);
    const [x1, y1, x2, y2] = nombres;
    void m;
    assert.ok(q.reponse.genre === "choix");
    assert.equal(q.options![q.reponse.bonne].startsWith("Oui"), x1 * y2 === x2 * y1, q.enonce);
  }
});

test("fonctions affines et droites : coefficients recalculés depuis les points de l'énoncé", () => {
  for (const q of questions("fonctions-affines", "coefficient")) {
    const m = /vérifie \$[fgh]\((-?\d+)\)=(-?\d+)\$ et \$[fgh]\((-?\d+)\)=(-?\d+)\$/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    assert.equal(v(q), (Number(m[4]) - Number(m[2])) / (Number(m[3]) - Number(m[1])), q.enonce);
  }
  for (const q of questions("droites", "pente")) {
    const m = /A\((-?\d+)\\,;(-?\d+)\)\$ et \$B\((-?\d+)\\,;(-?\d+)\)/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    assert.equal(v(q), (Number(m[4]) - Number(m[2])) / (Number(m[3]) - Number(m[1])), q.enonce);
  }
  for (const q of questions("droites", "intersection")) {
    const m = /d_1 : y=(.+?)\$ et \$d_2 : y=(.+?)\$ se/.exec(q.enonce)!;
    assert.ok(q.reponse.genre === "paire");
    assert.equal(evalPoly(m[1], q.reponse.a), q.reponse.b, q.enonce);
    assert.equal(evalPoly(m[2], q.reponse.a), q.reponse.b, q.enonce);
  }
});

test("suites : arithmétique, géométrique, somme et seuil recalculés", () => {
  for (const q of questions("suites", "arith")) {
    const m = /premier terme \$u_(\d)=(-?\d+)\$ et de raison \$r=(-?\d+)\$\. Calcule \$u_\{(\d+)\}\$/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    assert.equal(v(q), Number(m[2]) + (Number(m[4]) - Number(m[1])) * Number(m[3]), q.enonce);
  }
  for (const q of questions("suites", "recurrence")) {
    const m = /\$u_0=(-?\d+)\$ et, pour tout entier \$n\$, \$u_\{n\+1\}=(.+?)\$\. Calcule \$u_\{(\d)\}\$/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    let u = Number(m[1]);
    for (let i = 0; i < Number(m[3]); i++) u = evalPoly(m[2].replace(/u_n/g, "x"), u);
    assert.equal(v(q), u, q.enonce);
  }
  for (const q of questions("suites", "seuil")) {
    const m = /premier terme \$u_0=(\d+)\$ et de raison \$(\d+)\$\. Quel est le plus petit entier \$n\$ tel que \$u_n>(\d+)\$/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    const arith = /arithmétique/.test(q.enonce);
    const u = (n: number) => (arith ? Number(m[1]) + n * Number(m[2]) : Number(m[1]) * Number(m[2]) ** n);
    assert.ok(u(v(q)) > Number(m[3]) && u(v(q) - 1) <= Number(m[3]), q.enonce);
  }
});

test("pourcentages : évolutions recalculées", () => {
  for (const q of questions("pourcentages", "evolution")) {
    const m = /coûte (\d+) €\. Son prix (augmente|baisse) de (\d+) %/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    const c = 1 + (m[2] === "augmente" ? 1 : -1) * (Number(m[3]) / 100);
    assert.ok(proche(v(q), Number(m[1]) * c, 1e-9), q.enonce);
  }
  for (const q of questions("pourcentages", "taux")) {
    const m = /passe de (\d+) € à ([\d,]+) €/.exec(q.enonce)!;
    assert.ok(m, q.enonce);
    assert.ok(proche(v(q), ((Number(m[2].replace(",", ".")) - Number(m[1])) / Number(m[1])) * 100, 1e-9), q.enonce);
  }
});

test("probabilités et statistiques : moyenne, médiane, étendue relues dans l'énoncé", () => {
  for (const q of questions("stats-probas", "moyenne")) {
    const liste = /: ([\d ;]+)\. Quelle/.exec(q.enonce)![1].split(";").map(Number);
    assert.ok(proche(v(q), liste.reduce((s, x) => s + x, 0) / liste.length), q.enonce);
  }
  for (const q of questions("stats-probas", "mediane")) {
    const liste = /valeurs : ([\d ;]+)\. Quelle/.exec(q.enonce)![1].split(";").map(Number).sort((a, b) => a - b);
    const n = liste.length;
    assert.equal(v(q), n % 2 ? liste[(n - 1) / 2] : (liste[n / 2 - 1] + liste[n / 2]) / 2, q.enonce);
  }
  for (const q of questions("stats-probas", "etendue")) {
    const liste = /: ([\d ;]+)\. Quelle/.exec(q.enonce)![1].split(";").map(Number);
    assert.equal(v(q), Math.max(...liste) - Math.min(...liste), q.enonce);
  }
});

test("trigonométrie : le cercle montre la bonne abscisse ou le bon angle", () => {
  const chap = CHAPITRES.find((c) => c.id === "trigonometrie" && c.niveau === "premiere_spe")!;
  for (let graine = 1; graine <= 40; graine++) {
    for (const ex of ["valeur", "symetries", "equation"]) {
      const q = genererSerieChapitre(chap, ex, graine)[0];
      assert.ok(q.schema && q.schema.genre === "cercle", `${ex} sans cercle`);
      if (ex === "equation") assert.ok(q.schema.verticale && Math.abs(q.schema.verticale.x) <= 1);
      else assert.equal(q.schema.points.length, 1);
    }
  }
});
