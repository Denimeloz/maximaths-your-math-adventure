// Exercices interactifs de 5ème : relatifs, fractions, calcul littéral, proportionnalité, géométrie, statistiques et probabilités.
// Les énoncés sont écrits pour ce site ; chaque réponse est calculée par le code.
import { dec, entre, frac, nb, pgcd, par, parmi, questionChoix, questionNombre, questionPaire, vrai, type Chapitre, type Dessin, type Hasard, type Question } from "./commun.ts";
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

const rad = (d: number) => (d * Math.PI) / 180;

/** Triangle ABC dessiné à l'échelle : les angles en A et en B sont donnés, l'angle en C est cherché. */
function dessinTriangleAngles(a: number, b: number): Dessin {
  const AB = 6;
  const AC = (AB * Math.sin(rad(b))) / Math.sin(rad(a + b));
  const A: [number, number] = [0, 0];
  const B: [number, number] = [AB, 0];
  const C: [number, number] = [AC * Math.cos(rad(a)), AC * Math.sin(rad(a))];
  return {
    genre: "dessin",
    points: [{ nom: "A", x: A[0], y: A[1], place: "bg" }, { nom: "B", x: B[0], y: B[1], place: "bd" }, { nom: "C", x: C[0], y: C[1], place: "haut" }],
    segments: [{ de: A, vers: B }, { de: A, vers: C }, { de: B, vers: C }],
    arcsAngle: [
      { sommet: A, a: B, b: C, label: `${a}°` },
      { sommet: B, a: A, b: C, label: `${b}°` },
      { sommet: C, a: A, b: B, label: "?" },
    ],
  };
}

/** Triangle SBC isocèle en S, dessiné à l'échelle : l'angle en S est donné, les angles à la base sont cherchés. */
function dessinIsocele(s: number): Dessin {
  const base = (180 - s) / 2;
  const S: [number, number] = [0, 3 * Math.tan(rad(base))];
  const B: [number, number] = [-3, 0];
  const C: [number, number] = [3, 0];
  return {
    genre: "dessin",
    points: [{ nom: "S", x: S[0], y: S[1], place: "haut" }, { nom: "B", x: B[0], y: B[1], place: "bg" }, { nom: "C", x: C[0], y: C[1], place: "bd" }],
    segments: [{ de: S, vers: B }, { de: S, vers: C }, { de: B, vers: C }],
    arcsAngle: [
      { sommet: S, a: B, b: C, label: `${s}°` },
      { sommet: B, a: C, b: S, label: "?" },
      { sommet: C, a: B, b: S, label: "?" },
    ],
  };
}

/** Triangle ABC rectangle en A, dessiné à l'échelle : l'angle en B est donné, l'angle en C est cherché. */
function dessinTriangleRectangleAngle(a: number): Dessin {
  const L = 6;
  const A: [number, number] = [0, 0];
  const B: [number, number] = [L * Math.cos(rad(a)), 0];
  const C: [number, number] = [0, L * Math.sin(rad(a))];
  return {
    genre: "dessin",
    points: [{ nom: "A", x: A[0], y: A[1], place: "bg" }, { nom: "B", x: B[0], y: B[1], place: "bd" }, { nom: "C", x: C[0], y: C[1], place: "hg" }],
    segments: [{ de: A, vers: B }, { de: A, vers: C }, { de: B, vers: C }],
    angles: [{ sommet: A, a: B, b: C }],
    arcsAngle: [
      { sommet: B, a: A, b: C, label: `${a}°` },
      { sommet: C, a: A, b: B, label: "?" },
    ],
  };
}

/** Parallélogramme ABCD dessiné à l'échelle : l'angle en A est donné, l'angle en B (consécutif) ou en C (opposé) est cherché. */
function dessinParallelogrammeAngle(a: number, consecutif: boolean): Dessin {
  const A: [number, number] = [0, 0];
  const B: [number, number] = [4, 0];
  const D: [number, number] = [2.6 * Math.cos(rad(a)), 2.6 * Math.sin(rad(a))];
  const C: [number, number] = [B[0] + D[0], B[1] + D[1]];
  return {
    genre: "dessin",
    points: [{ nom: "A", x: A[0], y: A[1], place: "bg" }, { nom: "B", x: B[0], y: B[1], place: "bd" }, { nom: "C", x: C[0], y: C[1], place: "hd" }, { nom: "D", x: D[0], y: D[1], place: "hg" }],
    segments: [{ de: A, vers: B }, { de: B, vers: C }, { de: C, vers: D }, { de: D, vers: A }],
    arcsAngle: [
      { sommet: A, a: B, b: D, label: `${a}°` },
      consecutif ? { sommet: B, a: A, b: C, label: "?" } : { sommet: C, a: B, b: D, label: "?" },
    ],
  };
}

function geoAngles(h: Hasard): Question {
  const forme = entre(h, 0, 3);
  if (forme === 0) {
    const a = entre(h, 25, 90);
    const b = entre(h, 25, 150 - a);
    return questionNombre({
      type: "geo-angles",
      enonce: `Dans le triangle $ABC$, l'angle en $A$ mesure $${a}^\\circ$ et l'angle en $B$ mesure $${b}^\\circ$. Combien mesure l'angle en $C$, en degrés ?`,
      v: 180 - a - b,
      unite: "°",
      schema: dessinTriangleAngles(a, b),
      indice: "La somme des angles d'un triangle est 180°.",
      explication: `$180-${a}-${b}=${180 - a - b}$.`,
    });
  }
  if (forme === 1) {
    const s = 2 * entre(h, 20, 70);
    return questionNombre({
      type: "geo-angles",
      enonce: `Le triangle $SBC$ est isocèle en $S$ et l'angle en $S$ mesure $${s}^\\circ$. Combien mesure chacun des deux angles à la base, en degrés ?`,
      v: (180 - s) / 2,
      unite: "°",
      schema: dessinIsocele(s),
      indice: "Les deux angles à la base d'un triangle isocèle sont égaux, et la somme des trois angles vaut 180°.",
      explication: `$(180-${s})\\div2=${180 - s}\\div2=${(180 - s) / 2}$.`,
    });
  }
  if (forme === 2) {
    const a = entre(h, 20, 70);
    return questionNombre({
      type: "geo-angles",
      enonce: `Le triangle $ABC$ est rectangle en $A$ et l'angle en $B$ mesure $${a}^\\circ$. Combien mesure l'angle en $C$, en degrés ?`,
      v: 90 - a,
      unite: "°",
      schema: dessinTriangleRectangleAngle(a),
      indice: "Dans un triangle rectangle, il y a un angle de 90° ; les deux autres font ensemble 90°.",
      explication: `$180-90-${a}=${90 - a}$.`,
    });
  }
  const a = entre(h, 40, 140);
  const consecutif = vrai(h);
  return questionNombre({
    type: "geo-angles",
    enonce: consecutif
      ? `Dans le parallélogramme $ABCD$, l'angle en $A$ mesure $${a}^\\circ$. Combien mesure l'angle en $B$ (un angle consécutif), en degrés ?`
      : `Dans le parallélogramme $ABCD$, l'angle en $A$ mesure $${a}^\\circ$. Combien mesure l'angle en $C$ (l'angle opposé), en degrés ?`,
    v: consecutif ? 180 - a : a,
    unite: "°",
    schema: dessinParallelogrammeAngle(a, consecutif),
    indice: consecutif ? "Dans un parallélogramme, deux angles consécutifs sont supplémentaires : leur somme est 180°." : "Dans un parallélogramme, les angles opposés ont la même mesure.",
    explication: consecutif ? `$180-${a}=${180 - a}$.` : `Les angles opposés d'un parallélogramme sont égaux : ${a}°.`,
  });
}

/** Triangle de base b et de hauteur ht, la hauteur en pointillés avec son angle droit. */
function dessinTriangleHauteur(b: number, ht: number): Dessin {
  const p = Math.round(b * 0.35 * 10) / 10;
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [0, 0], vers: [b, 0], label: `${b} cm` },
      { de: [0, 0], vers: [p, ht] },
      { de: [b, 0], vers: [p, ht] },
      { de: [p, ht], vers: [p, 0], pointille: true, label: `${ht} cm`, couleur: "orange" },
    ],
    angles: [{ sommet: [p, 0], a: [b, 0], b: [p, ht] }],
  };
}

/** Parallélogramme de base b et de hauteur ht, la hauteur en pointillés avec son angle droit. */
function dessinParallelogrammeHauteur(b: number, ht: number): Dessin {
  const s = Math.min(Math.round(b * 0.3 * 10) / 10, 3);
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [0, 0], vers: [b, 0], label: `${b} cm` },
      { de: [b, 0], vers: [b + s, ht] },
      { de: [b + s, ht], vers: [s, ht] },
      { de: [s, ht], vers: [0, 0] },
      { de: [s, ht], vers: [s, 0], pointille: true, label: `${ht} cm`, couleur: "orange" },
    ],
    angles: [{ sommet: [s, 0], a: [b, 0], b: [s, ht] }],
  };
}

/** Cercle de centre O avec un rayon marqué. */
export function dessinDisque(r: number): Dessin {
  return {
    genre: "dessin",
    points: [{ nom: "O", x: 0, y: 0, place: "hg" }],
    segments: [{ de: [0, 0], vers: [r, 0], label: `${r} cm`, couleur: "orange", cote: 1 }],
    cercles: [{ cx: 0, cy: 0, r }],
  };
}

function geoAire(h: Hasard): Question {
  const forme = entre(h, 0, 3);
  if (forme === 0) {
    const b = entre(h, 3, 20);
    const ht = entre(h, 2, 12);
    const bb = (b * ht) % 2 === 0 ? b : b + 1;
    return questionNombre({
      type: "geo-aire",
      enonce: `Calcule l'aire du triangle de base ${bb} cm et de hauteur ${ht} cm.`,
      v: (bb * ht) / 2,
      unite: "cm²",
      schema: dessinTriangleHauteur(bb, ht),
      indice: "Aire d'un triangle : base × hauteur ÷ 2.",
      explication: `$${bb}\\times${ht}\\div2=${(bb * ht) / 2}$ cm².`,
    });
  }
  if (forme === 1) {
    const b = entre(h, 3, 20);
    const ht = entre(h, 2, 12);
    return questionNombre({
      type: "geo-aire",
      enonce: `Calcule l'aire du parallélogramme de base ${b} cm et de hauteur ${ht} cm.`,
      v: b * ht,
      unite: "cm²",
      schema: dessinParallelogrammeHauteur(b, ht),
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
      schema: dessinDisque(r),
      indice: "Aire d'un disque : $\\pi\\times r\\times r$.",
      explication: `$\\pi\\times${r}\\times${r}=${r * r}\\pi$ cm².`,
    });
  }
  return questionNombre({
    type: "geo-aire",
    enonce: `Un cercle a pour rayon ${r} cm. Son périmètre est égal à $\\ldots\\times\\pi$ cm. Quel est le nombre devant $\\pi$ ?`,
    v: 2 * r,
    champ: "nombre devant π",
    schema: dessinDisque(r),
    indice: "Périmètre d'un cercle : $2\\times\\pi\\times r$.",
    explication: `$2\\times\\pi\\times${r}=${2 * r}\\pi$ cm.`,
  });
}

/** Pavé droit en perspective cavalière : trois arêtes cotées, les arêtes cachées en pointillés. */
function dessinPave(L: number, l: number, ht: number): Dessin {
  const dx = Math.round(l * 0.35 * 10) / 10;
  const dy = dx;
  const A: [number, number] = [0, 0];
  const B: [number, number] = [L, 0];
  const C: [number, number] = [L, ht];
  const D: [number, number] = [0, ht];
  const dec2 = (p: [number, number]): [number, number] => [p[0] + dx, p[1] + dy];
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: A, vers: B, label: `${L} cm` },
      { de: B, vers: C },
      { de: C, vers: D },
      { de: D, vers: A, label: `${ht} cm`, cote: -1 },
      { de: B, vers: dec2(B), label: `${l} cm` },
      { de: C, vers: dec2(C) },
      { de: D, vers: dec2(D) },
      { de: dec2(C), vers: dec2(D) },
      { de: dec2(B), vers: dec2(C) },
      { de: A, vers: dec2(A), pointille: true },
      { de: dec2(A), vers: dec2(B), pointille: true },
      { de: dec2(A), vers: dec2(D), pointille: true },
    ],
  };
}

/** Prisme droit à base triangulaire en perspective cavalière : base, hauteur du triangle et hauteur du prisme cotées. */
function dessinPrisme(b: number, hb: number, H: number): Dessin {
  const p = Math.round(b * 0.3 * 10) / 10;
  const dx = Math.round(H * 0.3 * 10) / 10;
  const dy = dx;
  const P0: [number, number] = [0, 0];
  const P1: [number, number] = [b, 0];
  const P2: [number, number] = [p, hb];
  const dec2 = (q: [number, number]): [number, number] => [q[0] + dx, q[1] + dy];
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: P0, vers: P1, label: `${b} cm` },
      { de: P1, vers: P2 },
      { de: P2, vers: P0 },
      { de: P2, vers: [p, 0], pointille: true, label: `${hb} cm`, couleur: "orange" },
      { de: P1, vers: dec2(P1), label: `${H} cm`, couleur: "bleu" },
      { de: P2, vers: dec2(P2) },
      { de: dec2(P1), vers: dec2(P2) },
      { de: P0, vers: dec2(P0), pointille: true },
      { de: dec2(P0), vers: dec2(P1), pointille: true },
      { de: dec2(P0), vers: dec2(P2), pointille: true },
    ],
    angles: [{ sommet: [p, 0], a: P1, b: P2 }],
  };
}

/** Cylindre : deux ellipses (la moitié arrière du bas en pointillés), le rayon et la hauteur cotés. */
export function dessinCylindre(r: number, ht: number): Dessin {
  const ry = Math.round(r * 0.35 * 100) / 100;
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [-r, 0], vers: [-r, ht] },
      { de: [r, 0], vers: [r, ht] },
      { de: [0, ht], vers: [r, ht], label: `${r} cm`, couleur: "orange", cote: 1 },
      { de: [0, 0], vers: [0, ht], pointille: true, label: `${ht} cm`, couleur: "bleu", cote: 1 },
    ],
    ellipses: [{ cx: 0, cy: ht, rx: r, ry }, { cx: 0, cy: 0, rx: r, ry, fond: true }],
  };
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
      schema: dessinPave(L, l, ht),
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
      schema: dessinPrisme(b, hb, H),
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
    schema: dessinCylindre(r, H),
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
  const figure = {
    xmin: Math.min(x, cx, 0) - 2,
    xmax: Math.max(x, cx, 0) + 2,
    ymin: Math.min(y, cy, 0) - 2,
    ymax: Math.max(y, cy, 0) + 2,
    repere: true,
    points: [{ nom: "A", x, y }, ...(origine ? [] : [{ nom: "I", x: cx, y: cy }])],
    vecteurs: [],
  };
  const question = questionPaire({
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
  return { ...question, figure };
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
