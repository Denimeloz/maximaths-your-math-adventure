// node --test tests/themes.test.ts
// Les décors doivent laisser le texte lisible : contrastes WCAG AA vérifiés sur chaque grande surface.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SANS_IMAGE, THEMES, THEMES_AVENTURE, THEMES_SOBRES, THEME_ALEATOIRE, themeDeDepart, tirerTheme, trouverTheme } from "../src/lib/themes.ts";

const ENCRE = "218 75% 18%"; // --foreground
const MARINE = "218 81% 23%"; // --primary
const TEXTE_DISCRET = "218 20% 40%"; // --muted-foreground

function rgb(hsl: string): [number, number, number] {
  const [h, s, l] = hsl.replace(/%/g, "").split(/\s+/).map(Number);
  const S = s / 100;
  const L = l / 100;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}
const luminance = (hsl: string) => {
  const [r, g, b] = rgb(hsl).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

test("chaque thème a un identifiant unique, un nom et quatre surfaces", () => {
  assert.equal(new Set(THEMES.map((t) => t.id)).size, THEMES.length);
  assert.ok(THEMES.length >= 6);
  for (const t of THEMES) assert.ok(t.nom.length > 2 && t.fonds.length === 4, t.id);
});

test("texte courant, titres et texte discret : lisibles sur le ciel et sur le premier plan de chaque décor", () => {
  for (const t of THEMES) {
    for (const fond of t.fonds) {
      assert.ok(contraste(ENCRE, fond) >= 7, `${t.id} encre sur ${fond} : ${contraste(ENCRE, fond).toFixed(2)}`);
      assert.ok(contraste(MARINE, fond) >= 7, `${t.id} marine sur ${fond}`);
    }
    // le texte discret n'est posé que sur le ciel (le premier plan est tout en bas de l'écran)
    for (const fond of t.fonds.slice(0, 2)) {
      assert.ok(contraste(TEXTE_DISCRET, fond) >= 4.5, `${t.id} texte discret sur ${fond} : ${contraste(TEXTE_DISCRET, fond).toFixed(2)}`);
    }
  }
});

test("le tirage au hasard ne répète jamais le décor précédent, atteint tous les sobres et évite « sans image » et les décors d'aventure", () => {
  const vus = new Set<string>();
  let precedent: string | null = null;
  let graine = 7;
  const hasard = () => ((graine = (graine * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 400; i++) {
    const t = tirerTheme(hasard, precedent);
    assert.notEqual(t.id, precedent);
    assert.notEqual(t.id, SANS_IMAGE.id);
    assert.equal(t.famille, "sobre");
    vus.add(t.id);
    precedent = t.id;
  }
  assert.equal(vus.size, THEMES_SOBRES.length - 1);
  // valeurs extrêmes du hasard
  assert.ok(tirerTheme(() => 0.9999999, null));
  assert.ok(tirerTheme(() => 0, THEMES[0].id));
});

test("un thème choisi reste fixe, « au hasard » tire un thème connu", () => {
  assert.equal(themeDeDepart("lune").id, "lune");
  assert.equal(themeDeDepart(SANS_IMAGE.id).id, "classique");
  assert.ok(trouverTheme(themeDeDepart(THEME_ALEATOIRE).id));
  assert.equal(trouverTheme("inconnu"), undefined);
});

test("deux familles : les décors d'aventure restent choisissables à la main", () => {
  assert.ok(THEMES_SOBRES.length >= 7 && THEMES_AVENTURE.length === 7);
  assert.equal(THEMES_SOBRES.length + THEMES_AVENTURE.length, THEMES.length);
  for (const t of THEMES_AVENTURE) assert.equal(themeDeDepart(t.id).id, t.id);
});
