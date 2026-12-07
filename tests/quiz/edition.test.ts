import test from "node:test";
import assert from "node:assert/strict";
import {
  attenduEnTexte, codesLies, essayer, memeContenu, texteEnAttendu, verifierContenu, type Contenu,
} from "../../src/lib/quiz/edition.ts";

const question = (o: Partial<Contenu> = {}): Contenu => ({
  enonce: "Calculer $2 + 3$.",
  figure: null,
  champs: [{ type: "nombre", attendu: "5" }],
  solution: "$5$",
  a_retenir: "",
  ...o,
});

test("une question saine peut être enregistrée", () => {
  assert.deepEqual(verifierContenu(question()), []);
});

test("l'énoncé, la solution et la réponse sont obligatoires", () => {
  const erreurs = verifierContenu(question({ enonce: " ", solution: "", champs: [{ type: "nombre", attendu: "" }] }));
  assert.equal(erreurs.length, 3);
});

test("un signe $ oublié est repéré", () => {
  const erreurs = verifierContenu(question({ enonce: "Calculer $2 + 3." }));
  assert.equal(erreurs.length, 1);
  assert.match(erreurs[0], /\$/);
});

test("une réponse attendue que le correcteur refuserait bloque l'enregistrement", () => {
  const erreurs = verifierContenu(question({ champs: [{ type: "irreductible", attendu: "2/4" }] }));
  assert.equal(erreurs.length, 1);
  assert.match(erreurs[0], /comptée fausse/);
});

test("plusieurs solutions et variantes de texte passent par une seule case", () => {
  assert.deepEqual(texteEnAttendu("ensemble", "-2 ; 3"), ["-2", "3"]);
  assert.equal(attenduEnTexte({ type: "ensemble", attendu: ["-2", "3"] }), "-2 ; 3");
  assert.deepEqual(texteEnAttendu("texte", "oui | vrai"), ["oui", "vrai"]);
  assert.equal(texteEnAttendu("texte", " croissante "), "croissante");
  assert.deepEqual(texteEnAttendu("texte", "oui", true), ["oui"]);
});

test("l'essai d'une réponse d'élève suit le correcteur du quiz", () => {
  const champ = { type: "nombre" as const, attendu: "5" };
  assert.equal(essayer(champ, "5")?.juste, true);
  assert.equal(essayer(champ, "6")?.juste, false);
  assert.equal(essayer(champ, "  "), null);
});

test("les exemplaires d'une question de Première sont retrouvés par leur code", () => {
  assert.deepEqual(codesLies("1re-abc-3"), ["1re-tc-abc-3", "1re-stmg-abc-3"]);
  assert.deepEqual(codesLies("1re-stmg-abc-3"), ["1re-abc-3", "1re-tc-abc-3"]);
  assert.deepEqual(codesLies("3e-abc-3"), []);
});

test("deux contenus identiques sont reconnus, une différence suffit à les séparer", () => {
  assert.equal(memeContenu(question(), question()), true);
  assert.equal(memeContenu(question(), question({ solution: "$6$" })), false);
  assert.equal(memeContenu(question(), question({ champs: [{ type: "nombre", attendu: "5", unite: "cm" }] })), false);
});
