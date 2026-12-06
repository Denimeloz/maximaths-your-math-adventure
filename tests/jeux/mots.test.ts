import test from "node:test";
import assert from "node:assert/strict";
import { NB_MOTS, afficher, choisirMots, lettreManquante, motComplet, motsDuNiveau, normaliser } from "../../src/lib/jeux/mots.ts";
import { NIVEAUX_JEU } from "../../src/lib/jeux/enquetes.ts";

test("chaque mot est fait de lettres seules, sans doublon, avec une vraie définition", () => {
  for (const n of NIVEAUX_JEU) {
    const mots = motsDuNiveau(n.id);
    assert.ok(mots.length >= 25, `assez de mots en ${n.id} : ${mots.length}`);
    assert.equal(new Set(mots.map((m) => normaliser(m.mot))).size, mots.length, `doublon en ${n.id}`);
    for (const m of mots) {
      assert.match(normaliser(m.mot), /^[A-Z]{4,16}$/, m.mot);
      assert.ok(m.definition.length > 20 && m.definition.endsWith("."), m.definition);
      assert.equal(m.definition.trim(), m.definition);
    }
  }
});

test("la définition ne contient jamais le mot ni sa racine", () => {
  for (const n of NIVEAUX_JEU) {
    for (const m of motsDuNiveau(n.id)) {
      const mot = normaliser(m.mot);
      const racine = mot.slice(0, mot.length >= 7 ? 6 : 5);
      assert.ok(!normaliser(m.definition).includes(racine), `${m.mot} apparaît dans : ${m.definition}`);
    }
  }
});

test("une partie : cinq mots différents, reproductible", () => {
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 100; g++) {
      const mots = choisirMots(n.id, g);
      assert.equal(mots.length, NB_MOTS);
      assert.equal(new Set(mots.map((m) => m.mot)).size, NB_MOTS);
    }
  }
  assert.deepEqual(choisirMots("seconde", 5), choisirMots("seconde", 5));
  assert.notDeepEqual(choisirMots("seconde", 5).map((m) => m.mot), choisirMots("seconde", 6).map((m) => m.mot));
});

test("les lettres accentuées se dévoilent avec leur accent", () => {
  const trouvees = new Set(["E", "H"]);
  assert.deepEqual(afficher("hypoténuse", trouvees), ["H", null, null, null, null, "É", null, null, null, "E"]);
  assert.equal(motComplet("été", new Set(["E", "T"])), true);
  assert.equal(motComplet("été", new Set(["E"])), false);
  assert.equal(lettreManquante("été", new Set(["E"])), "T");
  assert.equal(lettreManquante("été", new Set(["E", "T"])), null);
});
