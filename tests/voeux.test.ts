// node --test tests/voeux.test.ts
// Écran de vœux : période du 1er au 10 janvier 2027 (Abidjan), une fois par visite, jamais sur un lien direct.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dansLaPeriodeDesVoeux, pageSansVoeux, voeuxAAfficher } from "../src/lib/voeux.ts";

const le = (j: number, h = 12, m = 0) => Date.UTC(2027, 0, j, h, m);

test("la période couvre du 1er janvier 00 h au 10 janvier 23 h 59", () => {
  assert.equal(dansLaPeriodeDesVoeux(Date.UTC(2026, 11, 31, 23, 59)), false);
  assert.equal(dansLaPeriodeDesVoeux(le(1, 0, 0)), true);
  assert.equal(dansLaPeriodeDesVoeux(le(10, 23, 59)), true);
  assert.equal(dansLaPeriodeDesVoeux(le(11, 0, 0)), false);
});

test("affichage à l'arrivée sur l'accueil, une seule fois par visite", () => {
  assert.equal(voeuxAAfficher(le(4), "/", "", false), true);
  assert.equal(voeuxAAfficher(le(4), "/", "", true), false);
});

test("hors période : rien, sauf aperçu avec ?voeux=1", () => {
  assert.equal(voeuxAAfficher(le(15), "/", "", false), false);
  assert.equal(voeuxAAfficher(le(15), "/", "?voeux=1", true), true);
  assert.equal(voeuxAAfficher(le(15), "/quiz/direct/ABC", "?voeux=1", false), true);
});

test("jamais sur un lien direct : quiz, invitation, activation, connexion, administration", () => {
  for (const chemin of ["/quiz/direct/ABC123", "/quiz", "/rejoindre/XYZ", "/activer", "/auth", "/admin", "/admin/courses", "/enquete/CODE"]) {
    assert.equal(pageSansVoeux(chemin), true, chemin);
    assert.equal(voeuxAAfficher(le(4), chemin, "", false), false, chemin);
  }
  for (const chemin of ["/", "/niveau/6eme/cours", "/automatismes", "/about", "/quizz-autre"]) {
    assert.equal(pageSansVoeux(chemin), false, chemin);
  }
});
