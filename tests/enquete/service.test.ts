// node --test "tests/enquete/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  pointsPour, noteSur20, pseudoCle, traiter, verifierPseudo,
  type Enigme, type Episode, type Saison,
} from "../../supabase/functions/_shared/enquete/service.ts";
import { depotEnMemoire } from "../../supabase/functions/_shared/enquete/memoire.ts";

// Enquête inventée pour les tests : aucune énigme réelle n'est recopiée ici (dépôt public).
const SAISON: Saison = {
  id: "s1", code: "essai-1", level: "3eme", titre: "Enquête d'essai", accroche: "…", debut: "2026-12-16", fin: "2026-12-29",
  tout_debloque: false, publiee: true, code_apercu: "SECRET-APERCU",
  cadre: {
    suspects: [{ id: "a", nom: "A", detail: "" }, { id: "b", nom: "B", detail: "" }, { id: "c", nom: "C", detail: "" }],
    armes: [{ id: "x", nom: "X", detail: "" }, { id: "y", nom: "Y", detail: "" }],
    lieux: [{ id: "p", nom: "P", detail: "" }, { id: "q", nom: "Q", detail: "" }],
  },
  coupable: { suspect: "b", arme: "y", lieu: "q" },
};
const EPISODES: Episode[] = [
  { id: "e1", saison_id: "s1", numero: 1, jour: 0, titre: "Un", recit: "récit secret 1", indice: "indice secret 1", elimine: { suspects: ["a"] } },
  { id: "e2", saison_id: "s1", numero: 2, jour: 1, titre: "Deux", recit: "récit secret 2", indice: "indice secret 2", elimine: { armes: ["x"], lieux: ["p"] } },
  { id: "e3", saison_id: "s1", numero: 3, jour: 2, titre: "Trois", recit: "récit secret 3", indice: "indice secret 3", elimine: { suspects: ["c"] } },
];
const ENIGMES: Enigme[] = [
  { id: "q1", episode_id: "e1", code: "t-1", position: 1, enonce: "2+3 ?", figure: null, champs: [{ type: "nombre", attendu: "5" }], solution: "c'est 5", points: 10 },
  { id: "q2", episode_id: "e1", code: "t-2", position: 2, enonce: "2*3 ?", figure: null, champs: [{ type: "nombre", attendu: "6" }], solution: "c'est 6", points: 10 },
  { id: "q3", episode_id: "e2", code: "t-3", position: 1, enonce: "4*4 ?", figure: null, champs: [{ type: "nombre", attendu: "16" }], solution: "c'est 16", points: 20 },
  { id: "q4", episode_id: "e3", code: "t-4", position: 1, enonce: "9-1 ?", figure: null, champs: [{ type: "nombre", attendu: "8" }], solution: "c'est 8", points: 10 },
];

const JOUR = (j: string) => Date.parse(`${j}T09:00:00Z`);

function monde(jour = "2026-12-16") {
  let maintenant = JOUR(jour);
  const depot = depotEnMemoire({ saisons: [SAISON], episodes: EPISODES, enigmes: ENIGMES }, () => maintenant);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const demander = async (d: Record<string, unknown>): Promise<any> => {
    const r = await traiter(depot, d, () => maintenant);
    return { statut: r.statut, ...(r.corps as object) };
  };
  return { depot, demander, aller: (j: string) => { maintenant = JOUR(j); } };
}

const CODE = "ABCD-2345";
const MOI = { saison: "essai-1", pseudo: "Awa K", code: CODE };

test("pseudo : longueur, caractères, doublons sans accents ni casse, gros mots", () => {
  assert.deepEqual(verifierPseudo("  Awa   K "), { pseudo: "Awa K" });
  assert.ok("erreur" in verifierPseudo("ab"));
  assert.ok("erreur" in verifierPseudo("a".repeat(17)));
  assert.ok("erreur" in verifierPseudo("<script>"));
  assert.ok("erreur" in verifierPseudo("Grosse.Merde"));
  assert.ok(!("erreur" in verifierPseudo("Scoubidou"))); // « cul » n'est interdit que seul
  assert.equal(pseudoCle("Éloïse-K."), pseudoCle("eloise k"));
});

test("points : 10, 6 puis 3 sur 10 ; note sur 20", () => {
  assert.deepEqual([1, 2, 3, 4].map((n) => pointsPour(10, n)), [10, 6, 3, 0]);
  assert.equal(noteSur20(25, 50), 10);
  assert.equal(noteSur20(0, 0), 0);
});

test("saisons : la liste ne montre que les saisons publiées, sans le coupable", async () => {
  const { demander, depot } = monde();
  depot.joueurs.length = 0;
  const r = await demander({ action: "saisons" });
  assert.equal(r.saisons.length, 1);
  assert.ok(!JSON.stringify(r).includes("coupable"));
  assert.ok(!JSON.stringify(r).includes("SECRET-APERCU"));
});

test("rejoindre : crée, retrouve avec le même code, refuse un autre code", async () => {
  const { demander } = monde();
  const a = await demander({ action: "rejoindre", ...MOI });
  assert.equal(a.statut, 200);
  assert.equal(a.nouveau, true);
  const b = await demander({ action: "rejoindre", ...MOI, code: "abcd2345" }); // même code, écrit autrement
  assert.equal(b.nouveau, false);
  const c = await demander({ action: "rejoindre", ...MOI, pseudo: "awa  k", code: "ZZZZ-9999" });
  assert.equal(c.statut, 409);
  assert.equal((await demander({ action: "rejoindre", ...MOI, code: "x" })).statut, 400);
});

test("épisodes : seul le premier est ouvert le premier jour, et les fermés ne montrent rien", async () => {
  const { demander } = monde();
  const e = await demander({ action: "rejoindre", ...MOI });
  assert.deepEqual(e.episodes.map((x: { ouvert: boolean }) => x.ouvert), [true, false, false]);
  const texte = JSON.stringify(e);
  assert.ok(texte.includes("récit secret 1"));
  assert.ok(!texte.includes("récit secret 2"));
  assert.ok(!texte.includes("c'est"), "aucune solution avant la réponse");
  assert.ok(!texte.includes("indice secret"), "aucun indice avant la fin de l'épisode");
  assert.ok(!texte.includes('"attendu"'));
  assert.ok(!texte.includes("coupable"));
  assert.equal(e.episodes[1].ouvertLe, "2026-12-17");
  const refus = await demander({ action: "corriger", ...MOI, enigme: "q3", saisies: ["16"] });
  assert.equal(refus.statut, 403);
});

test("corriger : points selon l'essai, solution révélée au 3e échec, indice à la fin de l'épisode", async () => {
  const { demander } = monde();
  await demander({ action: "rejoindre", ...MOI });

  const faux = await demander({ action: "corriger", ...MOI, enigme: "q1", saisies: ["4"] });
  assert.equal(faux.juste, false);
  assert.equal(faux.restants, 2);
  assert.equal(faux.solution, undefined);
  const bon = await demander({ action: "corriger", ...MOI, enigme: "q1", saisies: ["5"] });
  assert.equal(bon.juste, true);
  assert.equal(bon.gagnes, 6); // 2e essai
  assert.equal(bon.solution, "c'est 5");
  assert.equal(bon.episodeTermine, false);

  assert.equal((await demander({ action: "corriger", ...MOI, enigme: "q1", saisies: ["5"] })).statut, 409);

  for (const saisie of ["1", "2"]) await demander({ action: "corriger", ...MOI, enigme: "q2", saisies: [saisie] });
  const dernier = await demander({ action: "corriger", ...MOI, enigme: "q2", saisies: ["3"] });
  assert.equal(dernier.revelee, true);
  assert.equal(dernier.gagnes, 0);
  assert.equal(dernier.solution, "c'est 6");
  assert.equal(dernier.episodeTermine, true);
  assert.equal(dernier.indice, "indice secret 1");
  assert.deepEqual(dernier.elimine, { suspects: ["a"] });

  const e = await demander({ action: "etat", ...MOI });
  assert.equal(e.joueur.points, 6);
  assert.deepEqual(e.elimines.suspects, ["a"]);
  assert.equal(e.episodes[0].termine, true);
});

test("corriger : une saisie vide ou illisible n'est pas un essai", async () => {
  const { demander } = monde();
  await demander({ action: "rejoindre", ...MOI });
  const vide = await demander({ action: "corriger", ...MOI, enigme: "q1", saisies: [""] });
  assert.equal(vide.restants, 3);
  const bizarre = await demander({ action: "corriger", ...MOI, enigme: "q1", saisies: ["@@@"] });
  assert.equal(bizarre.restants, 3);
  const bon = await demander({ action: "corriger", ...MOI, enigme: "q1", saisies: ["5"] });
  assert.equal(bon.gagnes, 10);
});

test("identité : sans le bon code secret, rien ne passe", async () => {
  const { demander } = monde();
  await demander({ action: "rejoindre", ...MOI });
  assert.equal((await demander({ action: "etat", ...MOI, code: "ZZZZ-9999" })).statut, 401);
  assert.equal((await demander({ action: "corriger", ...MOI, code: "ZZZZ-9999", enigme: "q1", saisies: ["5"] })).statut, 401);
  assert.equal((await demander({ action: "etat", saison: "essai-1", pseudo: "Inconnu", code: CODE })).statut, 401);
});

test("jours suivants : l'épisode 2 s'ouvre le lendemain", async () => {
  const { demander, aller } = monde();
  await demander({ action: "rejoindre", ...MOI });
  aller("2026-12-17");
  const e = await demander({ action: "etat", ...MOI });
  assert.equal(e.episodes[1].ouvert, true);
  assert.equal(e.episodes[2].ouvert, false);
  assert.equal((await demander({ action: "corriger", ...MOI, enigme: "q3", saisies: ["16"] })).gagnes, 20);
});

test("accusation : il faut tout finir ; 30 points au 1er essai, 15 au 2e ; la solution ne sort qu'ensuite", async () => {
  const { demander, aller } = monde();
  await demander({ action: "rejoindre", ...MOI });
  aller("2026-12-18");
  assert.equal((await demander({ action: "accuser", ...MOI, suspect: "b", arme: "y", lieu: "q" })).statut, 403);
  for (const [q, v] of [["q1", "5"], ["q2", "6"], ["q3", "16"], ["q4", "8"]]) {
    await demander({ action: "corriger", ...MOI, enigme: q, saisies: [v] });
  }
  const avant = await demander({ action: "etat", ...MOI });
  assert.equal(avant.accusation.possible, true);
  assert.equal(avant.accusation.coupable, undefined);
  assert.deepEqual(avant.elimines, { suspects: ["a", "c"], armes: ["x"], lieux: ["p"] });
  assert.equal((await demander({ action: "accuser", ...MOI, suspect: "zzz", arme: "y", lieu: "q" })).statut, 400);

  const rate = await demander({ action: "accuser", ...MOI, suspect: "a", arme: "y", lieu: "q" });
  assert.equal(rate.juste, false);
  assert.equal(rate.accusation.coupable, undefined);
  assert.equal(rate.accusation.possible, true);
  const reussi = await demander({ action: "accuser", ...MOI, suspect: "b", arme: "y", lieu: "q" });
  assert.equal(reussi.juste, true);
  assert.equal(reussi.accusation.points, 15);
  assert.deepEqual(reussi.accusation.coupable, SAISON.coupable);
  assert.equal(reussi.joueur.points, 10 + 10 + 20 + 10 + 15);
  assert.equal(reussi.accusation.possible, false);
});

test("classement : visible avant de jouer, points décroissants, à égalité le premier arrivé", async () => {
  const { demander } = monde();
  const vide = await demander({ action: "classement", saison: "essai-1" });
  assert.equal(vide.total, 0);
  const awa = { saison: "essai-1", pseudo: "Awa", code: "AAAA-1111" };
  const koffi = { saison: "essai-1", pseudo: "Koffi", code: "BBBB-2222" };
  await demander({ action: "rejoindre", ...awa });
  await demander({ action: "rejoindre", ...koffi });
  await demander({ action: "corriger", ...koffi, enigme: "q1", saisies: ["5"] });
  await demander({ action: "corriger", ...awa, enigme: "q1", saisies: ["5"] });
  const r = await demander({ action: "classement", saison: "essai-1" });
  assert.deepEqual(r.classement.map((x: { pseudo: string }) => x.pseudo), ["Koffi", "Awa"]);
  await demander({ action: "corriger", ...awa, enigme: "q2", saisies: ["6"] });
  const apres = await demander({ action: "etat", ...awa });
  assert.equal(apres.joueur.rang, 1);
  assert.equal(apres.classement[0].pseudo, "Awa");
  assert.equal(apres.joueur.joueurs, 2);
  assert.ok(!JSON.stringify(r).includes("jeton"));
});

test("saison terminée : plus de réponse ni de nouveau joueur, la solution est dévoilée", async () => {
  const { demander, aller } = monde();
  await demander({ action: "rejoindre", ...MOI });
  aller("2026-12-30");
  assert.equal((await demander({ action: "corriger", ...MOI, enigme: "q1", saisies: ["5"] })).statut, 403);
  assert.equal((await demander({ action: "rejoindre", saison: "essai-1", pseudo: "Retard", code: "CCCC-3333" })).statut, 403);
  const e = await demander({ action: "etat", ...MOI });
  assert.equal(e.saison.statut, "terminee");
  assert.deepEqual(e.accusation.coupable, SAISON.coupable);
});

test("aperçu : saison non publiée visible avec le mot de passe, tout ouvert, joueur hors classement", async () => {
  const { depot, demander } = monde();
  SAISON.publiee = false;
  try {
    assert.equal((await demander({ action: "rejoindre", ...MOI })).statut, 404);
    assert.equal((await demander({ action: "rejoindre", ...MOI, apercu: "mauvais" })).statut, 404);
    const e = await demander({ action: "rejoindre", ...MOI, apercu: "SECRET-APERCU" });
    assert.equal(e.statut, 200);
    assert.deepEqual(e.episodes.map((x: { ouvert: boolean }) => x.ouvert), [true, true, true]);
    assert.equal(e.joueur.test, true);
    await demander({ action: "corriger", ...MOI, apercu: "SECRET-APERCU", enigme: "q1", saisies: ["5"] });
    assert.equal(depot.joueurs.length, 1);
    assert.equal((await demander({ action: "classement", saison: "essai-1", apercu: "SECRET-APERCU" })).total, 0);
    assert.equal((await demander({ action: "saisons" })).saisons.length, 0);
  } finally {
    SAISON.publiee = true;
  }
});
