// Seconde : nombres et intervalles, puissances et racines, fonctions de référence, colinéarité, calcul littéral, Python.
import { affine, dec, entre, frac, nb, par, parmi, pgcd, polynome, questionNombre, questionPaire, signe, vrai, type Hasard, type Question } from "./commun.ts";
import { choixFormules, monterChapitre, nonNul, ouiNon } from "./outils.ts";

// ================================================================ Nombres réels et intervalles

const ENSEMBLES = ["$\\mathbb{N}$", "$\\mathbb{Z}$", "$\\mathbb{D}$", "$\\mathbb{Q}$", "$\\mathbb{R}$"];

function ensemble(h: Hasard): Question {
  const rang = entre(h, 0, 4);
  let ecriture = "";
  let raison = "";
  if (rang === 0) {
    const n = entre(h, 2, 12);
    const d = entre(h, 2, 6);
    [ecriture, raison] = vrai(h) ? [`\\sqrt{${n * n}}`, `C’est l’entier naturel ${n}.`] : [`\\dfrac{${n * d}}{${d}}`, `Après simplification, on trouve ${n}.`];
  } else if (rang === 1) {
    const n = entre(h, 2, 12);
    const d = entre(h, 2, 6);
    [ecriture, raison] = vrai(h) ? [`-\\sqrt{${n * n}}`, `C’est l’entier négatif −${n}.`] : [`-\\dfrac{${n * d}}{${d}}`, `Après simplification, on trouve −${n}.`];
  } else if (rang === 2) {
    const d = parmi(h, [2, 4, 5, 8, 20, 25, 40]);
    let n = entre(h, 1, 39);
    while (pgcd(n, d) !== 1) n++;
    ecriture = `\\dfrac{${n}}{${d}}`;
    raison = `Son écriture décimale s’arrête : ${dec(n / d)}.`;
  } else if (rang === 3) {
    const d = parmi(h, [3, 6, 7, 9, 11, 13]);
    let n = entre(h, 1, 30);
    while (pgcd(n, d) !== 1) n++;
    ecriture = `\\dfrac{${n}}{${d}}`;
    raison = "C’est une fraction dont l’écriture décimale ne s’arrête jamais.";
  } else {
    const n = parmi(h, [2, 3, 5, 6, 7, 10, 11, 13]);
    [ecriture, raison] = vrai(h) ? [`\\sqrt{${n}}`, `La racine de ${n} n’est pas une fraction.`] : [`${entre(h, 2, 9)}\\pi`, "Un multiple de π n’est pas une fraction."];
  }
  return {
    type: "nr-ensemble",
    enonce: `Quel est le plus petit ensemble qui contient le nombre $${ecriture}$ ?`,
    consigne: "Choisis la bonne réponse, puis teste.",
    options: ENSEMBLES,
    reponse: { genre: "choix", bonne: rang },
    indice: "Simplifie d’abord l’écriture : entier ? décimal ? fraction ? Les ensembles sont emboîtés : ℕ, ℤ, 𝔻, ℚ, ℝ.",
    explication: raison,
  };
}

const intervalle = (a: number, b: number, ga: boolean, gb: boolean) => `${ga ? "[" : "]"}${nb(a)}\\,;\\,${nb(b)}${gb ? "]" : "["}`;

function appartient(h: Hasard): Question {
  const a = entre(h, -8, 3);
  const b = a + entre(h, 2, 7);
  const ga = vrai(h);
  const gb = vrai(h);
  const x = vrai(h, 0.6) ? parmi(h, [a, b]) : entre(h, a - 2, b + 2);
  const oui = (x > a || (ga && x === a)) && (x < b || (gb && x === b));
  return ouiNon(h, {
    type: "nr-appartient",
    enonce: `Le nombre $${nb(x)}$ appartient-il à l’intervalle $${intervalle(a, b, ga, gb)}$ ?`,
    oui,
    indice: "Un crochet tourné vers le nombre le garde ; un crochet tourné vers l’extérieur l’exclut.",
    explication: oui ? `$${nb(x)}$ est bien entre les deux bornes, crochets compris.` : x === a || x === b ? `$${nb(x)}$ est une borne exclue : le crochet est tourné vers l’extérieur.` : `$${nb(x)}$ n’est pas entre $${nb(a)}$ et $${nb(b)}$.`,
  });
}

function interReunion(h: Hasard): Question {
  const a = entre(h, -8, 0);
  const c = a + entre(h, 1, 3);
  const b = c + entre(h, 1, 4);
  const d = b + entre(h, 1, 4);
  const g = [vrai(h), vrai(h), vrai(h), vrai(h)];
  const inter = vrai(h);
  const bonne = inter ? intervalle(c, b, g[2], g[1]) : intervalle(a, d, g[0], g[3]);
  const fausses = inter
    ? [intervalle(c, b, !g[2], g[1]), intervalle(c, b, g[2], !g[1]), intervalle(a, d, g[0], g[3])]
    : [intervalle(a, d, !g[0], g[3]), intervalle(a, d, g[0], !g[3]), intervalle(c, b, g[2], g[1])];
  return choixFormules(h, {
    type: "nr-inter",
    enonce: `On donne $I=${intervalle(a, b, g[0], g[1])}$ et $J=${intervalle(c, d, g[2], g[3])}$. Quel est ${inter ? "$I\\cap J$" : "$I\\cup J$"} ?`,
    bonne,
    fausses,
    indice: inter ? "L’intersection contient les nombres qui sont dans I et aussi dans J : dessine les deux sur une même droite." : "La réunion contient les nombres qui sont dans I, dans J, ou dans les deux.",
    explication: `Sur la droite graduée, ${inter ? "la partie commune" : "tout ce qui est colorié"} forme $${bonne}$.`,
  });
}

function inegalite(h: Hasard): Question {
  const a = entre(h, -9, 4);
  const b = a + entre(h, 2, 8);
  const forme = entre(h, 0, 2);
  const ga = vrai(h);
  const gb = vrai(h);
  if (forme === 0) {
    return choixFormules(h, {
      type: "nr-inegalite",
      enonce: `Quel intervalle correspond à $${nb(a)}${ga ? "\\leqslant " : "<"}x${gb ? "\\leqslant " : "<"}${nb(b)}$ ?`,
      bonne: intervalle(a, b, ga, gb),
      fausses: [intervalle(a, b, !ga, gb), intervalle(a, b, ga, !gb), intervalle(a, b, !ga, !gb)],
      indice: "Une inégalité large (⩽) garde la borne : le crochet est tourné vers elle.",
      explication: `La borne est gardée avec ⩽ et exclue avec <, d’où $${intervalle(a, b, ga, gb)}$.`,
    });
  }
  const sup = forme === 1;
  const bonne = sup ? `${ga ? "[" : "]"}${nb(a)}\\,;\\,+\\infty[` : `]-\\infty\\,;\\,${nb(a)}${ga ? "]" : "["}`;
  return choixFormules(h, {
    type: "nr-inegalite",
    enonce: `Quel intervalle correspond à $x${sup ? (ga ? "\\geqslant " : ">") : ga ? "\\leqslant " : "<"}${nb(a)}$ ?`,
    bonne,
    fausses: sup
      ? [`${ga ? "]" : "["}${nb(a)}\\,;\\,+\\infty[`, `]-\\infty\\,;\\,${nb(a)}${ga ? "]" : "["}`, `]-\\infty\\,;\\,${nb(a)}${ga ? "[" : "]"}`]
      : [`]-\\infty\\,;\\,${nb(a)}${ga ? "[" : "]"}`, `${ga ? "[" : "]"}${nb(a)}\\,;\\,+\\infty[`, `${ga ? "]" : "["}${nb(a)}\\,;\\,+\\infty[`],
    indice: "Du côté de l’infini, le crochet est toujours ouvert.",
    explication: `Les solutions vont ${sup ? `de $${nb(a)}$ vers $+\\infty$` : `de $-\\infty$ jusqu’à $${nb(a)}$`} : $${bonne}$.`,
  });
}

function valeurAbsolue(h: Hasard): Question {
  const a = entre(h, -12, 12);
  let b = entre(h, -12, 12);
  if (b === a) b = a + 5;
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    return questionNombre({
      type: "nr-abs",
      enonce: `Quelle est la distance entre les nombres $${nb(a)}$ et $${nb(b)}$ ?`,
      v: Math.abs(a - b),
      indice: "La distance entre a et b est la valeur absolue de a − b.",
      explication: `$|${nb(a)}-${par(b)}|=|${nb(a - b)}|=${Math.abs(a - b)}$.`,
    });
  }
  return questionNombre({
    type: "nr-abs",
    enonce: forme === 1 ? `Calcule $|${nb(a)}-${par(b)}|$.` : `Calcule $|${nb(a)}|+|${nb(b)}|$.`,
    v: forme === 1 ? Math.abs(a - b) : Math.abs(a) + Math.abs(b),
    indice: "Une valeur absolue est toujours positive : c’est la distance à zéro.",
    explication: forme === 1 ? `On calcule d’abord dans la valeur absolue : $|${nb(a - b)}|=${Math.abs(a - b)}$.` : `On additionne les distances à zéro : $${Math.abs(a)}+${Math.abs(b)}=${Math.abs(a) + Math.abs(b)}$.`,
  });
}

function centreRayon(h: Hasard): Question {
  const a = nonNul(h, -7, 9);
  const r = entre(h, 1, 8);
  const dedans = a > 0 ? `x-${a}` : `x+${-a}`;
  return questionPaire({
    type: "nr-rayon",
    enonce: `Les réels $x$ tels que $|${dedans}|\\leqslant ${r}$ forment un intervalle. Donne ses deux bornes.`,
    a: a - r,
    b: a + r,
    champs: ["borne de gauche", "borne de droite"],
    indice: "|x − a| ⩽ r signifie que x est à une distance au plus r du nombre a.",
    explication: `Le centre est $${nb(a)}$ et le rayon $${r}$ : l’intervalle est $[${nb(a - r)}\\,;\\,${nb(a + r)}]$.`,
  });
}

export const nombres = monterChapitre("seconde", "nombres-intervalles", "Nombres réels et intervalles", "Ensembles de nombres, intervalles, valeur absolue et distance.", [
  ["ensemble", "Le plus petit ensemble", "ℕ, ℤ, 𝔻, ℚ ou ℝ ?", ensemble],
  ["appartient", "Dedans ou dehors", "Dire si un nombre appartient à un intervalle", appartient],
  ["inegalite", "Inégalité et intervalle", "Passer de l’inégalité à l’intervalle", inegalite],
  ["inter", "Intersection et réunion", "Trouver I ∩ J ou I ∪ J", interReunion],
  ["absolue", "Valeur absolue", "Calculer une valeur absolue ou une distance", valeurAbsolue],
  ["rayon", "Centre et rayon", "Résoudre |x − a| ⩽ r", centreRayon],
]);

// ================================================================ Puissances, racines et fractions

export function puissances(h: Hasard): Question {
  const a = parmi(h, [2, 3, 5, 7, 10, 11]);
  const m = nonNul(h, -5, 8);
  const n = nonNul(h, -5, 6);
  const forme = entre(h, 0, 2);
  const ecrit = [`${a}^{${m}}\\times ${a}^{${n}}`, `\\dfrac{${a}^{${m}}}{${a}^{${n}}}`, `(${a}^{${m}})^{${n}}`][forme];
  const k = [m + n, m - n, m * n][forme];
  return questionNombre({
    type: "pr-puissances",
    enonce: `On écrit $${ecrit}$ sous la forme $${a}^{k}$. Combien vaut $k$ ?`,
    v: k,
    champ: "exposant k",
    indice: ["Produit de puissances d’un même nombre : on ajoute les exposants.", "Quotient : on soustrait les exposants.", "Puissance d’une puissance : on multiplie les exposants."][forme],
    explication: `On calcule $k=${[`${nb(m)}+${par(n)}`, `${nb(m)}-${par(n)}`, `${nb(m)}\\times ${par(n)}`][forme]}=${nb(k)}$.`,
  });
}

export function scientifique(h: Hasard): Question {
  const chiffres = entre(h, 11, 99);
  const a = chiffres / 10;
  const n = vrai(h) ? entre(h, 3, 8) : -entre(h, 2, 6);
  const ecrit = n > 0 ? String(chiffres * 10 ** (n - 1)).replace(/\B(?=(\d{3})+$)/g, "\\,") : `0{,}${"0".repeat(-n - 1)}${chiffres}`;
  return questionPaire({
    type: "pr-scientifique",
    enonce: `Écris $${ecrit}$ en notation scientifique $a\\times 10^{n}$. Donne $a$ et $n$.`,
    a,
    b: n,
    champs: ["a", "n"],
    indice: "a doit être compris entre 1 et 10 (10 exclu) ; n compte de combien de rangs la virgule se déplace.",
    explication: `$${ecrit}=${dec(a)}\\times 10^{${n}}$.`,
  });
}

function racine(h: Hasard): Question {
  const k = entre(h, 2, 9);
  const b = parmi(h, [2, 3, 5, 6, 7, 10, 11]);
  return questionPaire({
    type: "pr-racine",
    enonce: `Écris $\\sqrt{${k * k * b}}$ sous la forme $a\\sqrt{b}$, avec $b$ le plus petit possible. Donne $a$ et $b$.`,
    a: k,
    b,
    champs: ["a", "b"],
    indice: "Cherche le plus grand carré parfait (4, 9, 16, 25, 36, 49, 64, 81) qui divise le nombre.",
    explication: `$\\sqrt{${k * k * b}}=\\sqrt{${k * k}\\times ${b}}=${k}\\sqrt{${b}}$.`,
  });
}

function produitRacines(h: Hasard): Question {
  const a = parmi(h, [2, 3, 5, 6, 7]);
  const k = entre(h, 2, 6);
  const quotient = vrai(h);
  return questionNombre({
    type: "pr-produit",
    enonce: quotient ? `Calcule $\\dfrac{\\sqrt{${a * k * k}}}{\\sqrt{${a}}}$.` : `Calcule $\\sqrt{${a}}\\times\\sqrt{${a * k * k}}$.`,
    v: quotient ? k : a * k,
    indice: "Le produit (ou le quotient) de deux racines est la racine du produit (ou du quotient).",
    explication: quotient ? `$\\sqrt{${k * k}}=${k}$.` : `$\\sqrt{${a * a * k * k}}=${a * k}$.`,
  });
}

export function fractions(h: Hasard): Question {
  const b = parmi(h, [2, 3, 4, 5, 6]);
  const d = parmi(h, [3, 4, 5, 7, 8]);
  const a = entre(h, 1, 7);
  const c = entre(h, 1, 7);
  const forme = entre(h, 0, 2);
  const [num, den] = [
    [a * d + c * b, b * d],
    [a * d - c * b, b * d],
    [a * c, b * d],
  ][forme];
  const g = pgcd(num, den) || 1;
  return questionNombre({
    type: "pr-fractions",
    enonce: `Calcule $\\dfrac{${a}}{${b}}${["+", "-", "\\times "][forme]}\\dfrac{${c}}{${d}}$.`,
    v: num / den,
    consigne: "Réponds par une fraction (par exemple 3/8) ou un nombre entier.",
    indice: forme === 2 ? "On multiplie les numérateurs entre eux et les dénominateurs entre eux." : "Mets d’abord les deux fractions au même dénominateur.",
    explication: `Le résultat est $${num < 0 ? "-" : ""}${frac(Math.abs(num) / g, den / g)}$.`,
  });
}

export const puissancesRacines = monterChapitre("seconde", "puissances-racines", "Puissances, racines et fractions", "Règles des puissances, notation scientifique, racines carrées, fractions.", [
  ["puissances", "Règles des puissances", "Trouver l’exposant d’un produit ou d’un quotient", puissances],
  ["scientifique", "Notation scientifique", "Écrire a × 10ⁿ", scientifique],
  ["racine", "Simplifier une racine", "Écrire sous la forme a√b", racine],
  ["produit", "Produit de racines", "Calculer un produit ou un quotient de racines", produitRacines],
  ["fractions", "Fractions", "Additionner, soustraire, multiplier", fractions],
]);

// ================================================================ Fonctions de référence

function imagesRef(h: Hasard): Question {
  const x = nonNul(h, -10, 12);
  const forme = entre(h, 0, 2);
  const v = [x * x, 1 / x, Math.abs(x)][forme];
  const nom = ["carré", "inverse", "valeur absolue"][forme];
  return questionNombre({
    type: "fr-image",
    enonce: `Quelle est l’image de $${nb(x)}$ par la fonction ${nom} ?`,
    v,
    consigne: forme === 1 ? "Réponds par une fraction (par exemple -1/4) ou un nombre décimal exact." : "Réponds par un nombre entier.",
    indice: ["La fonction carré multiplie le nombre par lui-même.", "La fonction inverse associe à x le nombre 1/x.", "La valeur absolue donne la distance à zéro."][forme],
    explication: [`On élève au carré : $${par(x)}^2=${x * x}$.`, `L’image est $\\dfrac{1}{${nb(x)}}$.`, `La distance de $${nb(x)}$ à zéro est $|${nb(x)}|=${Math.abs(x)}$.`][forme],
  });
}

function antecedentsRef(h: Hasard): Question {
  const k = entre(h, 2, 15);
  const abs = vrai(h, 0.3);
  return questionPaire({
    type: "fr-antecedents",
    enonce: abs ? `Résous l’équation $|x|=${k}$.` : `Résous l’équation $x^2=${k * k}$.`,
    a: -k,
    b: k,
    libre: true,
    champs: ["première solution", "seconde solution"],
    indice: abs ? "Deux nombres sont à la même distance de zéro." : "Deux nombres opposés ont le même carré.",
    explication: `Les solutions sont $-${k}$ et $${k}$.`,
  });
}

function nombreSolutions(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  const k = vrai(h, 0.2) ? 0 : signe(h) * entre(h, 1, 20);
  const ecrit = ["x^2", "\\dfrac{1}{x}", "|x|"][forme];
  const n = forme === 1 ? (k === 0 ? 0 : 1) : k > 0 ? 2 : k === 0 ? 1 : 0;
  return questionNombre({
    type: "fr-nombre",
    enonce: `Combien de solutions l’équation $${ecrit}=${nb(k)}$ a-t-elle ?`,
    v: n,
    consigne: "Réponds par 0, 1 ou 2.",
    indice: "Imagine la courbe et compte ses points d’intersection avec la droite horizontale.",
    explication: forme === 1 ? (k === 0 ? "Un inverse n’est jamais nul." : "L’inverse prend chaque valeur non nulle une seule fois.") : k > 0 ? "La droite coupe la courbe en deux points." : k === 0 ? "Seul x = 0 convient." : "Un carré et une valeur absolue ne sont jamais négatifs.",
  });
}

function inequationsRef(h: Hasard): Question {
  const k = entre(h, 2, 9);
  const abs = vrai(h, 0.35);
  const forme = entre(h, 0, 3);
  const signes = ["<", "\\leqslant ", ">", "\\geqslant "];
  const dedans = forme < 2;
  const ferme = forme === 1 || forme === 3;
  const int = dedans ? `${ferme ? "[" : "]"}-${k}\\,;\\,${k}${ferme ? "]" : "["}` : `]-\\infty\\,;\\,-${k}${ferme ? "]" : "["}\\cup${ferme ? "[" : "]"}${k}\\,;\\,+\\infty[`;
  const autre = dedans ? `]-\\infty\\,;\\,-${k}${ferme ? "]" : "["}\\cup${ferme ? "[" : "]"}${k}\\,;\\,+\\infty[` : `${ferme ? "[" : "]"}-${k}\\,;\\,${k}${ferme ? "]" : "["}`;
  return choixFormules(h, {
    type: "fr-inequation",
    enonce: `Quel est l’ensemble des solutions de $${abs ? "|x|" : "x^2"}${signes[forme]}${abs ? k : k * k}$ ?`,
    bonne: int,
    fausses: [autre, `]-\\infty\\,;\\,${k}${ferme ? "]" : "["}`, `${ferme ? "[" : "]"}${k}\\,;\\,+\\infty[`],
    indice: "Regarde la courbe : où est-elle sous (ou au-dessus de) la droite horizontale ? N’oublie pas les nombres négatifs.",
    explication: `Les solutions sont $${int}$.`,
  });
}

function encadrerCarre(h: Hasard): Question {
  const cas = entre(h, 0, 2);
  const a = cas === 0 ? entre(h, 1, 6) : cas === 1 ? -entre(h, 4, 9) : -entre(h, 1, 7);
  const b = cas === 0 ? a + entre(h, 1, 5) : cas === 1 ? a + entre(h, 1, 3) : entre(h, 1, 7);
  const min = cas === 2 ? 0 : Math.min(a * a, b * b);
  const max = Math.max(a * a, b * b);
  return questionPaire({
    type: "fr-encadrer",
    enonce: `On sait que $${nb(a)}\\leqslant x\\leqslant ${nb(b)}$. Encadre $x^2$ au plus juste : quelles sont la plus petite et la plus grande valeur de $x^2$ ?`,
    a: min,
    b: max,
    champs: ["plus petite valeur", "plus grande valeur"],
    indice: "Attention au passage par zéro : la courbe de la fonction carré descend puis monte.",
    explication: `$${min}\\leqslant x^2\\leqslant ${max}$${cas === 2 ? " car l’intervalle contient 0" : cas === 1 ? " : sur les négatifs, le carré est décroissant" : ""}.`,
  });
}

export const reference = monterChapitre("seconde", "fonctions-reference", "Fonctions de référence", "Carré, inverse, valeur absolue : images, équations, inéquations.", [
  ["image", "Images", "Calculer l’image par une fonction de référence", imagesRef],
  ["antecedents", "Équations x² = k", "Trouver les deux solutions", antecedentsRef],
  ["nombre", "Combien de solutions ?", "Compter les solutions de f(x) = k", nombreSolutions],
  ["inequation", "Inéquations", "Résoudre avec la courbe", inequationsRef],
  ["encadrer", "Encadrer un carré", "Encadrer x² à partir de x", encadrerCarre],
]);

// ================================================================ Vecteurs : norme et colinéarité

const colonne = (x: number, y: number) => `\\begin{pmatrix}${nb(x)}\\\\${nb(y)}\\end{pmatrix}`;

function norme(h: Hasard): Question {
  const [a, b, c] = parmi(h, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15], [9, 40, 41], [20, 21, 29]] as const);
  const [x, y] = vrai(h) ? [signe(h) * a, signe(h) * b] : [signe(h) * b, signe(h) * a];
  return questionNombre({
    type: "v2-norme",
    enonce: `Calcule la norme du vecteur $\\vec{u}${colonne(x, y)}$ dans un repère orthonormé.`,
    v: c,
    indice: "La norme est la racine carrée de x² + y².",
    explication: `$\\sqrt{${par(x)}^2+${par(y)}^2}=\\sqrt{${c * c}}=${c}$.`,
  });
}

function determinant(h: Hasard): Question {
  const [x, y, z, t] = [nonNul(h, -6, 6), nonNul(h, -6, 6), nonNul(h, -6, 6), nonNul(h, -6, 6)];
  const v = x * t - z * y;
  return questionNombre({
    type: "v2-det",
    enonce: `Calcule le déterminant des vecteurs $\\vec{u}${colonne(x, y)}$ et $\\vec{v}${colonne(z, t)}$.`,
    v,
    indice: "det(u ; v) = x × y′ − x′ × y : on multiplie en croix.",
    explication: `$${nb(x)}\\times ${par(t)}-${par(z)}\\times ${par(y)}=${nb(v)}$.`,
  });
}

function colineaires(h: Hasard): Question {
  const x = nonNul(h, -5, 5);
  const y = nonNul(h, -5, 5);
  const k = parmi(h, [-3, -2, 2, 3, 4]);
  const oui = vrai(h);
  const z = k * x;
  const t = k * y + (oui ? 0 : signe(h) * entre(h, 1, 3));
  const det = x * t - z * y;
  return ouiNon(h, {
    type: "v2-colineaires",
    enonce: `Les vecteurs $\\vec{u}${colonne(x, y)}$ et $\\vec{v}${colonne(z, t)}$ sont-ils colinéaires ?`,
    oui,
    indice: "Calcule le déterminant : il est nul exactement quand les vecteurs sont colinéaires.",
    explication: `Le déterminant vaut $${nb(det)}$ : les vecteurs ${det === 0 ? "sont" : "ne sont pas"} colinéaires.`,
  });
}

function trouverX(h: Hasard): Question {
  const c = nonNul(h, -5, 5);
  const d = nonNul(h, -5, 5);
  const k = nonNul(h, -4, 4);
  return questionNombre({
    type: "v2-x",
    enonce: `Pour quelle valeur de $x$ les vecteurs $\\vec{u}\\begin{pmatrix}x\\\\${nb(k * d)}\\end{pmatrix}$ et $\\vec{v}${colonne(c, d)}$ sont-ils colinéaires ?`,
    v: k * c,
    champ: "x",
    indice: "Écris que le déterminant est nul, puis résous l’équation.",
    explication: `$x\\times ${par(d)}-${par(c)}\\times ${par(k * d)}=0$ donne $x=${nb(k * c)}$.`,
  });
}

function combinaison(h: Hasard): Question {
  const [x, y, z, t] = [entre(h, -5, 5), entre(h, -5, 5), entre(h, -5, 5), entre(h, -5, 5)];
  const a = parmi(h, [2, 3, 4]);
  const b = parmi(h, [-3, -2, 2, 3]);
  return questionPaire({
    type: "v2-combinaison",
    enonce: `On donne $\\vec{u}${colonne(x, y)}$ et $\\vec{v}${colonne(z, t)}$. Quelles sont les coordonnées de $${a}\\vec{u}${b > 0 ? "+" : "-"}${Math.abs(b)}\\vec{v}$ ?`,
    a: a * x + b * z,
    b: a * y + b * t,
    champs: ["abscisse", "ordonnée"],
    indice: "Multiplie d’abord chaque vecteur, puis additionne coordonnée par coordonnée.",
    explication: `Abscisse : $${a}\\times ${par(x)}+${par(b)}\\times ${par(z)}=${nb(a * x + b * z)}$. Ordonnée : $${nb(a * y + b * t)}$.`,
  });
}

export const colinearite = monterChapitre("seconde", "vecteurs-colinearite", "Vecteurs : norme et colinéarité", "Norme, déterminant, vecteurs colinéaires, combinaisons.", [
  ["norme", "Norme", "Calculer la longueur d’un vecteur", norme],
  ["det", "Déterminant", "Calculer xy′ − x′y", determinant],
  ["colineaires", "Colinéaires ?", "Décider avec le déterminant", colineaires],
  ["x", "Trouver x", "Rendre deux vecteurs colinéaires", trouverX],
  ["combinaison", "Combinaison", "Coordonnées de a·u + b·v", combinaison],
]);

// ================================================================ Calcul littéral

function developper(h: Hasard): Question {
  const a = entre(h, 1, 4);
  const b = nonNul(h, -7, 7);
  const c = entre(h, 1, 3);
  const d = nonNul(h, -7, 7);
  const p = a * d + b * c;
  const q = b * d;
  return questionPaire({
    type: "cl-developper",
    enonce: `Développe $(${affine(a, b)})(${affine(c, d)})$. Tu obtiens $${a * c === 1 ? "" : a * c}x^2+px+q$ : donne $p$ et $q$.`,
    a: p,
    b: q,
    champs: ["p", "q"],
    indice: "Multiplie chaque terme de la première parenthèse par chaque terme de la seconde, puis regroupe les x.",
    explication: `On obtient $${polynome([a * c, p, q])}$.`,
  });
}

function identites(h: Hasard): Question {
  const k = entre(h, 1, 4);
  const a = entre(h, 2, 9);
  const forme = entre(h, 0, 2);
  const kx = k === 1 ? "x" : `${k}x`;
  const ecrit = [`(${kx}+${a})^2`, `(${kx}-${a})^2`, `(${kx}-${a})(${kx}+${a})`][forme];
  const bonne = [polynome([k * k, 2 * k * a, a * a]), polynome([k * k, -2 * k * a, a * a]), polynome([k * k, 0, -a * a])][forme];
  return choixFormules(h, {
    type: "cl-identites",
    enonce: `Quelle est la forme développée de $${ecrit}$ ?`,
    bonne,
    fausses: [polynome([k * k, 0, a * a]), polynome([k * k, 0, -a * a]), polynome([k * k, k * a, a * a]), polynome([k * k, -2 * k * a, -a * a]), polynome([k * k, 2 * k * a, a * a])],
    indice: "Pense aux trois identités remarquables : le carré d’une somme a un double produit.",
    explication: `$${ecrit}=${bonne}$.`,
  });
}

function factoriser(h: Hasard): Question {
  const a = entre(h, 2, 9);
  const forme = entre(h, 0, 2);
  const ecrit = [polynome([1, 0, -a * a]), polynome([1, 2 * a, a * a]), polynome([1, a, 0])][forme];
  const bonne = [`(x-${a})(x+${a})`, `(x+${a})^2`, `x(x+${a})`][forme];
  return choixFormules(h, {
    type: "cl-factoriser",
    enonce: `Quelle est la forme factorisée de $${ecrit}$ ?`,
    bonne,
    fausses: [`(x-${a})^2`, `(x+${a})^2`, `(x-${a})(x+${a})`, `x(x+${a})`, `x(x-${a})`],
    indice: "Cherche un facteur commun, sinon une identité remarquable.",
    explication: `$${ecrit}=${bonne}$.`,
  });
}

function valeurInterdite(h: Hasard): Question {
  const a = entre(h, 1, 5);
  const v = nonNul(h, -8, 8);
  const c = nonNul(h, -9, 9);
  return questionNombre({
    type: "cl-interdite",
    enonce: `Quelle est la valeur interdite du quotient $\\dfrac{${affine(1, c)}}{${affine(a, -a * v)}}$ ?`,
    v,
    champ: "valeur interdite",
    indice: "Un dénominateur ne peut pas être nul : résous « dénominateur = 0 ».",
    explication: `$${affine(a, -a * v)}=0$ donne $x=${nb(v)}$.`,
  });
}

const FORMULES: [string, string, string, string[]][] = [
  ["v=\\dfrac{d}{t}", "t", "t=\\dfrac{d}{v}", ["t=\\dfrac{v}{d}", "t=d\\times v", "t=d-v"]],
  ["P=U\\times I", "I", "I=\\dfrac{P}{U}", ["I=\\dfrac{U}{P}", "I=P-U", "I=P\\times U"]],
  ["U=R\\times I", "R", "R=\\dfrac{U}{I}", ["R=\\dfrac{I}{U}", "R=U-I", "R=U\\times I"]],
  ["A=\\dfrac{b\\times h}{2}", "h", "h=\\dfrac{2A}{b}", ["h=\\dfrac{A}{2b}", "h=\\dfrac{b}{2A}", "h=2A-b"]],
  ["P=2(L+\\ell)", "L", "L=\\dfrac{P}{2}-\\ell", ["L=\\dfrac{P-\\ell}{2}", "L=2P-\\ell", "L=P-2\\ell"]],
  ["V=\\pi r^2h", "h", "h=\\dfrac{V}{\\pi r^2}", ["h=\\dfrac{\\pi r^2}{V}", "h=V-\\pi r^2", "h=\\dfrac{V}{\\pi r}"]],
  ["y=3x-6", "x", "x=\\dfrac{y+6}{3}", ["x=\\dfrac{y-6}{3}", "x=3y+6", "x=\\dfrac{y}{3}-6"]],
  ["\\rho=\\dfrac{m}{V}", "m", "m=\\rho\\times V", ["m=\\dfrac{\\rho}{V}", "m=\\dfrac{V}{\\rho}", "m=\\rho-V"]],
];

function isoler(h: Hasard): Question {
  const [formule, lettre, bonne, fausses] = parmi(h, FORMULES);
  return choixFormules(h, {
    type: "cl-isoler",
    enonce: `Dans la formule $${formule}$, exprime $${lettre}$ en fonction des autres grandeurs.`,
    bonne,
    fausses,
    indice: "Fais à la formule les mêmes opérations des deux côtés jusqu’à laisser la lettre seule.",
    explication: `$${bonne}$.`,
  });
}

export const litteral = monterChapitre("seconde", "calcul-litteral", "Calcul littéral", "Développer, factoriser, identités remarquables, formules.", [
  ["developper", "Développer", "Double distributivité", developper],
  ["identites", "Identités remarquables", "Développer un carré ou un produit", identites],
  ["factoriser", "Factoriser", "Facteur commun et identités", factoriser],
  ["interdite", "Valeur interdite", "Repérer le nombre qui annule le dénominateur", valeurInterdite],
  ["isoler", "Isoler une lettre", "Exprimer une grandeur en fonction des autres", isoler],
]);

// ================================================================ Algorithmique et Python

const programme = (type: string, enonce: string, code: string, v: number, indice: string, explication: string): Question => ({
  ...questionNombre({ type, enonce, v, indice, explication }),
  code,
});

function affectation(h: Hasard): Question {
  const a = entre(h, 2, 9);
  const m = entre(h, 2, 4);
  const k = entre(h, 1, 9);
  const b = m * a - k;
  const final = vrai(h) ? "a" : "b";
  const code = `a = ${a}\nb = ${m} * a - ${k}\na = a + b\nprint(${final})`;
  return programme("py-affectation", "Qu’affiche ce programme Python ?", code, final === "a" ? a + b : b, "Fais les lignes une par une en notant la valeur de chaque variable.", `b vaut ${b}, puis a vaut ${a + b}.`);
}

function condition(h: Hasard): Question {
  const x = entre(h, 3, 40);
  const seuil = entre(h, 10, 25);
  const m = entre(h, 2, 3);
  const k = entre(h, 1, 9);
  const code = `x = ${x}\nif x > ${seuil}:\n    y = x - ${seuil}\nelse:\n    y = ${m} * x + ${k}\nprint(y)`;
  const v = x > seuil ? x - seuil : m * x + k;
  return programme("py-condition", "Qu’affiche ce programme Python ?", code, v, "Teste d’abord la condition, puis n’exécute qu’un seul des deux blocs.", `La condition x > ${seuil} est ${x > seuil ? "vraie" : "fausse"} : le programme affiche ${v}.`);
}

function bouclePour(h: Hasard): Question {
  const n = entre(h, 3, 6);
  const forme = entre(h, 0, 2);
  const k = entre(h, 2, 5);
  if (forme === 0) {
    const s = (n * (n + 1)) / 2 + k;
    return programme("py-for", "Qu’affiche ce programme Python ?", `s = ${k}\nfor i in range(1, ${n + 1}):\n    s = s + i\nprint(s)`, s, "range(1, n) s’arrête juste avant n. Note la valeur de s à chaque tour.", `On ajoute les entiers de 1 à ${n} à ${k} : ${s}.`);
  }
  if (forme === 1) {
    return programme("py-for", "Qu’affiche ce programme Python ?", `c = ${k}\nfor i in range(${n}):\n    c = c * 2\nprint(c)`, k * 2 ** n, "range(n) fait n tours. À chaque tour, c est doublé.", `On double ${n} fois : ${k * 2 ** n}.`);
  }
  return programme("py-for", "Qu’affiche ce programme Python ?", `s = 0\nfor i in range(${n}):\n    s = s + ${k}\nprint(s)`, n * k, "range(n) fait exactement n tours.", `${n} tours qui ajoutent ${k} : ${n * k}.`);
}

function boucleTantQue(h: Hasard): Question {
  const u = entre(h, 2, 12);
  const seuil = entre(h, 40, 300);
  const double = vrai(h);
  const r = entre(h, 6, 25);
  let v = u;
  let n = 0;
  while (v < seuil) {
    v = double ? v * 2 : v + r;
    n++;
  }
  const code = `u = ${u}\nn = 0\nwhile u < ${seuil}:\n    u = ${double ? "2 * u" : `u + ${r}`}\n    n = n + 1\nprint(n)`;
  return programme("py-while", "Qu’affiche ce programme Python ?", code, n, "La boucle continue tant que la condition est vraie ; n compte les tours.", `La boucle s’arrête quand u vaut ${v}, au bout de ${n} tour${n > 1 ? "s" : ""}.`);
}

function fonction(h: Hasard): Question {
  const a = nonNul(h, -3, 4);
  const b = entre(h, -6, 8);
  const k = entre(h, -2, 4);
  const deux = vrai(h);
  const f = (x: number) => a * x + b;
  const v = deux ? f(f(k)) : f(k);
  const code = `def f(x):\n    return ${a} * x ${b < 0 ? "-" : "+"} ${Math.abs(b)}\n\nprint(${deux ? `f(f(${k}))` : `f(${k})`})`;
  return programme("py-fonction", "Qu’affiche ce programme Python ?", code, v, "Remplace x par la valeur donnée ; pour f(f(…)), commence par l’intérieur.", deux ? `f(${k}) = ${f(k)}, puis f(${f(k)}) = ${v}.` : `En remplaçant x par ${k}, on trouve f(${k}) = ${v}.`);
}

export const python = monterChapitre("seconde", "python", "Algorithmique et Python", "Variables, conditions, boucles et fonctions.", [
  ["affectation", "Variables", "Suivre les valeurs des variables", affectation],
  ["condition", "Condition", "Exécuter un if / else", condition],
  ["for", "Boucle for", "Compter les tours d’une boucle", bouclePour],
  ["while", "Boucle while", "Trouver quand la boucle s’arrête", boucleTantQue],
  ["fonction", "Fonctions", "Appeler une fonction Python", fonction],
]);
