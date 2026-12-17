// Exercices interactifs de 6ème : décimaux, fractions, opérations, proportionnalité, grandeurs, repérage.
// Les énoncés sont écrits pour ce site ; chaque réponse est calculée par le code.
import { arrondi, dec, entre, frac, parmi, questionChoix, questionNombre, questionPaire, vrai, type Chapitre, type Hasard, type Question } from "./commun.ts";
import { PRENOMS, arrondiMilliemes, decimal, duree, heure, questionLire, questionPlacer, type Fenetre } from "./college-outils.ts";
import { monterChapitre } from "./outils.ts";
import { dessinCarreCote, dessinDisqueDiametre, dessinRectangleCotes, dessinTriangleCotes, dessinTriangleRectangleCotes } from "./figures-college.ts";
import { dessinDisque } from "./cinquieme.ts";

const POSITIF: Fenetre = { xmin: 0, xmax: 9, ymin: 0, ymax: 7 };

// ================================================================ Nombres décimaux

const RANGS = ["centaines", "dizaines", "unités", "dixièmes", "centièmes", "millièmes"] as const;

function decPosition(h: Hasard): Question {
  const chiffres = [entre(h, 1, 9), entre(h, 0, 9), entre(h, 0, 9), entre(h, 1, 9), entre(h, 1, 9), entre(h, 1, 9)];
  const nombre = `${chiffres[0]}${chiffres[1]}${chiffres[2]},${chiffres[3]}${chiffres[4]}${chiffres[5]}`;
  const i = entre(h, 0, 5);
  const rang = RANGS[i];
  return questionNombre({
    type: "dec-position",
    enonce: `Dans le nombre $${nombre}$, quel est le chiffre des ${rang} ?`,
    v: chiffres[i],
    champ: "chiffre",
    consigne: "Réponds par un seul chiffre.",
    indice: "De gauche à droite avant la virgule : centaines, dizaines, unités. Après la virgule : dixièmes, centièmes, millièmes.",
    explication: `Dans $${nombre}$, le chiffre des ${rang} est ${chiffres[i]}.`,
  });
}

function decMultiplier(h: Hasard): Question {
  const m = entre(h, 11, 9999);
  const d = parmi(h, [1, 2]);
  if (m % 10 === 0) return decMultiplier(h);
  const x = decimal(m, d);
  const mult = vrai(h, 0.6);
  const f = parmi(h, mult ? [10, 100, 1000] : [10, 100]);
  const v = mult ? decimal(Math.round(x * f * 1e6), 6) : decimal(Math.round((x / f) * 1e9), 9);
  const nbZeros = String(f).length - 1;
  return questionNombre({
    type: "dec-multiplier",
    enonce: `Calcule $${dec(x)}${mult ? "\\times" : "\\div"}${f}$.`,
    v,
    indice: mult
      ? `Multiplier par ${f}, c'est décaler la virgule de ${nbZeros} rang${nbZeros > 1 ? "s" : ""} vers la droite (on ajoute des zéros si besoin).`
      : `Diviser par ${f}, c'est décaler la virgule de ${nbZeros} rang${nbZeros > 1 ? "s" : ""} vers la gauche (on ajoute des zéros si besoin).`,
    explication: `$${dec(x)}${mult ? "\\times" : "\\div"}${f}=${dec(v)}$.`,
  });
}

function decArrondir(h: Hasard): Question {
  const M = entre(h, 1001, 99999);
  if (M % 10 === 0) return decArrondir(h);
  const p = parmi(h, [0, 1, 2]);
  const x = decimal(M, 3);
  const v = arrondiMilliemes(M, p);
  const nom = ["à l'unité", "au dixième", "au centième"][p];
  const garde = ["la partie entière", "un chiffre après la virgule", "deux chiffres après la virgule"][p];
  return questionNombre({
    type: "dec-arrondir",
    enonce: `Arrondis $${dec(x)}$ ${nom}.`,
    v,
    indice: `On garde ${garde}. On regarde le chiffre suivant : s'il vaut 5 ou plus, on augmente le dernier chiffre gardé de 1 ; sinon on ne change rien.`,
    explication: `Le chiffre qui suit est ${Math.floor(M / 10 ** (2 - p)) % 10} : on ${Math.floor(M / 10 ** (2 - p)) % 10 >= 5 ? "augmente de 1 le dernier chiffre gardé" : "garde le dernier chiffre tel quel"}. L'arrondi de $${dec(x)}$ ${nom} est $${dec(v)}$.`,
  });
}

function decComparer(h: Hasard): Question {
  for (;;) {
    const n = entre(h, 1, 30);
    const textes = new Set<string>();
    while (textes.size < 4) {
      const longueur = entre(h, 1, 3);
      let s = "";
      for (let i = 0; i < longueur; i++) s += entre(h, i === longueur - 1 ? 1 : 0, 9);
      textes.add(s);
    }
    const liste = [...textes].map((s) => ({ texte: `${n},${s}`, valeur: Number(`${n}.${s}`) }));
    if (new Set(liste.map((l) => l.valeur)).size < 4) continue;
    const grand = vrai(h);
    const tri = [...liste].sort((a, b) => (grand ? b.valeur - a.valeur : a.valeur - b.valeur));
    return questionChoix(h, {
      type: "dec-comparer",
      enonce: `Parmi ces nombres, lequel est le plus ${grand ? "grand" : "petit"} ?`,
      bonne: tri[0].texte,
      fausses: tri.slice(1).map((l) => l.texte),
      indice: "Compare d'abord les parties entières, puis les dixièmes, puis les centièmes : un nombre avec plus de chiffres après la virgule n'est pas forcément plus grand.",
      explication: `Rangés du plus petit au plus grand : ${[...liste].sort((a, b) => a.valeur - b.valeur).map((l) => l.texte).join(" < ")}.`,
    });
  }
}

export const decimaux = monterChapitre("6eme", "decimaux-6e", "Nombres décimaux", "Chiffres, comparaison, arrondis, ×10 et ÷10", [
  ["position", "Valeur d'un chiffre", "Dixièmes, centièmes, dizaines...", decPosition],
  ["multiplier", "Multiplier et diviser par 10, 100, 1000", "Décaler la virgule", decMultiplier],
  ["arrondir", "Arrondir", "À l'unité, au dixième, au centième", decArrondir],
  ["comparer", "Comparer des décimaux", "Le plus grand, le plus petit", decComparer],
]);

// ================================================================ Fractions

const QUANTITES: [string, string][] = [
  ["Une classe compte", "élèves"],
  ["Un sac contient", "billes"],
  ["Une route fait", "kilomètres"],
  ["Une tablette de chocolat pèse", "grammes"],
  ["Un verger compte", "arbres"],
];

function fracQuantite(h: Hasard): Question {
  const b = parmi(h, [2, 3, 4, 5, 6, 8, 10]);
  const a = entre(h, 1, b - 1);
  const k = entre(h, 2, 12);
  const N = b * k;
  const [debut, unite] = parmi(h, QUANTITES);
  return questionNombre({
    type: "frac-quantite",
    enonce: `${debut} ${N} ${unite}. Combien représentent les $${frac(a, b)}$ de ${N} ?`,
    v: a * k,
    indice: `Prendre les $${frac(a, b)}$ de ${N}, c'est diviser ${N} par ${b} pour obtenir un morceau, puis prendre ${a} morceau${a > 1 ? "x" : ""}.`,
    explication: `$${N}\\div${b}=${k}$ puis $${k}\\times${a}=${a * k}$. Les $${frac(a, b)}$ de ${N} font ${a * k}.`,
  });
}

function fracDecimale(h: Hasard): Question {
  if (vrai(h)) {
    const d = parmi(h, [10, 100, 1000]);
    let a = entre(h, 1, d - 1);
    if (a % 10 === 0) a += 1;
    const v = decimal(a, String(d).length - 1);
    return questionNombre({
      type: "frac-decimale",
      enonce: `Écris $${frac(a, d)}$ sous la forme d'un nombre décimal.`,
      v,
      indice: `Diviser par ${d}, c'est décaler la virgule de ${String(d).length - 1} rang${d > 10 ? "s" : ""} vers la gauche.`,
      explication: `$${frac(a, d)}=${a}\\div${d}=${dec(v)}$.`,
    });
  }
  const d = parmi(h, [10, 100]);
  const a = d === 10 ? entre(h, 1, 9) : entre(h, 11, 99);
  if (d === 100 && a % 10 === 0) return fracDecimale(h);
  const x = decimal(a, String(d).length - 1);
  return questionNombre({
    type: "frac-decimale",
    enonce: `Complète : $${dec(x)}=\\dfrac{\\ldots}{${d}}$. Quel est le numérateur ?`,
    v: a,
    champ: "numérateur",
    indice: `${dec(x)} contient ${d === 10 ? "des dixièmes" : "des centièmes"} : ${d === 10 ? "$0{,}1=\\dfrac{1}{10}$" : "$0{,}01=\\dfrac{1}{100}$"}.`,
    explication: `$${dec(x)}=\\dfrac{${a}}{${d}}$ car ${dec(x)} contient ${a} ${d === 10 ? "dixièmes" : "centièmes"}.`,
  });
}

function fracComparerUn(h: Hasard): Question {
  const b = entre(h, 2, 12);
  const a = vrai(h, 0.2) ? b : entre(h, 1, 2 * b);
  const rep = a < b ? "plus petite que 1" : a === b ? "égale à 1" : "plus grande que 1";
  return questionChoix(h, {
    type: "frac-comparer-un",
    enonce: `La fraction $${frac(a, b)}$ est-elle plus petite que 1, égale à 1 ou plus grande que 1 ?`,
    bonne: rep,
    fausses: ["plus petite que 1", "égale à 1", "plus grande que 1"].filter((r) => r !== rep),
    garderOrdre: false,
    indice: "Compare le numérateur et le dénominateur : $1=\\dfrac{b}{b}$ pour n'importe quel nombre $b$.",
    explication: `Le numérateur ${a} est ${a < b ? "plus petit que" : a === b ? "égal à" : "plus grand que"} le dénominateur ${b} : $${frac(a, b)}$ est ${rep}.`,
  });
}

function fracSomme(h: Hasard): Question {
  const d = entre(h, 3, 12);
  const soustraction = vrai(h, 0.4);
  const a = soustraction ? entre(h, 2, d - 1) : entre(h, 1, d - 2);
  const b = soustraction ? entre(h, 1, a - 1) : entre(h, 1, d - 1);
  const n = soustraction ? a - b : a + b;
  return questionPaire({
    type: "frac-somme",
    enonce: `Calcule $${frac(a, d)}${soustraction ? "-" : "+"}${frac(b, d)}$. Donne le numérateur puis le dénominateur, sans simplifier.`,
    a: n,
    b: d,
    champs: ["numérateur", "dénominateur"],
    consigne: "Réponds par deux nombres : le numérateur, puis le dénominateur (ne simplifie pas).",
    indice: "Quand les dénominateurs sont les mêmes, on garde le dénominateur et on additionne (ou on soustrait) les numérateurs.",
    explication: `$${frac(a, d)}${soustraction ? "-" : "+"}${frac(b, d)}=\\dfrac{${a}${soustraction ? "-" : "+"}${b}}{${d}}=${frac(n, d)}$.`,
  });
}

function fracEgales(h: Hasard): Question {
  const b = entre(h, 2, 9);
  const a = entre(h, 1, b - 1);
  const k = entre(h, 2, 9);
  return questionNombre({
    type: "frac-egales",
    enonce: `Complète pour que les fractions soient égales : $${frac(a, b)}=\\dfrac{\\ldots}{${b * k}}$. Quel est le numérateur ?`,
    v: a * k,
    champ: "numérateur",
    indice: `Le dénominateur a été multiplié par ${k} (${b} × ${k} = ${b * k}) : il faut multiplier le numérateur par le même nombre.`,
    explication: `$${frac(a, b)}=\\dfrac{${a}\\times${k}}{${b}\\times${k}}=${frac(a * k, b * k)}$.`,
  });
}

export const fractions = monterChapitre("6eme", "fractions-6e", "Fractions", "Fraction d'une quantité, écriture décimale, comparaison, somme", [
  ["quantite", "Fraction d'une quantité", "Calcule les 3/4 de 40", fracQuantite],
  ["decimale", "Fractions décimales", "Dixièmes, centièmes, millièmes", fracDecimale],
  ["comparer", "Comparer à 1", "Plus petite, égale ou plus grande que 1", fracComparerUn],
  ["somme", "Somme et différence", "Même dénominateur", fracSomme],
  ["egales", "Fractions égales", "Multiplier en haut et en bas", fracEgales],
]);

// ================================================================ Calcul et opérations

function opPriorites(h: Hasard): Question {
  for (;;) {
    const a = entre(h, 2, 20);
    const b = entre(h, 2, 12);
    const c = entre(h, 2, 9);
    const forme = entre(h, 0, 5);
    let ecrit = "";
    let v = 0;
    let etapes = "";
    if (forme === 0) {
      ecrit = `${a}+${b}\\times${c}`;
      v = a + b * c;
      etapes = `${a}+${b * c}=${v}`;
    } else if (forme === 1) {
      if (a * b <= c) continue;
      ecrit = `${a}\\times${b}-${c}`;
      v = a * b - c;
      etapes = `${a * b}-${c}=${v}`;
    } else if (forme === 2) {
      ecrit = `(${a}+${b})\\times${c}`;
      v = (a + b) * c;
      etapes = `${a + b}\\times${c}=${v}`;
    } else if (forme === 3) {
      if (a <= b + c) continue;
      ecrit = `${a}-(${b}+${c})`;
      v = a - (b + c);
      etapes = `${a}-${b + c}=${v}`;
    } else if (forme === 4) {
      ecrit = `${a}+${b * c}\\div${c}`;
      v = a + b;
      etapes = `${a}+${b}=${v}`;
    } else {
      ecrit = `(${a + b * c}-${a})\\div${c}`;
      v = b;
      etapes = `${b * c}\\div${c}=${v}`;
    }
    return questionNombre({
      type: "op-priorites",
      enonce: `Calcule $${ecrit}$.`,
      v,
      indice: "Les parenthèses d'abord, puis les multiplications et les divisions, puis les additions et les soustractions.",
      explication: `$${ecrit}=${etapes}$.`,
    });
  }
}

function opDivision(h: Hasard): Question {
  const d = entre(h, 3, 12);
  const q = entre(h, 5, 40);
  const r = entre(h, 1, d - 1);
  const N = d * q + r;
  return questionPaire({
    type: "op-division",
    enonce: `Effectue la division euclidienne de ${N} par ${d}. Donne le quotient puis le reste.`,
    a: q,
    b: r,
    champs: ["quotient", "reste"],
    consigne: "Réponds par deux nombres : le quotient, puis le reste.",
    indice: `Cherche le plus grand multiple de ${d} qui ne dépasse pas ${N}. Le reste est plus petit que ${d}.`,
    explication: `$${N}=${d}\\times${q}+${r}$ avec $${r}<${d}$ : le quotient est ${q} et le reste est ${r}.`,
  });
}

const CRITERES: Record<number, string> = {
  2: "un nombre est divisible par 2 s'il se termine par 0, 2, 4, 6 ou 8",
  3: "un nombre est divisible par 3 si la somme de ses chiffres est dans la table de 3",
  4: "un nombre est divisible par 4 si le nombre formé par ses deux derniers chiffres l'est",
  5: "un nombre est divisible par 5 s'il se termine par 0 ou 5",
  9: "un nombre est divisible par 9 si la somme de ses chiffres est dans la table de 9",
  10: "un nombre est divisible par 10 s'il se termine par 0",
};

function opDivisible(h: Hasard): Question {
  for (;;) {
    const d = parmi(h, [2, 3, 4, 5, 9, 10]);
    const m = d * entre(h, Math.ceil(100 / d), Math.floor(999 / d));
    const autres = new Set<number>();
    for (let essai = 0; essai < 200 && autres.size < 3; essai++) {
      const x = m + parmi(h, [-1, 1, -2, 2, 3, -3, 10, -10, 11, -11, 20]);
      if (x >= 100 && x <= 999 && x % d !== 0) autres.add(x);
    }
    if (autres.size < 3) continue;
    return questionChoix(h, {
      type: "op-divisible",
      enonce: `Parmi ces nombres, lequel est divisible par ${d} ?`,
      bonne: String(m),
      fausses: [...autres].map(String),
      indice: `Critère : ${CRITERES[d]}.`,
      explication: `${m} est divisible par ${d} : ${m} = ${d} × ${m / d}. Les autres ne le sont pas.`,
    });
  }
}

function opProbleme(h: Hasard): Question {
  const prenom = parmi(h, PRENOMS);
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const a = entre(h, 2, 9);
    const p = entre(h, 2, 6);
    const q = entre(h, 3, 15);
    return questionNombre({
      type: "op-probleme",
      enonce: `${prenom} achète ${a} cahiers à ${p} € l'un et un stylo à ${q} €. Quelle est la dépense totale, en euros ?`,
      v: a * p + q,
      unite: "€",
      indice: "Calcule d'abord le prix de tous les cahiers, puis ajoute le prix du stylo.",
      explication: `$${a}\\times${p}=${a * p}$ puis $${a * p}+${q}=${a * p + q}$ euros.`,
    });
  }
  if (forme === 1) {
    const a = entre(h, 2, 6);
    const p = entre(h, 3, 12);
    const reste = entre(h, 2, 20);
    const S = a * p + reste;
    return questionNombre({
      type: "op-probleme",
      enonce: `${prenom} a ${S} €. On achète ${a} livres à ${p} € l'un. Combien d'euros lui reste-t-il ?`,
      v: reste,
      unite: "€",
      indice: "Calcule d'abord ce que coûtent les livres, puis retire cette somme de l'argent de départ.",
      explication: `$${a}\\times${p}=${a * p}$ puis $${S}-${a * p}=${reste}$ euros.`,
    });
  }
  const k = entre(h, 3, 8);
  const q = entre(h, 4, 15);
  const m = entre(h, 2, 9);
  return questionNombre({
    type: "op-probleme",
    enonce: `${k * q} billes sont réparties en parts égales dans ${k} sacs. Ensuite, on ajoute ${m} billes dans chaque sac. Combien y a-t-il de billes dans un sac ?`,
    v: q + m,
    indice: "Cherche d'abord le nombre de billes par sac avec une division, puis ajoute celles qu'on rajoute.",
    explication: `$${k * q}\\div${k}=${q}$ puis $${q}+${m}=${q + m}$ billes.`,
  });
}

export const operations = monterChapitre("6eme", "operations-6e", "Calcul et opérations", "Priorités, division euclidienne, multiples, problèmes", [
  ["priorites", "Priorités des opérations", "Parenthèses, × et ÷ avant + et −", opPriorites],
  ["division", "Division euclidienne", "Quotient et reste", opDivision],
  ["divisible", "Critères de divisibilité", "2, 3, 4, 5, 9 et 10", opDivisible],
  ["probleme", "Problèmes en deux étapes", "Achats, partages, reste", opProbleme],
]);

// ================================================================ Proportionnalité

const ARTICLES: [string, string, string][] = [
  ["stylos", "coûtent", "€"],
  ["cahiers", "coûtent", "€"],
  ["baguettes", "coûtent", "€"],
  ["billets de cinéma", "coûtent", "€"],
  ["pains au chocolat", "coûtent", "€"],
];

function propQuatrieme(h: Hasard): Question {
  const [objet, verbe, unite] = parmi(h, ARTICLES);
  const n1 = entre(h, 2, 8);
  const n2 = entre(h, 3, 20);
  if (n1 === n2) return propQuatrieme(h);
  const p = entre(h, 2, 15);
  return questionNombre({
    type: "prop-quatrieme",
    enonce: `${n1} ${objet} ${verbe} ${n1 * p} ${unite}. Combien ${verbe} ${n2} ${objet} ?`,
    v: n2 * p,
    unite,
    indice: `Cherche d'abord le prix d'un seul (passage à l'unité), puis multiplie par ${n2}.`,
    explication: `Un seul coûte $${n1 * p}\\div${n1}=${p}$ ${unite}. Donc ${n2} coûtent $${p}\\times${n2}=${n2 * p}$ ${unite}.`,
  });
}

function propUnite(h: Hasard): Question {
  const [objet] = parmi(h, ARTICLES);
  const n = entre(h, 3, 9);
  const centimes = 5 * entre(h, 10, 90);
  const total = decimal(centimes * n, 2);
  return questionNombre({
    type: "prop-unite",
    enonce: `${n} ${objet} coûtent ${dec(total)} €. Quel est le prix d'un seul, en euros ?`,
    v: decimal(centimes, 2),
    unite: "€",
    indice: `Pour trouver le prix d'un seul, divise le prix total par ${n}.`,
    explication: `$${dec(total)}\\div${n}=${dec(decimal(centimes, 2))}$ euros.`,
  });
}

function propPourcentage(h: Hasard): Question {
  for (;;) {
    const p = parmi(h, [10, 20, 25, 50, 75]);
    const N = parmi(h, [20, 40, 60, 80, 100, 120, 140, 160, 200, 240, 300, 400, 500]);
    if ((N * p) % 100 !== 0) continue;
    const objet = parmi(h, ["élèves", "bonbons", "livres", "pages", "euros"]);
    return questionNombre({
      type: "prop-pourcentage",
      enonce: `Parmi ${N} ${objet}, ${p} % sont concernés. Combien cela représente-t-il ?`,
      v: (N * p) / 100,
      indice: p === 50 ? "50 % d'une quantité, c'est sa moitié." : p === 25 ? "25 %, c'est le quart : on divise par 4." : p === 10 ? "10 %, c'est le dixième : on divise par 10." : p === 75 ? "75 %, c'est trois quarts : divise par 4 puis multiplie par 3." : "20 %, c'est le cinquième : on divise par 5.",
      explication: `$${N}\\times\\dfrac{${p}}{100}=${(N * p) / 100}$.`,
    });
  }
}

function propCoefficient(h: Hasard): Question {
  const x = parmi(h, [2, 4, 5, 8, 10, 20, 6, 12]);
  const k = parmi(h, [2, 3, 4, 5, 6, 7, 1.5, 2.5, 0.5, 8]);
  const y = Math.round(x * k * 100) / 100;
  return questionNombre({
    type: "prop-coefficient",
    enonce: `Dans un tableau de proportionnalité, le nombre ${x} de la première ligne correspond à ${dec(y)} dans la seconde ligne. Quel est le coefficient de proportionnalité, de la première ligne vers la seconde ?`,
    v: k,
    champ: "coefficient",
    indice: `Le coefficient est le nombre par lequel on multiplie ${x} pour trouver ${dec(y)} : divise ${dec(y)} par ${x}.`,
    explication: `$${dec(y)}\\div${x}=${dec(k)}$ : on multiplie par ${dec(k)}.`,
  });
}

export const proportionnalite = monterChapitre("6eme", "proportionnalite-6e", "Proportionnalité", "Passage à l'unité, coefficient, pourcentages simples", [
  ["quatrieme", "Calculer une quatrième valeur", "Prix de plusieurs articles", propQuatrieme],
  ["unite", "Prix d'un seul article", "Diviser le total", propUnite],
  ["pourcentage", "Pourcentages simples", "10 %, 20 %, 25 %, 50 %, 75 %", propPourcentage],
  ["coefficient", "Coefficient de proportionnalité", "Comparer deux lignes d'un tableau", propCoefficient],
]);

// ================================================================ Grandeurs : périmètre, aire, durée, unités

function grPerimetre(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const L = entre(h, 4, 20);
    const l = entre(h, 2, L - 1);
    return questionNombre({
      type: "gr-perimetre",
      enonce: `Un rectangle mesure ${L} cm de longueur et ${l} cm de largeur. Quel est son périmètre, en centimètres ?`,
      v: 2 * (L + l),
      unite: "cm",
      schema: dessinRectangleCotes(L, l),
      indice: "Le périmètre est la longueur du tour : deux longueurs et deux largeurs.",
      explication: `$2\\times(${L}+${l})=2\\times${L + l}=${2 * (L + l)}$ cm.`,
    });
  }
  if (forme === 1) {
    const c = entre(h, 3, 25);
    return questionNombre({
      type: "gr-perimetre",
      enonce: `Un carré a un côté de ${c} cm. Quel est son périmètre, en centimètres ?`,
      v: 4 * c,
      unite: "cm",
      schema: dessinCarreCote(c),
      indice: "Un carré a quatre côtés égaux.",
      explication: `$4\\times${c}=${4 * c}$ cm.`,
    });
  }
  const a = entre(h, 3, 12);
  const b = entre(h, 3, 12);
  const c = entre(h, Math.abs(a - b) + 1, a + b - 1);
  return questionNombre({
    type: "gr-perimetre",
    enonce: `Un triangle a des côtés de ${a} cm, ${b} cm et ${c} cm. Quel est son périmètre, en centimètres ?`,
    v: a + b + c,
    unite: "cm",
    schema: dessinTriangleCotes(a, b, c),
    indice: "Additionne les longueurs des trois côtés.",
    explication: `$${a}+${b}+${c}=${a + b + c}$ cm.`,
  });
}

function grAire(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const L = entre(h, 3, 15);
    const l = entre(h, 2, L - 1);
    return questionNombre({
      type: "gr-aire",
      enonce: `Un rectangle mesure ${L} cm sur ${l} cm. Quelle est son aire, en centimètres carrés ?`,
      v: L * l,
      unite: "cm²",
      schema: dessinRectangleCotes(L, l),
      indice: "L'aire d'un rectangle est sa longueur multipliée par sa largeur.",
      explication: `$${L}\\times${l}=${L * l}$ cm².`,
    });
  }
  if (forme === 1) {
    const c = entre(h, 2, 14);
    return questionNombre({
      type: "gr-aire",
      enonce: `Un carré a un côté de ${c} cm. Quelle est son aire, en centimètres carrés ?`,
      v: c * c,
      unite: "cm²",
      schema: dessinCarreCote(c),
      indice: "L'aire d'un carré est son côté multiplié par lui-même.",
      explication: `$${c}\\times${c}=${c * c}$ cm².`,
    });
  }
  for (;;) {
    const a = entre(h, 3, 14);
    const b = entre(h, 3, 14);
    if ((a * b) % 2 !== 0) continue;
    return questionNombre({
      type: "gr-aire",
      enonce: `Un triangle rectangle a deux côtés de l'angle droit qui mesurent ${a} cm et ${b} cm. Quelle est son aire, en centimètres carrés ?`,
      v: (a * b) / 2,
      unite: "cm²",
      schema: dessinTriangleRectangleCotes(a, b),
      indice: "Un triangle rectangle est la moitié d'un rectangle.",
      explication: `$${a}\\times${b}\\div2=${a * b}\\div2=${(a * b) / 2}$ cm².`,
    });
  }
}

const UNITES: [string, string, number][] = [
  ["km", "m", 1000],
  ["m", "cm", 100],
  ["cm", "mm", 10],
  ["m", "mm", 1000],
  ["kg", "g", 1000],
  ["L", "mL", 1000],
  ["L", "cL", 100],
  ["t", "kg", 1000],
];

function grConversion(h: Hasard): Question {
  const [grande, petite, f] = parmi(h, UNITES);
  const vers = vrai(h);
  const m = entre(h, 11, 999);
  const x = vers ? decimal(m, parmi(h, [0, 1, 2])) : m;
  const de = vers ? grande : petite;
  const a = vers ? petite : grande;
  const v = vers ? decimal(Math.round(x * f * 1e4), 4) : decimal(Math.round((x / f) * 1e9), 9);
  return questionNombre({
    type: "gr-conversion",
    enonce: `Convertis : ${dec(x)} ${de} = ... ${a}.`,
    v,
    unite: a,
    indice: vers ? `1 ${grande} = ${f} ${petite} : multiplie par ${f}.` : `${f} ${petite} = 1 ${grande} : divise par ${f}.`,
    explication: `${dec(x)} ${de} ${vers ? "×" : "÷"} ${f} = ${dec(v)} ${a}.`,
  });
}

function grDuree(h: Hasard): Question {
  const debut = entre(h, 7, 18) * 60 + 5 * entre(h, 0, 11);
  const d = 10 * entre(h, 5, 22);
  const fin = debut + d;
  return questionPaire({
    type: "gr-duree",
    enonce: `Un film commence à ${heure(debut)} et dure ${duree(d)}. À quelle heure se termine-t-il ? Réponds avec les heures, puis les minutes.`,
    a: Math.floor(fin / 60) % 24,
    b: fin % 60,
    champs: ["heures", "minutes"],
    consigne: "Réponds par deux nombres : les heures, puis les minutes.",
    indice: "Ajoute d'abord les heures, puis les minutes. Si les minutes dépassent 60, ajoute 1 heure et retire 60 minutes.",
    explication: `${heure(debut)} + ${duree(d)} = ${heure(fin)}.`,
  });
}

function grCercle(h: Hasard): Question {
  const r = entre(h, 2, 15);
  const parRayon = vrai(h);
  const d = 2 * r;
  const v = arrondi(3.14 * d, 2);
  return questionNombre({
    type: "gr-cercle",
    enonce: `Un cercle a ${parRayon ? `un rayon de ${r} cm` : `un diamètre de ${d} cm`}. Calcule sa longueur avec $\\pi\\approx3{,}14$, en centimètres.`,
    v,
    unite: "cm",
    schema: parRayon ? dessinDisque(r) : dessinDisqueDiametre(d),
    indice: parRayon ? "La longueur d'un cercle est $\\pi$ fois son diamètre, et le diamètre est le double du rayon." : "La longueur d'un cercle est $\\pi$ fois son diamètre.",
    explication: `${parRayon ? `Diamètre : $2\\times${r}=${d}$ cm. ` : ""}Longueur : $3{,}14\\times${d}=${dec(v)}$ cm.`,
  });
}

export const grandeurs = monterChapitre("6eme", "grandeurs-6e", "Périmètres, aires, durées", "Périmètre, aire, longueur du cercle, durées et unités", [
  ["perimetre", "Calculer un périmètre", "Rectangle, carré, triangle", grPerimetre],
  ["aire", "Calculer une aire", "Rectangle, carré, triangle rectangle", grAire],
  ["cercle", "Longueur d'un cercle", "Avec π ≈ 3,14", grCercle],
  ["conversion", "Convertir des unités", "Longueurs, masses, contenances", grConversion],
  ["duree", "Calculer une heure de fin", "Heures et minutes", grDuree],
]);

// ================================================================ Repérage

function repDistance(h: Hasard): Question {
  const horizontal = vrai(h);
  const fixe = entre(h, 1, 7);
  const a = entre(h, 0, 8);
  const b = entre(h, 0, 8);
  if (a === b) return repDistance(h);
  const A = horizontal ? { x: a, y: fixe } : { x: fixe, y: a };
  const B = horizontal ? { x: b, y: fixe } : { x: fixe, y: b };
  return {
    type: "rep-distance",
    enonce: `Les points $A$ et $B$ sont placés sur le quadrillage (un carreau mesure 1 unité). Quelle est la distance $AB$ ?`,
    consigne: "Compte les carreaux entre les deux points. Réponds par un nombre.",
    figure: { xmin: -1, xmax: 10, ymin: -1, ymax: 9, repere: true, points: [{ nom: "A", ...A }, { nom: "B", ...B }], vecteurs: [] },
    champs: ["distance AB"],
    reponse: { genre: "nombre", v: Math.abs(a - b) },
    indice: `Les deux points sont ${horizontal ? "à la même hauteur" : "sur la même verticale"} : compte les carreaux entre eux, ou soustrais les ${horizontal ? "abscisses" : "ordonnées"}.`,
    explication: `$A$ a pour ${horizontal ? "abscisse" : "ordonnée"} ${a} et $B$ a pour ${horizontal ? "abscisse" : "ordonnée"} ${b} : la distance est $${Math.max(a, b)}-${Math.min(a, b)}=${Math.abs(a - b)}$.`,
  };
}

export const reperage = monterChapitre("6eme", "reperage-6e", "Se repérer", "Lire et placer des points dans un repère", [
  ["lire", "Lire des coordonnées", "Abscisse puis ordonnée", (h) => questionLire(h, POSITIF, "rep-lire")],
  ["placer", "Placer un point", "Clique sur le quadrillage", (h) => questionPlacer(h, POSITIF, "rep-placer")],
  ["distance", "Distance entre deux points", "Compter les carreaux", repDistance],
]);

export const CHAPITRES_6EME: Chapitre[] = [fractions, decimaux, operations, proportionnalite, grandeurs, reperage];

