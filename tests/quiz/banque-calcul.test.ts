import test from "node:test";
import assert from "node:assert/strict";
import { compterBanque, type LigneQuestion } from "../../src/lib/quiz/banque-calcul.ts";

const q = (level: string, theme: string, o: Partial<LigneQuestion> = {}): LigneQuestion => ({
  level, theme, hidden: false, hors_serie: false, automatism_id: "s1", ...o,
});

test("posables, en attente et masquées sont comptées séparément", () => {
  const lignes = [
    q("3eme", "Calcul"),
    q("3eme", "Calcul"),
    q("3eme", "Calcul", { automatism_id: "s2" }),          // série non publiée : en attente
    q("3eme", "Calcul", { hidden: true }),                 // masquée
    q("3eme", "Calcul", { hors_serie: true, automatism_id: null }), // hors série : posable
    q("3eme", "Calcul", { automatism_id: null }),          // sans série : en attente
    q("seconde", "Fonctions"),
  ];
  const { classes, total } = compterBanque(lignes, new Set(["s1"]));
  assert.deepEqual(total, { total: 7, posables: 4, masquees: 1, enAttente: 2 });
  assert.equal(total.posables + total.masquees + total.enAttente, total.total);
  const troisieme = classes.find((c) => c.level === "3eme")!;
  assert.deepEqual({ t: troisieme.total, p: troisieme.posables, m: troisieme.masquees, a: troisieme.enAttente }, { t: 6, p: 3, m: 1, a: 2 });
});

test("classes dans l'ordre naturel, chapitres du plus fourni au moins fourni", () => {
  const lignes = [q("terminale", "A"), q("seconde", "B"), q("3eme", "Peu"), q("3eme", "Beaucoup"), q("3eme", "Beaucoup"), q("6eme", "C"), q("premiere", "D")];
  const { classes } = compterBanque(lignes, new Set(["s1"]));
  assert.deepEqual(classes.map((c) => c.level), ["6eme", "3eme", "seconde", "premiere", "terminale"]);
  assert.deepEqual(classes[1].themes.map((t) => t.theme), ["Beaucoup", "Peu"]);
});

test("banque vide", () => {
  const { classes, total } = compterBanque([], new Set());
  assert.equal(classes.length, 0);
  assert.equal(total.total, 0);
});
