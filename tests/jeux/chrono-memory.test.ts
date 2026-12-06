import test from "node:test";
import assert from "node:assert/strict";
import { genererCalculs } from "../../src/lib/jeux/chrono.ts";
import { NB_PAIRES, etoiles, genererMemory } from "../../src/lib/jeux/memory.ts";
import { NIVEAUX_JEU } from "../../src/lib/jeux/enquetes.ts";
import { lireReel } from "../../src/lib/exercices/commun.ts";

test("calcul éclair : réponse recalculée à partir de l'expression, énoncés propres et distincts", () => {
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 150; g++) {
      const calculs = genererCalculs(n.id, g);
      assert.ok(calculs.length >= 60, `assez de calculs : ${calculs.length}`);
      assert.equal(new Set(calculs.map((c) => c.enonce)).size, calculs.length);
      for (const c of calculs) {
        const attendu = Function(`"use strict"; return (${c.expr});`)() as number;
        assert.ok(Math.abs(attendu - c.reponse) < 1e-9, `${c.enonce} : ${c.reponse} contre ${attendu}`);
        assert.ok(Number.isFinite(c.reponse));
        assert.equal((c.enonce.match(/\$/g) ?? []).length % 2, 0, c.enonce);
        assert.ok(!/NaN|undefined/.test(c.enonce));
        // la réponse affichée avec une virgule est bien relue
        assert.ok(lireReel(String(c.reponse).replace(".", ",")) === c.reponse);
      }
    }
  }
});

test("memory : six paires aux faces toutes différentes, douze cartes, paires équivalentes", () => {
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 300; g++) {
      const { paires, cartes } = genererMemory(n.id, g);
      assert.equal(paires.length, NB_PAIRES);
      assert.equal(cartes.length, NB_PAIRES * 2);
      assert.equal(new Set(cartes.map((c) => c.texte)).size, cartes.length, "faces distinctes");
      for (let i = 0; i < NB_PAIRES; i++) assert.equal(cartes.filter((c) => c.paire === i).length, 2);
      for (const p of paires) {
        assert.equal((p.a.match(/\$/g) ?? []).length % 2, 0, p.a);
        assert.equal((p.b.match(/\$/g) ?? []).length % 2, 0, p.b);
        for (const x of [1.3, 2.7, 4.1]) {
          const droite = p.fb(x);
          const gauche = p.derivee ? (p.fa(x + 1e-6) - p.fa(x - 1e-6)) / 2e-6 : p.fa(x);
          assert.ok(Math.abs(gauche - droite) < 1e-4 * Math.max(1, Math.abs(droite)), `${p.a} ≠ ${p.b} en ${x}`);
        }
      }
    }
  }
});

test("même graine, mêmes cartes", () => {
  assert.deepEqual(genererMemory("seconde", 9).cartes, genererMemory("seconde", 9).cartes);
  assert.deepEqual(genererCalculs("premiere_spe", 9).map((c) => c.enonce), genererCalculs("premiere_spe", 9).map((c) => c.enonce));
});

test("étoiles selon le nombre de coups", () => {
  assert.equal(etoiles(NB_PAIRES), 3);
  assert.equal(etoiles(NB_PAIRES * 2), 2);
  assert.equal(etoiles(NB_PAIRES * 4), 1);
});
