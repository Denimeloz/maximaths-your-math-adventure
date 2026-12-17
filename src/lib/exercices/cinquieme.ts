// Exercices interactifs de 5ème : relatifs, fractions, calcul littéral, proportionnalité, géométrie, statistiques et probabilités.
// Les énoncés sont écrits pour ce site ; chaque réponse est calculée par le code.
import { dec, entre, frac, nb, pgcd, par, parmi, questionChoix, questionNombre, questionPaire, vrai, type Chapitre, type Hasard, type Question } from "./commun.ts";
import { PRENOMS, questionLire, questionPlacer, type Fenetre } from "./college-outils.ts";
import { monterChapitre, nonNul, ouiNon } from "./outils.ts";

const RELATIFS: Fenetre = { xmin: -5, xmax: 5, ymin: -4, ymax: 4 };

/** Un relatif entre parenthèses, avec son signe : (+3) ou (-7). */
const ecr = (v: number) => (v < 0 ? `(${nb(v)})` : `(+${v})`);

// ================================================================ Nombres relatifs

function relAddition(h: Hasard): Question {
  const a = nonNul(h, -15, 15);
  const b = nonNul(h, -15, 15);
  const v = a + b;
  return questionNombre({
    type: "rel-addition",
    enonce: `Calcule $${ecr(a)}+${ecr(b)}$.`,
    v,
    indice: "Deux nombres de même signe : on additionne les distances à zéro et on garde le signe. Deux signes différents : on soustrait les distances et on garde le signe du plus éloigné de zéro.",
    explication: `$${ecr(a)}+${ecr(b)}=${nb(v)}$.`,
  });
}

function relSoustraction(h: Hasard): Question {
  const a = nonNul(h, -15, 15);
  const b = nonNul(h, -15, 15);
  const v = a - b;
  return questionNombre({
    type: "rel-soustraction",
    enonce: `Calcule $${ecr(a)}-${ecr(b)}$.`,
    v,
    indice: "Soustraire un nombre, c'est ajouter son opposé.",
    explication: `$${ecr(a)}-${ecr(b)}=${ecr(a)}+${ecr(-b)}=${nb(v)}$.`,
  });
}

function relSuite(h: Hasard): Question {
  for (;;) {
    const t = [nonNul(h, -12, 12), nonNul(h, -12, 12), nonNul(h, -12, 12), nonNul(h, -12, 12)];
    const ecrit = t.map((x, i) => (i === 0 ? nb(x) : x < 0 ? `-${-x}` : `+${x}`)).join("");
    const pos = t.filter((x) => x > 0).reduce((s, x) => s + x, 0);
    const neg = t.filter((x) => x < 0).reduce((s, x) => s + x, 0);
    if (pos === 0 || neg === 0) continue;
    const v = pos + neg;
    return questionNombre({
      type: "rel-suite",
      enonce: `Calcule $${ecrit}$.`,
      v,
      indice: "Additionne d'un côté tous les nombres positifs, de l'autre tous les nombres négatifs, puis termine par une dernière addition.",
      explication: `Les positifs font ${pos}, les négatifs font ${neg} : $${pos}+(${neg})=${v}$.`,
    });
  }
}

function relComparer(h: Hasard): Question {
  const valeurs = new Set<number>();
  while (valeurs.size < 4) valeurs.add(entre(h, -20, 20));
  const liste = [...valeurs];
  const grand = vrai(h);
  const tri = [...liste].sort((a, b) => (grand ? b - a : a - b));
  const t = (x: number) => `$${nb(x)}$`;
  return questionChoix(h, {
    type: "rel-comparer",
    enonce: `Parmi ces nombres, lequel est le plus ${grand ? "grand" : "petit"} ?`,
    bonne: t(tri[0]),
    fausses: tri.slice(1).map(t),
    indice: "Un nombre négatif est plus petit qu'un nombre positif. Entre deux négatifs, le plus grand est celui qui est le plus proche de zéro.",
    explication: `Rangés du plus petit au plus grand : $${[...liste].sort((a, b) => a - b).map(nb).join("<")}$.`,
  });
}

function relDistance(h: Hasard): Question {
  for (;;) {
    const a = entre(h, -12, 12);
    const b = entre(h, -12, 12);
    if (a === b || (a >= 0 && b >= 0 && vrai(h, 0.7))) continue;
    return questionNombre({
      type: "rel-distance",
      enonce: `Sur une droite graduée, quelle est la distance entre le point d'abscisse $${nb(a)}$ et le point d'abscisse $${nb(b)}$ ?`,
      v: Math.abs(a - b),
      indice: "La distance entre deux abscisses, c'est la plus grande moins la plus petite.",
      explication: `La distance est la plus grande abscisse moins la plus petite : $${nb(Math.max(a, b))}-(${nb(Math.min(a, b))})=${Math.abs(a - b)}$.`,
    });
  }
}

export const relatifs = monterChapitre("5eme", "relatifs-5e", "Nombres relatifs", "Additionner, soustraire, comparer, se repérer", [
  ["addition", "Additionner deux relatifs", "(-7)+(+3)", relAddition],
  ["soustraction", "Soustraire deux relatifs", "Soustraire, c'est ajouter l'opposé", relSoustraction],
  ["suite", "Suite d'additions", "-5+8-12+3", relSuite],
  ["comparer", "Comparer", "Le plus grand, le plus petit", relComparer],
  ["distance", "Distance sur une droite graduée", "Entre deux abscisses", relDistance],
  ["lire", "Lire des coordonnées", "Avec des nombres négatifs", (h) => questionLire(h, RELATIFS, "rel-lire")],
  ["placer", "Placer un point", "Clique sur le quadrillage", (h) => questionPlacer(h, RELATIFS, "rel-placer")],
]);

// ================================================================ Fractions

function fraSimplifier(h: Hasard): Question {
  for (;;) {
    const q = entre(h, 2, 9);
    const p = entre(h, 1, 12);
    if (pgcd(p, q) !== 1 || p === q) continue;
    const k = entre(h, 2, 9);
    return questionPaire({
      type: "fra-simplifier",
      enonce: `Simplifie au maximum la fraction $${frac(p * k, q * k)}$. Donne le numérateur puis le dénominateur.`,
      a: p,
      b: q,
      champs: ["numérateur", "dénominateur"],
      consigne: "Écris la fraction irréductible : le numérateur, puis le dénominateur.",
      indice: "Cherche un nombre qui divise à la fois le numérateur et le dénominateur, et recommence tant que c'est possible.",
      explication: `Le numérateur et le dénominateur sont divisibles par ${k} : $${frac(p * k, q * k)}=${frac(p, q)}$.`,
    });
  }
}

function fraSomme(h: Hasard): Question {
  for (;;) {
    const b = entre(h, 2, 6);
    const k = entre(h, 2, 4);
    const d = b * k;
    const a = entre(h, 1, b * 2);
    const c = entre(h, 1, d * 2 - 1);
    const moins = vrai(h, 0.4);
    const n = moins ? a * k - c : a * k + c;
    if (n <= 0) continue;
    const g = pgcd(n, d);
    return questionNombre({
      type: "fra-somme",
      enonce: `Calcule $${frac(a, b)}${moins ? "-" : "+"}${frac(c, d)}$.`,
      v: n / d,
      consigne: "Écris le résultat sous forme de fraction (comme 7/12) ou de nombre décimal.",
      indice: `Mets les deux fractions sur le même dénominateur : ${b} est un diviseur de ${d}.`,
      explication: `$${frac(a, b)}${moins ? "-" : "+"}${frac(c, d)}=${frac(a * k, d)}${moins ? "-" : "+"}${frac(c, d)}=${frac(n, d)}${g > 1 ? `=${frac(n / g, d / g)}` : ""}$.`,
    });
  }
}

function fraComparer(h: Hasard): Question {
  for (;;) {
    const b = entre(h, 2, 6);
    const k = entre(h, 2, 4);
    const d = b * k;
    const a = entre(h, 1, b * 2);
    const c = entre(h, 1, d * 2);
    if (c === a * k) continue;
    const grand = vrai(h);
    const x = a * k;
    const premierGagne = grand ? x > c : x < c;
    const f1 = `$${frac(a, b)}$`;
    const f2 = `$${frac(c, d)}$`;
    return questionChoix(h, {
      type: "fra-comparer",
      enonce: `Quelle est la ${grand ? "plus grande" : "plus petite"} de ces deux fractions : $${frac(a, b)}$ ou $${frac(c, d)}$ ?`,
      bonne: premierGagne ? f1 : f2,
      fausses: [premierGagne ? f2 : f1],
      indice: "Écris les deux fractions avec le même dénominateur, puis compare les numérateurs.",
      explication: `$${frac(a, b)}=${frac(x, d)}$ et on compare $${frac(x, d)}$ avec $${frac(c, d)}$ : ${x} ${x < c ? "<" : ">"} ${c}.`,
    });
  }
}

function fraProbleme(h: Hasard): Question {
  const b = parmi(h, [3, 4, 5, 6, 8]);
  const a = entre(h, 1, b - 1);
  const k = entre(h, 3, 12);
  const N = b * k;
  const prenom = parmi(h, PRENOMS);
  const thema = parmi(h, [
    { debut: `${prenom} a lu`, objet: "d'un livre de", unite: "pages", fin: "Combien de pages lui reste-t-il à lire ?" },
    { debut: `${prenom} a dépensé`, objet: "d'une somme de", unite: "euros", fin: "Combien d'euros lui reste-t-il ?" },
    { debut: `${prenom} a déjà parcouru`, objet: "d'un trajet de", unite: "kilomètres", fin: "Combien de kilomètres reste-t-il à parcourir ?" },
  ]);
  return questionNombre({
    type: "fra-probleme",
    enonce: `${thema.debut} les $${frac(a, b)}$ ${thema.objet} ${N} ${thema.unite}. ${thema.fin}`,
    v: (b - a) * k,
    indice: `Calcule d'abord la part déjà faite ($${frac(a, b)}$ de ${N}), puis soustrais-la du total. Ou bien calcule directement les $${frac(b - a, b)}$ de ${N}.`,
    explication: `${N} ÷ ${b} = ${k} ; la part faite vaut ${a} × ${k} = ${a * k} ; il reste ${N} − ${a * k} = ${(b - a) * k}.`,
  });
}

export const fractions = monterChapitre("5eme", "fractions-5e", "Fractions", "Simplifier, comparer, additionner, problèmes", [
  ["simplifier", "Simplifier une fraction", "Fraction irréductible", fraSimplifier],
  ["somme", "Additionner et soustraire", "Dénominateurs multiples l'un de l'autre", fraSomme],
  ["comparer", "Comparer deux fractions", "Même dénominateur", fraComparer],
  ["probleme", "Problèmes", "Parts de livre, de trajet, de somme", fraProbleme],
]);

// ================================================================ Calcul littéral

function litSubstituer(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const a = entre(h, 2, 9);
    const b = nonNul(h, -9, 9);
    const x = entre(h, 1, 9);
    const v = a * x + b;
    return questionNombre({
      type: "lit-substituer",
      enonce: `Calcule $${a}x${b < 0 ? "-" : "+"}${Math.abs(b)}$ pour $x=${x}$.`,
      v,
      indice: "Remplace x par sa valeur : « 3x » veut dire 3 × x.",
      explication: `$${a}\\times${x}${b < 0 ? "-" : "+"}${Math.abs(b)}=${a * x}${b < 0 ? "-" : "+"}${Math.abs(b)}=${v}$.`,
    });
  }
  if (forme === 1) {
    const a = entre(h, 2, 9);
    const b = entre(h, 1, 9);
    const x = entre(h, 1, 9);
    const v = a * (x + b);
    return questionNombre({
      type: "lit-substituer",
      enonce: `Calcule $${a}(x+${b})$ pour $x=${x}$.`,
      v,
      indice: "Calcule d'abord ce qu'il y a dans la parenthèse, puis multiplie.",
      explication: `$${a}\\times(${x}+${b})=${a}\\times${x + b}=${v}$.`,
    });
  }
  const a = entre(h, 2, 9);
  const b = entre(h, 2, 9);
  const x = entre(h, 1, 8);
  const y = entre(h, 1, 8);
  return questionNombre({
    type: "lit-substituer",
    enonce: `Calcule $${a}x+${b}y$ pour $x=${x}$ et $y=${y}$.`,
    v: a * x + b * y,
    indice: "Remplace chaque lettre par sa valeur, puis calcule en faisant d'abord les multiplications.",
    explication: `$${a}\\times${x}+${b}\\times${y}=${a * x}+${b * y}=${a * x + b * y}$.`,
  });
}

function litReduire(h: Hasard): Question {
  for (;;) {
    const t = [nonNul(h, -9, 9), nonNul(h, -9, 9), nonNul(h, -9, 9)];
    const total = t[0] + t[1] + t[2];
    if (total === 0) continue;
    const ecrit = t.map((c, i) => `${i === 0 ? (c < 0 ? "-" : "") : c < 0 ? "-" : "+"}${Math.abs(c) === 1 ? "" : Math.abs(c)}x`).join("");
    return questionNombre({
      type: "lit-reduire",
      enonce: `On réduit $${ecrit}$ en $\\ldots x$. Quel est le nombre devant $x$ ?`,
      v: total,
      champ: "coefficient de x",
      indice: "Additionne les nombres qui sont devant x (« x » seul vaut 1x).",
      explication: `$${t.map((c, i) => (i === 0 ? nb(c) : c < 0 ? `-${-c}` : `+${c}`)).join("")}=${nb(total)}$, donc $${ecrit}=${total === 1 ? "" : total === -1 ? "-" : nb(total)}x$.`,
    });
  }
}

function litFormule(h: Hasard): Question {
  const forme = entre(h, 0, 3);
  if (forme === 0) {
    const L = entre(h, 3, 20);
    const l = entre(h, 2, L - 1);
    return questionNombre({
      type: "lit-formule",
      enonce: `Le périmètre d'un rectangle de longueur $L$ et de largeur $\\ell$ est $P=2\\times(L+\\ell)$. Calcule $P$ pour $L=${L}$ cm et $\\ell=${l}$ cm.`,
      v: 2 * (L + l),
      unite: "cm",
      indice: "Calcule d'abord la parenthèse, puis multiplie par 2.",
      explication: `$P=2\\times(${L}+${l})=2\\times${L + l}=${2 * (L + l)}$ cm.`,
    });
  }
  if (forme === 1) {
    const b = entre(h, 2, 20);
    const ht = entre(h, 2, 12);
    const pair = (b * ht) % 2 === 0 ? [b, ht] : [b + 1, ht];
    return questionNombre({
      type: "lit-formule",
      enonce: `L'aire d'un triangle de base $b$ et de hauteur $h$ est $\\mathcal{A}=\\dfrac{b\\times h}{2}$. Calcule $\\mathcal{A}$ pour $b=${pair[0]}$ cm et $h=${pair[1]}$ cm.`,
      v: (pair[0] * pair[1]) / 2,
      unite: "cm²",
      indice: "Multiplie la base par la hauteur, puis divise par 2.",
      explication: `$\\mathcal{A}=\\dfrac{${pair[0]}\\times${pair[1]}}{2}=\\dfrac{${pair[0] * pair[1]}}{2}=${(pair[0] * pair[1]) / 2}$ cm².`,
    });
  }
  if (forme === 2) {
    const L = entre(h, 2, 12);
    const l = entre(h, 2, 9);
    const hh = entre(h, 2, 9);
    return questionNombre({
      type: "lit-formule",
      enonce: `Le volume d'un pavé droit est $V=L\\times\\ell\\times h$. Calcule $V$ pour $L=${L}$ cm, $\\ell=${l}$ cm et $h=${hh}$ cm.`,
      v: L * l * hh,
      unite: "cm³",
      indice: "Multiplie les trois dimensions.",
      explication: `$V=${L}\\times${l}\\times${hh}=${L * l * hh}$ cm³.`,
    });
  }
  const x = entre(h, 2, 12);
  const a = entre(h, 2, 9);
  return questionNombre({
    type: "lit-formule",
    enonce: `Un rectangle a pour longueur $(x+${a})$ cm et pour largeur $x$ cm. Calcule son périmètre pour $x=${x}$.`,
    v: 2 * (x + a + x),
    unite: "cm",
    indice: "Calcule la longueur et la largeur avec la valeur de x, puis utilise $P=2\\times(L+\\ell)$.",
    explication: `Longueur : ${x + a} cm, largeur : ${x} cm. $P=2\\times(${x + a}+${x})=${2 * (x + a + x)}$ cm.`,
  });
}

function litEgalite(h: Hasard): Question {
  const a = entre(h, 2, 9);
  const b = entre(h, 1, 9);
  const x = entre(h, 1, 9);
  const juste = vrai(h);
  const gauche = a * x + b;
  const c = juste ? gauche : gauche + parmi(h, [-3, -2, -1, 1, 2, 3]);
  return ouiNon(h, {
    type: "lit-egalite",
    enonce: `L'égalité $${a}x+${b}=${c}$ est-elle vraie pour $x=${x}$ ?`,
    oui: juste,
    indice: "Calcule le membre de gauche avec la valeur de x, puis compare-le au membre de droite.",
    explication: `Pour $x=${x}$ : $${a}\\times${x}+${b}=${gauche}$. ${juste ? `C'est bien ${c} : l'égalité est vraie.` : `${gauche} n'est pas égal à ${c} : l'égalité est fausse.`}`,
  });
}

export const litteral = monterChapitre("5eme", "litteral-5e", "Calcul littéral", "Remplacer, réduire, utiliser des formules", [
  ["substituer", "Calculer une expression", "Remplacer x par un nombre", litSubstituer],
  ["reduire", "Réduire une somme", "3x + 5x - 2x", litReduire],
  ["formule", "Utiliser une formule", "Périmètre, aire, volume", litFormule],
  ["egalite", "Tester une égalité", "Vraie ou fausse pour une valeur", litEgalite],
]);

// ================================================================ Proportionnalité

function propCoefficient(h: Hasard): Question {
  const a = entre(h, 2, 9);
  const k = parmi(h, [0.5, 1.5, 2, 2.5, 3, 4, 5]);
  const b = Math.round(a * k * 100) / 100;
  const x = entre(h, 2, 14);
  if (x === a) return propCoefficient(h);
  const v = Math.round(x * k * 100) / 100;
  return questionNombre({
    type: "prop-coefficient",
    enonce: `Dans un tableau de proportionnalité, ${dec(a)} correspond à ${dec(b)}. Quelle valeur correspond à ${x} ?`,
    v,
    indice: "Cherche par quel nombre on multiplie pour passer de la première ligne à la seconde (le coefficient), puis applique-le.",
    explication: `Le coefficient est $${dec(b)}\\div${a}=${dec(k)}$. Donc ${x} correspond à $${x}\\times${dec(k)}=${dec(v)}$.`,
  });
}

function propPourcentage(h: Hasard): Question {
  const p = parmi(h, [10, 20, 25, 50, 75]);
  const N = 20 * entre(h, 2, 30);
  return questionNombre({
    type: "prop-pourcentage",
    enonce: `Calcule ${p} % de ${N}.`,
    v: (p * N) / 100,
    indice: `${p} % de ${N}, c'est $\\dfrac{${p}}{100}\\times${N}$. Tu peux aussi raisonner : 10 % = diviser par 10, 50 % = diviser par 2, 25 % = diviser par 4.`,
    explication: `$\\dfrac{${p}}{100}\\times${N}=${dec((p * N) / 100)}$.`,
  });
}

function propSolde(h: Hasard): Question {
  const p = parmi(h, [10, 20, 25, 30, 50]);
  const prix = 20 * entre(h, 2, 15);
  const reduction = (p * prix) / 100;
  const objet = parmi(h, ["Un sac", "Une paire de baskets", "Un jeu vidéo", "Un blouson", "Une lampe"]);
  return questionNombre({
    type: "prop-solde",
    enonce: `${objet} coûte ${prix} €. Pendant les soldes, il bénéficie d'une réduction de ${p} %. Quel est son nouveau prix, en euros ?`,
    v: prix - reduction,
    unite: "euros",
    indice: "Calcule d'abord le montant de la réduction, puis retire-le du prix de départ.",
    explication: `Réduction : $${prix}\\times\\dfrac{${p}}{100}=${dec(reduction)}$ €. Nouveau prix : $${prix}-${dec(reduction)}=${dec(prix - reduction)}$ €.`,
  });
}

function propEchelle(h: Hasard): Question {
  const km = parmi(h, [2, 5, 10, 20, 25, 50]);
  const carte = entre(h, 2, 12);
  if (vrai(h)) {
    return questionNombre({
      type: "prop-echelle",
      enonce: `Sur une carte, 1 cm représente ${km} km dans la réalité. Deux villes sont distantes de ${carte} cm sur la carte. Quelle est la distance réelle, en kilomètres ?`,
      v: carte * km,
      unite: "km",
      indice: "La carte et la réalité sont proportionnelles : multiplie par le nombre de kilomètres que représente 1 cm.",
      explication: `$${carte}\\times${km}=${carte * km}$ km.`,
    });
  }
  return questionNombre({
    type: "prop-echelle",
    enonce: `Sur une carte, 1 cm représente ${km} km dans la réalité. Deux villes sont distantes de ${carte * km} km. Quelle est leur distance sur la carte, en centimètres ?`,
    v: carte,
    unite: "cm",
    indice: "Combien de fois 1 cm (soit " + km + " km) rentre-t-il dans la distance réelle ?",
    explication: `$${carte * km}\\div${km}=${carte}$ cm.`,
  });
}

function propVitesse(h: Hasard): Question {
  const v = parmi(h, [30, 40, 45, 60, 80, 90, 100, 120]);
  const t = parmi(h, [0.5, 1, 1.5, 2, 2.5, 3, 4]);
  const d = v * t;
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    return questionNombre({
      type: "prop-vitesse",
      enonce: `Une voiture roule à ${v} km/h (vitesse constante) pendant ${dec(t)} h. Quelle distance parcourt-elle, en kilomètres ?`,
      v: d,
      unite: "km",
      indice: "À vitesse constante, la distance est proportionnelle à la durée : $d=v\\times t$.",
      explication: `$${v}\\times${dec(t)}=${dec(d)}$ km.`,
    });
  }
  if (forme === 1) {
    return questionNombre({
      type: "prop-vitesse",
      enonce: `Un cycliste parcourt ${dec(d)} km en ${dec(t)} h à vitesse constante. Quelle est sa vitesse, en km/h ?`,
      v,
      unite: "km/h",
      indice: "La vitesse est la distance parcourue en 1 heure : $v=d\\div t$.",
      explication: `$${dec(d)}\\div${dec(t)}=${v}$ km/h.`,
    });
  }
  return questionNombre({
    type: "prop-vitesse",
    enonce: `Un train roule à ${v} km/h (vitesse constante) et parcourt ${dec(d)} km. Combien d'heures dure le trajet ?`,
    v: t,
    unite: "h",
    indice: "$t=d\\div v$.",
    explication: `$${dec(d)}\\div${v}=${dec(t)}$ h.`,
  });
}

function propRecette(h: Hasard): Question {
  const pers = parmi(h, [2, 4, 5, 6, 8]);
  const par1 = entre(h, 15, 80);
  const total = par1 * pers;
  const autre = pers === 2 ? entre(h, 3, 10) : entre(h, 2, 12);
  if (autre === pers) return propRecette(h);
  const ing = parmi(h, ["de farine", "de sucre", "de riz", "de beurre", "de chocolat"]);
  return questionNombre({
    type: "prop-recette",
    enonce: `Pour une recette pour ${pers} personnes, il faut ${total} g ${ing}. Quelle quantité faut-il pour ${autre} personnes, en grammes ?`,
    v: par1 * autre,
    unite: "g",
    indice: "Calcule d'abord la quantité pour une personne, puis multiplie.",
    explication: `Pour 1 personne : $${total}\\div${pers}=${par1}$ g. Pour ${autre} personnes : $${par1}\\times${autre}=${par1 * autre}$ g.`,
  });
}

export const proportionnalite = monterChapitre("5eme", "proportionnalite-5e", "Proportionnalité", "Coefficient, pourcentages, échelles, vitesse", [
  ["coefficient", "Tableau de proportionnalité", "Trouver une valeur avec le coefficient", propCoefficient],
  ["recette", "Recettes et prix", "Passer par l'unité", propRecette],
  ["pourcentage", "Calculer un pourcentage", "25 % de 80", propPourcentage],
  ["solde", "Solde et réduction", "Le nouveau prix", propSolde],
  ["echelle", "Échelle d'une carte", "De la carte à la réalité", propEchelle],
  ["vitesse", "Vitesse, distance, durée", "À vitesse constante", propVitesse],
]);

// ================================================================ Géométrie

function geoAngles(h: Hasard): Question {
  const forme = entre(h, 0, 3);
  if (forme === 0) {
    const a = entre(h, 20, 90);
    const b = entre(h, 20, 150 - a);
    return questionNombre({
      type: "geo-angles",
      enonce: `Dans un triangle, deux angles mesurent $${a}^\\circ$ et $${b}^\\circ$. Combien mesure le troisième angle, en degrés ?`,
      v: 180 - a - b,
      unite: "°",
      indice: "La somme des angles d'un triangle est 180°.",
      explication: `$180-${a}-${b}=${180 - a - b}$.`,
    });
  }
  if (forme === 1) {
    const s = 2 * entre(h, 10, 80);
    return questionNombre({
      type: "geo-angles",
      enonce: `Un triangle isocèle a un angle au sommet principal de $${s}^\\circ$. Combien mesure chacun des deux angles à la base, en degrés ?`,
      v: (180 - s) / 2,
      unite: "°",
      indice: "Les deux angles à la base d'un triangle isocèle sont égaux, et la somme des trois angles vaut 180°.",
      explication: `$(180-${s})\\div2=${180 - s}\\div2=${(180 - s) / 2}$.`,
    });
  }
  if (forme === 2) {
    const a = entre(h, 15, 75);
    return questionNombre({
      type: "geo-angles",
      enonce: `Un triangle est rectangle et l'un de ses angles aigus mesure $${a}^\\circ$. Combien mesure l'autre angle aigu, en degrés ?`,
      v: 90 - a,
      unite: "°",
      indice: "Dans un triangle rectangle, il y a un angle de 90° ; les deux autres font ensemble 90°.",
      explication: `$180-90-${a}=${90 - a}$.`,
    });
  }
  const a = entre(h, 40, 140);
  const consecutif = vrai(h);
  return questionNombre({
    type: "geo-angles",
    enonce: consecutif
      ? `Dans un parallélogramme, un angle mesure $${a}^\\circ$. Combien mesure un angle consécutif (voisin) de celui-ci, en degrés ?`
      : `Dans un parallélogramme, un angle mesure $${a}^\\circ$. Combien mesure l'angle opposé, en degrés ?`,
    v: consecutif ? 180 - a : a,
    unite: "°",
    indice: consecutif ? "Dans un parallélogramme, deux angles consécutifs sont supplémentaires : leur somme est 180°." : "Dans un parallélogramme, les angles opposés ont la même mesure.",
    explication: consecutif ? `$180-${a}=${180 - a}$.` : `Les angles opposés d'un parallélogramme sont égaux : ${a}°.`,
  });
}

function geoAire(h: Hasard): Question {
  const forme = entre(h, 0, 3);
  if (forme === 0) {
    const b = entre(h, 3, 20);
    const ht = entre(h, 2, 12);
    const bb = (b * ht) % 2 === 0 ? b : b + 1;
    return questionNombre({
      type: "geo-aire",
      enonce: `Calcule l'aire d'un triangle de base ${bb} cm et de hauteur ${ht} cm.`,
      v: (bb * ht) / 2,
      unite: "cm²",
      indice: "Aire d'un triangle : base × hauteur ÷ 2.",
      explication: `$${bb}\\times${ht}\\div2=${(bb * ht) / 2}$ cm².`,
    });
  }
  if (forme === 1) {
    const b = entre(h, 3, 20);
    const ht = entre(h, 2, 12);
    return questionNombre({
      type: "geo-aire",
      enonce: `Calcule l'aire d'un parallélogramme de base ${b} cm et de hauteur ${ht} cm.`,
      v: b * ht,
      unite: "cm²",
      indice: "Aire d'un parallélogramme : base × hauteur (la hauteur est perpendiculaire à la base, ce n'est pas le côté penché).",
      explication: `$${b}\\times${ht}=${b * ht}$ cm².`,
    });
  }
  const r = entre(h, 2, 12);
  if (forme === 2) {
    return questionNombre({
      type: "geo-aire",
      enonce: `Un disque a pour rayon ${r} cm. Son aire est égale à $\\ldots\\times\\pi$ cm². Quel est le nombre devant $\\pi$ ?`,
      v: r * r,
      champ: "nombre devant π",
      indice: "Aire d'un disque : $\\pi\\times r\\times r$.",
      explication: `$\\pi\\times${r}\\times${r}=${r * r}\\pi$ cm².`,
    });
  }
  return questionNombre({
    type: "geo-aire",
    enonce: `Un cercle a pour rayon ${r} cm. Son périmètre est égal à $\\ldots\\times\\pi$ cm. Quel est le nombre devant $\\pi$ ?`,
    v: 2 * r,
    champ: "nombre devant π",
    indice: "Périmètre d'un cercle : $2\\times\\pi\\times r$.",
    explication: `$2\\times\\pi\\times${r}=${2 * r}\\pi$ cm.`,
  });
}

function geoVolume(h: Hasard): Question {
  const forme = entre(h, 0, 2);
  if (forme === 0) {
    const L = entre(h, 2, 12);
    const l = entre(h, 2, 9);
    const ht = entre(h, 2, 9);
    return questionNombre({
      type: "geo-volume",
      enonce: `Calcule le volume d'un pavé droit de ${L} cm de long, ${l} cm de large et ${ht} cm de haut.`,
      v: L * l * ht,
      unite: "cm³",
      indice: "Volume d'un pavé droit : longueur × largeur × hauteur.",
      explication: `$${L}\\times${l}\\times${ht}=${L * l * ht}$ cm³.`,
    });
  }
  if (forme === 1) {
    const b = entre(h, 3, 10);
    const hb = 2 * entre(h, 2, 6);
    const H = entre(h, 3, 12);
    const base = (b * hb) / 2;
    return questionNombre({
      type: "geo-volume",
      enonce: `Un prisme droit a pour base un triangle de base ${b} cm et de hauteur ${hb} cm. La hauteur du prisme est ${H} cm. Calcule son volume.`,
      v: base * H,
      unite: "cm³",
      indice: "Volume d'un prisme droit : aire de la base × hauteur du prisme. Commence par l'aire du triangle de base.",
      explication: `Aire de la base : $${b}\\times${hb}\\div2=${base}$ cm². Volume : $${base}\\times${H}=${base * H}$ cm³.`,
    });
  }
  const r = entre(h, 2, 8);
  const H = entre(h, 2, 12);
  return questionNombre({
    type: "geo-volume",
    enonce: `Un cylindre a pour rayon ${r} cm et pour hauteur ${H} cm. Son volume est $\\ldots\\times\\pi$ cm³. Quel est le nombre devant $\\pi$ ?`,
    v: r * r * H,
    champ: "nombre devant π",
    indice: "Volume d'un cylindre : aire du disque de base × hauteur, soit $\\pi\\times r\\times r\\times h$.",
    explication: `$\\pi\\times${r}\\times${r}\\times${H}=${r * r * H}\\pi$ cm³.`,
  });
}

function geoSymetrie(h: Hasard): Question {
  const x = entre(h, -6, 6);
  const y = entre(h, -6, 6);
  const origine = vrai(h, 0.4);
  const cx = origine ? 0 : entre(h, -4, 4);
  const cy = origine ? 0 : entre(h, -4, 4);
  const rx = 2 * cx - x;
  const ry = 2 * cy - y;
  if (rx === x && ry === y) return geoSymetrie(h);
  return questionPaire({
    type: "geo-symetrie",
    enonce: origine
      ? `Quelles sont les coordonnées du symétrique du point $A(${nb(x)}\\,;\\,${nb(y)})$ par rapport à l'origine $O$ ?`
      : `Quelles sont les coordonnées du symétrique du point $A(${nb(x)}\\,;\\,${nb(y)})$ par rapport au point $I(${nb(cx)}\\,;\\,${nb(cy)})$ ?`,
    a: rx,
    b: ry,
    champs: ["abscisse", "ordonnée"],
    consigne: "Écris l'abscisse puis l'ordonnée. Utilise le bouton ± pour un nombre négatif.",
    indice: origine
      ? "Une symétrie centrale de centre O change chaque coordonnée en son opposé."
      : "Le centre I est le milieu de [AA'] : chaque coordonnée de I est la moyenne de celles de A et de A'. Donc $x_{A'}=2x_I-x_A$.",
    explication: origine
      ? `Les opposés de ${nb(x)} et ${nb(y)} sont ${nb(rx)} et ${nb(ry)} : $A'(${nb(rx)}\\,;\\,${nb(ry)})$.`
      : `$x_{A'}=2\\times${par(cx)}-${par(x)}=${nb(rx)}$ et $y_{A'}=2\\times${par(cy)}-${par(y)}=${nb(ry)}$ : $A'(${nb(rx)}\\,;\\,${nb(ry)})$.`,
  });
}

export const geometrie = monterChapitre("5eme", "geometrie-5e", "Angles, aires et volumes", "Triangles, parallélogrammes, disques, prismes, symétrie centrale", [
  ["angles", "Calculer un angle", "Triangle, isocèle, parallélogramme", geoAngles],
  ["aire", "Aires et périmètres", "Triangle, parallélogramme, disque", geoAire],
  ["volume", "Volumes", "Pavé, prisme, cylindre", geoVolume],
  ["symetrie", "Symétrie centrale", "Coordonnées du symétrique", geoSymetrie],
]);

// ================================================================ Statistiques et probabilités

function statMoyenne(h: Hasard): Question {
  for (;;) {
    const n = entre(h, 4, 6);
    const valeurs: number[] = [];
    for (let i = 0; i < n - 1; i++) valeurs.push(entre(h, 4, 18));
    const somme = valeurs.reduce((s, x) => s + x, 0);
    const moy = entre(h, 8, 14);
    const dernier = moy * n - somme;
    if (dernier < 2 || dernier > 20) continue;
    valeurs.push(dernier);
    const notes = valeurs;
    return questionNombre({
      type: "stat-moyenne",
      enonce: `Voici les notes obtenues en mathématiques : ${notes.join(" ; ")}. Quelle est la moyenne de ces notes ?`,
      v: moy,
      indice: "Additionne toutes les notes, puis divise par le nombre de notes.",
      explication: `$(${notes.join("+")})\\div${n}=${moy * n}\\div${n}=${moy}$.`,
    });
  }
}

function statFrequence(h: Hasard): Question {
  const N = parmi(h, [10, 20, 25, 40, 50, 100, 200]);
  const k = entre(h, 1, N - 1);
  const v = (100 * k) / N;
  const prenom = parmi(h, ["Une classe", "Un club", "Un collège"]);
  return questionNombre({
    type: "stat-frequence",
    enonce: `${prenom} compte ${N} personnes, dont ${k} pratiquent un sport en équipe. Quel pourcentage cela représente-t-il ?`,
    v,
    unite: "%",
    indice: "La fréquence est le nombre de personnes concernées divisé par l'effectif total ; on la multiplie par 100 pour avoir un pourcentage.",
    explication: `$\\dfrac{${k}}{${N}}\\times100=${dec(v)}$ %.`,
  });
}

function statProba(h: Hasard): Question {
  const r = entre(h, 1, 8);
  const b = entre(h, 1, 8);
  const v = entre(h, 1, 8);
  const total = r + b + v;
  const [nom, n] = parmi(h, [["rouge", r], ["bleue", b], ["verte", v]] as [string, number][]);
  return questionNombre({
    type: "stat-proba",
    enonce: `Un sac contient ${r} boules rouges, ${b} boules bleues et ${v} boules vertes, indiscernables au toucher. On tire une boule au hasard. Quelle est la probabilité d'obtenir une boule ${nom} ?`,
    v: n / total,
    consigne: "Écris une fraction (comme 3/10) ou un nombre décimal.",
    indice: "Probabilité = nombre de cas favorables ÷ nombre de cas possibles.",
    explication: `Il y a ${n} boule${n > 1 ? "s" : ""} ${nom}${n > 1 ? "s" : ""} sur ${total} : $P=${frac(n, total)}$.`,
  });
}

function statContraire(h: Hasard): Question {
  const p = parmi(h, [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.6, 0.65, 0.7, 0.8]);
  const evt = parmi(h, ["il pleut demain", "un client choisit une glace à la vanille", "un élève est absent un jour donné", "un tir est réussi"]);
  return questionNombre({
    type: "stat-contraire",
    enonce: `La probabilité de l'événement « ${evt} » est ${dec(p)}. Quelle est la probabilité que cet événement ne se produise pas ?`,
    v: Math.round((1 - p) * 100) / 100,
    consigne: "Écris un nombre décimal ou une fraction.",
    indice: "La somme de la probabilité d'un événement et de celle de son contraire vaut 1.",
    explication: `$1-${dec(p)}=${dec(Math.round((1 - p) * 100) / 100)}$.`,
  });
}

export const statsProbas = monterChapitre("5eme", "stats-proba-5e", "Statistiques et probabilités", "Moyenne, fréquence, probabilité", [
  ["moyenne", "Calculer une moyenne", "Notes et relevés", statMoyenne],
  ["frequence", "Fréquence en pourcentage", "Effectif et total", statFrequence],
  ["proba", "Probabilité simple", "Cas favorables sur cas possibles", statProba],
  ["contraire", "Événement contraire", "1 moins la probabilité", statContraire],
]);

export const CHAPITRES_5EME: Chapitre[] = [relatifs, fractions, litteral, proportionnalite, geometrie, statsProbas];
