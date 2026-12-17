// node --test tests/visu/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { redresser, trouverFeuille, type Pixels, type Point } from "../../src/lib/visu/redresser.ts";

function dedans([x, y]: Point, q: Point[]): boolean {
  let signe = 0;
  for (let i = 0; i < q.length; i++) {
    const [ax, ay] = q[i];
    const [bx, by] = q[(i + 1) % q.length];
    const p = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (p === 0) continue;
    if (signe && Math.sign(p) !== signe) return false;
    signe = Math.sign(p);
  }
  return true;
}

/** Une table sombre, une feuille claire de travers, quelques lignes d'écriture. */
function photo(quad: Point[], largeur = 640, hauteur = 480): Pixels {
  const data = new Uint8ClampedArray(largeur * hauteur * 4);
  for (let y = 0; y < hauteur; y++) {
    for (let x = 0; x < largeur; x++) {
      const feuille = dedans([x + 0.5, y + 0.5], quad);
      const v = feuille ? (y % 40 < 3 ? 60 : 245) : 40 + ((x * 7 + y * 13) % 12);
      const o = (y * largeur + x) * 4;
      data[o] = data[o + 1] = data[o + 2] = v;
      data[o + 3] = 255;
    }
  }
  return { data, width: largeur, height: hauteur };
}

test("les quatre coins de la feuille sont retrouvés", () => {
  const vrai: Point[] = [[120, 70], [560, 110], [520, 420], [80, 380]];
  const coins = trouverFeuille(photo(vrai));
  assert.ok(coins, "feuille non trouvée");
  coins.forEach((c, i) => {
    const ecart = Math.hypot(c[0] - vrai[i][0], c[1] - vrai[i][1]);
    assert.ok(ecart < 8, `coin ${i} à ${ecart.toFixed(1)} px du vrai coin`);
  });
});

test("une feuille qui remplit déjà l'image, ou une image sans feuille, ne donne rien", () => {
  assert.equal(trouverFeuille(photo([[0, 0], [640, 0], [640, 480], [0, 480]])), null);
  assert.equal(trouverFeuille(photo([[300, 200], [330, 200], [330, 230], [300, 230]])), null);
});

test("la feuille remise à plat est un rectangle clair aux bonnes proportions", () => {
  const vrai: Point[] = [[120, 70], [560, 110], [520, 420], [80, 380]];
  const img = photo(vrai);
  const plat = redresser(img, trouverFeuille(img)!);
  // largeur ≈ 440, hauteur ≈ 310
  assert.ok(Math.abs(plat.width - 442) < 25 && Math.abs(plat.height - 312) < 25, `${plat.width} × ${plat.height}`);
  // à l'intérieur : du papier (clair) ou de l'écriture (sombre), jamais de la table (40 à 51)
  let table = 0;
  const marge = 8;
  for (let y = marge; y < plat.height - marge; y++) {
    for (let x = marge; x < plat.width - marge; x++) {
      const v = plat.data[(y * plat.width + x) * 4];
      if (v < 54 && v > 38 && (v - 40) % 1 === 0 && v < 52) table++;
    }
  }
  assert.ok(table < plat.width * plat.height * 0.01, `${table} pixels de table dans la feuille`);
});
