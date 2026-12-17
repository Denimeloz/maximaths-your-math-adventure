// node --test tests/jeux/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { AVANCEE_VIDE, QUETES, chapitreDuMonde, chapitreGardien, etat, gemmeGagnee, noter, questionsGardien } from "../../src/lib/jeux/quete.ts";
import { genererSerieChapitre } from "../../src/lib/exercices/catalogue.ts";

test("chaque monde de chaque quête est un chapitre de la bonne classe, avec des questions « melange »", () => {
  for (const quete of Object.values(QUETES)) {
    assert.equal(quete!.mondes.length, 4);
    assert.equal(new Set(quete!.mondes.map((m) => m.gemme)).size, 4, "quatre gemmes différentes");
    assert.equal(new Set(quete!.mondes.map((m) => m.chapitre)).size, 4);
    for (const m of quete!.mondes) {
      const c = chapitreDuMonde(m);
      assert.equal(c.niveau, quete!.niveau, m.chapitre);
      const qs = genererSerieChapitre(c, "melange", 42);
      assert.equal(qs.length, 5);
    }
  }
});

test("le gardien pose cinq questions, une par monde puis une de plus, toujours les mêmes pour une graine", () => {
  for (const quete of Object.values(QUETES)) {
    const a = questionsGardien(quete!, 7);
    assert.equal(a.length, 5);
    assert.deepEqual(a.map((q) => q.enonce), questionsGardien(quete!, 7).map((q) => q.enonce));
    assert.notDeepEqual(a.map((q) => q.enonce), questionsGardien(quete!, 8).map((q) => q.enonce));
    const origines = a.slice(0, 4).map((q) => q.origine!.split("/")[0]);
    assert.deepEqual(origines, quete!.mondes.map((m) => m.chapitre));
    assert.equal(genererSerieChapitre(chapitreGardien(quete!), "melange", 7).length, 5);
  }
});

test("une gemme se gagne à 4 sur 5 ; le gardien s'ouvre avec les quatre gemmes", () => {
  const quete = QUETES["3eme"]!;
  assert.equal(gemmeGagnee(3.75), false);
  assert.equal(gemmeGagnee(4), true);
  let av = AVANCEE_VIDE;
  for (const m of quete.mondes.slice(0, 3)) av = noter(av, m.chapitre, 5);
  assert.deepEqual(etat(quete, av), { gemmes: 3, gardienOuvert: false, terminee: false });
  av = noter(av, quete.mondes[3].chapitre, 3);
  assert.equal(etat(quete, av).gardienOuvert, false);
  av = noter(av, quete.mondes[3].chapitre, 4.5);
  assert.equal(etat(quete, av).gardienOuvert, true);
  av = noter(av, null, 2);
  assert.equal(etat(quete, av).terminee, false);
  av = noter(av, null, 4);
  assert.equal(etat(quete, av).terminee, true);
});

test("le meilleur score est gardé, jamais un moins bon", () => {
  let av = noter(AVANCEE_VIDE, "pythagore", 4.5);
  av = noter(av, "pythagore", 2);
  assert.equal(av.mondes.pythagore, 4.5);
  assert.equal(AVANCEE_VIDE.mondes.pythagore, undefined, "l'état d'origine n'est pas modifié");
});
