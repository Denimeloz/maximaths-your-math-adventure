// Exercices interactifs de première : second degré, dérivation, suites, produit scalaire, probabilités.
// Toutes les réponses sont calculées par le code ; les nombres sont choisis pour que les calculs restent propres.
import {
  affine,
  arrondi,
  dec,
  entre,
  nb,
  par,
  parmi,
  polynome,
  questionChoix,
  questionNombre,
  questionPaire,
  vrai,
  type Chapitre,
  type Hasard,
  type Niveau,
  type Question,
} from "./commun.ts";

const MELANGE = { id: "melange", titre: "Série mixte", description: "Un peu de tout : cinq questions de types différents." };

function nonNul(h: Hasard, min: number, max: number) {
  for (;;) {
    const v = entre(h, min, max);
    if (v !== 0) return v;
  }
}

const arrondiSur = (v: number, n = 1) => Math.abs(v * 10 ** n - Math.floor(v * 10 ** n) - 0.5) > 0.03;

// ================================================================ Second degré

function sdDiscriminant(h: Hasard): Question {
  const a = nonNul(h, -4, 4);
  const b = entre(h, -9, 9);
  const c = entre(h, -9, 9);
  const d = b * b - 4 * a * c;
  return questionNombre({
    type: "sd-discriminant",
    enonce: `Calcule le discriminant $\\Delta$ du trinôme $${polynome([a, b, c])}$.`,
    v: d,
    indice: "$\\Delta=b^2-4ac$, avec $a$, $b$, $c$ les coefficients de $ax^2+bx+c$ (attention aux signes).",
    explication: `$a=${a}$, $b=${b}$, $c=${c}$. $\\Delta=${par(b)}^2-4\\times${par(a)}\\times${par(c)}=${b * b}-${par(4 * a * c)}=${d}$.`,
  });
}

function sdRacines(h: Hasard): Question {
  for (;;) {
    const a = parmi(h, [1, 1, 2, -1, 3, -2]);
    const r1 = entre(h, -6, 6);
    const r2 = entre(h, -6, 6);
    if (r1 === r2) continue;
    const b = -a * (r1 + r2);
    const c = a * r1 * r2;
    const d = b * b - 4 * a * c;
    return questionPaire({
      type: "sd-racines",
      enonce: `Résous l’équation $${polynome([a, b, c])}=0$. Écris les deux solutions.`,
      a: r1,
      b: r2,
      libre: true,
      champs: ["une solution", "l’autre solution"],
      indice: "Calcule $\\Delta=b^2-4ac$, puis utilise $x=\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}$.",
      explication: `$\\Delta=${par(b)}^2-4\\times${par(a)}\\times${par(c)}=${d}$, donc $\\sqrt{\\Delta}=${Math.sqrt(d)}$. $x_1=\\dfrac{${nb(-b)}-${Math.sqrt(d)}}{${2 * a}}=${dec(Math.min((-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)))}$ et $x_2=\\dfrac{${nb(-b)}+${Math.sqrt(d)}}{${2 * a}}=${dec(Math.max((-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)))}$.`,
    });
  }
}

function sdSommet(h: Hasard): Question {
  const a = parmi(h, [1, 2, 3, -1, -2, -3]);
  const al = entre(h, -5, 5);
  const be = entre(h, -9, 9);
  const b = -2 * a * al;
  const c = a * al * al + be;
  return questionPaire({
    type: "sd-sommet",
    enonce: `La parabole d’équation $y=${polynome([a, b, c])}$ a pour sommet $S(\\alpha\\,;\\beta)$. Détermine $\\alpha$ puis $\\beta$.`,
    a: al,
    b: be,
    champs: ["α", "β"],
    indice: "$\\alpha=\\dfrac{-b}{2a}$ et $\\beta=f(\\alpha)$ : remplace $x$ par $\\alpha$ dans la fonction.",
    explication: `$\\alpha=\\dfrac{${nb(-b)}}{${2 * a}}=${al}$. $\\beta=f(${al})=${a}\\times${par(al)}^2${b === 0 ? "" : `${b > 0 ? "+" : "-"}${Math.abs(b)}\\times${par(al)}`}${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=${be}$.`,
  });
}

function sdSommeProduit(h: Hasard): Question {
  for (;;) {
    const a = parmi(h, [1, 2, 3, -1, -2]);
    const r1 = entre(h, -6, 6);
    const r2 = entre(h, -6, 6);
    if (r1 === r2) continue;
    const b = -a * (r1 + r2);
    const c = a * r1 * r2;
    return questionPaire({
      type: "sd-somme-produit",
      enonce: `L’équation $${polynome([a, b, c])}=0$ a deux solutions $x_1$ et $x_2$. Sans les calculer, donne leur somme $x_1+x_2$ puis leur produit $x_1x_2$.`,
      a: r1 + r2,
      b: r1 * r2,
      champs: ["somme", "produit"],
      indice: "Pour $ax^2+bx+c=0$ : $x_1+x_2=-\\dfrac{b}{a}$ et $x_1x_2=\\dfrac{c}{a}$.",
      explication: `$x_1+x_2=-\\dfrac{${b}}{${a}}=${r1 + r2}$ et $x_1x_2=\\dfrac{${c}}{${a}}=${r1 * r2}$.`,
    });
  }
}

function sdNature(h: Hasard): Question {
  const a = nonNul(h, -3, 3);
  const b = entre(h, -8, 8);
  const c = entre(h, -8, 8);
  const d = b * b - 4 * a * c;
  const n = d > 0 ? 2 : d === 0 ? 1 : 0;
  return questionChoix(h, {
    type: "sd-nature",
    enonce: `Combien l’équation $${polynome([a, b, c])}=0$ a-t-elle de solutions réelles ?`,
    bonne: n === 0 ? "Aucune solution" : n === 1 ? "Une solution" : "Deux solutions",
    fausses: ["Aucune solution", "Une solution", "Deux solutions"].filter((o) => o !== (n === 0 ? "Aucune solution" : n === 1 ? "Une solution" : "Deux solutions")),
    garderOrdre: true,
    indice: "Le nombre de solutions dépend du signe du discriminant $\\Delta=b^2-4ac$ : négatif, nul ou positif.",
    explication: `$\\Delta=${par(b)}^2-4\\times${par(a)}\\times${par(c)}=${d}$. ${d > 0 ? "$\\Delta>0$ : deux solutions." : d === 0 ? "$\\Delta=0$ : une solution double." : "$\\Delta<0$ : aucune solution réelle."}`,
  });
}

function sdSigne(h: Hasard): Question {
  for (;;) {
    const a = parmi(h, [1, 2, -1, -2]);
    const r1 = entre(h, -6, 6);
    const r2 = entre(h, -6, 6);
    if (r1 >= r2) continue;
    const b = -a * (r1 + r2);
    const c = a * r1 * r2;
    const sens = parmi(h, ["<", ">"]);
    const strict = `]${r1}\\,;${r2}[`;
    const ext = `]-\\infty\\,;${r1}[\\cup]${r2}\\,;+\\infty[`;
    const large = `[${r1}\\,;${r2}]`;
    const extLarge = `]-\\infty\\,;${r1}]\\cup[${r2}\\,;+\\infty[`;
    // signe de a entre les racines : contraire de a ; à l'extérieur : celui de a
    const negatifEntre = a > 0;
    const veutNegatif = sens === "<";
    const dedans = veutNegatif === negatifEntre;
    const bonne = dedans ? strict : ext;
    return questionChoix(h, {
      type: "sd-signe",
      enonce: `Résous l’inéquation $${polynome([a, b, c])}${sens}0$.`,
      bonne: `$${bonne}$`,
      fausses: [dedans ? ext : strict, dedans ? large : extLarge, dedans ? extLarge : large].map((o) => `$${o}$`),
      indice: `Les racines sont $${r1}$ et $${r2}$. Un trinôme est du signe de $a$ (ici ${a > 0 ? "positif" : "négatif"}) à l’extérieur des racines, et du signe contraire entre elles.`,
      explication: `Racines : $${r1}$ et $${r2}$. Comme $a=${a}$ est ${a > 0 ? "positif" : "négatif"}, le trinôme est ${a > 0 ? "négatif entre les racines et positif à l’extérieur" : "positif entre les racines et négatif à l’extérieur"}. Pour « $${sens}0$ » : $${bonne}$ (bornes exclues).`,
    });
  }
}

export const secondDegre: Chapitre = {
  id: "second-degre",
  niveau: "premiere_spe",
  titre: "Second degré",
  description: "Discriminant, racines, sommet, somme et produit, signe d’un trinôme",
  exercices: [
    { id: "discriminant", titre: "Discriminant", description: "Calcule Δ = b² − 4ac." },
    { id: "nature", titre: "Combien de solutions ?", description: "Le signe de Δ donne le nombre de solutions." },
    { id: "racines", titre: "Résoudre ax² + bx + c = 0", description: "Trouve les deux racines." },
    { id: "sommet", titre: "Sommet de la parabole", description: "Calcule α et β." },
    { id: "somme-produit", titre: "Somme et produit des racines", description: "Sans résoudre, utilise −b/a et c/a." },
    { id: "signe", titre: "Signe d’un trinôme", description: "Résous une inéquation du second degré." },
    MELANGE,
  ],
  generateurs: { discriminant: sdDiscriminant, nature: sdNature, racines: sdRacines, sommet: sdSommet, "somme-produit": sdSommeProduit, signe: sdSigne },
};

// ================================================================ Dérivation

const NOMS_F = ["f", "g", "h"];

function derNombreDerive(h: Hasard): Question {
  const f = parmi(h, NOMS_F);
  const a = nonNul(h, -2, 3);
  const b = entre(h, -4, 4);
  const c = entre(h, -6, 6);
  const d = entre(h, -8, 8);
  const k = entre(h, -3, 3);
  const dp = 3 * a * k * k + 2 * b * k + c;
  return questionNombre({
    type: "der-nombre-derive",
    enonce: `Soit $${f}(x)=${polynome([a, b, c, d])}$. Calcule le nombre dérivé $${f}'(${k})$.`,
    v: dp,
    indice: `Dérive d’abord : $(x^n)'=nx^{n-1}$. Ici $${f}'(x)=${polynome([3 * a, 2 * b, c])}$. Puis remplace $x$ par ${k}.`,
    explication: `$${f}'(x)=${polynome([3 * a, 2 * b, c])}$. Donc $${f}'(${k})=${3 * a}\\times${par(k)}^2${2 * b === 0 ? "" : `${2 * b > 0 ? "+" : "-"}${Math.abs(2 * b)}\\times${par(k)}`}${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=${dp}$.`,
  });
}

function derTangente(h: Hasard): Question {
  const a = nonNul(h, -3, 3);
  const b = entre(h, -6, 6);
  const c = entre(h, -8, 8);
  const k = entre(h, -3, 3);
  const m = 2 * a * k + b;
  const fk = a * k * k + b * k + c;
  const p = fk - m * k;
  return questionPaire({
    type: "der-tangente",
    enonce: `Soit $f(x)=${polynome([a, b, c])}$. La tangente à la courbe de $f$ au point d’abscisse $${k}$ a pour équation réduite $y=mx+p$. Détermine $m$ puis $p$.`,
    a: m,
    b: p,
    champs: ["m", "p"],
    indice: `L’équation de la tangente en $a$ est $y=f'(a)(x-a)+f(a)$. Calcule $f'(${k})$ et $f(${k})$, puis développe.`,
    explication: `$f'(x)=${polynome([2 * a, b])}$ donc $f'(${k})=${m}$ ; $f(${k})=${fk}$. $y=${m}(x${k > 0 ? "-" : "+"}${Math.abs(k)})+${par(fk)}=${affine(m, p)}$ : $m=${m}$ et $p=${p}$.`,
  });
}

function derUsuelles(h: Hasard): Question {
  const t = entre(h, 0, 2);
  if (t === 0) {
    const k = parmi(h, [1, 2, 4, 5, -1, -2, -4, -5]);
    return questionNombre({
      type: "der-usuelles",
      enonce: `Soit $f(x)=\\dfrac{1}{x}$ sur $\\mathbb{R}^*$. Calcule $f'(${k})$.`,
      v: -1 / (k * k),
      consigne: "Écris une fraction (comme -1/4) ou un nombre décimal.",
      indice: "La dérivée de $\\dfrac{1}{x}$ est $-\\dfrac{1}{x^2}$.",
      explication: `$f'(x)=-\\dfrac{1}{x^2}$, donc $f'(${k})=-\\dfrac{1}{${par(k)}^2}=-\\dfrac{1}{${k * k}}=${dec(-1 / (k * k))}$.`,
    });
  }
  if (t === 1) {
    const k = parmi(h, [1, 4, 16, 25, 64]);
    return questionNombre({
      type: "der-usuelles",
      enonce: `Soit $f(x)=\\sqrt{x}$ sur $]0\\,;+\\infty[$. Calcule $f'(${k})$.`,
      v: 1 / (2 * Math.sqrt(k)),
      consigne: "Écris une fraction (comme 1/4) ou un nombre décimal.",
      indice: "La dérivée de $\\sqrt{x}$ est $\\dfrac{1}{2\\sqrt{x}}$.",
      explication: `$f'(x)=\\dfrac{1}{2\\sqrt{x}}$, donc $f'(${k})=\\dfrac{1}{2\\times${Math.sqrt(k)}}=\\dfrac{1}{${2 * Math.sqrt(k)}}=${dec(1 / (2 * Math.sqrt(k)))}$.`,
    });
  }
  const a = nonNul(h, -4, 5);
  const b = nonNul(h, -6, 6);
  const k = entre(h, 1, 4);
  return questionNombre({
    type: "der-usuelles",
    enonce: `Soit $f(x)=${a === 1 ? "" : a === -1 ? "-" : a}\\,x^{2}${b > 0 ? "+" : "-"}${Math.abs(b) === 1 ? "" : Math.abs(b)}\\sqrt{x}$ sur $]0\\,;+\\infty[$. Calcule $f'(${k * k})$.`,
    v: 2 * a * k * k + b / (2 * k),
    consigne: "Écris une fraction ou un nombre décimal.",
    indice: "Dérive terme à terme : $(x^2)'=2x$ et $(\\sqrt{x})'=\\dfrac{1}{2\\sqrt{x}}$.",
    explication: `$f'(x)=${2 * a}x${b > 0 ? "+" : "-"}\\dfrac{${Math.abs(b)}}{2\\sqrt{x}}$. En $x=${k * k}$ : $\\sqrt{${k * k}}=${k}$, donc $f'(${k * k})=${2 * a * k * k}${b > 0 ? "+" : "-"}\\dfrac{${Math.abs(b)}}{${2 * k}}=${dec(2 * a * k * k + b / (2 * k))}$.`,
  });
}

function derVariations(h: Hasard): Question {
  for (;;) {
    const a = parmi(h, [1, 2, 3, -1, -2, -3]);
    const al = entre(h, -5, 5);
    if (al === 0) continue;
    const b = -2 * a * al;
    const c = entre(h, -6, 6);
    const demande = vrai(h) ? "croissante" : "décroissante";
    // f'(x) = 2a(x - al)
    const croissanteSurDroite = a > 0;
    const intervalleDroite = `[${al}\\,;+\\infty[`;
    const intervalleGauche = `]-\\infty\\,;${al}]`;
    const bonne = (demande === "croissante") === croissanteSurDroite ? intervalleDroite : intervalleGauche;
    const mauvaise = bonne === intervalleDroite ? intervalleGauche : intervalleDroite;
    return questionChoix(h, {
      type: "der-variations",
      enonce: `Soit $f(x)=${polynome([a, b, c])}$ sur $\\mathbb{R}$. Sur quel intervalle $f$ est-elle ${demande} ?`,
      bonne: `$${bonne}$`,
      fausses: [`$${mauvaise}$`, `$]-\\infty\\,;${-al}]$`, `$[${-al}\\,;+\\infty[$`],
      indice: `Calcule $f'(x)=${polynome([2 * a, b])}$, étudie son signe : $f$ est croissante là où $f'\\geq0$ et décroissante là où $f'\\leq0$.`,
      explication: `$f'(x)=${polynome([2 * a, b])}=${2 * a}(x${al > 0 ? "-" : "+"}${Math.abs(al)})$, qui s’annule en $${al}$. Comme ${2 * a} est ${a > 0 ? "positif" : "négatif"}, $f'$ est ${a > 0 ? "négative avant" : "positive avant"} $${al}$ et ${a > 0 ? "positive après" : "négative après"}. Donc $f$ est ${demande} sur $${bonne}$.`,
    });
  }
}

function derExtremum(h: Hasard): Question {
  const k = entre(h, 1, 5);
  const c = parmi(h, [1, 2, 3]);
  const co = c === 1 ? "" : String(c);
  return questionPaire({
    type: "der-extremum",
    enonce: `Soit $f(x)=${co}x^{3}-${3 * c * k * k}x$. On a $f'(x)=${3 * c}x^2-${3 * c * k * k}=${3 * c}(x-${k})(x+${k})$. La fonction $f$ admet un minimum local pour une valeur positive de $x$. Quelle est cette valeur, et quel est ce minimum local ?`,
    a: k,
    b: -2 * c * k * k * k,
    champs: ["valeur de x", "minimum local"],
    indice: "$f'$ est négative entre ses racines et positive à l’extérieur : $f$ passe de décroissante à croissante en la plus grande racine.",
    explication: `$f'$ s’annule en $-${k}$ et en $${k}$. Elle est positive avant $-${k}$, négative entre $-${k}$ et $${k}$, puis positive : $f$ croît, décroît, puis croît. Le minimum local est atteint en $x=${k}$ et vaut $f(${k})=${c * k ** 3}-${3 * c * k * k}\\times${k}=${-2 * c * k ** 3}$.`,
  });
}

export const derivation: Chapitre = {
  id: "derivation",
  niveau: "premiere_spe",
  titre: "Dérivation",
  description: "Nombre dérivé, tangente, dérivées usuelles, variations, extremum",
  exercices: [
    { id: "nombre-derive", titre: "Calculer un nombre dérivé", description: "Dérive un polynôme, puis calcule f′(a)." },
    { id: "tangente", titre: "Équation d’une tangente", description: "Trouve m et p pour y = f′(a)(x − a) + f(a)." },
    { id: "usuelles", titre: "Dérivées usuelles", description: "1/x, racine carrée, x²." },
    { id: "variations", titre: "Sens de variation", description: "Étudie le signe de f′ pour une fonction du second degré." },
    { id: "extremum", titre: "Extremum local", description: "Où f est-elle minimale, et quelle est cette valeur ?" },
    MELANGE,
  ],
  generateurs: { "nombre-derive": derNombreDerive, tangente: derTangente, usuelles: derUsuelles, variations: derVariations, extremum: derExtremum },
};

// ================================================================ Suites

function suiteArithTerme(h: Hasard): Question {
  const u0 = entre(h, -10, 20);
  const r = nonNul(h, -7, 9);
  const k = entre(h, 8, 30);
  const depart1 = vrai(h);
  const premier = depart1 ? 1 : 0;
  const v = u0 + (k - premier) * r;
  return questionNombre({
    type: "su-arith",
    enonce: `Soit $(u_n)$ la suite arithmétique de premier terme $u_${premier}=${u0}$ et de raison $r=${r}$. Calcule $u_{${k}}$.`,
    v,
    indice: `Pour une suite arithmétique, $u_n=u_p+(n-p)\\,r$ où $p$ est l’indice du premier terme connu.`,
    explication: `$u_{${k}}=u_${premier}+(${k}-${premier})\\times${par(r)}=${u0}+${k - premier}\\times${par(r)}=${v}$.`,
  });
}

function suiteGeoTerme(h: Hasard): Question {
  const cas = entre(h, 0, 2);
  if (cas === 2) {
    const k = entre(h, 3, 6);
    const u0 = (2 ** k) * entre(h, 1, 5);
    const v = u0 / 2 ** k;
    return questionNombre({
      type: "su-geo",
      enonce: `Soit $(u_n)$ la suite géométrique de premier terme $u_0=${u0}$ et de raison $q=0,5$. Calcule $u_{${k}}$.`,
      v,
      consigne: "Réponds par un nombre (tu peux écrire une virgule ou une fraction).",
      indice: "Pour une suite géométrique, $u_n=u_0\\times q^n$.",
      explication: `$u_{${k}}=${u0}\\times0,5^{${k}}=${u0}\\times${dec(0.5 ** k)}=${dec(v)}$.`,
    });
  }
  const q = parmi(h, [2, 3, 4, -2, 5, -3]);
  const u0 = entre(h, 1, 6) * (vrai(h) ? 1 : -1);
  const k = entre(h, 3, 6);
  const v = u0 * q ** k;
  return questionNombre({
    type: "su-geo",
    enonce: `Soit $(u_n)$ la suite géométrique de premier terme $u_0=${u0}$ et de raison $q=${q}$. Calcule $u_{${k}}$.`,
    v,
    indice: "Pour une suite géométrique, $u_n=u_0\\times q^n$.",
    explication: `$u_{${k}}=${u0}\\times${par(q)}^{${k}}=${u0}\\times${q ** k}=${v}$.`,
  });
}

function suiteRaison(h: Hasard): Question {
  if (vrai(h)) {
    const r = nonNul(h, -8, 9);
    const u0 = entre(h, -10, 20);
    const p = entre(h, 1, 6);
    const q = p + entre(h, 2, 6);
    return questionNombre({
      type: "su-raison",
      enonce: `$(u_n)$ est une suite arithmétique avec $u_{${p}}=${u0 + p * r}$ et $u_{${q}}=${u0 + q * r}$. Quelle est sa raison ?`,
      v: r,
      indice: `Entre les rangs ${p} et ${q}, on ajoute ${q - p} fois la raison : $u_{${q}}=u_{${p}}+${q - p}\\,r$.`,
      explication: `$r=\\dfrac{u_{${q}}-u_{${p}}}{${q}-${p}}=\\dfrac{${u0 + q * r}-${par(u0 + p * r)}}{${q - p}}=${r}$.`,
    });
  }
  const q = parmi(h, [2, 3, 4, -2, 5]);
  const u0 = entre(h, 1, 5);
  const p = entre(h, 1, 4);
  return questionNombre({
    type: "su-raison",
    enonce: `$(u_n)$ est une suite géométrique avec $u_{${p}}=${u0 * q ** p}$ et $u_{${p + 1}}=${u0 * q ** (p + 1)}$. Quelle est sa raison ?`,
    v: q,
    indice: "Dans une suite géométrique, $u_{n+1}=q\\times u_n$ : la raison est le quotient de deux termes consécutifs.",
    explication: `$q=\\dfrac{u_{${p + 1}}}{u_{${p}}}=\\dfrac{${u0 * q ** (p + 1)}}{${u0 * q ** p}}=${q}$.`,
  });
}

function suiteSomme(h: Hasard): Question {
  if (vrai(h)) {
    const u0 = entre(h, -5, 12);
    const r = nonNul(h, -4, 6);
    const n = entre(h, 5, 20);
    const un = u0 + n * r;
    return questionNombre({
      type: "su-somme",
      enonce: `$(u_n)$ est la suite arithmétique de premier terme $u_0=${u0}$ et de raison $${r}$. Calcule $S=u_0+u_1+\\dots+u_{${n}}$.`,
      v: ((n + 1) * (u0 + un)) / 2,
      indice: "Somme de termes consécutifs d’une suite arithmétique : $S=\\text{nombre de termes}\\times\\dfrac{\\text{premier}+\\text{dernier}}{2}$.",
      explication: `Il y a $${n}+1=${n + 1}$ termes. $u_{${n}}=${u0}+${n}\\times${par(r)}=${un}$. $S=${n + 1}\\times\\dfrac{${u0}+${par(un)}}{2}=${((n + 1) * (u0 + un)) / 2}$.`,
    });
  }
  const q = parmi(h, [2, 3, 2, 4]);
  const u0 = entre(h, 1, 5);
  const n = entre(h, 3, 6);
  const S = (u0 * (q ** (n + 1) - 1)) / (q - 1);
  return questionNombre({
    type: "su-somme",
    enonce: `$(u_n)$ est la suite géométrique de premier terme $u_0=${u0}$ et de raison $${q}$. Calcule $S=u_0+u_1+\\dots+u_{${n}}$.`,
    v: S,
    indice: "$S=u_0\\times\\dfrac{1-q^{n+1}}{1-q}$ pour une suite géométrique de raison $q\\neq1$.",
    explication: `$S=${u0}\\times\\dfrac{1-${q}^{${n + 1}}}{1-${q}}=${u0}\\times\\dfrac{${1 - q ** (n + 1)}}{${1 - q}}=${S}$.`,
  });
}

function suiteRecurrence(h: Hasard): Question {
  const a = parmi(h, [2, 3, -1, -2, 2, 3]);
  const b = nonNul(h, -6, 8);
  const u0 = entre(h, -3, 5);
  const k = entre(h, 3, 4);
  let u = u0;
  const etapes = [u0];
  for (let i = 0; i < k; i++) {
    u = a * u + b;
    etapes.push(u);
  }
  return questionNombre({
    type: "su-recurrence",
    enonce: `Soit $(u_n)$ définie par $u_0=${u0}$ et, pour tout entier $n$, $u_{n+1}=${affine(a, b, "u_n")}$. Calcule $u_{${k}}$.`,
    v: u,
    indice: "Calcule les termes un par un : $u_1$, puis $u_2$, etc.",
    explication: etapes.slice(1).map((v, i) => `$u_{${i + 1}}=${a}\\times${par(etapes[i])}${b > 0 ? "+" : "-"}${Math.abs(b)}=${v}$`).join(" ; ") + `. Donc $u_{${k}}=${u}$.`,
  });
}

function suiteSeuil(h: Hasard): Question {
  if (vrai(h)) {
    const u0 = entre(h, 1, 10);
    const r = entre(h, 2, 9);
    const S = entre(h, 40, 200);
    let n = 0;
    while (u0 + n * r <= S) n++;
    return questionNombre({
      type: "su-seuil",
      enonce: `Soit $(u_n)$ la suite arithmétique de premier terme $u_0=${u0}$ et de raison $${r}$. Quel est le plus petit entier $n$ tel que $u_n>${S}$ ?`,
      v: n,
      consigne: "Réponds par un nombre entier.",
      indice: `$u_n=${u0}+${r}n$. Résous $${u0}+${r}n>${S}$ puis prends le plus petit entier qui convient.`,
      explication: `$u_n=${u0}+${r}n>${S}$ équivaut à $n>\\dfrac{${S - u0}}{${r}}\\approx${dec(arrondi((S - u0) / r, 2))}$. Le plus petit entier est $n=${n}$ (on vérifie : $u_{${n}}=${u0 + n * r}>${S}$ et $u_{${n - 1}}=${u0 + (n - 1) * r}\\leq${S}$).`,
    });
  }
  const u0 = entre(h, 1, 5);
  const q = parmi(h, [2, 3]);
  const S = entre(h, 50, 2000);
  let n = 0;
  let u = u0;
  while (u <= S) {
    u *= q;
    n++;
  }
  return questionNombre({
    type: "su-seuil",
    enonce: `Soit $(u_n)$ la suite géométrique de premier terme $u_0=${u0}$ et de raison $${q}$. Quel est le plus petit entier $n$ tel que $u_n>${S}$ ?`,
    v: n,
    consigne: "Réponds par un nombre entier.",
    indice: `Calcule les termes un par un ($u_n=${u0}\\times${q}^n$) jusqu’à dépasser ${S}.`,
    explication: `$u_${n - 1}=${u0 * q ** (n - 1)}\\leq${S}$ et $u_{${n}}=${u0 * q ** n}>${S}$. Le plus petit entier est $n=${n}$.`,
  });
}

function suiteNature(h: Hasard): Question {
  const t = entre(h, 0, 5);
  const r = nonNul(h, -6, 8);
  const q = parmi(h, [2, 3, 5, -2]);
  const c = nonNul(h, -5, 6);
  const o = ["Arithmétique", "Géométrique", "Ni arithmétique ni géométrique"];
  const modeles: { enonce: string; nature: number; explication: string }[] = [
    { enonce: `$u_{n+1}=u_n${r > 0 ? "+" : "-"}${Math.abs(r)}$`, nature: 0, explication: `On ajoute toujours $${r}$ : la suite est arithmétique de raison $${r}$.` },
    { enonce: `$u_{n+1}=${q}\\,u_n$`, nature: 1, explication: `On multiplie toujours par $${q}$ : la suite est géométrique de raison $${q}$.` },
    { enonce: `$u_{n+1}=${q}\\,u_n${c > 0 ? "+" : "-"}${Math.abs(c)}$`, nature: 2, explication: `On multiplie par $${q}$ puis on ajoute $${c}$ : ce n’est ni une addition constante, ni une multiplication constante.` },
    { enonce: `$u_n=${affine(r, c, "n")}$`, nature: 0, explication: `$u_{n+1}-u_n=${r}$ est constant : la suite est arithmétique de raison $${r}$.` },
    { enonce: `$u_n=${Math.abs(c)}\\times${Math.abs(q)}^{n}$`, nature: 1, explication: `$u_n=u_0\\times q^n$ avec $q=${Math.abs(q)}$ : la suite est géométrique.` },
    { enonce: `$u_n=n^2${c > 0 ? "+" : "-"}${Math.abs(c)}$`, nature: 2, explication: `Les différences $u_{n+1}-u_n=2n+1$ ne sont pas constantes et les quotients non plus : ni arithmétique ni géométrique.` },
  ];
  const m = modeles[t];
  return questionChoix(h, {
    type: "su-nature",
    enonce: `Quelle est la nature de la suite $(u_n)$ définie par ${m.enonce} ?`,
    bonne: o[m.nature],
    fausses: o.filter((_, i) => i !== m.nature),
    garderOrdre: true,
    indice: "Une suite est arithmétique si on ajoute toujours le même nombre, géométrique si on multiplie toujours par le même nombre.",
    explication: m.explication,
  });
}

export const suites: Chapitre = {
  id: "suites",
  niveau: "premiere_spe",
  titre: "Suites",
  description: "Suites arithmétiques et géométriques : terme, raison, somme, seuil",
  exercices: [
    { id: "arith", titre: "Terme d’une suite arithmétique", description: "Calcule un terme avec la raison." },
    { id: "geo", titre: "Terme d’une suite géométrique", description: "u_n = u₀ × qⁿ." },
    { id: "raison", titre: "Trouver la raison", description: "À partir de deux termes de la suite." },
    { id: "somme", titre: "Somme de termes", description: "Arithmétique ou géométrique : choisis la bonne formule." },
    { id: "recurrence", titre: "Suite définie par récurrence", description: "Calcule les termes un à un." },
    { id: "seuil", titre: "Dépasser un seuil", description: "Plus petit n tel que uₙ dépasse une valeur." },
    { id: "nature", titre: "Quelle est la nature ?", description: "Arithmétique, géométrique ou aucune des deux ?" },
    MELANGE,
  ],
  generateurs: { arith: suiteArithTerme, geo: suiteGeoTerme, raison: suiteRaison, somme: suiteSomme, recurrence: suiteRecurrence, seuil: suiteSeuil, nature: suiteNature },
};

// ================================================================ Produit scalaire

const vecTex = (x: number, y: number) => `\\begin{pmatrix}${nb(x)}\\\\${nb(y)}\\end{pmatrix}`;

function psScalaire(h: Hasard): Question {
  const x = entre(h, -6, 6);
  const y = entre(h, -6, 6);
  const xp = entre(h, -6, 6);
  const yp = entre(h, -6, 6);
  if ((x === 0 && y === 0) || (xp === 0 && yp === 0)) return psScalaire(h);
  const v = x * xp + y * yp;
  return questionNombre({
    type: "ps-scalaire",
    enonce: `Dans un repère orthonormé, $\\vec u${vecTex(x, y)}$ et $\\vec v${vecTex(xp, yp)}$. Calcule $\\vec u\\cdot\\vec v$.`,
    v,
    indice: "En coordonnées : $\\vec u\\cdot\\vec v=xx'+yy'$.",
    explication: `$\\vec u\\cdot\\vec v=${par(x)}\\times${par(xp)}+${par(y)}\\times${par(yp)}=${x * xp}+${par(y * yp)}=${v}$.`,
  });
}

function psNorme(h: Hasard): Question {
  const exact = vrai(h, 0.5);
  let x: number, y: number;
  if (exact) {
    [x, y] = parmi(h, [[3, 4], [4, 3], [6, 8], [5, 12], [8, 6], [12, 5], [9, 12]]) as [number, number];
    if (vrai(h)) x = -x;
    if (vrai(h)) y = -y;
  } else {
    for (;;) {
      x = nonNul(h, -8, 8);
      y = nonNul(h, -8, 8);
      const n = Math.sqrt(x * x + y * y);
      if (!Number.isInteger(n) && arrondiSur(n, 1)) break;
    }
  }
  const n2 = x * x + y * y;
  const v = exact ? Math.sqrt(n2) : arrondi(Math.sqrt(n2), 1);
  return questionNombre({
    type: "ps-norme",
    enonce: `Dans un repère orthonormé, $\\vec u${vecTex(x, y)}$. Calcule la norme $\\|\\vec u\\|$${exact ? "" : ", arrondie au dixième"}.`,
    v,
    indice: "$\\|\\vec u\\|=\\sqrt{x^2+y^2}$.",
    explication: `$\\|\\vec u\\|^2=${par(x)}^2+${par(y)}^2=${n2}$, donc $\\|\\vec u\\|=\\sqrt{${n2}}${exact ? `=${v}` : `\\approx${dec(v)}`}$.`,
  });
}

function psOrthogonaux(h: Hasard): Question {
  const x = nonNul(h, -6, 6);
  const y = nonNul(h, -6, 6);
  const t = nonNul(h, -3, 3);
  const k = -y * t;
  const m = x * t;
  return questionNombre({
    type: "ps-orthogonaux",
    enonce: `Dans un repère orthonormé, $\\vec u${vecTex(x, y)}$ et $\\vec v\\begin{pmatrix}k\\\\${nb(m)}\\end{pmatrix}$. Pour quelle valeur de $k$ les vecteurs $\\vec u$ et $\\vec v$ sont-ils orthogonaux ?`,
    v: k,
    indice: "Deux vecteurs sont orthogonaux si et seulement si leur produit scalaire est nul : $xx'+yy'=0$.",
    explication: `$\\vec u\\cdot\\vec v=${par(x)}k+${par(y)}\\times${par(m)}=${nb(x)}k${y * m < 0 ? "" : "+"}${y * m}$. Il est nul si $${nb(x)}k=${-y * m}$, soit $k=${k}$.`,
  });
}

function psAngle(h: Hasard): Question {
  const x = entre(h, -5, 5);
  const y = entre(h, -5, 5);
  const xp = entre(h, -5, 5);
  const yp = entre(h, -5, 5);
  if ((x === 0 && y === 0) || (xp === 0 && yp === 0)) return psAngle(h);
  const ps = x * xp + y * yp;
  const o = ["L’angle est aigu", "L’angle est droit", "L’angle est obtus"];
  const n = ps > 0 ? 0 : ps === 0 ? 1 : 2;
  return questionChoix(h, {
    type: "ps-angle",
    enonce: `Dans un repère orthonormé, $\\vec u${vecTex(x, y)}$ et $\\vec v${vecTex(xp, yp)}$. Que peut-on dire de l’angle entre $\\vec u$ et $\\vec v$ ?`,
    bonne: o[n],
    fausses: o.filter((_, i) => i !== n),
    garderOrdre: true,
    indice: "Le signe du produit scalaire donne le type d’angle : positif pour un angle aigu, nul pour un angle droit, négatif pour un angle obtus.",
    explication: `$\\vec u\\cdot\\vec v=${par(x)}\\times${par(xp)}+${par(y)}\\times${par(yp)}=${ps}$. ${ps > 0 ? "Il est positif : l’angle est aigu." : ps === 0 ? "Il est nul : les vecteurs sont orthogonaux, l’angle est droit." : "Il est négatif : l’angle est obtus."}`,
  });
}

function psAlKashi(h: Hasard): Question {
  const ab = entre(h, 2, 10);
  const ac = entre(h, 2, 10);
  const angle = parmi(h, [60, 120, 90]);
  const ps = angle === 60 ? (ab * ac) / 2 : angle === 120 ? -(ab * ac) / 2 : 0;
  const bc2 = ab * ab + ac * ac - 2 * ps;
  const cos = angle === 60 ? "\\dfrac{1}{2}" : angle === 120 ? "-\\dfrac{1}{2}" : "0";
  return questionNombre({
    type: "ps-alkashi",
    enonce: `Dans un triangle $ABC$, on a $AB=${ab}$, $AC=${ac}$ et $\\widehat{BAC}=${angle}^\\circ$. Calcule $BC^2$.`,
    v: bc2,
    indice: "Formule d’Al-Kashi : $BC^2=AB^2+AC^2-2\\,AB\\times AC\\times\\cos\\widehat{BAC}$.",
    explication: `$\\cos ${angle}^\\circ=${cos}$. $BC^2=${ab}^2+${ac}^2-2\\times${ab}\\times${ac}\\times${angle === 120 ? `\\left(${cos}\\right)` : cos}=${ab * ab + ac * ac}${angle === 90 ? "" : angle === 60 ? `-${ab * ac}` : `+${ab * ac}`}=${dec(bc2)}$.`,
  });
}

export const produitScalaire: Chapitre = {
  id: "produit-scalaire",
  niveau: "premiere_spe",
  titre: "Produit scalaire",
  description: "Calcul en coordonnées, norme, orthogonalité, angle, Al-Kashi",
  exercices: [
    { id: "scalaire", titre: "Calculer un produit scalaire", description: "Avec les coordonnées des deux vecteurs." },
    { id: "norme", titre: "Norme d’un vecteur", description: "Calcule ‖u‖ avec ses coordonnées." },
    { id: "orthogonaux", titre: "Vecteurs orthogonaux", description: "Trouve k pour que le produit scalaire soit nul." },
    { id: "angle", titre: "Angle aigu, droit ou obtus ?", description: "Le signe du produit scalaire répond." },
    { id: "alkashi", titre: "Formule d’Al-Kashi", description: "Calcule BC² connaissant AB, AC et l’angle." },
    MELANGE,
  ],
  generateurs: { scalaire: psScalaire, norme: psNorme, orthogonaux: psOrthogonaux, angle: psAngle, alkashi: psAlKashi },
};

// ================================================================ Probabilités

function prConditionnelle(h: Hasard): Question {
  const pa = parmi(h, [0.2, 0.4, 0.5, 0.8, 0.25]);
  const r = parmi(h, [0.25, 0.5, 0.75, 0.2, 0.4, 0.6]);
  const pab = arrondi(pa * r, 4);
  return questionNombre({
    type: "pr-conditionnelle",
    enonce: `Pour deux événements $A$ et $B$, $P(A)=${dec(pa)}$ et $P(A\\cap B)=${dec(pab)}$. Calcule $P_A(B)$.`,
    v: r,
    consigne: "Écris un nombre décimal ou une fraction.",
    indice: "$P_A(B)=\\dfrac{P(A\\cap B)}{P(A)}$.",
    explication: `$P_A(B)=\\dfrac{${dec(pab)}}{${dec(pa)}}=${dec(r)}$.`,
  });
}

function prArbre(h: Hasard): Question {
  const pa = parmi(h, [0.2, 0.3, 0.4, 0.6, 0.7]);
  const p1 = parmi(h, [0.1, 0.2, 0.5, 0.6, 0.8, 0.9]);
  const p2 = parmi(h, [0.1, 0.2, 0.3, 0.4, 0.7]);
  const v = arrondi(pa * p1 + (1 - pa) * p2, 4);
  return questionNombre({
    type: "pr-arbre",
    enonce: `On a $P(A)=${dec(pa)}$, $P_A(B)=${dec(p1)}$ et $P_{\\overline{A}}(B)=${dec(p2)}$. Calcule $P(B)$ avec la formule des probabilités totales.`,
    v,
    consigne: "Écris un nombre décimal.",
    indice: "$P(B)=P(A\\cap B)+P(\\overline{A}\\cap B)=P(A)\\times P_A(B)+P(\\overline{A})\\times P_{\\overline{A}}(B)$.",
    explication: `$P(\\overline{A})=1-${dec(pa)}=${dec(arrondi(1 - pa, 4))}$. $P(B)=${dec(pa)}\\times${dec(p1)}+${dec(arrondi(1 - pa, 4))}\\times${dec(p2)}=${dec(arrondi(pa * p1, 4))}+${dec(arrondi((1 - pa) * p2, 4))}=${dec(v)}$.`,
  });
}

function prBayes(h: Hasard): Question {
  for (;;) {
    const pa = parmi(h, [0.2, 0.3, 0.4, 0.5, 0.6]);
    const p1 = parmi(h, [0.5, 0.6, 0.8, 0.9, 0.7]);
    const p2 = parmi(h, [0.1, 0.2, 0.3, 0.4]);
    const pb = pa * p1 + (1 - pa) * p2;
    const r = (pa * p1) / pb;
    if (!arrondiSur(r, 3)) continue;
    return questionNombre({
      type: "pr-bayes",
      enonce: `On a $P(A)=${dec(pa)}$, $P_A(B)=${dec(p1)}$ et $P_{\\overline{A}}(B)=${dec(p2)}$. Calcule $P_B(A)$, arrondi au millième.`,
      v: arrondi(r, 3),
      consigne: "Écris un nombre décimal arrondi au millième (trois décimales).",
      indice: "$P_B(A)=\\dfrac{P(A\\cap B)}{P(B)}$. Calcule d’abord $P(A\\cap B)$ puis $P(B)$ (probabilités totales).",
      explication: `$P(A\\cap B)=${dec(pa)}\\times${dec(p1)}=${dec(arrondi(pa * p1, 4))}$. $P(B)=${dec(arrondi(pa * p1, 4))}+${dec(arrondi(1 - pa, 4))}\\times${dec(p2)}=${dec(arrondi(pb, 4))}$. $P_B(A)=\\dfrac{${dec(arrondi(pa * p1, 4))}}{${dec(arrondi(pb, 4))}}\\approx${dec(arrondi(r, 3))}$.`,
    });
  }
}

function prIndependance(h: Hasard): Question {
  const pa = parmi(h, [0.2, 0.4, 0.5, 0.25]);
  const pb = parmi(h, [0.1, 0.3, 0.5, 0.6]);
  const ind = vrai(h);
  const pab = ind ? arrondi(pa * pb, 4) : arrondi(pa * pb + parmi(h, [-0.05, 0.05, 0.1]), 4);
  if (pab <= 0 || pab > Math.min(pa, pb)) return prIndependance(h);
  const egal = Math.abs(pab - pa * pb) < 1e-9;
  return questionChoix(h, {
    type: "pr-independance",
    enonce: `On a $P(A)=${dec(pa)}$, $P(B)=${dec(pb)}$ et $P(A\\cap B)=${dec(pab)}$. Les événements $A$ et $B$ sont-ils indépendants ?`,
    bonne: egal ? "Oui, ils sont indépendants" : "Non, ils ne sont pas indépendants",
    fausses: [egal ? "Non, ils ne sont pas indépendants" : "Oui, ils sont indépendants"],
    garderOrdre: true,
    indice: "$A$ et $B$ sont indépendants si et seulement si $P(A\\cap B)=P(A)\\times P(B)$.",
    explication: `$P(A)\\times P(B)=${dec(pa)}\\times${dec(pb)}=${dec(arrondi(pa * pb, 4))}$. ${egal ? `C’est égal à $P(A\\cap B)=${dec(pab)}$ : les événements sont indépendants.` : `C’est différent de $P(A\\cap B)=${dec(pab)}$ : les événements ne sont pas indépendants.`}`,
  });
}

function prEsperance(h: Hasard): Question {
  const k = entre(h, 3, 4);
  const valeurs = Array.from(new Set(Array.from({ length: 8 }, () => entre(h, -5, 12)))).slice(0, k).sort((a, b) => a - b);
  if (valeurs.length < k) return prEsperance(h);
  // probabilités en dixièmes dont la somme vaut 1
  let restant = 10;
  const dixiemes = valeurs.map((_, i) => {
    if (i === valeurs.length - 1) return restant;
    const v = entre(h, 1, restant - (valeurs.length - 1 - i));
    restant -= v;
    return v;
  });
  const e = valeurs.reduce((s, v, i) => s + (v * dixiemes[i]) / 10, 0);
  return questionNombre({
    type: "pr-esperance",
    enonce: `Une variable aléatoire $X$ prend les valeurs ${valeurs.map((v) => `$${v}$`).join(", ")} avec les probabilités respectives ${dixiemes.map((d) => `$${dec(d / 10)}$`).join(", ")}. Calcule l’espérance $E(X)$.`,
    v: arrondi(e, 4),
    consigne: "Écris un nombre décimal.",
    indice: "$E(X)=x_1p_1+x_2p_2+\\dots$ : multiplie chaque valeur par sa probabilité, puis additionne.",
    explication: `$E(X)=${valeurs.map((v, i) => `${par(v)}\\times${dec(dixiemes[i] / 10)}`).join("+")}=${dec(arrondi(e, 4))}$.`,
  });
}

function prBinomiale(h: Hasard): Question {
  const n = parmi(h, [10, 20, 40, 50, 100]);
  const p = parmi(h, [0.1, 0.2, 0.25, 0.3, 0.5, 0.4]);
  const esp = vrai(h);
  const v = esp ? arrondi(n * p, 4) : arrondi(n * p * (1 - p), 4);
  return questionNombre({
    type: "pr-binomiale",
    enonce: `La variable aléatoire $X$ suit la loi binomiale $\\mathcal{B}(${n}\\,;${dec(p)})$. Calcule ${esp ? "son espérance $E(X)$" : "sa variance $V(X)$"}.`,
    v,
    consigne: "Écris un nombre décimal.",
    indice: esp ? "Pour $\\mathcal{B}(n\\,;p)$ : $E(X)=np$." : "Pour $\\mathcal{B}(n\\,;p)$ : $V(X)=np(1-p)$.",
    explication: esp ? `$E(X)=${n}\\times${dec(p)}=${dec(v)}$.` : `$V(X)=${n}\\times${dec(p)}\\times${dec(arrondi(1 - p, 4))}=${dec(v)}$.`,
  });
}

export const probabilites: Chapitre = {
  id: "probabilites",
  niveau: "premiere_spe",
  titre: "Probabilités",
  description: "Probabilités conditionnelles, arbres, indépendance, espérance, loi binomiale",
  exercices: [
    { id: "conditionnelle", titre: "Probabilité conditionnelle", description: "P_A(B) = P(A ∩ B) ÷ P(A)." },
    { id: "arbre", titre: "Probabilités totales", description: "Calcule P(B) avec un arbre pondéré." },
    { id: "bayes", titre: "Probabilité à l’envers", description: "Calcule P_B(A) à partir de l’arbre." },
    { id: "independance", titre: "Événements indépendants ?", description: "Compare P(A ∩ B) et P(A) × P(B)." },
    { id: "esperance", titre: "Espérance", description: "Valeurs et probabilités : calcule E(X)." },
    { id: "binomiale", titre: "Loi binomiale", description: "Espérance et variance de B(n ; p)." },
    MELANGE,
  ],
  generateurs: { conditionnelle: prConditionnelle, arbre: prArbre, bayes: prBayes, independance: prIndependance, esperance: prEsperance, binomiale: prBinomiale },
};

export const CHAPITRES_1RE: Chapitre[] = [secondDegre, derivation, suites, produitScalaire, probabilites];

// ================================================================ Les trois parcours de Première

/** Un chapitre de spé maths réduit à quelques exercices, pour le tronc commun ou la STMG. Les séries gardent les mêmes générateurs. */
function restreint(base: Chapitre, niveau: Niveau, suffixe: string, exercices: string[], extra: { titre?: string; description: string }): Chapitre {
  const garde = base.exercices.filter((e) => e.id === "melange" || exercices.includes(e.id));
  return {
    id: `${base.id}-${suffixe}`,
    niveau,
    titre: extra.titre ?? base.titre,
    description: extra.description,
    exercices: garde,
    generateurs: Object.fromEntries(Object.entries(base.generateurs).filter(([id]) => exercices.includes(id))),
  };
}

// Tronc commun : suites et probabilités conditionnelles, sans trigonométrie, produit scalaire ni loi binomiale.
export const CHAPITRES_1RE_TC: Chapitre[] = [
  restreint(suites, "premiere_tc", "tc", ["arith", "geo", "raison", "somme", "recurrence", "nature"], {
    description: "Suites arithmétiques et géométriques : terme général, raison, somme, récurrence",
  }),
  restreint(probabilites, "premiere_tc", "tc", ["conditionnelle", "arbre", "bayes", "independance"], {
    description: "Probabilités conditionnelles, arbres pondérés, indépendance",
  }),
];

// STMG : second degré, dérivation des polynômes, suites et probabilités, sans produit scalaire ni loi binomiale.
export const CHAPITRES_1RE_STMG: Chapitre[] = [
  restreint(secondDegre, "premiere_stmg", "stmg", ["discriminant", "nature", "racines", "sommet", "signe"], {
    description: "Discriminant, racines, sommet de la parabole, signe d’un trinôme",
  }),
  restreint(derivation, "premiere_stmg", "stmg", ["nombre-derive", "tangente", "variations", "extremum"], {
    description: "Nombre dérivé, tangente, sens de variation et extremum d’un polynôme",
  }),
  restreint(suites, "premiere_stmg", "stmg", ["arith", "geo", "raison", "somme", "recurrence", "seuil", "nature"], {
    description: "Suites arithmétiques et géométriques, sommes, seuils et récurrence",
  }),
  restreint(probabilites, "premiere_stmg", "stmg", ["conditionnelle", "arbre", "bayes", "independance", "esperance"], {
    description: "Probabilités conditionnelles, arbres pondérés, indépendance, espérance",
  }),
];
