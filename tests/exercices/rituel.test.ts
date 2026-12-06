import test from "node:test";
import assert from "node:assert/strict";
import { NIVEAUX, chapitreRituel, chapitresDuNiveau, genererSerieChapitre, rituelDuJour } from "../../src/lib/exercices/catalogue.ts";
import { cleQuestion } from "../../src/lib/exercices/commun.ts";
import { graineDuJour } from "../../src/lib/jeux/enigmes.ts";

test("le rituel du jour : cinq questions distinctes, dans des chapitres différents autant que possible", () => {
  for (const n of NIVEAUX) {
    assert.ok(chapitresDuNiveau(n.id).length >= 2, `assez de chapitres en ${n.id}`);
    for (let g = 1; g <= 200; g++) {
      const q = rituelDuJour(n.id, g);
      assert.equal(q.length, 5);
      assert.equal(new Set(q.map(cleQuestion)).size, 5);
      for (const x of q) assert.ok(x.enonce.length > 5 && !/NaN|undefined/.test(x.enonce + x.explication));
    }
  }
});

test("même jour, même rituel ; jour différent, rituel différent", () => {
  const j1 = graineDuJour(new Date("2026-12-08T09:00:00Z"));
  const j1bis = graineDuJour(new Date("2026-12-08T21:00:00Z"));
  const j2 = graineDuJour(new Date("2026-12-09T09:00:00Z"));
  assert.deepEqual(rituelDuJour("seconde", j1), rituelDuJour("seconde", j1bis));
  assert.notDeepEqual(rituelDuJour("seconde", j1), rituelDuJour("seconde", j2));
});

test("le chapitre virtuel passe par l'écran des séries", () => {
  const c = chapitreRituel("premiere_spe");
  const q = genererSerieChapitre(c, "melange", 42);
  assert.deepEqual(q, rituelDuJour("premiere_spe", 42));
  assert.equal(c.exercices[0].id, "melange");
});
