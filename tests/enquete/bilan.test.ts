import { test } from "node:test";
import assert from "node:assert/strict";
import { enTete, resume, statsEnigmes, statutSaison, type AccusationBilan, type EnigmeBilan, type JoueurBilan, type ResultatBilan } from "../../src/lib/enquete/bilan.ts";

const joueurs: JoueurBilan[] = [
  { id: "a", pseudo: "Awa", test: false },
  { id: "b", pseudo: "Beni", test: false },
  { id: "c", pseudo: "Chloe", test: false },
  { id: "t", pseudo: "Testeur", test: true },
];
const enigmes: EnigmeBilan[] = [
  { id: "e2", code: "s1-e1-q2", episode: 1, position: 2 },
  { id: "e1", code: "s1-e1-q1", episode: 1, position: 1 },
  { id: "e3", code: "s1-e2-q1", episode: 2, position: 1 },
];
const resultats: ResultatBilan[] = [
  { joueur_id: "a", enigme_id: "e1", essais: 1, resolue: true, revelee: false, points: 10 },
  { joueur_id: "b", enigme_id: "e1", essais: 3, resolue: true, revelee: false, points: 6 },
  { joueur_id: "c", enigme_id: "e1", essais: 3, resolue: false, revelee: true, points: 0 },
  { joueur_id: "t", enigme_id: "e1", essais: 9, resolue: true, revelee: false, points: 10 },
  { joueur_id: "a", enigme_id: "e2", essais: 2, resolue: true, revelee: false, points: 8 },
];
const accusations: AccusationBilan[] = [
  { joueur_id: "a", juste: false, points: 0 },
  { joueur_id: "a", juste: true, points: 20 },
  { joueur_id: "t", juste: true, points: 20 },
];

test("statsEnigmes : ordre de l'enquête, joueurs de test écartés", () => {
  const s = statsEnigmes(joueurs, enigmes, resultats);
  assert.deepEqual(s.map((x) => x.code), ["s1-e1-q1", "s1-e1-q2", "s1-e2-q1"]);
  const q1 = s[0];
  assert.equal(q1.joueurs, 3);
  assert.equal(q1.resolues, 2);
  assert.equal(q1.revelees, 1);
  assert.ok(Math.abs(q1.reussite - 2 / 3) < 1e-9);
  assert.ok(Math.abs(q1.essaisMoyens - 7 / 3) < 1e-9);
});

test("statsEnigmes : une énigme que personne n'a tentée vaut zéro", () => {
  const s = statsEnigmes(joueurs, enigmes, resultats);
  assert.equal(s[2].joueurs, 0);
  assert.equal(s[2].reussite, 0);
  assert.equal(s[2].essaisMoyens, 0);
});

test("enTete : points des énigmes et des accusations, sans les joueurs de test", () => {
  const t = enTete(joueurs, resultats, accusations);
  assert.deepEqual(t.map((x) => x.pseudo), ["Awa", "Beni", "Chloe"]);
  assert.equal(t[0].points, 10 + 8 + 20);
  assert.equal(t[0].enigmes, 2);
  assert.equal(t[2].enigmes, 1); // une solution révélée compte comme terminée
  assert.equal(enTete(joueurs, resultats, accusations, 2).length, 2);
});

test("resume : joueurs, actifs et accusations des vrais joueurs", () => {
  assert.deepEqual(resume(joueurs, resultats, accusations), { joueurs: 3, joueursTest: 1, actifs: 3, accusations: 2, accusationsJustes: 1 });
});

test("statutSaison : brouillon, à venir, en cours, terminée", () => {
  const s = { publiee: true, debut: "2026-12-21", fin: "2027-01-03" };
  assert.equal(statutSaison({ ...s, publiee: false }), "brouillon");
  assert.equal(statutSaison(s, new Date("2026-12-20T12:00:00Z")), "a-venir");
  assert.equal(statutSaison(s, new Date("2026-12-21T00:30:00Z")), "en-cours");
  assert.equal(statutSaison(s, new Date("2027-01-03T23:00:00Z")), "en-cours");
  assert.equal(statutSaison(s, new Date("2027-01-04T00:00:00Z")), "terminee");
});
