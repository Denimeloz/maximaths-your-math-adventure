import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COMPAS, POIGNEE, REGLE, angleVers, articulation, bordLePlusProche, bordsSurFeuille, distance, distanceAuTrait, ecartAngle, echantillonnerArc,
  lettre, mine, projeterSurSegment, versFeuille, versInstrument, type Compas, type Pose, type Pt,
} from "../../src/lib/instruments/geometrie.ts";

const proche = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const procheP = (a: Pt, b: Pt, tol = 1e-9) => {
  proche(a[0], b[0], tol);
  proche(a[1], b[1], tol);
};

test("feuille et instrument : aller-retour exact, pour tous les angles", () => {
  for (const angle of [0, 30, 90, 137, -60, 270]) {
    const pose: Pose = { x: 5, y: 7, angle };
    const p: Pt = [3.2, -1.4];
    procheP(versInstrument(versFeuille(p, pose), pose), p);
  }
});

test("une rotation de 90° envoie l'axe de l'instrument vers le bas de la feuille", () => {
  procheP(versFeuille([2, 0], { x: 1, y: 1, angle: 90 }), [1, 3]);
});

test("projeterSurSegment : le pied de la perpendiculaire, ramené dans le segment", () => {
  const milieu = projeterSurSegment([3, 4], [0, 0], [10, 0]);
  procheP(milieu.point, [3, 0]);
  proche(milieu.t, 0.3);
  proche(milieu.distance, 4);
  const avant = projeterSurSegment([-5, 2], [0, 0], [10, 0]);
  procheP(avant.point, [0, 0]);
  assert.equal(avant.t, 0);
  assert.equal(projeterSurSegment([20, 0], [0, 0], [10, 0]).t, 1);
  assert.equal(projeterSurSegment([1, 1], [2, 2], [2, 2]).t, 0);
});

test("bordLePlusProche : le bon bord, ou rien quand on est trop loin", () => {
  const bords = bordsSurFeuille("regle", { x: 0, y: 0, angle: 0 });
  assert.equal(bords.length, 2);
  const haut = bordLePlusProche([5, 0.2], bords, 0.6);
  assert.deepEqual(haut, bords[0]);
  const bas = bordLePlusProche([5, REGLE.largeur - 0.1], bords, 0.6);
  assert.deepEqual(bas, bords[1]);
  assert.equal(bordLePlusProche([5, 1.5], bords, 0.6), null);
});

test("les poignées sont à l'intérieur des instruments", () => {
  assert.ok(POIGNEE.regle[0] < REGLE.longueur && POIGNEE.regle[1] > 0 && POIGNEE.regle[1] < REGLE.largeur);
  assert.ok(POIGNEE.equerre[0] + POIGNEE.equerre[1] < 14 && POIGNEE.equerre[0] > 0 && POIGNEE.equerre[1] > 0);
  assert.ok(POIGNEE.rapporteur[1] < 0);
});

test("compas : la mine est à l'écartement de la pointe, et l'articulation à la longueur d'une jambe des deux", () => {
  for (const angle of [0, 45, 90, 200, -120]) {
    for (const rayon of [1, 5, 12, 19]) {
      const c: Compas = { x: 10, y: 8, angle, rayon };
      const m = mine(c);
      proche(distance([c.x, c.y], m), rayon);
      const a = articulation(c);
      proche(distance(a, [c.x, c.y]), COMPAS.jambe, 1e-9);
      proche(distance(a, m), COMPAS.jambe, 1e-9);
    }
  }
});

test("compas : l'articulation est au-dessus de la feuille quand la mine est à droite de la pointe", () => {
  const a = articulation({ x: 10, y: 10, angle: 0, rayon: 6 });
  assert.ok(a[1] < 10);
  proche(a[0], 13);
});

test("ecartAngle : le plus court chemin, dans les deux sens", () => {
  proche(ecartAngle(350, 10), 20);
  proche(ecartAngle(10, 350), -20);
  proche(ecartAngle(0, 180), 180);
  proche(ecartAngle(90, 90), 0);
});

test("echantillonnerArc : commence et finit au bon endroit, tous les points sont sur le cercle", () => {
  const pts = echantillonnerArc(2, 3, 5, 0, 90);
  procheP(pts[0], [7, 3]);
  procheP(pts[pts.length - 1], [2, 8], 1e-9);
  for (const p of pts) proche(distance(p, [2, 3]), 5, 1e-9);
  const tour = echantillonnerArc(0, 0, 1, 10, 370);
  procheP(tour[0], tour[tour.length - 1]);
  const sens = echantillonnerArc(0, 0, 1, 0, -90);
  procheP(sens[sens.length - 1], [0, -1]);
});

test("angleVers : les quatre directions", () => {
  proche(angleVers([0, 0], [1, 0]), 0);
  proche(angleVers([0, 0], [0, 1]), 90);
  proche(angleVers([0, 0], [-1, 0]), 180);
  proche(angleVers([0, 0], [0, -1]), -90);
});

test("distanceAuTrait : au segment le plus proche", () => {
  const trait: Pt[] = [[0, 0], [10, 0], [10, 10]];
  proche(distanceAuTrait([5, 3], trait), 3);
  proche(distanceAuTrait([12, 5], trait), 2);
  assert.equal(distanceAuTrait([1, 1], []), Infinity);
  proche(distanceAuTrait([3, 4], [[0, 0]]), 5);
});

test("lettre : A à Z, puis A' ...", () => {
  assert.equal(lettre(0), "A");
  assert.equal(lettre(25), "Z");
  assert.equal(lettre(26), "A'");
  assert.equal(lettre(28), "C'");
});

test("compas : l'articulation reste en haut quand la mine passe à gauche ou au-dessus", () => {
  for (const angle of [90, 135, 180, 225, 270, -90, -135]) {
    const c: Compas = { x: 10, y: 10, angle, rayon: 6 };
    const m = mine(c);
    assert.ok(articulation(c)[1] <= (c.y + m[1]) / 2 + 1e-9, `angle ${angle}`);
  }
});
