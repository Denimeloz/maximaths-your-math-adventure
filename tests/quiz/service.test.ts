// node --test "tests/quiz/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { tirer, type Historique } from "../../supabase/functions/_shared/quiz/tirage.ts";
import { traiter, type Ligne, type Source } from "../../supabase/functions/_shared/quiz/service.ts";

// Questions inventées pour les tests : aucune question du quiz n'est recopiée ici (dépôt public).
const LIGNES: Ligne[] = Array.from({ length: 20 }, (_, i) => ({
  id: `q${i}`,
  level: "3eme",
  theme: i < 12 ? "Calcul littéral" : "Fonctions",
  enonce: `Question inventée ${i}`,
  figure: null,
  champs: [{ type: "developpee", attendu: "7*t+2" }],
  solution: "solution secrète",
  a_retenir: "retenir secret",
}));

const source: Source = {
  resumer: async () => LIGNES.map(({ id, level, theme }) => ({ id, level, theme })),
  lire: async (ids) => LIGNES.filter((l) => ids.includes(l.id)),
};

const ids = LIGNES.map((l) => l.id);
const passes = (liste: string[], juste: boolean, quand = 1): Historique =>
  Object.fromEntries(liste.map((id, k) => [id, { juste, quand: quand + k }]));

test("tirage : les jamais posées d'abord, 3 ratées au plus sur 10", () => {
  const historique = { ...passes(ids.slice(0, 6), false), ...passes(ids.slice(6, 10), true) };
  for (let essai = 0; essai < 50; essai++) {
    const q = tirer(ids, historique, 10);
    assert.equal(new Set(q).size, 10);
    assert.equal(q.filter((id) => historique[id]?.juste === false).length, 3);
    assert.equal(q.filter((id) => historique[id]?.juste).length, 0);
    assert.equal(q.filter((id) => !historique[id]).length, 7);
  }
  assert.equal(tirer(ids, historique, 5).filter((id) => historique[id]?.juste === false).length, 1);
});

test("tirage : quand tout a été vu, les ratées puis les réussies les plus anciennes", () => {
  const historique = { ...passes(ids.slice(0, 4), false), ...passes(ids.slice(4), true, 100) };
  const q = tirer(ids, historique, 10);
  assert.deepEqual([...q].sort(), [...ids.slice(0, 4), ...ids.slice(4, 10)].sort());
});

test("tirage : moins de questions que demandé", () => {
  assert.equal(tirer(ids.slice(0, 3), {}, 10).length, 3);
});

test("aucune réponse avant d'avoir répondu", async () => {
  const r = await traiter(source, { action: "tirer", level: "3eme", nombre: 10 });
  assert.equal(r.statut, 200);
  const texte = JSON.stringify(r.corps);
  for (const secret of ["7*t+2", "secrète", "secret", "attendu", "a_retenir", "solution"]) {
    assert.ok(!texte.includes(secret), `fuite : ${secret}`);
  }
  assert.deepEqual((r.corps as { questions: { champs: { variables: string[] }[] }[] }).questions[0].champs[0].variables, ["t"]);
});

test("infos et filtre par chapitre", async () => {
  const infos = (await traiter(source, { action: "infos" })).corps as { niveaux: { total: number }[] };
  assert.equal(infos.niveaux[0].total, 20);
  const r = await traiter(source, { action: "tirer", level: "3eme", nombre: 5, themes: ["Fonctions"] });
  const questions = (r.corps as { questions: { theme: string }[] }).questions;
  assert.equal(questions.length, 5);
  assert.ok(questions.every((q) => q.theme === "Fonctions"));
});

test("correction", async () => {
  const bonne = (await traiter(source, { action: "corriger", id: "q1", saisies: ["2+7t"] })).corps as {
    juste: boolean;
    solution: string;
  };
  assert.equal(bonne.juste, true);
  assert.equal(bonne.solution, "solution secrète");
  const vide = (await traiter(source, { action: "corriger", id: "q1", saisies: [""] })).corps as { juste: boolean };
  assert.equal(vide.juste, false);
});

test("demandes refusées", async () => {
  for (const demande of [
    null,
    { action: "autre" },
    { action: "tirer", level: "3eme", nombre: 50 },
    { action: "tirer", level: "cm2", nombre: 5 },
    { action: "corriger", id: "inconnue", saisies: [] },
    { action: "corriger", id: "q1", saisies: "x" },
  ]) {
    assert.ok((await traiter(source, demande)).statut >= 400, JSON.stringify(demande));
  }
});
