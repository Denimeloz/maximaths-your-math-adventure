// node --test tests/quiz/
import { test } from "node:test";
import assert from "node:assert/strict";
import { bilan, juger } from "../../src/lib/quiz/maitrise.ts";

const c = (theme: string, vues: number, reussies: number, level = "3eme") => ({ level, theme, vues, reussies });
const quiz = [
  { level: "3eme", themes: [{ theme: "A" }, { theme: "B" }, { theme: "C" }, { theme: "D" }] },
  { level: "seconde", themes: [{ theme: "E" }] },
];

test("seuils : faible sous 60 %, fort à partir de 80 %, rien à dire sous 3 questions", () => {
  assert.equal(juger(c("A", 10, 5)).statut, "faible");
  assert.equal(juger(c("A", 5, 3)).statut, "moyen"); // 60 %
  assert.equal(juger(c("A", 5, 4)).statut, "fort"); // 80 %
  assert.equal(juger(c("A", 2, 0)).statut, "peu");
  assert.equal(juger(c("A", 0, 0)).taux, 0);
});

test("chapitres rangés, les plus faibles d'abord, et ce qui n'a pas été vu", () => {
  const [b] = bilan([c("A", 10, 9), c("B", 10, 4), c("C", 4, 1)], quiz);
  assert.deepEqual(b.faibles.map((x) => x.theme), ["C", "B"]);
  assert.deepEqual(b.forts.map((x) => x.theme), ["A"]);
  assert.deepEqual(b.nonVus, ["D"]);
});

test("la classe de l'élève paraît même sans réponse, une classe sans quiz non", () => {
  const liste = bilan([c("E", 3, 3, "seconde")], quiz, ["3eme", "6eme"]);
  assert.deepEqual(liste.map((b) => b.level), ["3eme", "seconde"]);
  assert.deepEqual(liste[0].nonVus, ["A", "B", "C", "D"]);
});
