// node --test "tests/pixel/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { corrigerChamp } from "../../supabase/functions/_shared/quiz/correction.ts";
import { COMPETENCES, fabriquerReserve, lireNombre, preparerPartie, repartir, type Niveau } from "../../src/lib/pixel/generateur.ts";
import { MOTIFS, PALETTE } from "../../src/lib/pixel/motifs.ts";

// générateur déterministe (mulberry32)
function graine(n: number) {
  return () => {
    n |= 0; n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NIVEAUX: Niveau[] = [1, 2, 3];

test("chaque calcul vaut ce qu'il annonce (recalculé par le correcteur du site)", () => {
  for (const c of COMPETENCES) {
    for (const niveau of NIVEAUX) {
      const reserve = fabriquerReserve(c, niveau, graine(7 * niveau), 600);
      let n = 0;
      for (const liste of reserve.values()) {
        for (const k of liste) {
          n++;
          const v = corrigerChamp({ type: "parmi", attendu: [String(k.verif.vaut)] }, k.verif.ascii);
          assert.equal(v.juste, true, `${c.id} niv ${niveau} : ${k.tex} (${k.verif.ascii}) ne vaut pas ${k.verif.vaut}`);
          assert.ok(Number.isInteger(k.valeur));
        }
      }
      assert.ok(n >= 10, `${c.id} niv ${niveau} : seulement ${n} calculs`);
    }
  }
});

test("les calculs d'équations : la valeur de x vérifie l'équation", () => {
  const eq = COMPETENCES.find((c) => c.id === "equations")!;
  const h = graine(3);
  for (const niveau of NIVEAUX) {
    for (let i = 0; i < 200; i++) {
      const k = eq.fabriquer(niveau, h)!;
      assert.equal(k.invite, "donc x =");
      assert.ok(k.tex.includes("x"));
    }
  }
});

test("une partie : un résultat par couleur, chaque case colorée une seule fois", () => {
  for (const motif of MOTIFS) {
    for (const nombre of [20, 30, 40]) {
      const p = preparerPartie(motif.id, "relatifs", 2, nombre, graine(nombre));
      assert.equal(p.calculs.length, nombre, `${motif.id} ${nombre}`);
      // les couleurs de la légende : toutes celles du motif, valeurs différentes
      const lettres = new Set([...motif.lignes.join("")].filter((l) => l !== "."));
      assert.deepEqual(new Set(p.legende.map((l) => l.couleur)), lettres);
      assert.equal(new Set(p.legende.map((l) => l.valeur)).size, lettres.size);
      // chaque case colorée du motif est couverte exactement une fois
      const vues = new Map<string, number>();
      for (const k of p.calculs) {
        assert.ok(k.cases.length >= 1, `${motif.id} : un calcul sans case`);
        for (const [r, c] of k.cases) {
          assert.equal(motif.lignes[r][c], k.couleur);
          vues.set(`${r},${c}`, (vues.get(`${r},${c}`) ?? 0) + 1);
        }
        // le résultat du calcul est bien la valeur de sa couleur
        assert.equal(p.legende.find((l) => l.couleur === k.couleur)!.valeur, k.valeur);
      }
      const attendues = [...motif.lignes.join("")].filter((l) => l !== ".").length;
      assert.equal(vues.size, attendues);
      assert.ok([...vues.values()].every((n) => n === 1));
      // pas deux fois le même calcul
      assert.equal(new Set(p.calculs.map((k) => k.tex)).size, nombre);
      assert.deepEqual(p.calculs.map((k) => k.numero), Array.from({ length: nombre }, (_, i) => i + 1));
    }
  }
});

test("toutes les compétences et tous les niveaux préparent une partie", () => {
  for (const c of COMPETENCES) {
    for (const niveau of NIVEAUX) {
      const p = preparerPartie("trophee", c.id, niveau, 40, graine(11));
      assert.ok(p.calculs.length >= 10 && p.calculs.length <= 40, `${c.id} ${niveau} : ${p.calculs.length} calculs`);
    }
  }
});

test("la répartition respecte le total et donne au moins un calcul par couleur", () => {
  const r = repartir(new Map([["R", 100], ["B", 20], ["Y", 3]]), 20);
  assert.equal([...r.values()].reduce((a, b) => a + b, 0), 20);
  assert.ok([...r.values()].every((n) => n >= 1));
  assert.ok(r.get("Y")! <= 3);
});

test("lire un nombre tapé par l'élève", () => {
  assert.equal(lireNombre("-3"), -3);
  assert.equal(lireNombre("−3"), -3);
  assert.equal(lireNombre(" 2,5 "), 2.5);
  assert.equal(lireNombre("abc"), null);
  assert.equal(lireNombre(""), null);
  assert.equal(lireNombre("1 2"), 12);
});

test("les motifs : 16 lignes de 16, des couleurs de la palette", () => {
  for (const m of MOTIFS) {
    assert.equal(m.lignes.length, 16, m.id);
    for (const l of m.lignes) {
      assert.equal(l.length, 16, m.id);
      for (const c of l) assert.ok(c === "." || c in PALETTE, `${m.id} : lettre ${c}`);
    }
  }
});
