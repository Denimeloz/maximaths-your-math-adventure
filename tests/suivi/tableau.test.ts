// node --test tests/suivi/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { inactifDepuis, notionsDeLaClasse, pointsFaiblesEleve, resumeEleve, taux, type EleveSuivi, type LigneSuivi } from "../../src/lib/suivi/tableau.ts";

const ligne = (user_id: string, notion: string, vues: number, points: number, date = "2026-12-10T10:00:00Z", domaine: LigneSuivi["domaine"] = "exercices"): LigneSuivi =>
  ({ user_id, domaine, niveau: "3eme", notion, vues, points, serie: 0, updated_at: date });

const ana: EleveSuivi = { user_id: "a", nom: "Ana", classes: ["3eme"], lignes: [ligne("a", "thales/calcul", 10, 9), ligne("a", "vecteurs/coordonnees", 8, 2, "2026-12-15T08:00:00Z")] };
const bao: EleveSuivi = { user_id: "b", nom: "Bao", classes: ["3eme"], lignes: [ligne("b", "vecteurs/coordonnees", 6, 3), ligne("b", "thales/calcul", 2, 2)] };

test("le taux est borné et sans division par zéro", () => {
  assert.equal(taux(0, 0), 0);
  assert.equal(taux(9, 10), 0.9);
  assert.equal(taux(12, 10), 1);
});

test("le résumé d'un élève : essais, taux et dernière activité", () => {
  const r = resumeEleve(ana);
  assert.deepEqual([r.notions, r.vues, r.dernier], [2, 18, "2026-12-15T08:00:00Z"]);
  assert.equal(Math.round(r.taux * 100), 61);
});

test("les notions de la classe : mises ensemble, les moins réussies d'abord", () => {
  const n = notionsDeLaClasse([ana, bao]);
  assert.equal(n[0].notion, "vecteurs/coordonnees");
  assert.deepEqual([n[0].vues, n[0].eleves], [14, 2]);
  assert.equal(Math.round(n[0].taux * 100), 36);
  assert.equal(n[1].notion, "thales/calcul");
  // une notion presque pas vue n'est pas jugée
  assert.equal(notionsDeLaClasse([bao], 7).length, 0);
});

test("les points faibles d'un élève : seulement ce qui a été assez essayé et mal réussi", () => {
  assert.deepEqual(pointsFaiblesEleve(ana).map((l) => l.notion), ["vecteurs/coordonnees"]);
  assert.deepEqual(pointsFaiblesEleve(bao).map((l) => l.notion), ["vecteurs/coordonnees"]);
});

test("un élève inactif depuis deux semaines", () => {
  const maintenant = new Date("2026-12-30T00:00:00Z");
  assert.equal(inactifDepuis(ana, maintenant), true);
  assert.equal(inactifDepuis(ana, new Date("2026-12-20T00:00:00Z")), false);
  assert.equal(inactifDepuis({ ...ana, lignes: [] }, maintenant), true);
});
