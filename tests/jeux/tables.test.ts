// node --test tests/jeux/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TABLES, anneau, boucle, cible, cle, etoiles, faitsDe, jointuresFausses, noter, panier, parTable, points, poids, propositions, tablesFaibles, tablesNonVues, tirer,
} from "../../src/lib/tables/moteur.ts";

/** Un hasard reproductible. */
function hasard(graine: number) {
  let e = graine;
  return () => {
    e = (e * 16807) % 2147483647;
    return (e - 1) / 2147483646;
  };
}

test("7 × 8 et 8 × 7 sont le même calcul", () => {
  assert.equal(cle(8, 7), cle(7, 8));
  assert.equal(faitsDe([7, 8]).filter((f) => cle(f.a, f.b) === "7x8").length, 1);
});

test("le tirage reste dans les tables choisies et ne répète qu'une fois la réserve vide", () => {
  const t = tirer([6], 20, {}, hasard(1));
  assert.equal(t.length, 20);
  assert.ok(t.every((f) => f.a === 6));
  assert.equal(new Set(t.slice(0, 9).map((f) => f.b)).size, 9);
  for (let i = 1; i < t.length; i++) assert.notEqual(t[i].b, t[i - 1].b);
});

test("un calcul raté pèse plus qu'un calcul su", () => {
  let p = noter({}, [{ a: 6, b: 7, juste: false }]);
  assert.equal(poids(p[cle(6, 7)]), 6);
  p = noter(p, [{ a: 7, b: 6, juste: true }, { a: 6, b: 7, juste: true }, { a: 6, b: 7, juste: true }]);
  assert.deepEqual(p[cle(6, 7)], { vues: 4, reussies: 3, serie: 3 });
  assert.equal(poids(p[cle(6, 7)]), 0.5);
});

test("tables faibles, fortes et pas encore vues", () => {
  const p = noter({}, [
    { a: 9, b: 2, juste: false }, { a: 9, b: 3, juste: false }, { a: 9, b: 4, juste: true },
    { a: 11, b: 11, juste: true },
  ]);
  assert.ok(tablesFaibles(p).includes(9));
  // 9 × 2 compte aussi pour la table de 2
  assert.equal(parTable(p).find((t) => t.table === 2)!.vues, 1);
  assert.ok(!tablesNonVues(p).includes(9));
  assert.ok(tablesNonVues(p).includes(7));
  assert.equal(parTable({}).length, TABLES.length);
});

test("la récolte peut toujours être vidée", () => {
  const alea = hasard(7);
  let restants = panier([3, 7], 12, {}, alea);
  assert.equal(restants.length, 24);
  while (restants.length) {
    const c = cible(restants, [3, 7], alea)!;
    const i = restants.findIndex((f) => f.n === c.paire[0]);
    const j = restants.findIndex((f, k) => k !== i && f.n === c.paire[1]);
    assert.ok(i >= 0 && j >= 0);
    assert.equal(c.paire[0] * c.paire[1], c.valeur);
    restants = restants.filter((_, k) => k !== i && k !== j);
  }
  assert.equal(cible([], [3], alea), null);
});

test("la boucle de dominos se ferme, avec une seule solution", () => {
  const b = boucle([4, 6], 12, {}, hasard(3));
  assert.equal(b.length, 12);
  assert.equal(new Set(b.map((d) => d.valeur)).size, 12);
  assert.deepEqual(jointuresFausses(b), []);
  // deux dominos échangés : des jointures fausses
  const melange = [...b];
  [melange[1], melange[4]] = [melange[4], melange[1]];
  assert.deepEqual(jointuresFausses(melange), [0, 1, 3, 4]);
  // une place vide n'est pas comptée fausse
  assert.deepEqual(jointuresFausses([b[0], undefined, b[2], undefined]), []);
  // une seule table n'a que neuf résultats : huit dominos, toujours en boucle
  const petite = boucle([2], 16, {}, hasard(3));
  assert.equal(petite.length, 8);
  assert.deepEqual(jointuresFausses(petite), []);
});

test("l'anneau : chaque place est distincte et la boucle tient dans la largeur", () => {
  for (const n of [4, 6, 8, 10, 12, 14, 16]) {
    const { places, largeur, hauteur } = anneau(n);
    assert.equal(places.length, n);
    const cases = places.flatMap((p) =>
      p.vers === "droite" || p.vers === "gauche" ? [`${p.x},${p.y}`, `${p.x + 1},${p.y}`] : [`${p.x},${p.y}`, `${p.x},${p.y + 1}`],
    );
    assert.equal(new Set(cases).size, 2 * n, `recouvrement à ${n}`);
    assert.equal(cases.length, 2 * (largeur + hauteur) - 4, `anneau incomplet à ${n}`);
  }
});

test("étoiles", () => {
  assert.deepEqual([etoiles(10, 10), etoiles(8, 10), etoiles(5, 10), etoiles(1, 10)], [3, 2, 1, 0]);
});

test("quatre propositions différentes, dont la bonne", () => {
  for (let g = 1; g < 60; g++) {
    const p = propositions({ a: 2, b: 2 }, hasard(g));
    assert.equal(p.length, 4);
    assert.equal(new Set(p).size, 4);
    assert.ok(p.includes(4) && p.every((n) => n > 0));
  }
});

test("points : rien si c'est faux, un bonus pour la vitesse", () => {
  assert.equal(points(false, 1), 0);
  assert.equal(points(true, 2), 140);
  assert.equal(points(true, 60), 100);
});
