// node --test tests/exercices/
// Vérifie de façon indépendante les réponses des exercices de 6ème, 5ème et 4ème :
// l'expression écrite dans l'énoncé est recalculée ici, sans passer par le code des générateurs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPITRES, genererSerieChapitre } from "../../src/lib/exercices/catalogue.ts";
import type { Question } from "../../src/lib/exercices/commun.ts";

const COLLEGE = CHAPITRES.filter((c) => c.niveau === "6eme" || c.niveau === "5eme" || c.niveau === "4eme");

function questions(graines = 40): { ou: string; q: Question }[] {
  const sortie: { ou: string; q: Question }[] = [];
  for (const c of COLLEGE) {
    for (const e of c.exercices) {
      for (let g = 1; g <= graines; g++) {
        for (const q of genererSerieChapitre(c, e.id, g)) sortie.push({ ou: `${c.id}/${e.id} : ${q.enonce}`, q });
      }
    }
  }
  return sortie;
}

/** Transforme un morceau de LaTeX très simple en expression JavaScript, ou null si on ne sait pas le lire. */
function enJs(tex: string, x?: number): string | null {
  let s = tex.replace(/\\,/g, "").replace(/\{,\}/g, ".").replace(/(\d),(\d)/g, "$1.$2");
  for (let i = 0; i < 4; i++) s = s.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  s = s.replace(/\\times/g, "*").replace(/\\div/g, "/");
  s = s.replace(/\^\{(-?\d+)\}/g, "**($1)");
  if (x !== undefined) {
    s = s.replace(/(\d)x/g, "$1*x").replace(/(\d|\))\(/g, "$1*(").replace(/\)x/g, ")*x").replace(/x\(/g, "x*(").replace(/\)\(/g, ")*(");
    s = s.replace(/x/g, `(${x})`);
  }
  if (/[a-zA-Z\\{}]/.test(s)) return null;
  return s;
}
const evalue = (js: string) => Function(`"use strict"; return (${js});`)() as number;
const proche = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)) + 1e-9;

test("« Calcule $expression$. » : la réponse est bien la valeur de l'expression", () => {
  let verifies = 0;
  for (const { ou, q } of questions()) {
    const m = /^Calcule \$([^$]+)\$\.$/.exec(q.enonce);
    if (!m || q.reponse.genre !== "nombre" || q.type === "rel4-puissance") continue;
    const js = enJs(m[1]);
    if (js === null) continue;
    assert.ok(proche(evalue(js), q.reponse.v), `${ou} : attendu ${evalue(js)}, reçu ${q.reponse.v}`);
    verifies++;
  }
  assert.ok(verifies > 300, `seulement ${verifies} calculs vérifiés`);
});

test("puissances d'un relatif : (-a)^n et -a^n", () => {
  let verifies = 0;
  for (const { ou, q } of questions()) {
    if (q.type !== "rel4-puissance" || q.reponse.genre !== "nombre") continue;
    const avec = /^Calcule \$\(-(\d+)\)\^\{(\d+)\}\$\.$/.exec(q.enonce);
    const sans = /^Calcule \$-(\d+)\^\{(\d+)\}\$\.$/.exec(q.enonce);
    if (avec) assert.equal(q.reponse.v, (-Number(avec[1])) ** Number(avec[2]), ou);
    else if (sans) assert.equal(q.reponse.v, -(Number(sans[1]) ** Number(sans[2])), ou);
    else assert.fail(`énoncé inattendu : ${ou}`);
    verifies++;
  }
  assert.ok(verifies > 10);
});

test("développer, double distributivité, réduire, factoriser : égalité des polynômes en plusieurs valeurs de x", () => {
  const points = [-3, 0, 2, 5];
  let verifies = 0;
  for (const { ou, q } of questions()) {
    if (q.reponse.genre !== "paire") continue;
    const { a, b } = q.reponse;
    if (q.type === "lit4-developper" || q.type === "lit4-double" || q.type === "lit4-reduire") {
      const m = /^(?:Développe et réduis|Réduis) \$([^$]+)\$\./.exec(q.enonce);
      assert.ok(m, ou);
      for (const x of points) {
        const js = enJs(m[1], x);
        assert.ok(js, ou);
        const attendu = (q.type === "lit4-double" ? x * x : 0) + a * x + b;
        assert.ok(proche(evalue(js), attendu), `${ou} : en x=${x}, attendu ${evalue(js)}, reçu ${attendu}`);
      }
      verifies++;
    }
    if (q.type === "lit4-factoriser") {
      const m = /^Factorise \$([^$]+)\$ sous la forme \$(\d+)\(/.exec(q.enonce);
      assert.ok(m, ou);
      for (const x of points) {
        const js = enJs(m[1], x);
        assert.ok(js, ou);
        assert.ok(proche(evalue(js), Number(m[2]) * (a * x + b)), `${ou} : en x=${x}`);
      }
      verifies++;
    }
  }
  assert.ok(verifies > 100, `seulement ${verifies} développements vérifiés`);
});

test("équations de 4ème : la solution annoncée vérifie l'égalité, et les « solution ou pas » sont justes", () => {
  let verifies = 0;
  for (const { ou, q } of questions()) {
    if (q.type === "eq4-simple" || q.type === "eq4-deux-membres") {
      const m = /^Résous l'équation \$([^$]+)=([^$]+)\$\.$/.exec(q.enonce);
      assert.ok(m, ou);
      assert.equal(q.reponse.genre, "nombre");
      if (q.reponse.genre !== "nombre") continue;
      const g = evalue(enJs(m[1], q.reponse.v)!);
      const d = evalue(enJs(m[2], q.reponse.v)!);
      assert.ok(proche(g, d), `${ou} : x=${q.reponse.v} donne ${g} et ${d}`);
      verifies++;
    }
    if (q.type === "lit4-test" && q.reponse.genre === "choix") {
      const m = /^Le nombre \$(-?\d+)\$ est-il solution de l'équation \$([^$]+)=([^$]+)\$ \?$/.exec(q.enonce);
      assert.ok(m, ou);
      const x = Number(m[1]);
      const egal = proche(evalue(enJs(m[2], x)!), evalue(enJs(m[3], x)!));
      assert.equal(q.options![q.reponse.bonne], egal ? "Oui" : "Non", ou);
      verifies++;
    }
  }
  assert.ok(verifies > 100, `seulement ${verifies} équations vérifiées`);
});

test("chaque classe de collège propose au moins 5 chapitres, de 3 exercices ou plus", () => {
  for (const niveau of ["6eme", "5eme", "4eme"]) {
    const chapitres = COLLEGE.filter((c) => c.niveau === niveau);
    assert.ok(chapitres.length >= 5, `${niveau} : ${chapitres.length} chapitres`);
    for (const c of chapitres) assert.ok(Object.keys(c.generateurs).length >= 3, `${c.id} : ${Object.keys(c.generateurs).length} exercices`);
  }
});

test("figures de 5e : chaque angle marqué a bien la mesure écrite, et le « ? » est la réponse", () => {
  const angle = (s: [number, number], a: [number, number], b: [number, number]) => {
    const u = [a[0] - s[0], a[1] - s[1]];
    const v = [b[0] - s[0], b[1] - s[1]];
    return (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]))) * 180) / Math.PI;
  };
  let verifies = 0;
  for (const { ou, q } of questions()) {
    if (q.type !== "geo-angles" || q.schema?.genre !== "dessin" || q.reponse.genre !== "nombre") continue;
    const arcs = q.schema.arcsAngle ?? [];
    assert.ok(arcs.length >= 2, `figure sans angles : ${ou}`);
    for (const a of arcs) {
      const mesure = angle(a.sommet, a.a, a.b);
      const attendu = a.label === "?" ? q.reponse.v : Number(a.label.replace("°", ""));
      assert.ok(Math.abs(mesure - attendu) < 0.01, `${ou} : angle dessiné ${mesure}, écrit ${a.label} (réponse ${q.reponse.v})`);
      verifies++;
    }
    // un angle droit marqué est bien droit
    for (const d of q.schema.angles ?? []) assert.ok(Math.abs(angle(d.sommet, d.a, d.b) - 90) < 0.01, ou);
  }
  assert.ok(verifies > 150, `seulement ${verifies} angles vérifiés`);
});

test("figures de 5e : aires et volumes cotés comme dans l'énoncé", () => {
  let verifies = 0;
  for (const { ou, q } of questions()) {
    if (!/^geo-(aire|volume)$/.test(q.type) || q.schema?.genre !== "dessin") continue;
    const cotes = q.schema.segments.flatMap((s) => (s.label ? [s.label] : []));
    const nombres = [...q.enonce.matchAll(/(\d+) cm/g)].map((m) => m[1]);
    // chaque cote écrite sur la figure se retrouve dans l'énoncé
    for (const c of cotes) assert.ok(nombres.includes(c.replace(" cm", "")), `${ou} : cote ${c} absente de l'énoncé`);
    assert.ok(cotes.length >= 1 || (q.schema.cercles?.length ?? 0) > 0, ou);
    verifies++;
  }
  assert.ok(verifies > 100, `seulement ${verifies} figures vérifiées`);
});

test("figures de 6e : chaque côté dessiné a la longueur écrite dessus (figure à l'échelle)", () => {
  let verifies = 0;
  for (const { ou, q } of questions()) {
    if (!/^gr-(perimetre|aire|cercle)$/.test(q.type) || q.schema?.genre !== "dessin") continue;
    const dessin = q.schema;
    for (const s of dessin.segments) {
      if (!s.label) continue;
      const longueur = Math.hypot(s.vers[0] - s.de[0], s.vers[1] - s.de[1]);
      assert.ok(Math.abs(longueur - Number(s.label.replace(" cm", ""))) < 0.02, `${ou} : segment de ${longueur.toFixed(2)} noté ${s.label}`);
    }
    // les nombres de l'énoncé et ceux de la figure sont les mêmes
    const enonce = [...q.enonce.matchAll(/(\d+) cm/g)].map((m) => m[1]);
    for (const s of dessin.segments) if (s.label) assert.ok(enonce.includes(s.label.replace(" cm", "")), `${ou} : cote ${s.label} absente de l'énoncé`);
    if (dessin.cercles?.length) assert.ok(dessin.segments.length === 1, ou);
    verifies++;
  }
  assert.ok(verifies > 60, `seulement ${verifies} figures vérifiées`);
});

test("figures de 4e : pyramide, cône et cylindre cotés comme dans l'énoncé", () => {
  let verifies = 0;
  for (const { ou, q } of questions()) {
    if (!/^vol4-(pyramide|cylindre)$/.test(q.type) || q.schema?.genre !== "dessin") continue;
    const cotes = q.schema.segments.flatMap((s) => (s.label ? [s.label.replace(" cm", "")] : []));
    const enonce = [...q.enonce.matchAll(/(\d+) cm/g)].map((m) => m[1]);
    assert.equal(cotes.length, 2, ou);
    for (const c of cotes) assert.ok(enonce.includes(c), `${ou} : cote ${c} absente de l'énoncé`);
    verifies++;
  }
  assert.ok(verifies > 40, `seulement ${verifies} figures vérifiées`);
});
