import test from "node:test";
import assert from "node:assert/strict";
import { LEVEL_IDS, PREMIERE_PARCOURS, quizLevels } from "../../src/lib/levels.ts";
import { compterBanque } from "../../src/lib/quiz/banque-calcul.ts";

test("chaque parcours de Première a sa banque, avec l'ancienne en repli", () => {
  assert.deepEqual(quizLevels("premiere_spe"), ["premiere_spe", "premiere"]);
  assert.deepEqual(quizLevels("premiere_tc"), ["premiere_tc", "premiere"]);
  assert.deepEqual(quizLevels("premiere_stmg"), ["premiere_stmg", "premiere"]);
});

test("l'ancienne classe « premiere » mène à la spé maths, les autres classes ne changent pas", () => {
  assert.deepEqual(quizLevels("premiere"), ["premiere_spe", "premiere"]);
  for (const id of ["6eme", "5eme", "4eme", "3eme", "seconde", "terminale"]) assert.deepEqual(quizLevels(id), [id]);
  assert.deepEqual(quizLevels(null), []);
  assert.deepEqual(quizLevels(undefined), []);
});

test("le repli ne fait jamais choisir une banque d'un autre parcours", () => {
  for (const p of PREMIERE_PARCOURS) {
    const autres = PREMIERE_PARCOURS.filter((q) => q !== p);
    for (const a of autres) assert.ok(!quizLevels(p).includes(a));
  }
});

test("la page de réglages trie les classes dans l'ordre : les parcours suivent la Première", () => {
  const i = (id: string) => LEVEL_IDS.indexOf(id as (typeof LEVEL_IDS)[number]);
  assert.ok(i("seconde") < i("premiere_spe") && i("premiere_spe") < i("premiere_tc") && i("premiere_tc") < i("premiere_stmg") && i("premiere_stmg") < i("terminale"));
});

test("le comptage de la banque met les parcours de Première dans l'ordre", () => {
  const l = (level: string) => ({ level, theme: "T", hidden: false, hors_serie: true, automatism_id: null });
  const { classes } = compterBanque([l("terminale"), l("premiere_stmg"), l("premiere_spe"), l("premiere_tc"), l("seconde")], new Set());
  assert.deepEqual(classes.map((c) => c.level), ["seconde", "premiere_spe", "premiere_tc", "premiere_stmg", "terminale"]);
});
