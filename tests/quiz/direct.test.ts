// node --test "tests/quiz/*.test.*"
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DECOMPTE_MS, lirePseudo, MAX_JOUEURS, PAUSE_ANIMEE_MS, PAUSE_MS, points, TRANSITION_MS, traiterDirect, VIE_MS,
  type Outils, type Qui,
} from "../../supabase/functions/_shared/quiz/direct.ts";
import { depotEnMemoire } from "../../supabase/functions/_shared/quiz/direct-memoire.ts";
import { decouperAvatar } from "../../supabase/functions/_shared/quiz/avatars.ts";
import type { Ligne, Source } from "../../supabase/functions/_shared/quiz/service.ts";

// Questions inventées : aucune question du quiz n'est recopiée ici (dépôt public).
const LIGNES: Ligne[] = Array.from({ length: 12 }, (_, i) => ({
  id: `q${i}`, level: "3eme", theme: "Calcul littéral", enonce: `Question inventée ${i}`, figure: null,
  champs: [{ type: "developpee", attendu: "7*t+2" }], solution: "solution secrète", a_retenir: "retenir secret",
}));

const VISITEUR: Qui = { connecte: false, admin: false };
const ADMIN: Qui = { connecte: true, admin: true };

function monde(essais: number | null = null) {
  let heure = 1_000_000;
  let appels = 0;
  const source: Source = {
    resumer: async () => LIGNES.map(({ id, level, theme }) => ({ id, level, theme })),
    lire: async (ids) => LIGNES.filter((l) => ids.includes(l.id)),
    signaler: async () => "garde",
    essais: async () => essais,
  };
  const outils: Outils = { source, depot: depotEnMemoire(), prevenir: async () => { appels++; }, maintenant: () => heure };
  const demander = async (d: Record<string, unknown>, qui = VISITEUR) => {
    const r = await traiterDirect(outils, d, qui);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { statut: r.statut, ...(r.corps as any) };
  };
  return { demander, attendre: (ms: number) => { heure += ms; }, appels: () => appels };
}

const REGLAGES = { action: "direct-creer", level: "3eme", nombre: 5, secondes: 60, pseudo: "Awa" };
const JUSTE = ["7t+2"];

async function partieAvecDeux(m = monde(), reglages = {}, qui = VISITEUR) {
  const hote = await m.demander({ ...REGLAGES, ...reglages }, qui);
  const invite = await m.demander({ action: "direct-rejoindre", code: hote.code, pseudo: "Bakary" });
  const code = hote.code as string;
  return {
    m, code, hote: hote.jeton as string, invite: invite.jeton as string,
    etat: (jeton?: string) => m.demander({ action: "direct-etat", code, jeton }),
    repondre: (jeton: string, index: number, saisies = JUSTE, tempsMs?: number) =>
      m.demander({ action: "direct-repondre", code, jeton, index, saisies, tempsMs }),
    commencer: (jeton: string) => m.demander({ action: "direct-commencer", code, jeton }),
  };
}

test("les points : vitesse puis série", () => {
  assert.equal(points(true, 0, 60_000, 1), 1000);
  assert.equal(points(true, 60_000, 60_000, 1), 500);
  assert.equal(points(true, 30_000, 60_000, 3), 750 + 200);
  assert.equal(points(true, 0, 60_000, 20), 1500);
  assert.equal(points(false, 0, 60_000, 4), 0);
});

test("les pseudos grossiers, trop courts ou piégés sont refusés", () => {
  for (const bon of ["Awa", "Jean-Marc", "Leïla 2", "Constance", "Bite-moi".slice(4)]) assert.ok(lirePseudo(bon), bon);
  for (const mauvais of ["a", "x".repeat(17), "<script>", "connard", "Merde", "p u t e", "  "]) {
    assert.equal(lirePseudo(mauvais), null, mauvais);
  }
});

test("créer, rejoindre : la salle d'attente, sans rien montrer à un inconnu", async () => {
  const p = await partieAvecDeux();
  assert.match(p.code, /^[2-9A-Z]{6}$/);
  const vu = await p.etat(p.invite);
  assert.equal(vu.phase, "attente");
  assert.deepEqual(vu.joueurs.map((j: { pseudo: string }) => j.pseudo), ["Awa", "Bakary"]);
  assert.equal(vu.createur, false);
  assert.ok(!("id" in vu.joueurs[0]), "les identifiants ne vont qu'au créateur");
  assert.equal((await p.etat(p.hote)).createur, true);
  const inconnu = await p.etat();
  assert.equal(inconnu.membre, false);
  assert.equal(inconnu.inscrits, 2);
  assert.ok(!inconnu.joueurs && !inconnu.question);
  assert.equal((await p.m.demander({ action: "direct-rejoindre", code: p.code, pseudo: "awa" })).statut, 409);
});

test("seul un administrateur peut animer sans jouer", async () => {
  const m = monde();
  const eleve = await m.demander({ ...REGLAGES, mode: "anime" }, { connecte: true, admin: false });
  assert.equal((await m.demander({ action: "direct-etat", code: eleve.code, jeton: eleve.jeton })).mode, "joue");
  const prof = await m.demander({ ...REGLAGES, mode: "anime", pseudo: "" }, ADMIN);
  const vu = await m.demander({ action: "direct-etat", code: prof.code, jeton: prof.jeton });
  assert.deepEqual([vu.mode, vu.inscrits, vu.createur, vu.moi], ["anime", 0, true, undefined]);
  // l'administrateur qui choisit de jouer est un joueur comme les autres
  const joueur = await m.demander({ ...REGLAGES, mode: "joue", pseudo: "Monsieur" }, ADMIN);
  assert.equal((await m.demander({ action: "direct-etat", code: joueur.code, jeton: joueur.jeton })).moi.pseudo, "Monsieur");
});

test("on ne commence pas seul, et seul le créateur commence", async () => {
  const m = monde();
  const seul = await m.demander(REGLAGES);
  assert.equal((await m.demander({ action: "direct-commencer", code: seul.code, jeton: seul.jeton })).statut, 409);
  const p = await partieAvecDeux(m);
  assert.equal((await p.commencer(p.invite)).statut, 403);
  assert.equal((await p.commencer(p.hote)).statut, 200);
  assert.equal((await p.etat(p.hote)).phase, "decompte");
  assert.equal((await p.m.demander({ action: "direct-rejoindre", code: p.code, pseudo: "Retard" })).statut, 409);
});

test("une question : ni solution ni scores avant la fin, puis le classement", async () => {
  const p = await partieAvecDeux();
  await p.commencer(p.hote);
  assert.equal((await p.repondre(p.invite, 0)).statut, 409, "pas pendant le décompte");
  p.m.attendre(DECOMPTE_MS + 6_000);

  const ouverte = await p.etat(p.invite);
  assert.equal(ouverte.phase, "question");
  assert.ok(ouverte.question.enonce);
  assert.ok(!JSON.stringify(ouverte).includes("secr"), "rien de la solution");
  await p.repondre(p.invite, 0, JUSTE, 6_000);
  const apres = await p.etat(p.hote);
  assert.deepEqual([apres.phase, apres.repondu], ["question", 1]);
  assert.ok(apres.joueurs.every((j: { score?: number }) => j.score === undefined));
  assert.equal((await p.etat(p.invite)).moi.score, undefined);

  p.m.attendre(24_000);
  await p.repondre(p.hote, 0, ["faux"], 30_000);
  const fin = await p.etat(p.invite); // tout le monde a répondu : correction tout de suite
  assert.equal(fin.phase, "resultat");
  assert.equal(fin.correction.solution, "solution secrète");
  assert.deepEqual(fin.moi.dernier, { juste: true, points: 950 });
  assert.deepEqual(fin.joueurs.map((j: { pseudo: string; rang: number }) => [j.pseudo, j.rang]), [["Bakary", 1], ["Awa", 2]]);
});

test("une seule réponse par question, et pas après le temps", async () => {
  const p = await partieAvecDeux();
  await p.commencer(p.hote);
  p.m.attendre(DECOMPTE_MS);
  await p.repondre(p.invite, 0, ["faux"]);
  await p.repondre(p.invite, 0, JUSTE);
  assert.equal((await p.repondre(p.hote, 3)).statut, 409, "autre question");
  p.m.attendre(63_000);
  assert.equal((await p.repondre(p.hote, 0)).statut, 409);
  assert.equal((await p.etat(p.invite)).moi.score, 0);
});

test("le temps annoncé par le téléphone ne peut pas être truqué", async () => {
  const p = await partieAvecDeux();
  await p.commencer(p.hote);
  p.m.attendre(DECOMPTE_MS + 40_000);
  await p.repondre(p.invite, 0, JUSTE, 0); // prétend avoir répondu à l'instant
  await p.repondre(p.hote, 0, JUSTE, 999_999);
  const vu = await p.etat(p.invite);
  assert.equal(vu.moi.score, points(true, 37_000, 60_000, 1));
  assert.equal((await p.etat(p.hote)).moi.score, points(true, 40_000, 60_000, 1));
});

test("une partie entière : elle avance seule, la série compte, puis le podium", async () => {
  const p = await partieAvecDeux();
  await p.commencer(p.hote);
  p.m.attendre(DECOMPTE_MS);
  const attendu = [1000, 1100, 1200, 0, 1000];
  for (let i = 0; i < 5; i++) {
    assert.equal((await p.etat(p.invite)).index, i);
    await p.repondre(p.invite, i, i === 3 ? ["faux"] : JUSTE, 0);
    await p.repondre(p.hote, i, ["faux"]);
    assert.equal((await p.etat(p.invite)).moi.dernier.points, attendu[i], `question ${i}`);
    p.m.attendre(PAUSE_MS);
    await p.etat(p.hote);
    p.m.attendre(TRANSITION_MS);
  }
  const fin = await p.etat(p.invite);
  assert.deepEqual([fin.phase, fin.moi.score, fin.moi.rang], ["fini", 4300, 1]);
  assert.ok(!fin.question);
});

test("un temps écoulé sans réponse casse la série", async () => {
  const p = await partieAvecDeux();
  await p.commencer(p.hote);
  p.m.attendre(DECOMPTE_MS);
  await p.repondre(p.invite, 0, JUSTE, 0);
  p.m.attendre(60_000 + PAUSE_MS);
  await p.etat(p.hote);
  p.m.attendre(TRANSITION_MS);
  p.m.attendre(60_000 + PAUSE_MS); // question 1 sans réponse
  await p.etat(p.hote);
  p.m.attendre(TRANSITION_MS);
  await p.repondre(p.invite, 2, JUSTE, 0);
  p.m.attendre(60_000);
  assert.equal((await p.etat(p.invite)).moi.dernier.points, 1000);
});

test("quand le professeur anime, c'est lui qui passe à la suite", async () => {
  const m = monde();
  const p = await partieAvecDeux(m, { mode: "anime", pseudo: "" }, ADMIN);
  await p.commencer(p.hote);
  m.attendre(DECOMPTE_MS + 60_000 + PAUSE_MS + 1);
  assert.deepEqual([(await p.etat(p.hote)).phase, (await p.etat(p.hote)).index], ["resultat", 0]);
  const suivante = (jeton: string, index: number) => m.demander({ action: "direct-suivante", code: p.code, jeton, index });
  assert.equal((await suivante(p.invite, 0)).statut, 403);
  await suivante(p.hote, 0);
  await suivante(p.hote, 0); // double clic
  assert.equal((await p.etat(p.hote)).index, 1);
  m.attendre(TRANSITION_MS + 60_000 + PAUSE_ANIMEE_MS);
  assert.equal((await p.etat(p.hote)).index, 2, "professeur parti : la partie reprend seule");
});

test("le créateur retire un joueur, qui ne voit plus rien et ne peut plus répondre", async () => {
  const p = await partieAvecDeux();
  const id = (await p.etat(p.hote)).joueurs.find((j: { pseudo: string }) => j.pseudo === "Bakary").id;
  const retirer = (jeton: string) => p.m.demander({ action: "direct-retirer", code: p.code, jeton, joueur: id });
  assert.equal((await retirer(p.invite)).statut, 403);
  assert.equal((await retirer(p.hote)).statut, 200);
  const vu = await p.etat(p.invite);
  assert.deepEqual([vu.membre, vu.retire, vu.inscrits], [false, true, 1]);
  assert.equal((await p.repondre(p.invite, 0)).statut, 403);
  const moi = (await p.etat(p.hote)).joueurs[0].id;
  assert.equal((await p.m.demander({ action: "direct-retirer", code: p.code, jeton: p.hote, joueur: moi })).statut, 404);
});

test("limites : salle complète, connexion obligatoire, partie expirée, code inconnu", async () => {
  const m = monde();
  const p = await partieAvecDeux(m);
  for (let i = 3; i <= MAX_JOUEURS; i++) await m.demander({ action: "direct-rejoindre", code: p.code, pseudo: `Joueur ${i}` });
  assert.equal((await m.demander({ action: "direct-rejoindre", code: p.code, pseudo: "En trop" })).statut, 409);
  assert.equal((await monde(2).demander(REGLAGES)).statut, 403);
  assert.equal((await m.demander({ action: "direct-etat", code: "ZZZZZZ" })).statut, 404);
  m.attendre(VIE_MS + 1);
  assert.equal((await p.etat(p.hote)).statut, 404);
  assert.ok(m.appels() > 0);
});

test("chaque joueur garde son personnage ; un texte inconnu est remplacé", async () => {
  const m = monde();
  const hote = await m.demander({ ...REGLAGES, avatar: "lion.infini" });
  await m.demander({ action: "direct-rejoindre", code: hote.code, pseudo: "Bakary", avatar: "<script>.rien" });
  const vu: {
    joueurs: { pseudo: string; avatar: string }[];
  } = await m.demander({ action: "direct-etat", code: hote.code, jeton: hote.jeton });
  const autre = vu.joueurs.find((j) => j.pseudo === "Bakary")!.avatar;
  assert.equal(vu.joueurs.find((j) => j.pseudo !== "Bakary")!.avatar, "lion.infini");
  assert.ok(decouperAvatar(autre), autre);
});
