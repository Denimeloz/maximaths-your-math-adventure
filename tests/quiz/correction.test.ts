// node --test tests/quiz/
import { test } from "node:test";
import assert from "node:assert/strict";
import { corrigerChamp, corrigerQuestion, type TypeChamp } from "../../supabase/functions/_shared/quiz/correction.ts";

// Exemples inventés pour les tests : aucune question du quiz n'est recopiée ici (dépôt public).
function cas(type: TypeChamp, attendu: string | string[], bonnes: string[], fausses: string[], unite?: string) {
  const champ = { type, attendu, unite };
  for (const s of bonnes) assert.equal(corrigerChamp(champ, s).juste, true, `${type} ${attendu} : « ${s} » refusée`);
  for (const s of fausses) assert.equal(corrigerChamp(champ, s).juste, false, `${type} ${attendu} : « ${s} » acceptée`);
}

test("nombre : virgule, fraction, signe moins typographique, unité, pourcentage", () => {
  cas("nombre", "2.5", ["2,5", "2.5", "5/2", "2,5 cm", "x = 2,5", "250%"], ["25", "2+0,5", "", "abc"], "cm");
  cas("nombre", "-7", ["-7", "−7", "- 7"], ["7", "-7,1"]);
  cas("nombre", "4200", ["4200", "4 200", "4 200 m"], ["420"], "m");
  cas("nombre", "1/3", ["1/3", "2/6"], ["0,33", "0,333"]);
});

test("recopier le calcul n'est pas répondre", () => {
  cas("nombre", "-6", ["-6"], ["54/(-9)", "-2*3", "-9+3", "12/-2"]);
  cas("nombre", "8", ["8"], ["√64", "2^3", "16/2"]);
  cas("nombre", "5/6", ["5/6", "10/12"], ["1/2+1/3"]);
});

test("racine : valeur exacte seulement", () => {
  cas("nombre", "sqrt(50)", ["√50", "5√2", "5*sqrt(2)"], ["7,07", "7", "√5"]);
});

test("décimal et fraction irréductible", () => {
  cas("decimal", "1.25", ["1,25", "1.25"], ["5/4", "1,2"]);
  cas("irreductible", "5/4", ["5/4"], ["10/8", "1,25"]);
  cas("irreductible", "-3", ["-3"], ["-6/2", "3"]);
});

test("expression littérale : équivalente", () => {
  cas("expression", "t^2", ["t²", "t^2", "t×t", "t*t"], ["2t", "x^2", "t"]);
});

test("développée et réduite", () => {
  cas("developpee", "6*x-15", ["6x-15", "−15+6x", "6x − 15"], ["3(2x-5)", "6x-5", "4x+2x-15", "6x-10-5", "2*3x-15"]);
  cas("developpee", "x^2-9", ["x²-9", "-9+x^2"], ["(x-3)(x+3)", "x*x-9"]);
});

test("factorisée le plus possible", () => {
  cas("factorisee", "7*(x+2)", ["7(x+2)", "(x+2)*7", "7×(2+x)"], ["7x+14", "7(x+3)"]);
  cas("factorisee", "3*x*(2*x-3)", ["3x(2x-3)", "-3x(3-2x)"], ["3(2x²-3x)", "x(6x-9)", "6x²-9x"]);
  cas("factorisee", "(x+7)*(x-7)", ["(x-7)(x+7)"], ["x²-49"]);
  cas("factorisee", "(x+1)^2", ["(x+1)²", "(x+1)(x+1)"], ["x²+2x+1"]);
});

test("message quand la valeur est bonne mais pas la forme", () => {
  const v = corrigerChamp({ type: "factorisee", attendu: "3*x*(2*x-3)" }, "x(6x-9)");
  assert.equal(v.message, "Tu peux encore factoriser.");
});

test("texte : accents, majuscules et articles ignorés", () => {
  cas("texte", ["losange"], ["Losange", "un losange", "LOSANGE."], ["carré"]);
  cas("texte", ["b*b"], ["b × b", "b*b"], ["b²", "2b"]);
});

test("un nombre parmi une liste", () => {
  cas("parmi", ["5", "11"], ["5", "11"], ["55", "1", "x"]);
});

test("question à deux champs", () => {
  const champs = [
    { type: "nombre" as const, attendu: "4" },
    { type: "nombre" as const, attendu: "-2" },
  ];
  assert.equal(corrigerQuestion(champs, ["4", "-2"]).juste, true);
  assert.equal(corrigerQuestion(champs, ["4", "2"]).juste, false);
});

test("produit tapé avec la lettre x", () => {
  cas("texte", ["b*b*b"], ["b×b×b", "b x b x b", "bxbxb", "b*b*b", "B X B X B."], ["bxb", "3b", "b+b+b"]);
});
