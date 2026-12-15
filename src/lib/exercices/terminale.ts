// Terminale : suites et limites, logarithme, exponentielle, intégrales, probabilités et dénombrement, géométrie dans l'espace.
// Toutes les réponses sont calculées par le code ; les nombres sont choisis pour que les calculs restent propres.
import { arrondi, dec, entre, nb, par, parmi, questionChoix, questionNombre, questionPaire, signe, vrai, type Hasard, type Question } from "./commun.ts";
import { monterChapitre, nonNul, ouiNon } from "./outils.ts";

/** « ax+b » écrit proprement. */
const lin = (a: number, b: number, x = "x") => {
  const ax = a === 1 ? x : a === -1 ? `-${x}` : `${nb(a)}${x}`;
  return b === 0 ? ax : `${ax}${b > 0 ? "+" : "-"}${Math.abs(b)}`;
};
const expo = (e: string) => `\\mathrm{e}^{${e}}`;
const vecteur3 = (nom: string, x: number, y: number, z: number) => `\\vec{${nom}}(${nb(x)}\\,;\\,${nb(y)}\\,;\\,${nb(z)})`;

// ================================================================ Suites et limites

function limRationnelle(h: Hasard): Question {
  const c = entre(h, 2, 5);
  const k = nonNul(h, -6, 7);
  const b = nonNul(h, -5, 6);
  const d = nonNul(h, -5, 6);
  const meme = vrai(h, 0.7);
  return questionNombre({
    type: "su-limite",
    enonce: meme
      ? `Quelle est la limite, quand $n$ tend vers $+\\infty$, de $u_n=\\dfrac{${lin(c * k, b, "n")}}{${lin(c, d, "n")}}$ ?`
      : `Quelle est la limite, quand $n$ tend vers $+\\infty$, de $u_n=\\dfrac{${lin(c * k, b, "n")}}{${c}n^2${d > 0 ? "+" : "-"}${Math.abs(d)}}$ ?`,
    v: meme ? k : 0,
    indice: meme ? "Divise le numérateur et le dénominateur par n : il reste le quotient des coefficients de n." : "Le dénominateur grandit beaucoup plus vite que le numérateur.",
    explication: meme ? `Les termes constants disparaissent : la limite est $\\dfrac{${nb(c * k)}}{${c}}=${nb(k)}$.` : "Le numérateur est de degré 1 et le dénominateur de degré 2 : le quotient tend vers 0.",
  });
}

function limGeometrique(h: Hasard): Question {
  const q = parmi(h, [0.5, 0.2, 0.8, -0.5, -0.8, 1.5, 2, 3, -2, -3]);
  const bonne = q > -1 && q < 1 ? "0" : q > 1 ? "+∞" : "n’existe pas";
  return questionChoix(h, {
    type: "su-geometrique",
    enonce: `Quelle est la limite de la suite $(q^n)$ pour $q=${dec(q)}$ ?`,
    bonne,
    fausses: ["0", "+∞", "−∞", "n’existe pas", "1"].filter((o) => o !== bonne).slice(0, 3),
    indice: "Compare q à −1 et à 1 : trois cas.",
    explication: q > -1 && q < 1 ? `$-1<q<1$ : $q^n$ tend vers 0.` : q > 1 ? "$q>1$ : $q^n$ tend vers $+\\infty$." : "$q\\leqslant -1$ : les termes changent de signe et grandissent, la suite n’a pas de limite.",
  });
}

function sommeGeo(h: Hasard): Question {
  const q = parmi(h, [2, 3, 4]);
  const n = entre(h, 3, 6);
  return questionNombre({
    type: "su-somme",
    enonce: `Calcule $1+${q}+${q}^2+\\dots+${q}^{${n}}$.`,
    v: (q ** (n + 1) - 1) / (q - 1),
    indice: "Somme de termes d’une suite géométrique : $\\dfrac{q^{n+1}-1}{q-1}$.",
    explication: `$\\dfrac{${q}^{${n + 1}}-1}{${q}-1}=\\dfrac{${q ** (n + 1) - 1}}{${q - 1}}=${(q ** (n + 1) - 1) / (q - 1)}$.`,
  });
}

function seuil(h: Hasard): Question {
  const u0 = parmi(h, [1, 2, 3, 5]);
  const q = parmi(h, [2, 3]);
  const S = entre(h, 50, 900);
  let n = 0;
  let u = u0;
  while (u <= S) {
    u *= q;
    n++;
  }
  return questionNombre({
    type: "su-seuil",
    enonce: `Soit $u_n=${u0}\\times ${q}^n$. Quel est le plus petit entier $n$ tel que $u_n>${S}$ ?`,
    v: n,
    champ: "n",
    indice: "Calcule les premiers termes (ou utilise la calculatrice) jusqu’à dépasser le seuil.",
    explication: `$u_{${n - 1}}=${u / q}\\leqslant ${S}$ et $u_{${n}}=${u}>${S}$ : $n=${n}$.`,
  });
}

const POINTS_FIXES: [number, number, number, number][] = [[0.5, 1, 2, 1], [0.75, 1, 4, 1], [0.8, 1, 5, 1], [0.2, 4, 5, 4], [0.25, 3, 4, 3]];

function pointFixe(h: Hasard): Question {
  const [a, mult, num, den] = parmi(h, POINTS_FIXES);
  const j = entre(h, 1, 5);
  const b = mult * j;
  const l = (b * num) / den;
  return questionNombre({
    type: "su-limite-rec",
    enonce: `La suite $(u_n)$ vérifie $u_{n+1}=${dec(a)}u_n+${b}$ et converge vers $\\ell$. Calcule $\\ell$.`,
    v: l,
    champ: "ℓ",
    indice: "À la limite, $u_{n+1}$ et $u_n$ tendent vers la même valeur ℓ : résous $\\ell=a\\ell+b$.",
    explication: `$\\ell=${dec(a)}\\ell+${b}$ donc $\\ell(1-${dec(a)})=${b}$ et $\\ell=${l}$.`,
  });
}

export const suitesLimites = monterChapitre("terminale", "suites-limites", "Suites et limites", "Limites de suites, suites géométriques, seuils, convergence.", [
  ["rationnelle", "Limite d’un quotient", "Comparer les degrés", limRationnelle],
  ["geometrique", "Limite de qⁿ", "Selon la valeur de q", limGeometrique],
  ["somme", "Somme géométrique", "1 + q + … + qⁿ", sommeGeo],
  ["seuil", "Seuil", "Premier n qui dépasse", seuil],
  ["pointfixe", "Limite de uₙ₊₁ = a·uₙ + b", "Résoudre ℓ = aℓ + b", pointFixe],
]);

// ================================================================ Logarithme

function lnValeurs(h: Hasard): Question {
  const a = nonNul(h, -5, 7);
  const b = nonNul(h, -5, 7);
  const forme = entre(h, 0, 2);
  const [ecrit, v] = [
    [`\\ln\\left(${expo(String(a))}\\right)`, a],
    [`\\ln\\left(${expo(String(a))}\\times ${expo(String(b))}\\right)`, a + b],
    [`\\ln\\left(\\dfrac{${expo(String(a))}}{${expo(String(b))}}\\right)`, a - b],
  ][forme] as [string, number];
  return questionNombre({
    type: "ln-valeurs",
    enonce: `Calcule $${ecrit}$.`,
    v,
    indice: "$\\ln(\\mathrm{e}^{k})=k$ : regroupe d’abord les exponentielles.",
    explication: `On obtient $${nb(v)}$.`,
  });
}

function lnRegles(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const a = entre(h, 2, 9);
    const b = entre(h, 2, 9);
    return questionNombre({ type: "ln-regles", enonce: `On écrit $\\ln ${a}+\\ln ${b}=\\ln N$. Quelle est la valeur de $N$ ?`, v: a * b, champ: "N", indice: "$\\ln a+\\ln b=\\ln(ab)$.", explication: `$N=${a}\\times ${b}=${a * b}$.` });
  }
  if (forme === 1) {
    const b = entre(h, 2, 6);
    const k = entre(h, 2, 9);
    return questionNombre({ type: "ln-regles", enonce: `On écrit $\\ln ${b * k}-\\ln ${b}=\\ln N$. Quelle est la valeur de $N$ ?`, v: k, champ: "N", indice: "$\\ln a-\\ln b=\\ln\\left(\\dfrac{a}{b}\\right)$.", explication: `$N=\\dfrac{${b * k}}{${b}}=${k}$.` });
  }
  const a = entre(h, 2, 5);
  const n = entre(h, 2, 4);
  return questionNombre({ type: "ln-regles", enonce: `On écrit $${n}\\ln ${a}=\\ln N$. Quelle est la valeur de $N$ ?`, v: a ** n, champ: "N", indice: "$n\\ln a=\\ln(a^n)$.", explication: `$N=${a}^{${n}}=${a ** n}$.` });
}

function lnEquation(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const a = entre(h, 1, 8);
    const b = entre(h, a + 1, 15);
    return questionNombre({ type: "ln-equation", enonce: `Résous $\\ln(x+${a})=\\ln(${b})$.`, v: b - a, champ: "x", indice: "La fonction ln est strictement croissante : on égale les arguments (ils doivent être positifs).", explication: `$x+${a}=${b}$ donc $x=${b - a}$.` });
  }
  if (forme === 1) {
    const a = entre(h, 2, 5);
    const x = entre(h, 2, 9);
    return questionNombre({ type: "ln-equation", enonce: `Résous $\\ln(${a}x)=\\ln(${a * x})$.`, v: x, champ: "x", indice: "On égale les arguments : $ax=c$.", explication: `$${a}x=${a * x}$ donc $x=${x}$.` });
  }
  const a = entre(h, 2, 5);
  const x = entre(h, 2, 9);
  return questionNombre({ type: "ln-equation", enonce: `Résous $\\ln(x)+\\ln(${a})=\\ln(${a * x})$.`, v: x, champ: "x", indice: "Regroupe : $\\ln(x)+\\ln(a)=\\ln(ax)$.", explication: `$\\ln(${a}x)=\\ln(${a * x})$ donc $x=${x}$.` });
}

function lnDerivee(h: Hasard): Question {
  const a = parmi(h, [2, 4, 6, 3]);
  const d = a === 3 ? 1 : parmi(h, [1, 2]);
  const x0 = entre(h, -2, 3);
  const b = d - a * x0;
  return questionNombre({
    type: "ln-derivee",
    enonce: `Soit $f(x)=\\ln(${lin(a, b)})$. Calcule $f'(${nb(x0)})$.`,
    v: a / d,
    indice: "$(\\ln u)'=\\dfrac{u'}{u}$.",
    explication: `$f'(x)=\\dfrac{${a}}{${lin(a, b)}}$ et $${lin(a, b)}$ vaut $${d}$ en $${nb(x0)}$ : $f'(${nb(x0)})=\\dfrac{${a}}{${d}}=${dec(a / d)}$.`,
  });
}

function lnSigne(h: Hasard): Question {
  const x = parmi(h, [0.2, 0.5, 1, 2, 3, 7, 0.1]);
  const bonne = x > 1 ? "strictement positif" : x === 1 ? "nul" : "strictement négatif";
  return questionChoix(h, {
    type: "ln-signe",
    enonce: `Le nombre $\\ln(${dec(x)})$ est-il positif, nul ou négatif ?`,
    bonne,
    fausses: ["strictement positif", "nul", "strictement négatif"].filter((o) => o !== bonne),
    indice: "ln(1) = 0, et ln est croissante : compare le nombre à 1.",
    explication: x > 1 ? `$${dec(x)}>1$ donc $\\ln(${dec(x)})>0$.` : x === 1 ? "$\\ln(1)=0$." : `$0<${dec(x)}<1$ donc $\\ln(${dec(x)})<0$.`,
  });
}

export const logarithme = monterChapitre("terminale", "logarithme", "Fonction logarithme", "Valeurs, règles de calcul, équations, dérivée, signe.", [
  ["valeurs", "Valeurs", "Simplifier ln(eᵏ)", lnValeurs],
  ["regles", "Règles de calcul", "ln a + ln b, n ln a...", lnRegles],
  ["equation", "Équations", "Égaler les arguments", lnEquation],
  ["derivee", "Dérivée", "Avec (ln u)′ = u′/u", lnDerivee],
  ["signe", "Signe de ln", "Comparer à 1", lnSigne],
]);

// ================================================================ Exponentielle

function expDerivee(h: Hasard): Question {
  const a = nonNul(h, -4, 5);
  const b = nonNul(h, -5, 6);
  if (vrai(h)) {
    return questionNombre({
      type: "ex2-derivee",
      enonce: `Soit $f(x)=${expo(lin(a, b))}$. On a $f'(x)=c\\,${expo(lin(a, b))}$. Quelle est la valeur de $c$ ?`,
      v: a,
      champ: "c",
      indice: "$(\\mathrm{e}^{u})'=u'\\mathrm{e}^{u}$.",
      explication: `Ici $u=${lin(a, b)}$ donc $u'=${nb(a)}$ : $c=${nb(a)}$.`,
    });
  }
  return questionPaire({
    type: "ex2-derivee",
    enonce: `Soit $f(x)=(${lin(a, b)})\\mathrm{e}^{-x}$. On a $f'(x)=(px+q)\\mathrm{e}^{-x}$. Donne $p$ et $q$.`,
    a: -a,
    b: a - b,
    champs: ["p", "q"],
    indice: "Formule du produit : $(uv)'=u'v+uv'$ avec $v=\\mathrm{e}^{-x}$ et $v'=-\\mathrm{e}^{-x}$.",
    explication: `$f'(x)=${nb(a)}\\mathrm{e}^{-x}-(${lin(a, b)})\\mathrm{e}^{-x}=(${lin(-a, a - b)})\\mathrm{e}^{-x}$.`,
  });
}

const LIMITES_EXP: [string, string, string][] = [
  ["\\mathrm{e}^{x}", "+∞", "L’exponentielle tend vers $+\\infty$."],
  ["\\mathrm{e}^{-x}", "0", "$\\mathrm{e}^{-x}=\\dfrac{1}{\\mathrm{e}^{x}}$ tend vers 0."],
  ["-\\mathrm{e}^{x}", "−∞", "L’opposé de $\\mathrm{e}^{x}$ tend vers $-\\infty$."],
  ["\\dfrac{\\mathrm{e}^{x}}{x}", "+∞", "Croissances comparées : l’exponentielle l’emporte sur x."],
  ["x\\,\\mathrm{e}^{-x}", "0", "Croissances comparées : $x\\mathrm{e}^{-x}=\\dfrac{x}{\\mathrm{e}^{x}}$ tend vers 0."],
  ["\\mathrm{e}^{x}-x", "+∞", "$\\mathrm{e}^{x}$ l’emporte sur $x$."],
  ["\\mathrm{e}^{-x}+1", "1", "$\\mathrm{e}^{-x}$ tend vers 0, il reste 1."],
];

function expLimite(h: Hasard): Question {
  const [f, bonne, expl] = parmi(h, LIMITES_EXP);
  return questionChoix(h, {
    type: "ex2-limite",
    enonce: `Quelle est la limite de $f(x)=${f}$ quand $x$ tend vers $+\\infty$ ?`,
    bonne,
    fausses: ["0", "1", "+∞", "−∞"].filter((o) => o !== bonne),
    indice: "Pense aux croissances comparées : l’exponentielle l’emporte sur les puissances de x.",
    explication: expl,
  });
}

function expEquation(h: Hasard): Question {
  if (vrai(h, 0.4)) {
    const k = nonNul(h, -6, 7);
    return questionNombre({ type: "ex2-equation", enonce: `Résous $\\mathrm{e}^{2x}=\\mathrm{e}^{x${k > 0 ? "+" : "-"}${Math.abs(k)}}$.`, v: k, champ: "x", indice: "On égale les exposants : $2x=x+k$.", explication: `$2x=x${k > 0 ? "+" : "-"}${Math.abs(k)}$ donc $x=${nb(k)}$.` });
  }
  const a = parmi(h, [1, 2, 3, -1, -2]);
  const x = nonNul(h, -5, 6);
  const b = entre(h, -6, 6);
  return questionNombre({ type: "ex2-equation", enonce: `Résous $${expo(lin(a, b))}=${expo(String(a * x + b))}$.`, v: x, champ: "x", indice: "L’exponentielle est strictement croissante : on égale les exposants.", explication: `$${lin(a, b)}=${nb(a * x + b)}$ donc $x=${nb(x)}$.` });
}

function expPrimitive(h: Hasard): Question {
  const a = parmi(h, [2, 4, 5, 10, -2, -4]);
  return questionNombre({
    type: "ex2-primitive",
    enonce: `Une primitive de $f(x)=${expo(`${nb(a)}x`)}$ est $F(x)=k\\,${expo(`${nb(a)}x`)}$. Quelle est la valeur de $k$ ?`,
    v: 1 / a,
    champ: "k",
    consigne: "Réponds par un nombre décimal ou une fraction (par exemple 1/2).",
    indice: "Dérive $F$ : tu dois retrouver $f$. La dérivée de $\\mathrm{e}^{ax}$ est $a\\,\\mathrm{e}^{ax}$.",
    explication: `$F'(x)=k\\times ${nb(a)}\\,\\mathrm{e}^{${nb(a)}x}$ doit valoir $f(x)$ : $k=\\dfrac{1}{${nb(a)}}=${dec(1 / a)}$.`,
  });
}

export const exponentielle2 = monterChapitre("terminale", "exponentielle-terminale", "Exponentielle (terminale)", "Dérivées, limites, équations et primitives.", [
  ["derivee", "Dériver", "e^(ax+b) et (ax+b)e^(−x)", expDerivee],
  ["limite", "Limites", "Croissances comparées", expLimite],
  ["equation", "Équations", "Égaler les exposants", expEquation],
  ["primitive", "Primitive", "De e^(ax)", expPrimitive],
]);

// ================================================================ Primitives et intégrales

function primitivePoly(h: Hasard): Question {
  const n = entre(h, 1, 3);
  const c = nonNul(h, -4, 5);
  const k = c * (n + 1);
  return questionNombre({
    type: "in-primitive",
    enonce: `Une primitive de $f(x)=${nb(k)}x^{${n}}$ est $F(x)=c\\,x^{${n + 1}}$. Quelle est la valeur de $c$ ?`,
    v: c,
    champ: "c",
    indice: "Une primitive de $x^n$ est $\\dfrac{x^{n+1}}{n+1}$.",
    explication: `$c=\\dfrac{${nb(k)}}{${n + 1}}=${nb(c)}$.`,
  });
}

function intCalcul(h: Hasard): Question {
  const p = 2 * nonNul(h, -3, 3);
  const q = nonNul(h, -5, 6);
  const a = entre(h, 0, 3);
  const b = a + entre(h, 1, 4);
  const v = (p / 2) * (b * b - a * a) + q * (b - a);
  return questionNombre({
    type: "in-calcul",
    enonce: `Calcule $\\displaystyle\\int_{${a}}^{${b}}(${lin(p, q)})\\,\\mathrm{d}x$.`,
    v,
    indice: "Une primitive de $px+q$ est $\\dfrac{p}{2}x^2+qx$ : calcule $F(b)-F(a)$.",
    explication: `$F(x)=${nb(p / 2)}x^2${q < 0 ? "-" : "+"}${Math.abs(q)}x$, donc $F(${b})-F(${a})=${nb(v)}$.`,
  });
}

function intAire(h: Hasard): Question {
  const k = 3 * entre(h, 1, 4);
  const b = entre(h, 1, 4);
  return questionNombre({
    type: "in-aire",
    enonce: `Quelle est l’aire, en unités d’aire, du domaine compris entre la courbe de $f(x)=${k}x^2$, l’axe des abscisses et les droites $x=0$ et $x=${b}$ ?`,
    v: (k / 3) * b ** 3,
    unite: "u.a.",
    indice: "L’aire est l’intégrale de 0 à b d’une fonction positive : $\\int_0^b f(x)\\,\\mathrm{d}x$.",
    explication: `$\\left[${k / 3}x^3\\right]_0^{${b}}=${k / 3}\\times ${b ** 3}=${(k / 3) * b ** 3}$.`,
  });
}

function intMoyenne(h: Hasard): Question {
  const p = 2 * nonNul(h, -3, 3);
  const q = nonNul(h, -4, 6);
  const a = entre(h, 0, 3);
  const b = a + entre(h, 1, 4);
  const v = (p * (a + b)) / 2 + q;
  return questionNombre({
    type: "in-moyenne",
    enonce: `Calcule la valeur moyenne de $f(x)=${lin(p, q)}$ sur $[${a}\\,;\\,${b}]$.`,
    v,
    indice: "$\\mu=\\dfrac{1}{b-a}\\int_a^b f(x)\\,\\mathrm{d}x$.",
    explication: `$\\dfrac{1}{${b - a}}\\int_{${a}}^{${b}}(${lin(p, q)})\\,\\mathrm{d}x=${nb(v)}$.`,
  });
}

export const integrales = monterChapitre("terminale", "integrales", "Primitives et intégrales", "Primitives, calcul d’intégrales, aire, valeur moyenne.", [
  ["primitive", "Primitive d’un monôme", "Trouver le coefficient", primitivePoly],
  ["calcul", "Calculer une intégrale", "F(b) − F(a)", intCalcul],
  ["aire", "Aire sous une courbe", "Avec une intégrale", intAire],
  ["moyenne", "Valeur moyenne", "Sur un intervalle", intMoyenne],
]);

// ================================================================ Probabilités et dénombrement

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

function dnbrement(h: Hasard): Question {
  const n = entre(h, 5, 9);
  const k = entre(h, 2, 4);
  const forme = entre(h, 0, 2);
  if (forme === 0) return questionNombre({ type: "pb-denombrement", enonce: `Combien vaut $${n}!$ ?`, v: fact(n), indice: "$n!=n\\times(n-1)\\times\\dots\\times 1$.", explication: `On multiplie les entiers de 1 à ${n} : $${n}!=${fact(n)}$.` });
  if (forme === 1) return questionNombre({ type: "pb-denombrement", enonce: `Combien de façons de choisir $${k}$ élèves parmi $${n}$ (sans tenir compte de l’ordre) ? Calcule $\\dbinom{${n}}{${k}}$.`, v: fact(n) / (fact(k) * fact(n - k)), indice: "$\\dbinom{n}{k}=\\dfrac{n!}{k!\\,(n-k)!}$.", explication: `$\\dbinom{${n}}{${k}}=${fact(n) / (fact(k) * fact(n - k))}$.` });
  return questionNombre({ type: "pb-denombrement", enonce: `Combien de podiums différents (listes ordonnées de ${k} personnes) avec $${n}$ coureurs ?`, v: fact(n) / fact(n - k), indice: "L’ordre compte : $n\\times(n-1)\\times\\dots$ ($k$ facteurs).", explication: `$\\dfrac{${n}!}{${n - k}!}=${fact(n) / fact(n - k)}$.` });
}

function pbBinomiale(h: Hasard): Question {
  const n = entre(h, 3, 5);
  const p = parmi(h, [0.5, 0.1, 0.2]);
  const k = entre(h, 0, n);
  const c = fact(n) / (fact(k) * fact(n - k));
  const v = arrondi(c * p ** k * (1 - p) ** (n - k), 6);
  return questionNombre({
    type: "pb-binomiale",
    enonce: `$X$ suit la loi binomiale $\\mathcal{B}(${n}\\,;\\,${dec(p)})$. Calcule $P(X=${k})$.`,
    v,
    consigne: "Écris la valeur exacte, sous forme décimale.",
    indice: "$P(X=k)=\\dbinom{n}{k}p^k(1-p)^{n-k}$.",
    explication: `$P(X=${k})=${c}\\times ${dec(p)}^{${k}}\\times ${dec(arrondi(1 - p, 4))}^{${n - k}}=${dec(v)}$.`,
  });
}

function pbEspVar(h: Hasard): Question {
  const n = parmi(h, [10, 20, 40, 50]);
  const p = parmi(h, [0.1, 0.2, 0.25, 0.5]);
  const esp = vrai(h);
  return questionNombre({
    type: "pb-esperance",
    enonce: `$X$ suit la loi binomiale $\\mathcal{B}(${n}\\,;\\,${dec(p)})$. Calcule ${esp ? "l’espérance $E(X)$" : "la variance $V(X)$"}.`,
    v: arrondi(esp ? n * p : n * p * (1 - p), 4),
    indice: esp ? "Pour une loi binomiale : $E(X)=np$." : "Pour une loi binomiale : $V(X)=np(1-p)$.",
    explication: esp ? `On applique la formule : $E(X)=${n}\\times ${dec(p)}=${dec(n * p)}$.` : `$V(X)=${n}\\times ${dec(p)}\\times ${dec(arrondi(1 - p, 4))}=${dec(arrondi(n * p * (1 - p), 4))}$.`,
  });
}

function pbIntersection(h: Hasard): Question {
  const pa = parmi(h, [0.2, 0.3, 0.4, 0.5, 0.6]);
  const pb = parmi(h, [0.1, 0.2, 0.5, 0.25]);
  const v = arrondi(pa * pb, 4);
  return questionNombre({
    type: "pb-intersection",
    enonce: `$P(A)=${dec(pa)}$ et $P_A(B)=${dec(pb)}$. Calcule $P(A\\cap B)$.`,
    v,
    consigne: "Écris un nombre décimal.",
    indice: "$P(A\\cap B)=P(A)\\times P_A(B)$.",
    explication: `$${dec(pa)}\\times ${dec(pb)}=${dec(v)}$.`,
  });
}

export const probabilites2 = monterChapitre("terminale", "probabilites-terminale", "Probabilités et dénombrement", "Factorielle, combinaisons, loi binomiale, probabilités conditionnelles.", [
  ["denombrement", "Dénombrement", "n!, combinaisons, arrangements", dnbrement],
  ["binomiale", "P(X = k)", "Loi binomiale", pbBinomiale],
  ["esperance", "Espérance et variance", "np et np(1 − p)", pbEspVar],
  ["intersection", "Probabilité d’une intersection", "P(A) × P_A(B)", pbIntersection],
]);

// ================================================================ Géométrie dans l'espace

const TRIPLES_3D: [number, number, number, number][] = [[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [1, 4, 8, 9], [4, 4, 7, 9]];

function esNorme(h: Hasard): Question {
  const [a, b, c, d] = parmi(h, TRIPLES_3D);
  const [x, y, z] = [signe(h) * a, signe(h) * b, signe(h) * c];
  return questionNombre({
    type: "es-norme",
    enonce: `Dans un repère orthonormé de l’espace, calcule la norme de $${vecteur3("u", x, y, z)}$.`,
    v: d,
    indice: "$\\|\\vec{u}\\|=\\sqrt{x^2+y^2+z^2}$.",
    explication: `$\\sqrt{${x * x}+${y * y}+${z * z}}=\\sqrt{${d * d}}=${d}$.`,
  });
}

function esScalaire(h: Hasard): Question {
  const u = [entre(h, -4, 5), entre(h, -4, 5), entre(h, -4, 5)];
  const v = [entre(h, -4, 5), entre(h, -4, 5), entre(h, -4, 5)];
  const s = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  return questionNombre({
    type: "es-scalaire",
    enonce: `Calcule $${vecteur3("u", u[0], u[1], u[2])}\\cdot ${vecteur3("v", v[0], v[1], v[2])}$.`,
    v: s,
    indice: "$xx'+yy'+zz'$.",
    explication: `$${u.map((c, i) => `${par(c)}\\times ${par(v[i])}`).join("+")}=${nb(s)}$.`,
  });
}

function esOrthogonaux(h: Hasard): Question {
  const a = nonNul(h, -4, 5);
  const b = nonNul(h, -4, 5);
  const c = parmi(h, [1, -1]);
  const d = nonNul(h, -4, 5);
  const e = nonNul(h, -4, 5);
  const z = -(a * d + b * e) / c;
  return questionNombre({
    type: "es-orthogonaux",
    enonce: `Pour quelle valeur de $z$ les vecteurs $${vecteur3("u", a, b, c)}$ et $\\vec{v}(${nb(d)}\\,;\\,${nb(e)}\\,;\\,z)$ sont-ils orthogonaux ?`,
    v: z,
    champ: "z",
    indice: "Orthogonaux : le produit scalaire est nul.",
    explication: `$${par(a)}\\times ${par(d)}+${par(b)}\\times ${par(e)}+${par(c)}\\times z=0$ donne $z=${nb(z)}$.`,
  });
}

function esMilieu(h: Hasard): Question {
  const za = entre(h, -6, 4);
  const zb = za + 2 * entre(h, 1, 6);
  const [xa, ya, xb, yb] = [entre(h, -5, 5), entre(h, -5, 5), entre(h, -5, 5), entre(h, -5, 5)];
  return questionNombre({
    type: "es-milieu",
    enonce: `Soit $A(${xa}\\,;\\,${ya}\\,;\\,${nb(za)})$ et $B(${xb}\\,;\\,${yb}\\,;\\,${nb(zb)})$. Quelle est la cote (la troisième coordonnée) du milieu de $[AB]$ ?`,
    v: (za + zb) / 2,
    champ: "cote",
    indice: "Les coordonnées du milieu sont les moyennes des coordonnées.",
    explication: `$\\dfrac{${nb(za)}+${par(zb)}}{2}=${nb((za + zb) / 2)}$.`,
  });
}

function esColineaires(h: Hasard): Question {
  const u = [nonNul(h, -4, 4), nonNul(h, -4, 4), nonNul(h, -4, 4)];
  const k = parmi(h, [-2, 2, 3]);
  const oui = vrai(h);
  const v = u.map((c) => k * c);
  if (!oui) v[entre(h, 0, 2)] += parmi(h, [-1, 1]);
  const vraiment = v.every((c, i) => c === k * u[i]);
  return ouiNon(h, {
    type: "es-colineaires",
    enonce: `Les vecteurs $${vecteur3("u", u[0], u[1], u[2])}$ et $${vecteur3("v", v[0], v[1], v[2])}$ sont-ils colinéaires ?`,
    oui: vraiment,
    indice: "Cherche un nombre k tel que $\\vec{v}=k\\vec{u}$ pour les trois coordonnées.",
    explication: vraiment ? `Oui : $\\vec{v}=${k}\\vec{u}$.` : `Non : le rapport n’est pas le même pour les trois coordonnées.`,
  });
}

function esDistance(h: Hasard): Question {
  const [a, b, c, d] = parmi(h, TRIPLES_3D);
  const A = [entre(h, -4, 4), entre(h, -4, 4), entre(h, -4, 4)];
  const B = [A[0] + signe(h) * a, A[1] + signe(h) * b, A[2] + signe(h) * c];
  return questionNombre({
    type: "es-distance",
    enonce: `Calcule la distance $AB$ avec $A(${A.map(nb).join("\\,;\\,")})$ et $B(${B.map(nb).join("\\,;\\,")})$.`,
    v: d,
    indice: "$AB=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2}$.",
    explication: `$AB=\\sqrt{${a * a}+${b * b}+${c * c}}=${d}$.`,
  });
}

export const espace = monterChapitre("terminale", "geometrie-espace", "Géométrie dans l’espace", "Norme, produit scalaire, orthogonalité, milieu, colinéarité, distance.", [
  ["norme", "Norme d’un vecteur", "Avec trois coordonnées", esNorme],
  ["scalaire", "Produit scalaire", "xx′ + yy′ + zz′", esScalaire],
  ["orthogonaux", "Vecteurs orthogonaux", "Trouver z", esOrthogonaux],
  ["milieu", "Milieu d’un segment", "Moyenne des coordonnées", esMilieu],
  ["colineaires", "Colinéaires ?", "Oui ou non", esColineaires],
  ["distance", "Distance de deux points", "AB dans l’espace", esDistance],
]);

export const CHAPITRES_TERMINALE = [suitesLimites, logarithme, exponentielle2, integrales, probabilites2, espace];
