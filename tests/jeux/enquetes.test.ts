import test from "node:test";
import assert from "node:assert/strict";
import {
  NB_INDICES_ENQUETE,
  NIVEAUX_JEU,
  SCENARIOS,
  estJuste,
  genererEnquete,
  lireNombre,
  nb,
  scoreEnquete,
  suspectsRestants,
  texteIndice,
} from "../../src/lib/jeux/enquetes.ts";

test("après tous les indices, un seul suspect reste : le coupable", () => {
  for (const n of NIVEAUX_JEU) {
    for (const s of SCENARIOS) {
      for (let g = 1; g <= 120; g++) {
        const e = genererEnquete(n.id, s.id, g);
        assert.equal(e.suspects.length, 6);
        assert.equal(new Set(e.suspects.map((x) => x.traits.join(""))).size, 6, "profils distincts");
        assert.equal(new Set(e.suspects.map((x) => x.nom)).size, 6, "noms distincts");
        const restants = suspectsRestants(e, NB_INDICES_ENQUETE);
        assert.deepEqual(restants, [e.coupable]);
        // chaque indice enlève au moins un suspect de moins que l'indice précédent ou pareil, jamais le coupable
        for (let k = 0; k <= NB_INDICES_ENQUETE; k++) assert.ok(suspectsRestants(e, k).includes(e.coupable));
        assert.equal(texteIndice(e, 0).startsWith("Le coupable "), true);
      }
    }
  }
});

test("les problèmes : trois énoncés différents, réponses finies et propres", () => {
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 400; g++) {
      const e = genererEnquete(n.id, "compas", g);
      assert.equal(e.problemes.length, NB_INDICES_ENQUETE);
      assert.equal(new Set(e.problemes.map((p) => p.enonce)).size, NB_INDICES_ENQUETE);
      for (const p of e.problemes) {
        assert.ok(Number.isFinite(p.reponse), p.enonce);
        for (const t of [p.enonce, p.explication, p.indice]) assert.ok(!/NaN|undefined|Infinity|\+-|--/.test(t), t);
        // la réponse affichée puis retapée est reconnue
        assert.ok(estJuste(nb(p.reponse), p), `${p.enonce} -> ${nb(p.reponse)}`);
        // les $ sont bien appariés
        for (const t of [p.enonce, p.explication, p.indice]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, t);
      }
    }
  }
});

test("les réponses sont des nombres simples (au plus deux décimales)", () => {
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 400; g++) {
      for (const p of genererEnquete(n.id, "theoreme", g).problemes) {
        assert.ok(Math.abs(p.reponse * 100 - Math.round(p.reponse * 100)) < 1e-6, `${p.enonce} ${p.reponse}`);
      }
    }
  }
});

test("même graine, même enquête", () => {
  const a = genererEnquete("seconde", "calculatrice", 4242);
  const b = genererEnquete("seconde", "calculatrice", 4242);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, genererEnquete("seconde", "calculatrice", 4243));
});

test("lecture des réponses tapées", () => {
  assert.equal(lireNombre("3,5"), 3.5);
  assert.equal(lireNombre(" 12 "), 12);
  assert.equal(lireNombre("−4"), -4);
  assert.equal(lireNombre("3/4"), 0.75);
  assert.equal(lireNombre("abc"), null);
  assert.equal(lireNombre(""), null);
  assert.equal(lireNombre("1/0"), null);
});

test("le score reste entre 0 et 100 et récompense la rapidité de raisonnement", () => {
  assert.equal(scoreEnquete(3, 0, 0), 100);
  assert.ok(scoreEnquete(3, 0, 0) > scoreEnquete(2, 1, 0));
  assert.ok(scoreEnquete(3, 0, 0) > scoreEnquete(3, 0, 1));
  assert.equal(scoreEnquete(0, 5, 9), 0);
});
