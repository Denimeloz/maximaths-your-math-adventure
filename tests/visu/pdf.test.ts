// node --test tests/visu/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { construirePdf, taillePage } from "../../src/lib/visu/pdf.ts";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 0xff, 0xd9]);

test("la page garde les proportions de la photo", () => {
  assert.deepEqual(taillePage(1600, 1200), { l: 842, h: 631.5 });
  assert.deepEqual(taillePage(800, 1600), { l: 421, h: 842 });
});

test("le PDF a une page par photo et une table des références juste", () => {
  const pdf = construirePdf([
    { jpeg: JPEG, largeur: 1600, hauteur: 1200 },
    { jpeg: JPEG, largeur: 800, hauteur: 1600 },
  ]);
  const texte = new TextDecoder("latin1").decode(pdf);
  assert.ok(texte.startsWith("%PDF-1.4"));
  assert.ok(texte.trimEnd().endsWith("%%EOF"));
  assert.match(texte, /\/Count 2 /);
  assert.equal((texte.match(/\/Type \/Page /g) ?? []).length, 2);

  // chaque entrée de la table pointe exactement sur « n 0 obj »
  const debut = Number(/startxref\n(\d+)/.exec(texte)![1]);
  assert.equal(texte.slice(debut, debut + 4), "xref");
  const entrees = [...texte.slice(debut).matchAll(/(\d{10}) 00000 n /g)].map((m) => Number(m[1]));
  assert.equal(entrees.length, 8);
  entrees.forEach((o, i) => assert.equal(texte.slice(o, o + `${i + 1} 0 obj`.length), `${i + 1} 0 obj`));

  // les octets du JPEG sont recopiés tels quels
  const jpegs = [...pdf.subarray(0).entries()].filter(([i]) => pdf[i] === 0xff && pdf[i + 1] === 0xd8 && pdf[i + 2] === 0xff && pdf[i + 3] === 0xe0);
  assert.equal(jpegs.length, 2);
  assert.throws(() => construirePdf([]), /Aucune photo/);
});
