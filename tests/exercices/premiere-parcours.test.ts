// node --test tests/exercices/premiere-parcours.test.ts
// Les trois parcours de Première (spé maths, tronc commun, STMG) ont leurs propres exercices interactifs et leurs propres jeux.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPITRES, NIVEAUX, chapitresDuNiveau, genererSerieChapitre, niveauDepuis, trouverChapitre } from "../../src/lib/exercices/catalogue.ts";
import { NB_QUESTIONS, cleQuestion } from "../../src/lib/exercices/commun.ts";
import { NIVEAUX_JEU, SCENARIOS, genererEnquete, niveauJeuDepuis } from "../../src/lib/jeux/enquetes.ts";
import { genererCalculs } from "../../src/lib/jeux/chrono.ts";
import { genererMemory } from "../../src/lib/jeux/memory.ts";
import { choisirMots, motsDuNiveau } from "../../src/lib/jeux/mots.ts";
import { genererSerieEnigmes } from "../../src/lib/jeux/enigmes.ts";

const PARCOURS = ["premiere_spe", "premiere_tc", "premiere_stmg"] as const;
const titres = (n: (typeof PARCOURS)[number]) => chapitresDuNiveau(n).map((c) => c.titre);

test("Première est divisée en trois parcours, dans les exercices comme dans les jeux", () => {
  const ids = NIVEAUX.map((n) => n.id);
  const idsJeu = NIVEAUX_JEU.map((n) => n.id);
  for (const p of PARCOURS) {
    assert.ok(ids.includes(p), `exercices : ${p}`);
    assert.ok(idsJeu.includes(p), `jeux : ${p}`);
  }
  assert.ok(!ids.includes("premiere" as never) && !(idsJeu as string[]).includes("premiere"));
});

test("les anciens liens « premiere » mènent à la spé maths", () => {
  assert.equal(niveauDepuis("premiere"), "premiere_spe");
  assert.equal(niveauJeuDepuis("premiere"), "premiere_spe");
  assert.equal(niveauDepuis("premiere_tc"), "premiere_tc");
  assert.equal(niveauJeuDepuis("premiere_stmg"), "premiere_stmg");
  assert.equal(niveauDepuis("n'importe quoi"), null);
  assert.equal(niveauJeuDepuis(null), null);
});

test("les chapitres de chaque parcours suivent son programme", () => {
  assert.deepEqual(titres("premiere_spe"), [
    "Second degré",
    "Dérivation",
    "Fonction exponentielle",
    "Suites",
    "Trigonométrie",
    "Produit scalaire",
    "Géométrie repérée",
    "Probabilités",
    "Variables aléatoires",
  ]);
  assert.deepEqual(titres("premiere_tc"), ["Suites", "Probabilités"]);
  assert.deepEqual(titres("premiere_stmg"), ["Second degré", "Dérivation", "Suites", "Probabilités"]);
});

test("le tronc commun et la STMG n'ont ni produit scalaire, ni loi binomiale", () => {
  for (const p of ["premiere_tc", "premiere_stmg"] as const) {
    for (const c of chapitresDuNiveau(p)) {
      assert.ok(!Object.keys(c.generateurs).includes("binomiale"), `${p}/${c.id}`);
      assert.ok(!/scalaire/i.test(c.titre));
    }
  }
  const stmg = chapitresDuNiveau("premiere_stmg");
  assert.ok(!stmg.some((c) => c.exercices.some((e) => e.id === "usuelles")), "dérivées de 1/x et de √x : spé maths");
  assert.ok(chapitresDuNiveau("premiere_tc").every((c) => c.id !== "second-degre"));
});

test("la spé maths garde les identifiants d'avant (les scores déjà gagnés restent)", () => {
  for (const id of ["second-degre", "derivation", "suites", "produit-scalaire", "probabilites"]) {
    assert.equal(trouverChapitre(id)?.niveau, "premiere_spe", id);
  }
});

test("chaque exercice des parcours donne des séries propres, reproductibles, de questions distinctes", () => {
  for (const p of ["premiere_tc", "premiere_stmg"] as const) {
    for (const c of chapitresDuNiveau(p)) {
      assert.ok(c.exercices.length >= 2 && c.exercices.at(-1)?.id === "melange", c.id);
      for (const e of c.exercices) {
        assert.ok(e.id === "melange" || c.generateurs[e.id], `${c.id}/${e.id} sans générateur`);
        for (let g = 1; g <= 60; g++) {
          const serie = genererSerieChapitre(c, e.id, g);
          assert.equal(serie.length, NB_QUESTIONS);
          assert.equal(new Set(serie.map(cleQuestion)).size, NB_QUESTIONS, `${c.id}/${e.id} #${g}`);
          for (const q of serie) assert.ok(!/NaN|undefined/.test(q.enonce + q.explication));
          assert.deepEqual(serie, genererSerieChapitre(c, e.id, g));
        }
      }
    }
  }
});

test("les identifiants de chapitre restent uniques", () => {
  const ids = CHAPITRES.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("les jeux : chaque parcours a ses générateurs, ses mots et ses énigmes", () => {
  for (const p of PARCOURS) {
    assert.ok(motsDuNiveau(p).length >= 25, `mots ${p}`);
    for (let g = 1; g <= 40; g++) {
      assert.ok(genererCalculs(p, g).length >= 60, `chrono ${p}`);
      assert.equal(genererMemory(p, g).paires.length, 6, `memory ${p}`);
      assert.equal(choisirMots(p, g).length, 5);
      assert.equal(genererSerieEnigmes(p, g).length, 5);
      for (const s of SCENARIOS) assert.ok(genererEnquete(p, s.id, g).problemes.length >= 3, `enquête ${p}/${s.id}`);
    }
  }
});

test("jeux du tronc commun et de la STMG : aucune question de produit scalaire ni de loi binomiale", () => {
  const interdit = /\\vec|binomiale|\\mathcal\{B\}|trigonom|\\sin|\\cos/;
  for (const p of ["premiere_tc", "premiere_stmg"] as const) {
    for (let g = 1; g <= 200; g++) {
      for (const c of genererCalculs(p, g)) assert.ok(!interdit.test(c.enonce), `chrono ${p} : ${c.enonce}`);
      for (const pa of genererMemory(p, g).paires) assert.ok(!interdit.test(pa.a + pa.b), `memory ${p} : ${pa.a}`);
      for (const s of SCENARIOS) for (const q of genererEnquete(p, s.id, g).problemes) assert.ok(!interdit.test(q.enonce), `enquête ${p} : ${q.enonce}`);
    }
    for (const m of motsDuNiveau(p)) assert.ok(!/scalaire|binomiale|trigonom|radian|orthogonaux|exponentielle|bernoulli/i.test(m.mot), `${p} : ${m.mot}`);
  }
});
