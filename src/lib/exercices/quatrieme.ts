// Exercices interactifs de 4ème : relatifs et puissances, fractions, calcul littéral, équations, Pythagore, proportionnalité, aires et volumes.
// Les énoncés sont écrits pour ce site ; chaque réponse est calculée par le code.
import { affine, dec, entre, frac, nb, pgcd, parmi, questionNombre, questionPaire, vrai, type Chapitre, type Hasard, type Question } from "./commun.ts";
import { monterChapitre, nonNul, ouiNon } from "./outils.ts";
import { pythCote, pythHypotenuse, pythReciproque } from "./troisieme.ts";
import { dessinCone, dessinPyramide } from "./figures-college.ts";
import { dessinCylindre } from "./cinquieme.ts";

/** Un relatif entre parenthèses, avec son signe : (+3) ou (-7). */
const ecr = (v: number) => (v < 0 ? `(${nb(v)})` : `(+${v})`);

/** Une fraction réduite en LaTeX, précédée de « = » si la réduction change quelque chose. */
const reduite = (n: number, d: number) => {
  const g = pgcd(n, d);
  return g > 1 ? `=${frac(n / g, d / g)}` : "";
};

// ================================================================ Relatifs et puissances

function relProduit(h: Hasard): Question {
  const a = nonNul(h, -12, 12);
  const b = nonNul(h, -12, 12);
  return questionNombre({
    type: "rel4-produit",
    enonce: `Calcule $${ecr(a)}\\times${ecr(b)}$.`,
    v: a * b,
    indice: "Deux nombres de même signe donnent un produit positif ; deux signes différents donnent un produit négatif. On multiplie ensuite les distances à zéro.",
    explication: `Les signes sont ${a * b > 0 ? "identiques" : "différents"} : le produit est ${a * b > 0 ? "positif" : "négatif"}. $${Math.abs(a)}\\times${Math.abs(b)}=${Math.abs(a * b)}$, donc le résultat est $${nb(a * b)}$.`,
  });
}

function relQuotient(h: Hasard): Question {
  const b = nonNul(h, -9, 9);
  const q = nonNul(h, -12, 12);
  const a = b * q;
  return questionNombre({
    type: "rel4-quotient",
    enonce: `Calcule $${ecr(a)}\\div${ecr(b)}$.`,
    v: q,
    indice: "Les règles de signes sont les mêmes que pour la multiplication.",
    explication: `Les signes sont ${q > 0 ? "identiques" : "différents"} : le quotient est ${q > 0 ? "positif" : "négatif"}. $${Math.abs(a)}\\div${Math.abs(b)}=${Math.abs(q)}$, donc $${nb(q)}$.`,
  });
}

function relPriorites(h: Hasard): Question {
  const a = nonNul(h, -9, 9);
  const b = nonNul(h, -9, 9);
  const c = nonNul(h, -9, 9);
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    return questionNombre({
      type: "rel4-priorites",
      enonce: `Calcule $${nb(a)}+${ecr(b)}\\times${ecr(c)}$.`,
      v: a + b * c,
      indice: "La multiplication est prioritaire sur l'addition.",
      explication: `$${nb(a)}+${ecr(b)}\\times${ecr(c)}=${nb(a)}+${ecr(b * c)}=${nb(a + b * c)}$.`,
    });
  }
  if (forme === 1) {
    return questionNombre({
      type: "rel4-priorites",
      enonce: `Calcule $(${nb(a)}+${ecr(b)})\\times${ecr(c)}$.`,
      v: (a + b) * c,
      indice: "On calcule d'abord ce qu'il y a dans la parenthèse.",
      explication: `$(${nb(a)}+${ecr(b)})\\times${ecr(c)}=${ecr(a + b)}\\times${ecr(c)}=${nb((a + b) * c)}$.`,
    });
  }
  return questionNombre({
    type: "rel4-priorites",
    enonce: `Calcule $${nb(a)}-${ecr(b)}\\times${ecr(c)}$.`,
    v: a - b * c,
    indice: "La multiplication d'abord ; ensuite, soustraire un nombre revient à ajouter son opposé.",
    explication: `$${nb(a)}-${ecr(b)}\\times${ecr(c)}=${nb(a)}-${ecr(b * c)}=${nb(a - b * c)}$.`,
  });
}

function relPuissance(h: Hasard): Question {
  const a = entre(h, 2, 6);
  const n = entre(h, 2, 5);
  const avecParentheses = vrai(h);
  const v = avecParentheses ? (-a) ** n : -(a ** n);
  return questionNombre({
    type: "rel4-puissance",
    enonce: avecParentheses ? `Calcule $(-${a})^{${n}}$.` : `Calcule $-${a}^{${n}}$.`,
    v,
    indice: avecParentheses
      ? "Avec les parenthèses, le signe moins est élevé à la puissance : l'exposant pair donne un résultat positif, l'exposant impair un résultat négatif."
      : "Sans parenthèses, l'exposant ne porte que sur le nombre : on calcule la puissance puis on met le signe moins devant.",
    explication: avecParentheses
      ? `$(-${a})^{${n}}$ est le produit de ${n} facteurs égaux à $-${a}$ : ${n % 2 === 0 ? "pair" : "impair"}, le résultat est ${n % 2 === 0 ? "positif" : "négatif"} : $${nb(v)}$.`
      : `$-${a}^{${n}}=-(${a}^{${n}})=-${a ** n}$.`,
  });
}

function relPuissanceDix(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  const a = entre(h, -6, 8);
  const b = entre(h, -6, 8);
  const p = (n: number) => `10^{${n}}`;
  if (forme === 0) {
    return questionNombre({
      type: "rel4-dix",
      enonce: `On écrit $${p(a)}\\times${p(b)}=10^{n}$. Quelle est la valeur de $n$ ?`,
      v: a + b,
      champ: "n",
      indice: "Pour multiplier deux puissances de 10, on additionne les exposants.",
      explication: `$${p(a)}\\times${p(b)}=10^{${a}+${b < 0 ? `(${b})` : b}}=${p(a + b)}$, donc $n=${nb(a + b)}$.`,
    });
  }
  if (forme === 1) {
    return questionNombre({
      type: "rel4-dix",
      enonce: `On écrit $\\dfrac{${p(a)}}{${p(b)}}=10^{n}$. Quelle est la valeur de $n$ ?`,
      v: a - b,
      champ: "n",
      indice: "Pour diviser deux puissances de 10, on soustrait les exposants.",
      explication: `$\\dfrac{${p(a)}}{${p(b)}}=10^{${a}-${b < 0 ? `(${b})` : b}}=${p(a - b)}$, donc $n=${nb(a - b)}$.`,
    });
  }
  const c = entre(h, 2, 4);
  const d = nonNul(h, -4, 4);
  return questionNombre({
    type: "rel4-dix",
    enonce: `On écrit $(${p(c)})^{${nb(d)}}=10^{n}$. Quelle est la valeur de $n$ ?`,
    v: c * d,
    champ: "n",
    indice: "Pour élever une puissance de 10 à une puissance, on multiplie les exposants.",
    explication: `$(${p(c)})^{${nb(d)}}=10^{${c}\\times${d < 0 ? `(${d})` : d}}=${p(c * d)}$, donc $n=${nb(c * d)}$.`,
  });
}

/** Un entier écrit avec des espaces pour séparer les milliers, en LaTeX. */
const groupes = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");

function relScientifique(h: Hasard): Question {
  const m = entre(h, 11, 99) / 10;
  if (Number.isInteger(m)) return relScientifique(h);
  const grand = vrai(h);
  const n = grand ? entre(h, 3, 8) : -entre(h, 3, 5);
  const valeur = Math.round(m * 10 ** n * 1e12) / 1e12;
  const texte = grand ? groupes(valeur) : dec(valeur);
  if (vrai(h)) {
    return questionNombre({
      type: "rel4-scientifique",
      enonce: `Écris $${texte}$ sous la forme $${dec(m)}\\times10^{n}$. Quelle est la valeur de $n$ ?`,
      v: n,
      champ: "n",
      indice: grand ? "Compte de combien de rangs il faut décaler la virgule vers la gauche pour obtenir " + dec(m) + "." : "Compte de combien de rangs il faut décaler la virgule vers la droite pour obtenir " + dec(m) + " : l'exposant est alors négatif.",
      explication: `$${texte}=${dec(m)}\\times10^{${n}}$, donc $n=${nb(n)}$.`,
    });
  }
  return questionNombre({
    type: "rel4-scientifique",
    enonce: `Écris $${dec(m)}\\times10^{${n}}$ en écriture décimale.`,
    v: valeur,
    consigne: "Écris le nombre avec ou sans espaces, avec une virgule si besoin.",
    indice: n > 0 ? `Multiplier par $10^{${n}}$ décale la virgule de ${n} rangs vers la droite.` : `Multiplier par $10^{${n}}$ décale la virgule de ${-n} rangs vers la gauche.`,
    explication: `$${dec(m)}\\times10^{${n}}=${texte}$.`,
  });
}

export const relatifs = monterChapitre("4eme", "relatifs-4e", "Relatifs et puissances", "Produit, quotient, priorités, puissances, écriture scientifique", [
  ["produit", "Multiplier des relatifs", "Règle des signes", relProduit],
  ["quotient", "Diviser des relatifs", "Règle des signes", relQuotient],
  ["priorites", "Priorités de calcul", "Parenthèses et multiplication", relPriorites],
  ["puissance", "Puissance d'un relatif", "(-2)³ ou -2³ ?", relPuissance],
  ["dix", "Puissances de 10", "Produit, quotient, puissance de puissance", relPuissanceDix],
  ["scientifique", "Écriture scientifique", "Décaler la virgule", relScientifique],
]);

// ================================================================ Fractions

function fraProduit(h: Hasard): Question {
  const a = entre(h, 1, 9);
  const b = entre(h, 2, 9);
  const c = entre(h, 1, 9);
  const d = entre(h, 2, 9);
  return questionNombre({
    type: "fra4-produit",
    enonce: `Calcule $${frac(a, b)}\\times${frac(c, d)}$.`,
    v: (a * c) / (b * d),
    consigne: "Écris le résultat sous forme de fraction (comme 6/35) ou de nombre décimal.",
    indice: "Pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux.",
    explication: `$${frac(a, b)}\\times${frac(c, d)}=${frac(a * c, b * d)}${reduite(a * c, b * d)}$.`,
  });
}

function fraQuotient(h: Hasard): Question {
  const a = entre(h, 1, 9);
  const b = entre(h, 2, 9);
  const c = entre(h, 1, 9);
  const d = entre(h, 2, 9);
  return questionNombre({
    type: "fra4-quotient",
    enonce: `Calcule $${frac(a, b)}\\div${frac(c, d)}$.`,
    v: (a * d) / (b * c),
    consigne: "Écris le résultat sous forme de fraction (comme 6/35) ou de nombre décimal.",
    indice: `Diviser par une fraction, c'est multiplier par son inverse : l'inverse de $${frac(c, d)}$ est $${frac(d, c)}$.`,
    explication: `$${frac(a, b)}\\div${frac(c, d)}=${frac(a, b)}\\times${frac(d, c)}=${frac(a * d, b * c)}${reduite(a * d, b * c)}$.`,
  });
}

function fraSomme(h: Hasard): Question {
  for (;;) {
    const b = entre(h, 2, 9);
    const d = entre(h, 2, 9);
    if (b === d) continue;
    const a = entre(h, 1, 8);
    const c = entre(h, 1, 8);
    const moins = vrai(h, 0.4);
    const x = a * d;
    const y = c * b;
    if (moins && x <= y) continue;
    const n = moins ? x - y : x + y;
    return questionNombre({
      type: "fra4-somme",
      enonce: `Calcule $${frac(a, b)}${moins ? "-" : "+"}${frac(c, d)}$.`,
      v: n / (b * d),
      consigne: "Écris le résultat sous forme de fraction (comme 17/12) ou de nombre décimal.",
      indice: `Mets les deux fractions sur un même dénominateur (par exemple ${b} × ${d} = ${b * d}), puis ${moins ? "soustrais" : "additionne"} les numérateurs.`,
      explication: `$${frac(a, b)}${moins ? "-" : "+"}${frac(c, d)}=${frac(x, b * d)}${moins ? "-" : "+"}${frac(y, b * d)}=${frac(n, b * d)}${reduite(n, b * d)}$.`,
    });
  }
}

function fraProbleme(h: Hasard): Question {
  const b = entre(h, 2, 6);
  const d = entre(h, 2, 6);
  const a = entre(h, 1, b - 1);
  const c = entre(h, 1, d - 1);
  const k = entre(h, 2, 8);
  const N = b * d * k;
  const reste1 = (b - a) * d * k;
  return questionNombre({
    type: "fra4-probleme",
    enonce: `Une personne a ${N} €. Elle dépense les $${frac(a, b)}$ de cette somme, puis les $${frac(c, d)}$ de ce qui lui reste. Combien d'euros lui reste-t-il à la fin ?`,
    v: ((b - a) * (d - c) * k),
    unite: "euros",
    indice: "Calcule la somme restante après la première dépense, puis recommence avec la deuxième fraction.",
    explication: `Première dépense : ${N} ÷ ${b} × ${a} = ${(N / b) * a} €, il reste ${reste1} €. Deuxième dépense : ${reste1} ÷ ${d} × ${c} = ${(reste1 / d) * c} €. Il reste ${reste1} − ${(reste1 / d) * c} = ${(b - a) * (d - c) * k} €.`,
  });
}

export const fractions = monterChapitre("4eme", "fractions-4e", "Fractions", "Produit, quotient, somme, problèmes", [
  ["produit", "Multiplier des fractions", "Numérateurs et dénominateurs", fraProduit],
  ["quotient", "Diviser des fractions", "Multiplier par l'inverse", fraQuotient],
  ["somme", "Additionner et soustraire", "Mettre au même dénominateur", fraSomme],
  ["probleme", "Problème en deux étapes", "Une fraction, puis une autre", fraProbleme],
]);

// ================================================================ Calcul littéral

function litDevelopper(h: Hasard): Question {
  const k = nonNul(h, -9, 9);
  if (Math.abs(k) < 2) return litDevelopper(h);
  const a = nonNul(h, -6, 6);
  const b = nonNul(h, -9, 9);
  return questionPaire({
    type: "lit4-developper",
    enonce: `Développe et réduis $${nb(k)}(${affine(a, b)})$. Le résultat s'écrit $\\ldots x+\\ldots$ : donne le nombre devant $x$, puis le nombre seul.`,
    a: k * a,
    b: k * b,
    champs: ["nombre devant x", "nombre seul"],
    indice: "Distributivité : $k(ax+b)=k\\times ax+k\\times b$. Attention aux signes si k est négatif.",
    explication: `On multiplie chaque terme de la parenthèse par ${nb(k)} : ${nb(k)} × ${nb(a)} = ${nb(k * a)} et ${nb(k)} × ${nb(b)} = ${nb(k * b)}. Donc $${nb(k)}(${affine(a, b)})=${affine(k * a, k * b)}$.`,
  });
}

function litDouble(h: Hasard): Question {
  for (;;) {
    const a = nonNul(h, -8, 8);
    const b = nonNul(h, -8, 8);
    if (a + b === 0) continue;
    return questionPaire({
      type: "lit4-double",
      enonce: `Développe et réduis $(x${a < 0 ? "-" : "+"}${Math.abs(a)})(x${b < 0 ? "-" : "+"}${Math.abs(b)})$. Le résultat s'écrit $x^2+\\ldots x+\\ldots$ : donne le nombre devant $x$, puis le nombre seul.`,
      a: a + b,
      b: a * b,
      champs: ["nombre devant x", "nombre seul"],
      indice: "Double distributivité : $(x+a)(x+b)=x\\times x+x\\times b+a\\times x+a\\times b$. Réduis ensuite les deux termes en x.",
      explication: `$(x${a < 0 ? "-" : "+"}${Math.abs(a)})(x${b < 0 ? "-" : "+"}${Math.abs(b)})=x^2${b < 0 ? "-" : "+"}${Math.abs(b)}x${a < 0 ? "-" : "+"}${Math.abs(a)}x${a * b < 0 ? "-" : "+"}${Math.abs(a * b)}=x^2${a + b < 0 ? "-" : "+"}${Math.abs(a + b)}x${a * b < 0 ? "-" : "+"}${Math.abs(a * b)}$.`,
    });
  }
}

function litFactoriser(h: Hasard): Question {
  const k = entre(h, 2, 7);
  const a = entre(h, 1, 6);
  const b = nonNul(h, -7, 7);
  return questionPaire({
    type: "lit4-factoriser",
    enonce: `Factorise $${affine(k * a, k * b)}$ sous la forme $${k}(\\ldots x+\\ldots)$ : donne le nombre devant $x$, puis le nombre seul, dans la parenthèse.`,
    a,
    b,
    champs: ["nombre devant x", "nombre seul"],
    indice: `${k} est un facteur commun : divise chacun des deux termes par ${k}.`,
    explication: `$${affine(k * a, k * b)}=${k}\\times${a === 1 ? "x" : `${a}x`}${b < 0 ? "-" : "+"}${k}\\times${Math.abs(b)}=${k}(${affine(a, b)})$.`,
  });
}

function litReduire(h: Hasard): Question {
  const a = nonNul(h, -9, 9);
  const b = nonNul(h, -9, 9);
  const c = nonNul(h, -9, 9);
  const d = nonNul(h, -9, 9);
  if (a === c) return litReduire(h);
  return questionPaire({
    type: "lit4-reduire",
    enonce: `Réduis $${affine(a, b)}-(${affine(c, d)})$. Le résultat s'écrit $\\ldots x+\\ldots$ : donne le nombre devant $x$, puis le nombre seul.`,
    a: a - c,
    b: b - d,
    champs: ["nombre devant x", "nombre seul"],
    indice: "Un signe moins devant une parenthèse change le signe de chaque terme qu'elle contient.",
    explication: `$${affine(a, b)}-(${affine(c, d)})=${affine(a, b)}${affine(-c, -d).startsWith("-") ? "" : "+"}${affine(-c, -d)}=${affine(a - c, b - d)}$.`,
  });
}

function litTest(h: Hasard): Question {
  const x = nonNul(h, -6, 6);
  const a = entre(h, 2, 7);
  const c = entre(h, 1, a - 1);
  const b = nonNul(h, -9, 9);
  const juste = vrai(h);
  const gauche = a * x + b;
  const d = juste ? gauche - c * x : gauche - c * x + parmi(h, [-2, -1, 1, 2]);
  const droite = c * x + d;
  return ouiNon(h, {
    type: "lit4-test",
    enonce: `Le nombre $${nb(x)}$ est-il solution de l'équation $${affine(a, b)}=${affine(c, d)}$ ?`,
    oui: juste,
    indice: "Remplace x par le nombre dans chaque membre et compare les deux résultats.",
    explication: `Membre de gauche : ${nb(gauche)}. Membre de droite : ${nb(droite)}. ${juste ? "Les deux sont égaux : c'est une solution." : "Ils sont différents : ce n'est pas une solution."}`,
  });
}

export const litteral = monterChapitre("4eme", "litteral-4e", "Calcul littéral", "Développer, réduire, factoriser, tester une égalité", [
  ["developper", "Développer k(ax+b)", "Distributivité simple", litDevelopper],
  ["double", "Double distributivité", "(x+a)(x+b)", litDouble],
  ["factoriser", "Factoriser", "Facteur commun", litFactoriser],
  ["reduire", "Réduire avec une parenthèse", "Signe moins devant une parenthèse", litReduire],
  ["test", "Tester une solution", "Remplacer x et comparer", litTest],
]);

// ================================================================ Équations

function eqSimple(h: Hasard): Question {
  const x = nonNul(h, -9, 9);
  const a = nonNul(h, -9, 9);
  if (Math.abs(a) < 2) return eqSimple(h);
  const b = nonNul(h, -12, 12);
  const c = a * x + b;
  return questionNombre({
    type: "eq4-simple",
    enonce: `Résous l'équation $${affine(a, b)}=${nb(c)}$.`,
    v: x,
    champ: "x",
    indice: `Retire d'abord ${nb(b)} des deux côtés (on fait l'opération inverse), puis divise par ${nb(a)}.`,
    explication: `$${affine(a, b)}=${nb(c)}$ ; $${a === 1 ? "x" : `${nb(a)}x`}=${nb(c)}${b < 0 ? "+" : "-"}${Math.abs(b)}=${nb(c - b)}$ ; $x=${nb(c - b)}\\div${a < 0 ? `(${a})` : a}=${nb(x)}$.`,
  });
}

function eqDeuxMembres(h: Hasard): Question {
  for (;;) {
    const x = nonNul(h, -8, 8);
    const a = entre(h, 2, 9);
    const c = entre(h, 1, a - 1);
    const b = nonNul(h, -10, 10);
    const d = a * x + b - c * x;
    if (d === 0 || d === b) continue;
    return questionNombre({
      type: "eq4-deux-membres",
      enonce: `Résous l'équation $${affine(a, b)}=${affine(c, d)}$.`,
      v: x,
      champ: "x",
      indice: "Regroupe les termes en x d'un côté et les nombres de l'autre, en changeant le signe de ce qui change de côté.",
      explication: `$${affine(a, b)}=${affine(c, d)}$ ; $${a - c === 1 ? "x" : `${a - c}x`}=${nb(d - b)}$ ; $x=${nb(d - b)}\\div${a - c}=${nb(x)}$.`,
    });
  }
}

function eqProbleme(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const x = entre(h, 2, 15);
    const a = entre(h, 2, 9);
    const b = entre(h, 1, 20);
    return questionNombre({
      type: "eq4-probleme",
      enonce: `Je pense à un nombre. Je le multiplie par ${a}, puis j'ajoute ${b} : j'obtiens ${a * x + b}. Quel est ce nombre ?`,
      v: x,
      champ: "le nombre",
      indice: "Appelle x le nombre, écris l'équation, puis résous-la.",
      explication: `$${a}x+${b}=${a * x + b}$ ; $${a}x=${a * x}$ ; $x=${x}$.`,
    });
  }
  if (forme === 1) {
    const x = entre(h, 3, 15);
    const L = entre(h, 2, 9);
    return questionNombre({
      type: "eq4-probleme",
      enonce: `Un rectangle a pour largeur $x$ cm et pour longueur $(x+${L})$ cm. Son périmètre est ${4 * x + 2 * L} cm. Quelle est sa largeur, en centimètres ?`,
      v: x,
      unite: "cm",
      champ: "x",
      indice: "Le périmètre vaut $2\\times(\\text{longueur}+\\text{largeur})$ : écris l'équation d'inconnue x.",
      explication: `$2(x+${L}+x)=${4 * x + 2 * L}$, soit $4x+${2 * L}=${4 * x + 2 * L}$ ; $4x=${4 * x}$ ; $x=${x}$ cm.`,
    });
  }
  const x = entre(h, 3, 12);
  const a = entre(h, 1, 6);
  const c = a + entre(h, 1, 5);
  const inscription = (c - a) * x;
  return questionNombre({
    type: "eq4-probleme",
    enonce: `Un club propose deux formules. La formule A coûte ${inscription} € d'inscription puis ${a} € par séance. La formule B n'a pas d'inscription mais coûte ${c} € par séance. Au bout de combien de séances les deux formules coûtent-elles le même prix ?`,
    v: x,
    champ: "nombre de séances",
    indice: "Appelle x le nombre de séances et écris le prix de chaque formule : les deux prix doivent être égaux.",
    explication: `Formule A : $${inscription}+${a}x$. Formule B : $${c}x$. $${inscription}+${a}x=${c}x$ ; $${inscription}=${c - a}x$ ; $x=${inscription}\\div${c - a}=${x}$ séances.`,
  });
}

export const equations = monterChapitre("4eme", "equations-4e", "Équations du premier degré", "ax+b=c, deux membres, mise en équation", [
  ["simple", "ax + b = c", "Une inconnue d'un seul côté", eqSimple],
  ["deux", "Inconnue des deux côtés", "ax + b = cx + d", eqDeuxMembres],
  ["probleme", "Mise en équation", "Un nombre, un périmètre, deux tarifs", eqProbleme],
]);

// ================================================================ Théorème de Pythagore

export const pythagore = monterChapitre("4eme", "pythagore-4e", "Théorème de Pythagore", "Calculer un côté, reconnaître un triangle rectangle", [
  ["hypotenuse", "Calculer l'hypoténuse", "Les deux côtés de l'angle droit sont donnés", pythHypotenuse],
  ["cote", "Calculer un côté de l'angle droit", "L'hypoténuse et un côté sont donnés", pythCote],
  ["reciproque", "Rectangle ou pas ?", "Les trois côtés sont donnés", pythReciproque],
]);

// ================================================================ Proportionnalité et grandeurs

function propPourcentage(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const N = parmi(h, [20, 25, 40, 50, 80, 120, 200, 250, 400]);
    const p = entre(h, 1, 19) * 5;
    return questionNombre({
      type: "prop4-pourcentage",
      enonce: `Calcule ${p} % de ${N}.`,
      v: (p * N) / 100,
      indice: `Prendre ${p} %, c'est multiplier par $\\dfrac{${p}}{100}$.`,
      explication: `$${N}\\times\\dfrac{${p}}{100}=${dec((p * N) / 100)}$.`,
    });
  }
  if (forme === 1) {
    const N = parmi(h, [20, 25, 40, 50, 80, 120, 200, 250, 400]);
    const k = entre(h, 1, N - 1);
    const v = (100 * k) / N;
    return questionNombre({
      type: "prop4-pourcentage",
      enonce: `Sur ${N} élèves d'un collège, ${k} sont venus à vélo. Quel pourcentage cela représente-t-il ?`,
      v,
      unite: "%",
      indice: "Divise la partie par le total, puis multiplie par 100.",
      explication: `$\\dfrac{${k}}{${N}}\\times100=${dec(v)}$ %.`,
    });
  }
  const p = parmi(h, [5, 10, 15, 20, 25, 30, 40, 50]);
  const prix = 20 * entre(h, 2, 20);
  const hausse = vrai(h);
  const coeff = hausse ? 1 + p / 100 : 1 - p / 100;
  const v = Math.round(prix * coeff * 100) / 100;
  return questionNombre({
    type: "prop4-pourcentage",
    enonce: `Un article coûte ${prix} €. Son prix ${hausse ? "augmente" : "diminue"} de ${p} %. Quel est son nouveau prix, en euros ?`,
    v,
    unite: "euros",
    indice: `${hausse ? "Une augmentation" : "Une diminution"} de ${p} %, c'est multiplier par ${dec(coeff)}.`,
    explication: `$${prix}\\times${dec(coeff)}=${dec(v)}$ €.`,
  });
}

function propConversionVitesse(h: Hasard): Question {
  const k = entre(h, 1, 12);
  const kmh = 36 * k;
  const ms = 10 * k;
  if (vrai(h)) {
    return questionNombre({
      type: "prop4-vitesse",
      enonce: `Un cycliste roule à ${kmh} km/h. Convertis cette vitesse en mètres par seconde.`,
      v: ms,
      unite: "m/s",
      indice: "1 km/h = 1000 m ÷ 3600 s : pour passer des km/h aux m/s, on divise par 3,6.",
      explication: `$${kmh}\\div3{,}6=${ms}$ m/s.`,
    });
  }
  return questionNombre({
    type: "prop4-vitesse",
    enonce: `Un coureur avance à ${ms} m/s. Convertis cette vitesse en kilomètres par heure.`,
    v: kmh,
    unite: "km/h",
    indice: "Pour passer des m/s aux km/h, on multiplie par 3,6.",
    explication: `$${ms}\\times3{,}6=${kmh}$ km/h.`,
  });
}

function propEchelle(h: Hasard): Question {
  const echelle = parmi(h, [1000, 2000, 5000, 10000, 25000, 50000]);
  const cm = entre(h, 2, 15);
  const metres = (cm * echelle) / 100;
  if (vrai(h)) {
    return questionNombre({
      type: "prop4-echelle",
      enonce: `Une carte est à l'échelle $\\dfrac{1}{${groupesTex(echelle)}}$. Deux points sont distants de ${cm} cm sur la carte. Quelle est la distance réelle, en mètres ?`,
      v: metres,
      unite: "m",
      indice: "1 cm sur la carte représente l'échelle en centimètres dans la réalité. Convertis ensuite en mètres (1 m = 100 cm).",
      explication: `${cm} × ${echelle} = ${cm * echelle} cm dans la réalité, soit ${dec(metres)} m.`,
    });
  }
  return questionNombre({
    type: "prop4-echelle",
    enonce: `Une carte est à l'échelle $\\dfrac{1}{${groupesTex(echelle)}}$. Deux points sont distants de ${dec(metres)} m dans la réalité. Quelle est leur distance sur la carte, en centimètres ?`,
    v: cm,
    unite: "cm",
    indice: "Convertis d'abord la distance réelle en centimètres, puis divise par l'échelle.",
    explication: `${dec(metres)} m = ${dec(metres * 100)} cm ; $${dec(metres * 100)}\\div${echelle}=${cm}$ cm.`,
  });
}

const groupesTex = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");

function propDebit(h: Hasard): Question {
  const forme = entre(h, 0, 1);
  const debit = parmi(h, [2, 3, 4, 5, 6, 8, 10, 12, 15]);
  const t = entre(h, 2, 12);
  if (forme === 0) {
    return questionNombre({
      type: "prop4-debit",
      enonce: `Un robinet coule avec un débit constant de ${debit} litres par minute. Combien de litres a-t-il fournis au bout de ${t} minutes ?`,
      v: debit * t,
      unite: "L",
      indice: "Le volume est proportionnel à la durée : volume = débit × durée.",
      explication: `$${debit}\\times${t}=${debit * t}$ L.`,
    });
  }
  return questionNombre({
    type: "prop4-debit",
    enonce: `Un robinet coule avec un débit constant de ${debit} litres par minute. Combien de minutes faut-il pour remplir un bassin de ${debit * t} litres ?`,
    v: t,
    unite: "min",
    indice: "Durée = volume ÷ débit.",
    explication: `$${debit * t}\\div${debit}=${t}$ min.`,
  });
}

export const proportionnalite = monterChapitre("4eme", "proportionnalite-4e", "Pourcentages et grandeurs", "Pourcentages, évolutions, vitesses, échelles, débits", [
  ["pourcentage", "Pourcentages", "Partie, total, évolution", propPourcentage],
  ["vitesse", "Convertir une vitesse", "km/h et m/s", propConversionVitesse],
  ["echelle", "Échelle 1/n", "De la carte à la réalité", propEchelle],
  ["debit", "Débit", "Volume, durée", propDebit],
]);

// ================================================================ Aires et volumes

function volPyramide(h: Hasard): Question {
  const c = entre(h, 2, 10);
  const H = 3 * entre(h, 1, 6);
  const forme = vrai(h);
  if (forme) {
    return questionNombre({
      type: "vol4-pyramide",
      enonce: `Une pyramide a pour base un carré de ${c} cm de côté et pour hauteur ${H} cm. Calcule son volume.`,
      v: (c * c * H) / 3,
      unite: "cm³",
      schema: dessinPyramide(c, H),
      indice: "Volume d'une pyramide : $\\dfrac{1}{3}\\times\\text{aire de la base}\\times\\text{hauteur}$.",
      explication: `Aire de la base : $${c}\\times${c}=${c * c}$ cm². Volume : $\\dfrac{1}{3}\\times${c * c}\\times${H}=${(c * c * H) / 3}$ cm³.`,
    });
  }
  return questionNombre({
    type: "vol4-pyramide",
    enonce: `Un cône a pour rayon ${c} cm et pour hauteur ${H} cm. Son volume est $\\ldots\\times\\pi$ cm³. Quel est le nombre devant $\\pi$ ?`,
    v: (c * c * H) / 3,
    champ: "nombre devant π",
    schema: dessinCone(c, H),
    indice: "Volume d'un cône : $\\dfrac{1}{3}\\times\\pi\\times r^2\\times h$.",
    explication: `$\\dfrac{1}{3}\\times\\pi\\times${c}^2\\times${H}=\\dfrac{${c * c * H}}{3}\\pi=${(c * c * H) / 3}\\pi$ cm³.`,
  });
}

const CONVERSIONS: { de: string; vers: string; f: number }[] = [
  { de: "L", vers: "cm³", f: 1000 },
  { de: "dm³", vers: "cm³", f: 1000 },
  { de: "m³", vers: "dm³", f: 1000 },
  { de: "m³", vers: "L", f: 1000 },
  { de: "cm³", vers: "L", f: 0.001 },
  { de: "mL", vers: "L", f: 0.001 },
  { de: "m²", vers: "cm²", f: 10000 },
  { de: "cm²", vers: "m²", f: 0.0001 },
  { de: "dm²", vers: "cm²", f: 100 },
];

function volConversion(h: Hasard): Question {
  const c = parmi(h, CONVERSIONS);
  const x = entre(h, 5, 500) / 10;
  const v = Math.round(x * c.f * 1e9) / 1e9;
  return questionNombre({
    type: "vol4-conversion",
    enonce: `Convertis ${dec(x)} ${c.de} en ${c.vers}.`,
    v,
    unite: c.vers,
    indice: "Rappels : 1 L = 1 dm³ = 1000 cm³ ; 1 m³ = 1000 dm³ ; 1 m² = 10 000 cm² ; 1 dm² = 100 cm².",
    explication: `${dec(x)} ${c.de} = ${dec(v)} ${c.vers}.`,
  });
}

function volCylindre(h: Hasard): Question {
  const r = entre(h, 2, 9);
  const H = entre(h, 2, 12);
  return questionNombre({
    type: "vol4-cylindre",
    enonce: `Un cylindre a pour rayon ${r} cm et pour hauteur ${H} cm. Son volume est $\\ldots\\times\\pi$ cm³. Quel est le nombre devant $\\pi$ ?`,
    v: r * r * H,
    champ: "nombre devant π",
    schema: dessinCylindre(r, H),
    indice: "Volume d'un cylindre : $\\pi\\times r^2\\times h$.",
    explication: `$\\pi\\times${r}^2\\times${H}=${r * r * H}\\pi$ cm³.`,
  });
}

export const volumes = monterChapitre("4eme", "volumes-4e", "Volumes et unités", "Pyramide, cône, cylindre, conversions", [
  ["pyramide", "Pyramide et cône", "Un tiers de la base fois la hauteur", volPyramide],
  ["cylindre", "Cylindre", "Nombre devant π", volCylindre],
  ["conversion", "Convertir des unités", "L, dm³, cm³, m²...", volConversion],
]);

export const CHAPITRES_4EME: Chapitre[] = [relatifs, fractions, litteral, equations, pythagore, proportionnalite, volumes];
