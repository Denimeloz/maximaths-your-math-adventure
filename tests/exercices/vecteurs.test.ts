// node --test tests/exercices/
import { test } from "node:test";
import assert from "node:assert/strict";
import { EXERCICES, NB_QUESTIONS, cleQuestion, corriger, genererSerie, lireNombre, mention, points, total, type Question, type Saisie } from "../../src/lib/exercices/vecteurs.ts";

const TYPES = ["lire", "tracer", "coords", "operations", "relation", "parallelogramme"] as const;

/** La saisie d'un élève qui a juste. */
function bonneSaisie(q: Question): Saisie {
  const r = q.reponse;
  if (r.genre === "choix") return { choix: r.bonne };
  if (r.genre === "point") return { champs: [String(r.x), String(r.y)] };
  return { champs: [String(r.x), String(r.y)] };
}

test("une série a cinq questions, reproductibles et sans doublon d'énoncé", () => {
  for (const id of TYPES) {
    for (let graine = 1; graine <= 40; graine++) {
      const a = genererSerie(id, graine);
      const b = genererSerie(id, graine);
      assert.equal(a.length, NB_QUESTIONS);
      assert.deepEqual(a, b, `${id} graine ${graine} n'est pas reproductible`);
      assert.equal(new Set(a.map(cleQuestion)).size, a.length, `${id} graine ${graine} : questions répétées`);
    }
  }
  assert.notDeepEqual(genererSerie("coords", 1), genererSerie("coords", 2));
});

test("la bonne réponse est acceptée, une réponse fausse est refusée", () => {
  for (const id of [...TYPES, "melange"] as const) {
    for (let graine = 1; graine <= 60; graine++) {
      for (const q of genererSerie(id, graine)) {
        assert.equal(corriger(q, bonneSaisie(q)).juste, true, `${q.enonce}`);
        const r = q.reponse;
        if (r.genre === "choix") {
          const faux = (r.bonne + 1) % 4;
          assert.equal(corriger(q, { choix: faux }).juste, false);
          assert.equal(corriger(q, { choix: null }).juste, false);
        } else {
          assert.equal(corriger(q, { champs: [String(r.x + 1), String(r.y)] }).juste, false);
          assert.equal(corriger(q, { champs: [String(r.x), String(r.y - 1)] }).juste, false);
          assert.equal(corriger(q, { champs: ["", ""] }).juste, false);
        }
      }
    }
  }
});

test("la série mixte mêle plusieurs types", () => {
  for (let graine = 1; graine <= 30; graine++) {
    const types = new Set(genererSerie("melange", graine).map((q) => q.type));
    assert.ok(types.size >= 3, `graine ${graine} : seulement ${[...types]}`);
  }
});

test("lire : le vecteur dessiné va bien de A à B et reste dans le quadrillage", () => {
  for (let graine = 1; graine <= 80; graine++) {
    for (const q of genererSerie("lire", graine)) {
      const f = q.figure!;
      const [a, b] = f.points;
      assert.ok(q.reponse.genre === "coords");
      assert.equal(b.x - a.x, q.reponse.x);
      assert.equal(b.y - a.y, q.reponse.y);
      for (const p of f.points) assert.ok(p.x >= f.xmin && p.x <= f.xmax && p.y >= f.ymin && p.y <= f.ymax);
      assert.deepEqual(f.vecteurs[0].de, { x: a.x, y: a.y });
      assert.deepEqual(f.vecteurs[0].vers, { x: b.x, y: b.y });
      assert.ok(q.reponse.x !== 0 || q.reponse.y !== 0);
    }
  }
});

test("tracer : le point attendu est dans le repère, et un clic sur le bon nœud est accepté", () => {
  for (let graine = 1; graine <= 80; graine++) {
    for (const q of genererSerie("tracer", graine)) {
      const f = q.figure!;
      assert.ok(q.reponse.genre === "point");
      assert.ok(f.clic);
      assert.ok(q.reponse.x >= f.xmin && q.reponse.x <= f.xmax && q.reponse.y >= f.ymin && q.reponse.y <= f.ymax);
      assert.equal(corriger(q, { point: { x: q.reponse.x, y: q.reponse.y } }).juste, true);
      assert.equal(corriger(q, { point: { x: q.reponse.x + 1, y: q.reponse.y } }).juste, false);
      assert.equal(corriger(q, { point: null }).juste, false);
    }
  }
});

test("parallélogramme : ABCD est bien un parallélogramme non aplati", () => {
  for (let graine = 1; graine <= 80; graine++) {
    for (const q of genererSerie("parallelogramme", graine)) {
      const [a, b, c] = q.figure!.points;
      assert.ok(q.reponse.genre === "point");
      const d = { x: q.reponse.x, y: q.reponse.y };
      assert.deepEqual({ x: b.x - a.x, y: b.y - a.y }, { x: c.x - d.x, y: c.y - d.y }); // AB = DC
      assert.notEqual((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), 0);
    }
  }
});

test("relation : les quatre réponses apparaissent et la vérité est recalculée", () => {
  const vues = new Set<number>();
  for (let graine = 1; graine <= 200; graine++) {
    for (const q of genererSerie("relation", graine)) {
      assert.ok(q.reponse.genre === "choix");
      vues.add(q.reponse.bonne);
      const nombres = [...q.enonce.matchAll(/pmatrix\}(-?\d+)\\\\(-?\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      assert.equal(nombres.length, 2);
      const [[x, y], [xp, yp]] = nombres;
      const det = x * yp - y * xp;
      const voulu = det !== 0 ? 3 : x === xp && y === yp ? 0 : x === -xp && y === -yp ? 1 : 2;
      assert.equal(q.reponse.bonne, voulu, q.enonce);
    }
  }
  assert.deepEqual([...vues].sort(), [0, 1, 2, 3]);
});

test("opérations : le résultat annoncé est celui qu'on recalcule", () => {
  for (let graine = 1; graine <= 120; graine++) {
    for (const q of genererSerie("operations", graine)) {
      const m = [...q.enonce.matchAll(/pmatrix\}(-?\d+)\\\\(-?\d+)/g)].map((r) => [Number(r[1]), Number(r[2])]);
      assert.ok(q.reponse.genre === "coords");
      const [u, v] = m;
      let voulu: number[];
      const combi = /\$(\d)\\vec u\+\\vec v\$/.exec(q.enonce);
      const mult = /coordonnées de \$(-?\d*)\\vec u\$ \?/.exec(q.enonce);
      if (combi) voulu = [Number(combi[1]) * u[0] + v[0], Number(combi[1]) * u[1] + v[1]];
      else if (q.enonce.includes("de $\\vec u+\\vec v$")) voulu = [u[0] + v[0], u[1] + v[1]];
      else if (q.enonce.includes("de $\\vec u-\\vec v$")) voulu = [u[0] - v[0], u[1] - v[1]];
      else {
        assert.ok(mult, q.enonce);
        const k = mult[1] === "-" ? -1 : Number(mult[1]);
        voulu = [k * u[0], k * u[1]];
      }
      assert.deepEqual([q.reponse.x, q.reponse.y], voulu, q.enonce);
    }
  }
});

test("lireNombre accepte virgule, vrai moins et espaces, refuse le reste", () => {
  assert.equal(lireNombre("-3"), -3);
  assert.equal(lireNombre("−3"), -3);
  assert.equal(lireNombre(" 4 "), 4);
  assert.equal(lireNombre("2,5"), 2.5);
  assert.equal(lireNombre("+7"), 7);
  assert.equal(lireNombre(""), null);
  assert.equal(lireNombre("a"), null);
  assert.equal(lireNombre("1/2"), null);
  assert.equal(lireNombre("--2"), null);
});

test("messages utiles : opposé et abscisse/ordonnée inversées", () => {
  const q = genererSerie("coords", 5).find((s) => s.reponse.genre === "coords" && s.reponse.x !== s.reponse.y && s.reponse.x !== 0 && s.reponse.y !== 0)!;
  const r = q.reponse as { x: number; y: number };
  const opp = corriger(q, { champs: [String(-r.x), String(-r.y)] });
  assert.ok(!opp.juste && /oppos/.test(opp.message));
  const inv = corriger(q, { champs: [String(r.y), String(r.x)] });
  assert.ok(!inv.juste && /invers/.test(inv.message));
});

test("barème : 1, 0,5 puis 0,25 point, et rien après", () => {
  assert.deepEqual([1, 2, 3, 4].map(points), [1, 0.5, 0.25, 0]);
  assert.equal(total([1, 0.5, null, 0.25, 1]), 2.75);
  assert.match(mention(5, 5), /Parfait/);
  assert.match(mention(1, 5), /Continue/);
});

test("le catalogue annonce les six exercices et la série mixte", () => {
  assert.equal(EXERCICES.length, 7);
  assert.deepEqual(EXERCICES.map((e) => e.id).slice(0, 6), [...TYPES]);
});
