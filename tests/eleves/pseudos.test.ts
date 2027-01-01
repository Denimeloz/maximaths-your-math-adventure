// node --test "tests/eleves/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { compact, nomCompact, premierLibre, premierPrenom, propositions } from "../../supabase/functions/_shared/pseudos.ts";

test("compact : sans accent, sans espace, sans apostrophe", () => {
  assert.equal(compact("Aïcha N'Guessan"), "aichanguessan");
  assert.equal(compact("  Kouamé "), "kouame");
});

test("premierPrenom garde le premier prénom seulement", () => {
  assert.equal(premierPrenom("Marie Claire Ange"), "marie");
  assert.equal(premierPrenom("Jean-Marc"), "jeanmarc");
  assert.equal(premierPrenom("  "), "");
});

test("nomCompact réunit les mots du nom", () => {
  assert.equal(nomCompact("De Souza"), "desouza");
});

test("trois propositions dans le même ordre : prénom entier, 3 lettres, initiale", () => {
  const p = propositions("Alexandre", "Kouassi");
  assert.deepEqual(p.map((x) => x.base), ["alexandre.kouassi", "ale.kouassi", "a.kouassi"]);
  assert.deepEqual(p.map((x) => x.etiquette), ["Complet", "Court", "Très court"]);
});

test("un nom très long est coupé à 12 lettres", () => {
  const p = propositions("Alexandre", "Kouassiyaoadjoua");
  assert.equal(p[0].base, "alexandre.kouassiyaoad");
  assert.ok(p.every((x) => x.base.length <= 25));
});

test("plusieurs prénoms : seul le premier compte", () => {
  const p = propositions("Marie Claire Ange", "Kone");
  assert.equal(p[0].base, "marie.kone");
});

test("prénom court : jamais deux propositions identiques, et toujours trois si possible", () => {
  const p = propositions("Awa", "Kone");
  const bases = p.map((x) => x.base);
  assert.equal(new Set(bases).size, bases.length);
  assert.equal(bases.length, 3);
  assert.equal(bases[0], "awa.kone");
});

test("prénom d'une lettre : propositions distinctes", () => {
  const bases = propositions("A", "Kouassiyaoadjoua").map((x) => x.base);
  assert.equal(new Set(bases).size, bases.length);
  assert.ok(bases.length >= 2);
});

test("aucun pseudo ne contient autre chose que a-z, 0-9 et un point", () => {
  for (const [prenom, nom] of [["Aïcha", "N'Guessan"], ["Jean-Marc", "De la Fontaine"], ["Zoé", "Øster"]]) {
    for (const x of propositions(prenom, nom)) assert.match(x.base, /^[a-z0-9]+(\.[a-z0-9]+)?$/);
  }
});

test("prénom ou nom vide : un pseudo de repli", () => {
  assert.equal(propositions("", "")[0].base, "eleve");
  assert.equal(propositions("Awa", "")[0].base, "awa");
});

test("premierLibre numérote les homonymes", () => {
  assert.equal(premierLibre("ale.kone", new Set()), "ale.kone");
  assert.equal(premierLibre("ale.kone", new Set(["ale.kone"])), "ale.kone2");
  assert.equal(premierLibre("ale.kone", new Set(["ale.kone", "ale.kone2"])), "ale.kone3");
});
