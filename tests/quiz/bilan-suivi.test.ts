// node --test tests/quiz/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { bilanGeneral, statutNotion, type Libelles } from "../../src/lib/suivi/bilan.ts";
import { noter } from "../../src/lib/tables/moteur.ts";

const libelles: Libelles = {
  exercice: (n) => (n.startsWith("vecteurs/") ? { titre: "Vecteurs", detail: n.split("/")[1], lien: "/x" } : undefined),
  classe: (c) => c,
};

test("raté même après tous les essais : point faible tout de suite", () => {
  assert.equal(statutNotion(1, 0, 0), "faible");
  assert.equal(statutNotion(10, 9, 0), "faible");
  assert.equal(statutNotion(1, 1, 1), "peu");
  assert.equal(statutNotion(5, 4.5, 2), "fort");
  assert.equal(statutNotion(5, 3.5, 1), "moyen");
  assert.equal(statutNotion(5, 2, 1), "faible");
});

test("toutes les activités sont réunies, les plus fragiles d'abord", () => {
  const n = bilanGeneral(
    {
      chapitres: [{ level: "seconde", theme: "Fonctions", vues: 10, reussies: 9 }],
      suivi: [
        { domaine: "exercices", niveau: "seconde", notion: "vecteurs/coordonnees", vues: 1, points: 0, serie: 0 },
        { domaine: "jeux", niveau: "seconde", notion: "Calcul éclair", vues: 8, points: 6, serie: 2 },
      ],
      series: [
        // remplacé par le suivi question par question
        { chapitre_id: "vecteurs", exercice_id: "coordonnees", score: 5, score_max: 5, created_at: "2026-12-10" },
        { chapitre_id: "vecteurs", exercice_id: "lire", score: 4.5, score_max: 5, created_at: "2026-12-11" },
        { chapitre_id: "disparu", exercice_id: "x", score: 1, score_max: 5, created_at: "2026-12-11" },
      ],
      tables: noter({}, [{ a: 7, b: 8, juste: false }, { a: 7, b: 9, juste: false }, { a: 7, b: 6, juste: true }]),
    },
    libelles,
  );
  const par = Object.fromEntries(n.map((x) => [x.cle, x.statut]));
  assert.equal(par["exercices:vecteurs/coordonnees"], "faible");
  assert.equal(par["exercices:vecteurs/lire"], "fort");
  assert.equal(par["quiz:seconde:Fonctions"], "fort");
  assert.equal(par["tables:7"], "faible");
  assert.equal(par["jeux:seconde:Calcul éclair"], "moyen");
  assert.ok(!Object.keys(par).some((k) => k.includes("disparu")));
  assert.equal(n[0].taux, 0);
});
