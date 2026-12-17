// node --test tests/exercices/
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPITRES, genererSerieChapitre } from "../../src/lib/exercices/catalogue.ts";
import { NB_QUESTIONS, cleQuestion, corriger, type Question, type Saisie } from "../../src/lib/exercices/commun.ts";

function bonne(q: Question): Saisie {
  const r = q.reponse;
  if (r.genre === "choix") return { choix: r.bonne };
  if (r.genre === "nombre") return { champs: [String(r.v).replace(".", ","), ""] };
  if (r.genre === "paire") return { champs: [String(r.a), String(r.b)] };
  return { champs: [String(r.x), String(r.y)] };
}
function fausse(q: Question): Saisie {
  const r = q.reponse;
  if (r.genre === "choix") return { choix: (r.bonne + 1) % q.options!.length };
  if (r.genre === "nombre") return { champs: [String(r.v + 1), ""] };
  if (r.genre === "paire") return { champs: [String(r.a + 7), String(r.b + 5)] };
  return { champs: [String(r.x + 1), String(r.y)] };
}

const TOUS = CHAPITRES.flatMap((c) => [...c.exercices.map((e) => ({ c, id: e.id }))]);

test("chaque exercice annoncé a son générateur, et inversement", () => {
  for (const c of CHAPITRES) {
    const ids = c.exercices.map((e) => e.id).filter((i) => i !== "melange");
    assert.deepEqual([...ids].sort(), Object.keys(c.generateurs).sort(), c.id);
  }
});

test("chaque série : 5 questions sans doublon, bonne réponse acceptée, mauvaise refusée", () => {
  for (const { c, id } of TOUS) {
    for (let graine = 1; graine <= 60; graine++) {
      const serie = genererSerieChapitre(c, id, graine);
      const rejouee = genererSerieChapitre(c, id, graine);
      assert.deepEqual(serie, rejouee, `${c.id}/${id} graine ${graine} non reproductible`);
      assert.equal(serie.length, NB_QUESTIONS);
      assert.equal(new Set(serie.map(cleQuestion)).size, NB_QUESTIONS, `${c.id}/${id} graine ${graine} : doublon`);
      for (const q of serie) {
        const ou = `${c.id}/${id} graine ${graine} : ${q.enonce}`;
        assert.equal(corriger(q, bonne(q)).juste, true, `bonne réponse refusée, ${ou}`);
        assert.equal(corriger(q, fausse(q)).juste, false, `mauvaise réponse acceptée, ${ou}`);
        assert.ok(q.indice.length > 10 && q.explication.length > 10, ou);
        const texte = [q.enonce, q.consigne, q.indice, q.explication, ...(q.options ?? [])].join(" ");
        assert.ok(!/NaN|undefined|Infinity|--|\+-|-\+|\bnull\b/.test(texte), `texte suspect (${texte.match(/NaN|undefined|Infinity|--|\+-|-\+|null/)}) ${ou}`);
        if (q.reponse.genre === "nombre") assert.ok(Number.isFinite(q.reponse.v), ou);
        if (q.reponse.genre === "choix") {
          assert.ok(q.options!.length >= 2 && new Set(q.options).size === q.options!.length, `options en double, ${ou}`);
          assert.ok(q.reponse.bonne >= 0 && q.reponse.bonne < q.options!.length, ou);
        }
        if (q.reponse.genre === "nombre" || q.reponse.genre === "paire") assert.ok(q.champs && q.champs.length === (q.reponse.genre === "nombre" ? 1 : 2), ou);
      }
    }
  }
});

test("les identifiants de chapitre sont uniques et chaque classe a des chapitres", () => {
  const ids = CHAPITRES.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const n of ["6eme", "5eme", "4eme", "3eme", "seconde", "premiere_spe", "premiere_tc", "premiere_stmg"]) assert.ok(CHAPITRES.some((c) => c.niveau === n), n);
});
