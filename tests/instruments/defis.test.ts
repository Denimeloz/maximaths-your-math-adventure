import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TYPES_DEFIS, ajusterCercle, angleAu, creerDefi, segments, verifierAngle, verifierCercle, verifierParalleles, verifierPerpendiculaires, verifierRectangle, verifierSegment, verifierTriangle,
  type TraceDefi,
} from "../../src/lib/instruments/defis.ts";
import { RAD, echantillonnerArc, type Pt } from "../../src/lib/instruments/geometrie.ts";

const trait = (a: Pt, b: Pt): TraceDefi => ({ genre: "trait", pts: [a, b] });
const polaire = (o: Pt, longueur: number, deg: number): Pt => [o[0] + longueur * Math.cos(deg * RAD), o[1] + longueur * Math.sin(deg * RAD)];
const proche = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test("segments : traits droits seulement, les courbes et les trop courts sont ignorés", () => {
  const arc: TraceDefi = { genre: "trait", pts: echantillonnerArc(0, 0, 5, 0, 90) };
  const court = trait([0, 0], [0.2, 0]);
  const aMainLevee: TraceDefi = { genre: "trait", pts: [[0, 0], [2, 0.05], [4, -0.05], [6, 0]] };
  const res = segments([arc, court, aMainLevee, trait([1, 1], [1, 7]), { genre: "point", p: [1, 1], nom: "A" }]);
  assert.equal(res.length, 2);
  proche(res[0].longueur, 6);
  proche(res[1].longueur, 6);
});

test("angleAu : angles usuels", () => {
  proche(angleAu([0, 0], [1, 0], [0, 1]), 90);
  proche(angleAu([0, 0], [1, 0], [-1, 0]), 180);
  proche(angleAu([0, 0], polaire([0, 0], 3, 10), polaire([0, 0], 3, 350)), 20);
});

test("défi segment : longueur juste, trop courte, aucun tracé", () => {
  const v = verifierSegment(7);
  assert.equal(v([trait([2, 2], [9.1, 2])]).ok, true);
  const trop = v([trait([2, 2], [8, 2])]);
  assert.equal(trop.ok, false);
  assert.match(trop.message, /6,0 cm/);
  assert.equal(v([]).ok, false);
});

test("défi angle : bon angle, mauvais angle, côtés trop courts", () => {
  const O: Pt = [5, 5];
  const v = verifierAngle(50);
  assert.equal(v([trait(O, polaire(O, 6, 0)), trait(O, polaire(O, 5, -50))]).ok, true);
  const faux = v([trait(O, polaire(O, 6, 0)), trait(O, polaire(O, 5, -70))]);
  assert.equal(faux.ok, false);
  assert.match(faux.message, /70°/);
  assert.equal(v([trait(O, polaire(O, 1, 0)), trait(O, polaire(O, 1, -50))]).ok, false);
  assert.equal(v([trait(O, polaire(O, 6, 0)), trait([20, 20], [25, 20])]).ok, false);
});

test("défi perpendiculaires : longueurs dans un ordre ou dans l'autre", () => {
  const A: Pt = [4, 4];
  const v = verifierPerpendiculaires(5, 3);
  assert.equal(v([trait(A, [9, 4]), trait(A, [4, 7])]).ok, true);
  assert.equal(v([trait(A, [4, 9]), trait(A, [7, 4])]).ok, true);
  const longueurs = v([trait(A, [9, 4]), trait(A, [4, 8])]);
  assert.equal(longueurs.ok, false);
  assert.match(longueurs.message, /angle est droit/);
  const oblique = v([trait(A, [9, 4]), trait(A, polaire(A, 3, 70))]);
  assert.equal(oblique.ok, false);
  assert.match(oblique.message, /droit/);
});

test("défi parallèles : écart juste, trop grand, pas parallèles", () => {
  const v = verifierParalleles(6, 5, 3);
  assert.equal(v([trait([2, 2], [8, 2]), trait([3, 5], [8, 5])]).ok, true);
  const loin = v([trait([2, 2], [8, 2]), trait([3, 6], [8, 6])]);
  assert.equal(loin.ok, false);
  assert.match(loin.message, /4,0 cm/);
  assert.match(v([trait([2, 2], [8, 2]), trait([3, 5], [8, 6])]).message, /pas parallèles/);
  assert.equal(v([trait([2, 2], [8, 2])]).ok, false);
});

test("ajusterCercle : retrouve le centre et le rayon d'un arc", () => {
  const c = ajusterCercle(echantillonnerArc(10, 8, 4, 20, 200))!;
  proche(c.centre[0], 10, 1e-6);
  proche(c.centre[1], 8, 1e-6);
  proche(c.rayon, 4, 1e-6);
  proche(c.etendue, 180, 1e-6);
  assert.equal(ajusterCercle([[0, 0], [1, 1]]), null);
});

test("défi arc et cercle : rayon, étendue, courbe approximative", () => {
  const arc = (r: number, a1: number): TraceDefi => ({ genre: "trait", pts: echantillonnerArc(10, 8, r, 0, a1) });
  assert.equal(verifierCercle(4, 80, "arc de cercle")([arc(4, 120)]).ok, true);
  assert.equal(verifierCercle(4, 80, "arc de cercle")([arc(4, 40)]).ok, false);
  assert.match(verifierCercle(4, 80, "arc de cercle")([arc(5, 120)]).message, /5,0 cm/);
  assert.equal(verifierCercle(4, 300, "cercle")([arc(4, 359)]).ok, true);
  assert.equal(verifierCercle(4, 300, "cercle")([arc(4, 200)]).ok, false);
  assert.equal(verifierCercle(4, 80, "arc de cercle")([trait([0, 0], [5, 0])]).ok, false);
});

test("défi triangle : côtés justes dans le désordre, sommets qui ne se rejoignent pas", () => {
  const A: Pt = [2, 12];
  const B = polaire(A, 6, 0);
  // C à 5 de A et 4 de B
  const x = (36 + 25 - 16) / 12;
  const C: Pt = [A[0] + x, A[1] - Math.sqrt(25 - x * x)];
  const v = verifierTriangle([5, 4, 6]);
  assert.equal(v([trait(A, B), trait(B, C), trait(C, A)]).ok, true);
  assert.equal(v([trait(B, A), trait(C, B), trait(A, C)]).ok, true);
  assert.equal(verifierTriangle([5, 4, 7])([trait(A, B), trait(B, C), trait(C, A)]).ok, false);
  const ouvert = v([trait(A, B), trait(B, C), trait([C[0] + 3, C[1]], A)]);
  assert.equal(ouvert.ok, false);
  assert.match(ouvert.message, /triangle/);
});

test("défi triangle rectangle : côtés de l'angle droit", () => {
  const A: Pt = [3, 10];
  const B: Pt = [9, 10];
  const C: Pt = [3, 5];
  assert.equal(verifierRectangle(6, 5)([trait(A, B), trait(A, C), trait(B, C)]).ok, true);
  assert.equal(verifierRectangle(6, 4)([trait(A, B), trait(A, C), trait(B, C)]).ok, false);
  const quelconque = verifierRectangle(6, 5)([trait(A, B), trait(A, polaire(A, 5, -60)), trait(B, polaire(A, 5, -60))]);
  assert.equal(quelconque.ok, false);
  assert.match(quelconque.message, /angle droit/);
});

test("creerDefi : tous les types, nombres cohérents, même graine donne la même consigne", () => {
  const vus = new Set<string>();
  for (let g = 0; g < 140; g++) {
    const d = creerDefi(g);
    vus.add(d.type);
    assert.equal(d.consigne, creerDefi(g).consigne);
    assert.ok(d.conseil.length > 10);
    assert.equal(d.verifier([]).ok, false);
  }
  assert.equal(vus.size, TYPES_DEFIS.length);
});

test("creerDefi : un triangle demandé existe toujours (inégalité triangulaire)", () => {
  for (let g = 5; g < 500; g += 7) {
    const d = creerDefi(g);
    if (d.type !== "triangle") continue;
    const [a, b, c] = [...d.consigne.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
    assert.ok(a + b > c + 1 && a + c > b + 1 && b + c > a + 1, d.consigne);
  }
});
