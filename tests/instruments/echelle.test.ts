// node --test tests/instruments/
import { test } from "node:test";
import assert from "node:assert/strict";
import { CARTE, MAX_PX_PAR_CM, MIN_PX_PAR_CM, PX_PAR_CM_DEFAUT, bornerEchelle, largeurReelle } from "../../src/lib/instruments/echelle.ts";

test("la valeur par défaut est celle d'un écran à 96 pixels par pouce", () => {
  assert.ok(Math.abs(PX_PAR_CM_DEFAUT - 37.795) < 0.01);
});

test("l'échelle est bornée, et une valeur absurde revient à la valeur par défaut", () => {
  assert.equal(bornerEchelle(5), MIN_PX_PAR_CM);
  assert.equal(bornerEchelle(500), MAX_PX_PAR_CM);
  assert.equal(bornerEchelle(40), 40);
  assert.equal(bornerEchelle(Number.NaN), PX_PAR_CM_DEFAUT);
  assert.equal(bornerEchelle(Infinity), PX_PAR_CM_DEFAUT);
});

test("une feuille de 32 cm à 40 pixels par centimètre fait 1280 pixels", () => {
  assert.equal(largeurReelle(32, 40), 1280);
});

test("la carte bancaire a les dimensions de la norme", () => {
  assert.equal(CARTE.largeur, 8.56);
  assert.ok(Math.abs(CARTE.hauteur - 5.398) < 1e-9);
});
