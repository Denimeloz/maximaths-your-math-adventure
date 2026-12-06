// node --test tests/exercices/dossiers.test.ts
// L'avancement d'un élève dans un dossier d'exercices (espace professeur).
import { test } from "node:test";
import assert from "node:assert/strict";
import { avancement, enRetard, etatExercice, type Serie } from "../../src/lib/dossiersAvancement.ts";

const jour = (n: number) => new Date(Date.UTC(2026, 11, n, 10, 0, 0)).toISOString();
const dossier = {
  created_at: jour(5),
  date_limite: jour(10),
  exercices: [
    { chapitre_id: "suites", exercice_id: "arith" },
    { chapitre_id: "suites", exercice_id: "geo" },
    { chapitre_id: "vecteurs", exercice_id: "lire" },
  ],
};
const serie = (chapitre_id: string, exercice_id: string, score: number, quand: string): Serie => ({ chapitre_id, exercice_id, score, score_max: 5, created_at: quand });

test("un exercice est fait dès qu'une série terminée existe depuis la création du dossier", () => {
  const s = [serie("suites", "arith", 3, jour(6))];
  assert.deepEqual(etatExercice(s, dossier, dossier.exercices[0]), { fait: true, series: 1, meilleur: 60, dernier: jour(6) });
  assert.equal(etatExercice(s, dossier, dossier.exercices[1]).fait, false);
});

test("une série faite avant la création du dossier ne compte pas", () => {
  const s = [serie("suites", "arith", 5, jour(2))];
  assert.equal(etatExercice(s, dossier, dossier.exercices[0]).fait, false);
});

test("le meilleur score et la dernière série sont retenus", () => {
  const s = [serie("suites", "geo", 2, jour(6)), serie("suites", "geo", 4.5, jour(8)), serie("suites", "geo", 3, jour(9))];
  const e = etatExercice(s, dossier, dossier.exercices[1]);
  assert.equal(e.series, 3);
  assert.equal(e.meilleur, 90);
  assert.equal(e.dernier, jour(9));
});

test("l'avancement compte les exercices faits, pas les séries", () => {
  const s = [serie("suites", "arith", 1, jour(6)), serie("suites", "arith", 5, jour(7)), serie("vecteurs", "lire", 0, jour(7))];
  const a = avancement(s, dossier);
  assert.deepEqual(a, { faits: 2, total: 3, pourcentage: 67, dernier: jour(7) });
  assert.deepEqual(avancement([], dossier), { faits: 0, total: 3, pourcentage: 0, dernier: null });
  assert.equal(avancement([], { ...dossier, exercices: [] }).pourcentage, 0);
});

test("en retard : la date limite est passée et tout n'est pas fait", () => {
  const tout = [serie("suites", "arith", 5, jour(6)), serie("suites", "geo", 5, jour(6)), serie("vecteurs", "lire", 5, jour(6))];
  const apres = new Date(jour(11));
  const avant = new Date(jour(9));
  assert.equal(enRetard(dossier, avancement([], dossier), apres), true);
  assert.equal(enRetard(dossier, avancement([], dossier), avant), false);
  assert.equal(enRetard(dossier, avancement(tout, dossier), apres), false);
  assert.equal(enRetard({ date_limite: null }, avancement([], dossier), apres), false);
});
