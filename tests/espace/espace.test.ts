// node --test "tests/espace/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { encouragement, rythme, salutation } from "../../src/lib/espace.ts";

const midi = (jour: string) => new Date(`${jour}T12:00:00Z`);

test("salutation selon l'heure", () => {
  assert.equal(salutation(7), "Bonjour");
  assert.equal(salutation(14), "Bon après-midi");
  assert.equal(salutation(20), "Bonsoir");
  assert.equal(salutation(2), "Bonsoir");
});

test("rythme : aucune activité", () => {
  const r = rythme([], midi("2027-01-05"));
  assert.equal(r.serie, 0);
  assert.equal(r.total, 0);
  assert.equal(r.semaine.length, 7);
  assert.ok(r.semaine.every((j) => !j.actif));
  assert.equal(r.semaine[6].aujourdhui, true);
});

test("rythme : trois jours d'affilée jusqu'à aujourd'hui", () => {
  const r = rythme(["2027-01-05T08:00:00Z", "2027-01-04T20:00:00Z", "2027-01-03T10:00:00Z", "2027-01-01T10:00:00Z"], midi("2027-01-05"));
  assert.equal(r.serie, 3);
  assert.equal(r.total, 4);
});

test("rythme : la série continue si l'élève n'a pas encore travaillé aujourd'hui", () => {
  const r = rythme(["2027-01-04T08:00:00Z", "2027-01-03T08:00:00Z"], midi("2027-01-05"));
  assert.equal(r.serie, 2);
});

test("rythme : un jour manqué coupe la série", () => {
  const r = rythme(["2027-01-05T08:00:00Z", "2027-01-03T08:00:00Z"], midi("2027-01-05"));
  assert.equal(r.serie, 1);
});

test("rythme : plusieurs activités le même jour comptent une fois", () => {
  const r = rythme(["2027-01-05T08:00:00Z", "2027-01-05T09:00:00Z", "2027-01-05T10:00:00Z"], midi("2027-01-05"));
  assert.equal(r.serie, 1);
  assert.equal(r.total, 1);
});

test("rythme : la semaine montre les jours travaillés, du plus ancien à aujourd'hui", () => {
  const r = rythme(["2027-01-05T08:00:00Z", "2027-01-01T08:00:00Z"], midi("2027-01-05"));
  assert.deepEqual(r.semaine.map((j) => j.cle), ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05"]);
  assert.deepEqual(r.semaine.map((j) => j.actif), [false, false, true, false, false, false, true]);
});

test("encouragement", () => {
  assert.match(encouragement(0, false), /lancer/);
  assert.match(encouragement(4, false), /garder ta série/);
  assert.match(encouragement(1, true), /démarre/);
  assert.match(encouragement(9, true), /en feu/);
});
