// node --test tests/visu/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { ALPHABET_CODE, REGLAGES_DEPART, assembler, cheminSvg, decouper, epaisseur, lireCode, nouveauCode, styleImage, tailleEmoji, tailleReduite, tourner, traceTouchee, zoomer, type Trace } from "../../src/lib/visu/outils.ts";

test("un code a six caractères lisibles, et se relit tel quel", () => {
  for (let i = 0; i < 200; i++) {
    const c = nouveauCode();
    assert.equal(c.length, 6);
    assert.ok([...c].every((x) => ALPHABET_CODE.includes(x)));
    assert.equal(lireCode(c.toLowerCase()), c);
  }
  assert.ok(!/[01OILS5]/.test(ALPHABET_CODE));
});

test("un code invalide est refusé", () => {
  assert.equal(lireCode(""), null);
  assert.equal(lireCode(null), null);
  assert.equal(lireCode("ABC12"), null);
  assert.equal(lireCode("ABCDEFG"), null);
  assert.equal(lireCode("ABC0EF"), null);
  assert.equal(lireCode(" a b c 2 3 4 "), "ABC234");
});

test("une photo découpée puis réassemblée est identique", () => {
  const photo = Uint8Array.from({ length: 100_003 }, (_, i) => (i * 31) % 256);
  const morceaux = decouper(photo, 16_000);
  assert.equal(morceaux.length, 7);
  assert.ok(morceaux.every((m) => m.length <= 16_000));
  assert.deepEqual(assembler(morceaux), photo);
  assert.deepEqual(decouper(new Uint8Array(0)), []);
});

test("zoom borné, rotation par quarts de tour, miroir", () => {
  let r = REGLAGES_DEPART;
  r = zoomer(r, -0.5);
  assert.equal(r.zoom, 1);
  for (let i = 0; i < 10; i++) r = zoomer(r, 0.5);
  assert.equal(r.zoom, 4);
  for (let i = 0; i < 5; i++) r = tourner(r);
  assert.equal(r.quarts, 1);
  assert.equal(styleImage({ ...r, miroir: true, noirEtBlanc: true }).transform, "rotate(90deg) scale(-4, 4)");
  assert.match(styleImage({ ...r, noirEtBlanc: true }).filter, /grayscale/);
  assert.equal(styleImage(REGLAGES_DEPART).filter, "none");
});

test("réduire une photo ne l'agrandit jamais", () => {
  assert.deepEqual(tailleReduite(4000, 3000), { largeur: 1600, hauteur: 1200 });
  assert.deepEqual(tailleReduite(3000, 4000), { largeur: 1200, hauteur: 1600 });
  assert.deepEqual(tailleReduite(800, 600), { largeur: 800, hauteur: 600 });
});

test("un trait devient un chemin SVG, un appui un point", () => {
  assert.equal(cheminSvg([]), "");
  assert.equal(cheminSvg([[10, 20]]), "M 10 20 l 0.01 0");
  assert.equal(cheminSvg([[0, 0], [5, 5], [10, 0]]), "M 0 0 L 5 5 L 10 0");
});

test("la gomme trouve la trace touchée, la plus récente d'abord", () => {
  const traces: Trace[] = [
    { genre: "trait", couleur: "#000", largeur: 4, opacite: 1, points: [[0, 0], [100, 0]] },
    { genre: "emoji", emoji: "✅", x: 50, y: 50, taille: 40 },
    { genre: "trait", couleur: "#000", largeur: 4, opacite: 1, points: [[0, 2], [100, 2]] },
  ];
  assert.equal(traceTouchee(traces, 50, 1, 3), 2, "deux traits superposés : le dernier");
  assert.equal(traceTouchee(traces, 50, 60, 3), 1);
  assert.equal(traceTouchee(traces, 50, 200, 3), -1);
  assert.equal(traceTouchee([{ genre: "trait", couleur: "#000", largeur: 4, opacite: 1, points: [[10, 10]] }], 11, 11, 2), 0);
});

test("les épaisseurs suivent la largeur de la photo", () => {
  assert.equal(epaisseur(1000, "stylo"), 8);
  assert.ok(epaisseur(1000, "surligneur") > epaisseur(1000, "stylo"));
  assert.equal(tailleEmoji(1000), 70);
});
