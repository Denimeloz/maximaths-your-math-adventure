// node --test "tests/quiz/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { tirer, type Historique } from "../../supabase/functions/_shared/quiz/tirage.ts";
import { traiter, type Ligne, type Membre, type Source } from "../../supabase/functions/_shared/quiz/service.ts";

// Questions inventées pour les tests : aucune question du quiz n'est recopiée ici (dépôt public).
const LIGNES: Ligne[] = Array.from({ length: 20 }, (_, i) => ({
  id: `q${i}`,
  level: "3eme",
  theme: i < 12 ? "Calcul littéral" : "Fonctions",
  enonce: `Question inventée ${i}`,
  figure: null,
  champs: [{ type: "developpee", attendu: "7*t+2" }],
  solution: "solution secrète",
  a_retenir: "retenir secret",
}));

const signales: { question: string; saisies: string[]; message: string }[] = [];
let essaisPermis: number | null = null;
const source: Source = {
  essais: async () => essaisPermis,
  resumer: async () => LIGNES.map(({ id, level, theme }) => ({ id, level, theme })),
  lire: async (ids) => LIGNES.filter((l) => ids.includes(l.id)),
  signaler: async (question, saisies, message) => {
    if (message === "trop") return "plein";
    signales.push({ question, saisies, message });
    return "garde";
  },
};

const ids = LIGNES.map((l) => l.id);
const passes = (liste: string[], juste: boolean, quand = 1): Historique =>
  Object.fromEntries(liste.map((id, k) => [id, { juste, quand: quand + k }]));

test("tirage : les jamais posées d'abord, 3 ratées au plus sur 10", () => {
  const historique = { ...passes(ids.slice(0, 6), false), ...passes(ids.slice(6, 10), true) };
  for (let essai = 0; essai < 50; essai++) {
    const q = tirer(ids, historique, 10);
    assert.equal(new Set(q).size, 10);
    assert.equal(q.filter((id) => historique[id]?.juste === false).length, 3);
    assert.equal(q.filter((id) => historique[id]?.juste).length, 0);
    assert.equal(q.filter((id) => !historique[id]).length, 7);
  }
  assert.equal(tirer(ids, historique, 5).filter((id) => historique[id]?.juste === false).length, 1);
});

test("tirage : quand tout a été vu, les ratées puis les réussies les plus anciennes", () => {
  const historique = { ...passes(ids.slice(0, 4), false), ...passes(ids.slice(4), true, 100) };
  const q = tirer(ids, historique, 10);
  assert.deepEqual([...q].sort(), [...ids.slice(0, 4), ...ids.slice(4, 10)].sort());
});

test("tirage : moins de questions que demandé", () => {
  assert.equal(tirer(ids.slice(0, 3), {}, 10).length, 3);
});

test("aucune réponse avant d'avoir répondu", async () => {
  const r = await traiter(source, { action: "tirer", level: "3eme", nombre: 10 });
  assert.equal(r.statut, 200);
  const texte = JSON.stringify(r.corps);
  for (const secret of ["7*t+2", "secrète", "secret", "attendu", "a_retenir", "solution"]) {
    assert.ok(!texte.includes(secret), `fuite : ${secret}`);
  }
  assert.deepEqual((r.corps as { questions: { champs: { variables: string[] }[] }[] }).questions[0].champs[0].variables, ["t"]);
});

test("infos et filtre par chapitre", async () => {
  const infos = (await traiter(source, { action: "infos" })).corps as { niveaux: { total: number }[] };
  assert.equal(infos.niveaux[0].total, 20);
  const r = await traiter(source, { action: "tirer", level: "3eme", nombre: 5, themes: ["Fonctions"] });
  const questions = (r.corps as { questions: { theme: string }[] }).questions;
  assert.equal(questions.length, 5);
  assert.ok(questions.every((q) => q.theme === "Fonctions"));
});

test("correction", async () => {
  const bonne = (await traiter(source, { action: "corriger", id: "q1", saisies: ["2+7t"] })).corps as {
    juste: boolean;
    solution: string;
  };
  assert.equal(bonne.juste, true);
  assert.equal(bonne.solution, "solution secrète");
  const vide = (await traiter(source, { action: "corriger", id: "q1", saisies: [""] })).corps as { juste: boolean };
  assert.equal(vide.juste, false);
});

function faux(deja: Historique = {}) {
  const gardees: { partie: string; id: string; juste: boolean }[] = [];
  const ouvertes: { ids: string[]; reprise: boolean }[] = [];
  const membre: Membre = {
    historique: async () => deja,
    ouvrir: async (_level, ids, reprise) => `p${ouvertes.push({ ids, reprise })}`,
    noter: async (partie, question, juste) => {
      if (!ouvertes[Number(partie.slice(1)) - 1]?.ids.includes(question.id)) return false;
      gardees.push({ partie, id: question.id, juste });
      return true;
    },
  };
  return { membre, gardees, ouvertes };
}

type Tirage = { questions: { id: string }[]; partie?: string };

test("élève connecté : quiz ouvert, réponses gardées", async () => {
  const { membre, gardees, ouvertes } = faux();
  const r = (await traiter(source, { action: "tirer", level: "3eme", nombre: 5 }, membre)).corps as Tirage;
  assert.equal(r.partie, "p1");
  assert.deepEqual(ouvertes[0], { ids: r.questions.map((q) => q.id), reprise: false });
  const c = (await traiter(source, { action: "corriger", id: r.questions[0].id, saisies: ["7t+2"], partie: "p1" }, membre))
    .corps as { juste: boolean; enregistree: boolean };
  assert.deepEqual([c.juste, c.enregistree], [true, true]);
  assert.deepEqual(gardees, [{ partie: "p1", id: r.questions[0].id, juste: true }]);
});

test("élève connecté : l'historique du compte passe avant celui de l'appareil", async () => {
  const { membre } = faux(passes(ids.slice(0, 10), true));
  const r = (
    await traiter(source, { action: "tirer", level: "3eme", nombre: 10, historique: passes(ids.slice(0, 10), false) }, membre)
  ).corps as Tirage;
  assert.deepEqual(r.questions.map((q) => q.id).sort(), ids.slice(10).sort());
});

test("visiteur : rien n'est gardé", async () => {
  const r = (await traiter(source, { action: "tirer", level: "3eme", nombre: 5 })).corps as Tirage;
  assert.equal(r.partie, undefined);
  const c = (await traiter(source, { action: "corriger", id: "q1", saisies: ["1"], partie: "p1" })).corps as {
    enregistree: boolean;
  };
  assert.equal(c.enregistree, false);
});

test("reprise des erreurs : quiz marqué, sans note", async () => {
  const { membre, ouvertes } = faux();
  const r = (await traiter(source, { action: "reprendre", ids: ["q1", "q2"] }, membre)).corps as Tirage;
  assert.equal(r.partie, "p1");
  assert.equal(ouvertes[0].reprise, true);
  assert.equal((await traiter(source, { action: "reprendre", ids: [] }, membre)).statut, 400);
  // jusqu’à 20 erreurs (le plus long quiz), pas davantage
  assert.equal((await traiter(source, { action: "reprendre", ids }, membre)).statut, 200);
  assert.equal((await traiter(source, { action: "reprendre", ids: [...ids, "q0"] }, membre)).statut, 400);
});

test("base en panne : le quiz continue sans enregistrer", async () => {
  const panne = async () => {
    throw new Error("panne simulée");
  };
  const membre: Membre = { historique: panne, ouvrir: panne, noter: panne };
  const r = await traiter(source, { action: "tirer", level: "3eme", nombre: 5 }, membre);
  assert.equal((r.corps as Tirage).questions.length, 5);
  const c = await traiter(source, { action: "corriger", id: "q1", saisies: ["7t+2"], partie: "p1" }, membre);
  assert.equal((c.corps as { juste: boolean }).juste, true);
});

test("signaler une erreur : gardée, raccourcie, limitée", async () => {
  const r = await traiter(source, { action: "signaler", id: "q3", saisies: ["x".repeat(500)], message: "  " + "a".repeat(900) });
  assert.deepEqual([r.statut, r.corps], [200, { recu: true }]);
  assert.deepEqual(
    [signales[0].question, signales[0].saisies[0].length, signales[0].message.length],
    ["q3", 120, 300],
  );
  assert.equal((await traiter(source, { action: "signaler", id: "inconnue", saisies: [] })).statut, 404);
  assert.equal((await traiter(source, { action: "signaler", id: "q3", saisies: "x" })).statut, 400);
  assert.equal((await traiter(source, { action: "signaler", id: "q3", saisies: [], message: "trop" })).statut, 429);
  assert.equal(signales.length, 1);
});

test("interrupteur : éteint rien ne change, allumé le visiteur est limité", async () => {
  const demande = (essais: number) => ({ action: "tirer", level: "3eme", nombre: 5, essais });
  assert.equal((await traiter(source, demande(99))).statut, 200);
  essaisPermis = 5;
  try {
    assert.equal((await traiter(source, demande(4))).statut, 200);
    assert.equal((await traiter(source, demande(5))).statut, 403);
    // un compte n'est jamais limité, administrateur compris (connecté sans être « membre »)
    assert.equal((await traiter(source, demande(99), undefined, true)).statut, 200);
    assert.equal((await traiter(source, demande(99), faux().membre)).statut, 200);
    const infos = (await traiter(source, { action: "infos" })).corps as { essais: number | null };
    assert.equal(infos.essais, 5);
  } finally {
    essaisPermis = null;
  }
});

test("demandes refusées", async () => {
  for (const demande of [
    null,
    { action: "autre" },
    { action: "tirer", level: "3eme", nombre: 50 },
    { action: "tirer", level: "cm2", nombre: 5 },
    { action: "corriger", id: "inconnue", saisies: [] },
    { action: "corriger", id: "q1", saisies: "x" },
  ]) {
    assert.ok((await traiter(source, demande)).statut >= 400, JSON.stringify(demande));
  }
});

test("nombre de questions : 5, 10, 15 ou 20, rien d'autre", async () => {
  for (const nombre of [5, 10, 15, 20]) {
    const r = await traiter(source, { action: "tirer", level: "3eme", nombre });
    assert.equal((r.corps as Tirage).questions.length, nombre);
  }
  for (const nombre of [0, 7, 25, 1000]) {
    assert.equal((await traiter(source, { action: "tirer", level: "3eme", nombre })).statut, 400, String(nombre));
  }
});

test("ceintures : comptées dans les infos, une seule ceinture au tirage", async () => {
  // questions inventées : seul le code compte
  const codes = ["6e-auto-cb-blanche-q1", "6e-auto-cb-blanche-q2", "6e-auto-cb-blanche-q3", "6e-auto-cb-jaune-q1", "6e-auto-cb-noire-q1", "6e-auto-tech-x5-q1", "3e-auto-f5-q1"];
  const lignes: Ligne[] = codes.map((code, i) => ({
    id: `c${i}`, code, level: code.startsWith("6e") ? "6eme" : "3eme", theme: "Calcul mental", enonce: `Calcul inventé ${i}`,
    figure: null, champs: [{ type: "nombre", attendu: "1" }], solution: "s", a_retenir: "r",
  }));
  const s: Source = { ...source, resumer: async () => lignes.map(({ id, code, level, theme }) => ({ id, code, level, theme })), lire: async (ids) => lignes.filter((l) => ids.includes(l.id)) };
  const infos = (await traiter(s, { action: "infos" })).corps as { niveaux: { level: string; ceintures: { ceinture: string; nombre: number }[] }[] };
  assert.deepEqual(infos.niveaux.find((n) => n.level === "6eme")?.ceintures, [
    { ceinture: "blanche", nombre: 3 }, { ceinture: "jaune", nombre: 1 }, { ceinture: "noire", nombre: 1 },
  ]);
  assert.deepEqual(infos.niveaux.find((n) => n.level === "3eme")?.ceintures, []);
  const t = (await traiter(s, { action: "tirer", level: "6eme", nombre: 5, ceinture: "blanche" })).corps as { questions: { id: string }[] };
  assert.deepEqual(t.questions.map((q) => q.id).sort(), ["c0", "c1", "c2"]);
  // une ceinture inconnue est ignorée : on retombe sur les chapitres
  const autre = (await traiter(s, { action: "tirer", level: "6eme", nombre: 5, ceinture: "rose" })).corps as { questions: unknown[] };
  assert.equal(autre.questions.length, 5);
  // une classe sans cette ceinture : rien à tirer
  assert.equal((await traiter(s, { action: "tirer", level: "3eme", nombre: 5, ceinture: "blanche" })).statut, 404);
});
