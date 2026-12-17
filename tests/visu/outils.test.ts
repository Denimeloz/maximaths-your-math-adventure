// node --test tests/visu/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { ALPHABET_CODE, REGLAGES_DEPART, assembler, cadreAffiche, cheminSvg, decouper, deplacementImage, deplacer, deplacerProjecteur, limiterVue, PROJECTEUR_DEPART, redimensionnerProjecteur, epaisseur, lireCode, nouveauCode, styleImage, tailleEmoji, tailleReduite, tourner, traceTouchee, transformerTraces, zoomer, EMOJIS, type Trace } from "../../src/lib/visu/outils.ts";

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

test("le centre du zoom ne sort jamais de l'image", () => {
  // sans zoom, rien à déplacer
  assert.deepEqual(limiterVue(1, 0.4, -0.4), { zoom: 1, x: 0, y: 0 });
  // zoom ×2 : la zone visible fait la moitié de l'image, son centre reste à ±0,25
  assert.deepEqual(limiterVue(2, 0.9, -0.9), { zoom: 2, x: 0.25, y: -0.25 });
  // zoom trop fort : ramené au maximum
  assert.equal(limiterVue(50, 0, 0).zoom, 4);
  let r = { ...REGLAGES_DEPART, zoom: 2 };
  r = deplacer(r, 0.1, 0);
  r = deplacer(r, 0.5, 0);
  assert.equal(r.x, 0.25);
  // on dézoome : le centre est ramené dans l'image
  r = zoomer(r, -1);
  assert.deepEqual([r.zoom, r.x], [1, 0]);
});

test("le zoom décalé : pourcentage pour une photo, pixels pour une vidéo", () => {
  const r = { ...REGLAGES_DEPART, zoom: 2, x: 0.25, y: -0.1 };
  assert.equal(styleImage(r).transform, "rotate(0deg) scale(2, 2) translate(-25%, 10%)");
  assert.equal(styleImage(r, { largeur: 800, hauteur: 450 }).transform, "rotate(0deg) scale(2, 2) translate(-200px, 45px)");
  assert.equal(styleImage({ ...REGLAGES_DEPART, zoom: 2 }).transform, "rotate(0deg) scale(2, 2)");
});

test("un glissement à l'écran se retrouve dans les axes de l'image, malgré rotation et miroir", () => {
  assert.deepEqual(deplacementImage(0.1, 0.2, { quarts: 0, miroir: false }), { dx: 0.1, dy: 0.2 });
  assert.deepEqual(deplacementImage(0.1, 0.2, { quarts: 2, miroir: false }), { dx: -0.1, dy: -0.2 });
  assert.deepEqual(deplacementImage(0.1, 0.2, { quarts: 0, miroir: true }), { dx: -0.1, dy: 0.2 });
  // un quart de tour : tirer vers la droite de l'écran = tirer vers le haut de l'image
  assert.deepEqual(deplacementImage(0.1, 0, { quarts: 1, miroir: false }), { dx: 0, dy: -0.1 });
});

test("la taille de l'image d'une vidéo dans sa boîte", () => {
  const c = cadreAffiche(1000, 400, 1920, 1080);
  assert.equal(Math.round(c.largeur), 711);
  assert.equal(c.hauteur, 400);
  assert.equal(c.ouvert.y, 1);
  assert.ok(Math.abs(c.ouvert.x - 1000 / 711.1111) < 1e-3);
  assert.deepEqual(cadreAffiche(300, 600, 1920, 1080), { largeur: 300, hauteur: 168.75, ouvert: { x: 1, y: 600 / 168.75 } });
  assert.deepEqual(cadreAffiche(300, 600, 0, 0), { largeur: 300, hauteur: 600, ouvert: { x: 1, y: 1 } });
});

test("pas de noir dans la boîte : le déplacement tient compte des bandes noires", () => {
  // la boîte est 1,4 fois plus large que l'image : à ×2, l'image dépasse encore de (1 − 1,4/2)/2 = 0,15 de chaque côté
  assert.equal(limiterVue(2, 0.9, 0, 4, { x: 1.4, y: 1 }).x, 0.15);
  // à ×1,3 elle ne remplit pas la boîte : rien à déplacer
  assert.equal(limiterVue(1.3, 0.9, 0, 4, { x: 1.4, y: 1 }).x, 0);
});

test("l'éclat s'ajoute au filtre, et le projecteur reste dans l'écran", () => {
  assert.equal(styleImage({ ...REGLAGES_DEPART, eclat: 1.5 }).filter, "brightness(1.5)");
  assert.equal(styleImage({ ...REGLAGES_DEPART, eclat: 1.5, noirEtBlanc: true }).filter, "grayscale(1) contrast(1.4) brightness(1.5)");
  const p = deplacerProjecteur(PROJECTEUR_DEPART, 5, -5);
  assert.deepEqual([p.x, p.y], [0.5, 0]);
  const q = redimensionnerProjecteur(PROJECTEUR_DEPART, 5, -5);
  assert.deepEqual([q.l, q.h], [0.75, 0.08]);
});

test("les traces du direct passent dans la photo au même endroit, à l'échelle", () => {
  const traces: Trace[] = [
    { genre: "trait", couleur: "#dc2626", largeur: 10, opacite: 1, points: [[100, 50], [200, 150]] },
    { genre: "emoji", emoji: "✅", x: 480, y: 270, taille: 40 },
  ];
  // la photo fait deux fois la taille de l'image du direct
  const [trait, emoji] = transformerTraces(traces, { kx: 2, ky: 2 });
  assert.deepEqual(trait, { genre: "trait", couleur: "#dc2626", largeur: 20, opacite: 1, points: [[200, 100], [400, 300]] });
  assert.deepEqual(emoji, { genre: "emoji", emoji: "✅", x: 960, y: 540, taille: 80 });
  // l'original n'est pas modifié
  assert.deepEqual((traces[1] as { x: number }).x, 480);
});

test("un recadrage décale puis met à l'échelle", () => {
  const [e] = transformerTraces([{ genre: "emoji", emoji: "❌", x: 600, y: 400, taille: 30 }], { dx: -400, dy: -300, kx: 2, ky: 2 });
  assert.deepEqual(e, { genre: "emoji", emoji: "❌", x: 400, y: 200, taille: 60 });
});

test("la coupe et les coches font partie des émojis", () => {
  for (const e of ["🏆", "✅", "❌", "✔️"]) assert.ok((EMOJIS as readonly string[]).includes(e), e);
});
