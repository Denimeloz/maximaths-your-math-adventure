// node --test tests/jeux/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { AVANCEE_VIDE, QUETES, chapitreDuMonde, chapitreGardien, etat, gemmeGagnee, noter, questionsGardien } from "../../src/lib/jeux/quete.ts";
import { chapitresDuNiveau, genererSerieChapitre } from "../../src/lib/exercices/catalogue.ts";

test("toutes les classes qui ont des exercices ont une quête", () => {
  for (const niveau of ["6eme", "5eme", "4eme", "3eme", "seconde", "premiere_spe", "premiere_tc", "premiere_stmg", "terminale"] as const) {
    assert.ok(QUETES[niveau], niveau);
    assert.equal(chapitresDuNiveau(niveau).length >= QUETES[niveau]!.mondes.length, true);
  }
});

test("chaque monde de chaque quête est un chapitre de la bonne classe, avec des questions « melange »", () => {
  for (const quete of Object.values(QUETES)) {
    assert.ok(quete!.mondes.length >= 2 && quete!.mondes.length <= 4);
    assert.equal(new Set(quete!.mondes.map((m) => m.gemme)).size, quete!.mondes.length, "gemmes différentes");
    assert.equal(new Set(quete!.mondes.map((m) => m.chapitre)).size, quete!.mondes.length);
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
    const origines = a.map((q) => q.origine!.split("/")[0]);
    assert.deepEqual(origines, a.map((_, i) => quete!.mondes[i % quete!.mondes.length].chapitre));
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

test("les gemmes déjà gagnées se retrouvent depuis le compte de l'élève, sans effacer un meilleur score local", async () => {
  const { AVANCEE_VIDE, SEUIL_GEMME, noter, notionQuete, pointsQuete, restaurerAvancee, etat } = await import("../../src/lib/jeux/quete.ts");
  const quete = QUETES["5eme"]!;
  assert.equal(pointsQuete(SEUIL_GEMME), 1);
  assert.equal(pointsQuete(SEUIL_GEMME - 1), 0);
  const [m1, m2] = quete.mondes;
  const lignes = [
    { niveau: "5eme", notion: notionQuete(quete, m1.chapitre), points: 2 },
    { niveau: "5eme", notion: notionQuete(quete, m2.chapitre), points: 0 },
    { niveau: "4eme", notion: notionQuete(quete, m2.chapitre), points: 1 },
    { niveau: "5eme", notion: "Exercice sans rapport", points: 3 },
  ];
  const local = noter(AVANCEE_VIDE, m1.chapitre, 5);
  const apres = restaurerAvancee(quete, local, lignes);
  assert.equal(apres.mondes[m1.chapitre], 5);
  assert.equal(apres.mondes[m2.chapitre], undefined);
  assert.equal(etat(quete, apres).gemmes, 1);
  const vide = restaurerAvancee(quete, AVANCEE_VIDE, lignes);
  assert.equal(vide.mondes[m1.chapitre], SEUIL_GEMME);
  const gardien = restaurerAvancee(quete, AVANCEE_VIDE, [{ niveau: "5eme", notion: notionQuete(quete, null), points: 1 }]);
  assert.equal(gardien.gardien, SEUIL_GEMME);
  assert.equal(restaurerAvancee(quete, AVANCEE_VIDE, []), AVANCEE_VIDE);
});
