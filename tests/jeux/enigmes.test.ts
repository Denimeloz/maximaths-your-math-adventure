import test from "node:test";
import assert from "node:assert/strict";
import { ETOILE, NB_ENIGMES, genererEnigme, genererSerieEnigmes, graineDuJour } from "../../src/lib/jeux/enigmes.ts";
import { NIVEAUX_JEU } from "../../src/lib/jeux/enquetes.ts";

test("séries de cinq énigmes distinctes, propres et à réponse entière", () => {
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 300; g++) {
      const serie = genererSerieEnigmes(n.id, g);
      assert.equal(serie.length, NB_ENIGMES);
      assert.equal(new Set(serie.map((e) => e.enonce)).size, NB_ENIGMES);
      assert.ok(new Set(serie.map((e) => e.type)).size >= 4, "types variés");
      for (const e of serie) {
        assert.ok(Number.isInteger(e.reponse), `${e.type} ${e.reponse}`);
        for (const t of [e.enonce, e.indice, e.explication]) {
          assert.ok(!/NaN|undefined|Infinity/.test(t), t);
          assert.equal((t.match(/\$/g) ?? []).length % 2, 0, t);
        }
      }
    }
  }
});

test("carré magique : la case étoile se déduit bien de la grille", () => {
  let vus = 0;
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 600 && vus < 400; g++) {
      const e = genererEnigme(n.id, g);
      if (!e.grille) continue;
      vus++;
      const G = e.grille;
      const lignes: [number, number][][] = [];
      for (let i = 0; i < 3; i++) {
        lignes.push([[i, 0], [i, 1], [i, 2]], [[0, i], [1, i], [2, i]]);
      }
      lignes.push([[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]);
      const cell = ([i, j]: [number, number]) => G[i][j];
      const complete = lignes.find((l) => l.every((c) => cell(c) !== null && cell(c) !== ETOILE));
      assert.ok(complete, "une ligne complète existe");
      const S = complete.reduce((t, c) => t + (cell(c) as number), 0);
      const avecEtoile = lignes.find((l) => l.some((c) => cell(c) === ETOILE) && l.every((c) => cell(c) !== null));
      assert.ok(avecEtoile, "une ligne avec l'étoile sans case cachée");
      const autres = avecEtoile.filter((c) => cell(c) !== ETOILE).reduce((t, c) => t + (cell(c) as number), 0);
      assert.equal(S - autres, e.reponse);
      assert.equal(G.flat().filter((v) => v === ETOILE).length, 1);
      assert.equal(G.flat().filter((v) => v === null).length, 1);
    }
  }
  assert.ok(vus > 20, `assez de carrés vus : ${vus}`);
});

test("suites : le terme demandé suit bien la règle annoncée", () => {
  for (let g = 1; g <= 400; g++) {
    const e = genererEnigme("seconde", g);
    if (e.type !== "suite") continue;
    const termes = e.enonce.split("\n")[1].split(" ; ").slice(0, 5).map(Number);
    const d = termes.slice(1).map((v, i) => v - termes[i]);
    const arith = d.every((x) => x === d[0]);
    const diff = d.every((x, i) => i === 0 || x - d[i - 1] === d[1] - d[0]);
    const geo = termes[0] !== 0 && termes.slice(1).every((v, i) => v * termes[0] === termes[i] * termes[1]);
    const fibo = termes.slice(2).every((v, i) => v === termes[i] + termes[i + 1]);
    const carre = termes.every((v, i) => v - (i + 1) ** 2 === termes[0] - 1);
    const attendu = arith ? termes[4] + d[0] : fibo ? termes[3] + termes[4] : geo ? (termes[4] * termes[1]) / termes[0] : carre ? 36 + termes[0] - 1 : diff ? termes[4] + d[3] + (d[1] - d[0]) : null;
    assert.notEqual(attendu, null, e.enonce);
    assert.equal(e.reponse, attendu, e.enonce);
  }
});

test("même graine, même énigme ; l'énigme du jour est stable dans la journée", () => {
  assert.deepEqual(genererSerieEnigmes("3eme", 77), genererSerieEnigmes("3eme", 77));
  assert.equal(graineDuJour(new Date("2026-12-07T01:00:00Z")), graineDuJour(new Date("2026-12-07T23:00:00Z")));
  assert.notEqual(graineDuJour(new Date("2026-12-07T10:00:00Z")), graineDuJour(new Date("2026-12-08T10:00:00Z")));
});

test("nombre mystère : une seule solution, retrouvée par force brute à partir de l'énoncé", () => {
  const premier = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const carre = (n: number) => Number.isInteger(Math.sqrt(n));
  const somme = (n: number) => String(n).split("").reduce((t, c) => t + Number(c), 0);
  const predicat = (t: string): ((n: number) => boolean) => {
    let m: RegExpExecArray | null;
    if ((m = /^suis un multiple de (\d+)$/.exec(t))) return (n) => n % Number(m![1]) === 0;
    if ((m = /^ne suis pas un multiple de (\d+)$/.exec(t))) return (n) => n % Number(m![1]) !== 0;
    if (t === "suis pair") return (n) => n % 2 === 0;
    if (t === "suis impair") return (n) => n % 2 === 1;
    if (t === "suis un carré parfait") return carre;
    if (t === "ne suis pas un carré parfait") return (n) => !carre(n);
    if (t === "suis un nombre premier") return premier;
    if (t === "ne suis pas un nombre premier") return (n) => !premier(n);
    if ((m = /^ai des chiffres dont la somme vaut (\d+)$/.exec(t))) return (n) => somme(n) === Number(m![1]);
    if ((m = /^ai pour chiffre des unités (\d)$/.exec(t))) return (n) => n % 10 === Number(m![1]);
    if ((m = /^suis plus grand que (\d+)$/.exec(t))) return (n) => n > Number(m![1]);
    if ((m = /^suis plus petit que (\d+)$/.exec(t))) return (n) => n < Number(m![1]);
    throw new Error(`propriété inconnue : ${t}`);
  };
  let vus = 0;
  for (const n of NIVEAUX_JEU) {
    for (let g = 1; g <= 500; g++) {
      const e = genererEnigme(n.id, g);
      if (e.type !== "nombre-mystere") continue;
      vus++;
      const lignes = e.enonce.split("\n");
      const max = Number(/entre 10 et (\d+)/.exec(lignes[0])![1]);
      const preds = lignes.slice(1, -1).map((l) => predicat(/^\d+\. Je (.*)\.$/.exec(l)![1]));
      const solutions: number[] = [];
      for (let k = 10; k <= max; k++) if (preds.every((p) => p(k))) solutions.push(k);
      assert.deepEqual(solutions, [e.reponse], e.enonce);
    }
  }
  assert.ok(vus > 30);
});
