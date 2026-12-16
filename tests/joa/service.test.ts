// node --test "tests/joa/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { attenduLisible, plan, tirer, traiter, type Ligne, type Niveau } from "../../supabase/functions/_shared/joa/service.ts";
import { depotEnMemoire } from "../../supabase/functions/_shared/joa/memoire.ts";

// Banque inventée pour les tests : aucune question réelle n'est recopiée ici (dépôt public).
const NIVEAUX: Niveau[] = ["bronze", "argent", "or"];
function banque(parNiveau = 30): { fiches: { numero: number; titre: string; methode: string }[]; questions: Ligne[] } {
  const fiches = [1, 2, 3].map((numero) => ({ numero, titre: `Fiche ${numero}`, methode: `méthode ${numero}` }));
  const questions: Ligne[] = [];
  for (const f of fiches) {
    for (const niveau of NIVEAUX) {
      for (let rang = 1; rang <= parNiveau; rang++) {
        questions.push({
          id: `t-${f.numero}-${niveau[0]}-${rang}`, fiche: f.numero, niveau, rang,
          enonce: `$${rang} + ${f.numero}$`, oral: `${rang} plus ${f.numero}`,
          champs: [{ type: "nombre", attendu: String(rang + f.numero) }], solution: `solution secrète ${rang}`,
        });
      }
    }
  }
  // une durée, deux champs
  questions.push({
    id: "t-duree", fiche: 3, niveau: "bronze", rang: 99, enonce: "1 h 20 min + 1 h 10 min", oral: "x",
    champs: [{ type: "nombre", attendu: "2", unite: "h", etiquette: "heures" }, { type: "nombre", attendu: "30", unite: "min", etiquette: "minutes" }],
    solution: "2 h 30",
  });
  return { fiches, questions };
}

// générateur déterministe (mulberry32)
function graine(n: number) {
  return () => {
    n |= 0; n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const demander = (d: Record<string, unknown>, b = banque(), g = graine(1)): Promise<any> => traiter(depotEnMemoire(b), d, g);

test("les fiches et les épreuves sont publiques, sans question", async () => {
  const r = await demander({ action: "fiches" });
  assert.equal(r.statut, 200);
  assert.equal(r.corps.fiches.length, 3);
  assert.deepEqual(r.corps.epreuves.map((e: { code: string }) => e.code), ["arc", "perche", "haies"]);
  assert.ok(!JSON.stringify(r.corps).includes("secrète"));
});

test("une épreuve : 20 questions, sans réponse ni solution", async () => {
  const r = await demander({ action: "epreuve", epreuve: "arc", niveau: "argent", fiches: [1, 2] });
  assert.equal(r.statut, 200);
  assert.equal(r.corps.questions.length, 20);
  assert.equal(r.corps.temps, 210);
  const texte = JSON.stringify(r.corps);
  assert.ok(!texte.includes("attendu") && !texte.includes("secrète") && !texte.includes("solution"));
  assert.deepEqual(r.corps.questions.map((q: { numero: number }) => q.numero), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.equal(new Set(r.corps.questions.map((q: { id: string }) => q.id)).size, 20);
});

test("les haies donnent 12 secondes par question", async () => {
  const r = await demander({ action: "epreuve", epreuve: "haies", niveau: "bronze", fiches: [1] });
  assert.equal(r.corps.temps, 12);
  assert.equal(r.corps.parQuestion, true);
});

test("les questions montent en difficulté (une seule fiche)", () => {
  const { questions } = banque();
  const index = questions.filter((q) => q.fiche === 1).map(({ id, fiche, niveau, rang }) => ({ id, fiche, niveau, rang }));
  const tirees = tirer(index, [1], "argent", graine(5));
  const rangs = tirees.map((q) => q.rang);
  assert.equal(tirees.length, 20);
  assert.deepEqual(rangs, [...rangs].sort((a, b) => a - b));
  assert.ok(rangs[0] <= 5 && rangs[19] >= 26);
});

test("le niveau progressif : 7 bronze, 7 argent, 6 or", () => {
  const p = plan("progressif");
  assert.equal(p.length, 20);
  assert.deepEqual(NIVEAUX.map((n) => p.filter((x) => x.niveau === n).length), [7, 7, 6]);
  const { questions } = banque();
  const index = questions.map(({ id, fiche, niveau, rang }) => ({ id, fiche, niveau, rang }));
  const tirees = tirer(index, [1, 2, 3], "progressif", graine(2));
  assert.deepEqual(tirees.map((q) => q.niveau), p.map((x) => x.niveau));
});

test("chaque fiche choisie revient à peu près autant de fois", () => {
  const { questions } = banque();
  const index = questions.map(({ id, fiche, niveau, rang }) => ({ id, fiche, niveau, rang }));
  const tirees = tirer(index, [1, 2, 3], "bronze", graine(3));
  const parFiche = [1, 2, 3].map((f) => tirees.filter((q) => q.fiche === f).length);
  assert.ok(parFiche.every((n) => n >= 6 && n <= 7), String(parFiche));
});

test("la même graine redonne la même épreuve", async () => {
  const a = await demander({ action: "epreuve", epreuve: "arc", niveau: "or", fiches: [1, 2, 3] }, banque(), graine(9));
  const b = await demander({ action: "epreuve", epreuve: "arc", niveau: "or", fiches: [1, 2, 3] }, banque(), graine(9));
  assert.deepEqual(a.corps, b.corps);
});

test("demandes invalides refusées", async () => {
  for (const d of [
    { action: "epreuve", epreuve: "natation", niveau: "or", fiches: [1] },
    { action: "epreuve", epreuve: "arc", niveau: "platine", fiches: [1] },
    { action: "epreuve", epreuve: "arc", niveau: "or", fiches: [] },
    { action: "epreuve", epreuve: "arc", niveau: "or", fiches: [42] },
    { action: "epreuve", epreuve: "arc", niveau: "or" },
    { action: "inconnue" },
  ]) {
    const r = await demander(d);
    assert.equal(r.statut, 400, JSON.stringify(d));
  }
});

test("pas assez de questions : 409", async () => {
  const r = await demander({ action: "epreuve", epreuve: "arc", niveau: "or", fiches: [1] }, banque(5));
  assert.equal(r.statut, 409);
});

// ---------- la correction ----------

async function feuille(epreuve: string, saisir: (q: { id: string }, i: number, attendus: Map<string, string>) => string[]) {
  const b = banque();
  const attendus = new Map(b.questions.map((q) => [q.id, q.champs[0].attendu as string]));
  const e = await demander({ action: "epreuve", epreuve, niveau: "bronze", fiches: [1, 2, 3] }, b, graine(4));
  const reponses = e.corps.questions.map((q: { id: string }, i: number) => ({ id: q.id, saisies: saisir(q, i, attendus) }));
  return demander({ action: "corriger", epreuve, reponses }, b);
}

test("tir à l'arc : une bonne réponse = 1 point", async () => {
  const r = await feuille("arc", (q, i, a) => [i % 2 === 0 ? a.get(q.id)! : "0"]);
  assert.equal(r.statut, 200);
  assert.equal(r.corps.score, 10);
  assert.equal(r.corps.note, 10);
  assert.equal(r.corps.resultats.filter((x: { juste: boolean }) => x.juste).length, 10);
});

test("la virgule française et les cases vides", async () => {
  const b = banque();
  const r = await demander({
    action: "corriger", epreuve: "arc",
    reponses: [
      { id: "t-1-b-1", saisies: ["2"] }, { id: "t-1-b-2", saisies: [" "] }, { id: "t-1-b-3", saisies: [] }, { id: "t-1-b-4", saisies: ["cinq"] },
    ],
  }, b);
  assert.deepEqual(r.corps.resultats.map((x: { juste: boolean }) => x.juste), [true, false, false, false]);
  assert.equal(r.corps.note, 5);
});

test("saut à la perche : la première erreur arrête la correction", async () => {
  const r = await feuille("perche", (q, i, a) => [i === 4 ? "0" : a.get(q.id)!]);
  assert.equal(r.corps.score, 4);
  assert.equal(r.corps.note, 4);
  assert.equal(r.corps.resultats.filter((x: { juste: boolean }) => x.juste).length, 19);
});

test("saut à la perche : tout juste = 20", async () => {
  const r = await feuille("perche", (q, _i, a) => [a.get(q.id)!]);
  assert.equal(r.corps.score, 20);
});

test("110 m haies : comme le tir à l'arc", async () => {
  const r = await feuille("haies", (q, i, a) => [i === 0 ? "0" : a.get(q.id)!]);
  assert.equal(r.corps.score, 19);
});

test("la correction renvoie la réponse, la solution et la méthode", async () => {
  const r = await demander({ action: "corriger", epreuve: "arc", reponses: [{ id: "t-2-a-3", saisies: ["0"] }] });
  assert.equal(r.corps.resultats[0].attendu, "5");
  assert.equal(r.corps.resultats[0].solution, "solution secrète 3");
  assert.deepEqual(r.corps.methodes, [{ numero: 2, titre: "Fiche 2", methode: "méthode 2" }]);
});

test("une durée a deux cases, les deux doivent être justes", async () => {
  const d = (saisies: string[]) => demander({ action: "corriger", epreuve: "arc", reponses: [{ id: "t-duree", saisies }] });
  assert.equal((await d(["2", "30"])).corps.resultats[0].juste, true);
  assert.equal((await d(["2", "20"])).corps.resultats[0].juste, false);
  assert.equal((await d(["2", ""])).corps.resultats[0].juste, false);
  assert.equal((await d(["2", "30"])).corps.resultats[0].attendu, "2 h 30 min");
});

test("feuille illisible ou question inconnue : refusée", async () => {
  for (const reponses of [[], "x", [{ saisies: ["1"] }], [{ id: "a" }, { id: "a" }], [{ id: "inconnue", saisies: ["1"] }], Array.from({ length: 21 }, (_, i) => ({ id: `t-1-b-${i + 1}` }))]) {
    const r = await demander({ action: "corriger", epreuve: "arc", reponses });
    assert.equal(r.statut, 400, JSON.stringify(reponses).slice(0, 60));
  }
});

test("la réponse attendue se lit avec une virgule et un espace fin pour les milliers", () => {
  assert.equal(attenduLisible([{ type: "nombre", attendu: "2.5" }]), "2,5");
  assert.equal(attenduLisible([{ type: "nombre", attendu: "56056" }]), "56 056");
  assert.equal(attenduLisible([{ type: "nombre", attendu: "0.0003" }]), "0,0003");
});
