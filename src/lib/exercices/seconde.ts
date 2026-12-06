// Exercices interactifs de seconde : fonctions, évolutions, droites, équations et inéquations, statistiques et probabilités, arithmétique.
// (Les vecteurs sont dans vecteurs.ts.) Toutes les réponses sont calculées par le code.
import {
  affine,
  arrondi,
  dec,
  entre,
  melanger,
  nb,
  par,
  parmi,
  pgcd,
  polynome,
  questionChoix,
  questionNombre,
  questionPaire,
  vrai,
  type Chapitre,
  type Hasard,
  type Question,
} from "./commun.ts";

const MELANGE = { id: "melange", titre: "Série mixte", description: "Un peu de tout : cinq questions de types différents." };

function nonNul(h: Hasard, min: number, max: number) {
  for (;;) {
    const v = entre(h, min, max);
    if (v !== 0) return v;
  }
}

/** Un arrondi « sûr » : on évite les nombres dont l'arrondi dépend d'un cas limite (…x5). */
const arrondiSur = (v: number, n = 1) => Math.abs(v * 10 ** n - Math.floor(v * 10 ** n) - 0.5) > 0.03;

// ================================================================ Fonctions

/** Une courbe lisse à un seul sommet : on connaît ses valeurs en x = -4, -3, ..., 4. */
function courbeUnimodale(h: Hasard, maximum: boolean) {
  for (;;) {
    const p = entre(h, 2, 6); // indice du sommet : x = p - 4
    const gauche = Array.from({ length: p }, () => entre(h, 1, 2));
    const droite = Array.from({ length: 8 - p }, () => entre(h, 1, 2));
    const L = gauche.reduce((s, v) => s + v, 0);
    const R = droite.reduce((s, v) => s + v, 0);
    const profondeur = Math.max(L, R);
    if (profondeur > 9) continue;
    const sommet = entre(h, profondeur - 5, 5);
    const ys: number[] = new Array(9);
    ys[p] = sommet;
    for (let i = p - 1, c = 0; i >= 0; i--) {
      c += gauche[p - 1 - i];
      ys[i] = sommet - c;
    }
    for (let i = p + 1, c = 0; i <= 8; i++) {
      c += droite[i - p - 1];
      ys[i] = sommet - c;
    }
    const signe = maximum ? 1 : -1;
    const vals = ys.map((y) => signe * y);
    return { p, xs: Array.from({ length: 9 }, (_, i) => i - 4), ys: vals, xSommet: p - 4, ySommet: signe * sommet };
  }
}

const nbSolutions = (ys: number[], k: number) => {
  let n = ys.filter((y) => y === k).length;
  for (let i = 0; i < ys.length - 1; i++) if ((ys[i] < k && ys[i + 1] > k) || (ys[i] > k && ys[i + 1] < k)) n++;
  return n;
};

function schemaCourbe(c: ReturnType<typeof courbeUnimodale>, extra: { horizontale?: number } = {}) {
  return { genre: "courbe" as const, xmin: -5, xmax: 5, ymin: -6, ymax: 6, pts: c.xs.map((x, i) => [x, c.ys[i]] as [number, number]), ...extra };
}

function fonLireImage(h: Hasard): Question {
  const c = courbeUnimodale(h, vrai(h));
  const a = entre(h, -4, 4);
  const v = c.ys[a + 4];
  return questionNombre({
    type: "fon-image",
    enonce: `On a représenté ci-dessous une fonction $f$. Quelle est l’image de $${a}$ par $f$ ? (Lis la valeur de $f(${a})$.)`,
    schema: schemaCourbe(c),
    v,
    consigne: "Réponds par un nombre entier (bouton ± pour un négatif).",
    indice: `Place-toi sur l’axe horizontal en $x=${a}$, monte ou descends jusqu’à la courbe, puis lis l’ordonnée du point.`,
    explication: `Le point de la courbe d’abscisse $${a}$ a pour ordonnée $${v}$. Donc $f(${a})=${v}$.`,
  });
}

function fonAntecedents(h: Hasard): Question {
  for (;;) {
    const c = courbeUnimodale(h, vrai(h));
    const k = entre(h, Math.min(...c.ys) - 1, Math.max(...c.ys) + 1);
    if (k < -5 || k > 5) continue;
    const n = nbSolutions(c.ys, k);
    return questionNombre({
      type: "fon-antecedents",
      enonce: `Voici la courbe d’une fonction $f$ et la droite en pointillés d’équation $y=${k}$. Combien le nombre $${k}$ a-t-il d’antécédents par $f$ ?`,
      schema: schemaCourbe(c, { horizontale: k }),
      v: n,
      consigne: "Réponds par un nombre entier (0 s’il n’y en a aucun).",
      indice: `Les antécédents de ${k} sont les abscisses des points de la courbe situés à la hauteur ${k}. Compte les points où la courbe rencontre la droite en pointillés.`,
      explication: n === 0 ? `La courbe ne rencontre jamais la droite $y=${k}$ : le nombre $${k}$ n’a aucun antécédent.` : `La courbe rencontre la droite $y=${k}$ en ${n} point${n > 1 ? "s" : ""} : $${k}$ a ${n} antécédent${n > 1 ? "s" : ""}.`,
    });
  }
}

function fonExtremum(h: Hasard): Question {
  const maxi = vrai(h);
  const c = courbeUnimodale(h, maxi);
  return questionPaire({
    type: "fon-extremum",
    enonce: `Voici la courbe d’une fonction $f$ définie sur $[-4\\,;4]$. Pour quelle valeur de $x$ la fonction atteint-elle son ${maxi ? "maximum" : "minimum"}, et quel est ce ${maxi ? "maximum" : "minimum"} ?`,
    schema: schemaCourbe(c),
    a: c.xSommet,
    b: c.ySommet,
    champs: ["valeur de x", `${maxi ? "maximum" : "minimum"} de f`],
    indice: `Repère le point de la courbe le plus ${maxi ? "haut" : "bas"}. Son abscisse est la première réponse, son ordonnée la seconde.`,
    explication: `Le point le plus ${maxi ? "haut" : "bas"} est $(${nb(c.xSommet)}\\,;${nb(c.ySommet)})$. Le ${maxi ? "maximum" : "minimum"} est donc $${nb(c.ySommet)}$, atteint pour $x=${nb(c.xSommet)}$.`,
  });
}

function fonVariations(h: Hasard): Question {
  const maxi = vrai(h);
  const c = courbeUnimodale(h, maxi);
  const xs = c.xSommet;
  const croissante = maxi ? `[-4\\,;${xs}]` : `[${xs}\\,;4]`;
  const decroissante = maxi ? `[${xs}\\,;4]` : `[-4\\,;${xs}]`;
  const demande = vrai(h) ? "croissante" : "décroissante";
  const bonne = demande === "croissante" ? croissante : decroissante;
  const mauvaise = demande === "croissante" ? decroissante : croissante;
  const fausses = [mauvaise, "[-4\\,;4]", `[${xs - 1}\\,;${xs + 1}]`];
  return questionChoix(h, {
    type: "fon-variations",
    enonce: `Voici la courbe d’une fonction $f$ définie sur $[-4\\,;4]$. Sur quel intervalle $f$ est-elle ${demande} ?`,
    schema: schemaCourbe(c),
    bonne: `$${bonne}$`,
    fausses: fausses.map((f) => `$${f}$`),
    indice: `Parcours la courbe de gauche à droite : elle ${maxi ? "monte puis descend" : "descend puis monte"}. Une fonction ${demande} sur un intervalle ${demande === "croissante" ? "monte" : "descend"} tout le long.`,
    explication: `En allant de gauche à droite, la courbe ${maxi ? "monte jusqu’à x = " + xs + " puis descend" : "descend jusqu’à x = " + xs + " puis monte"}. Elle est ${demande} sur $${bonne}$.`,
  });
}

function fonFormule(h: Hasard): Question {
  const f = parmi(h, ["f", "g", "h"]);
  const a = nonNul(h, -3, 4);
  const b = entre(h, -5, 5);
  const c = entre(h, -8, 8);
  const x = entre(h, -4, 4);
  const v = a * x * x + b * x + c;
  const expr = polynome([a, b, c]);
  return questionNombre({
    type: "fon-formule",
    enonce: `Soit $${f}$ la fonction définie sur $\\mathbb{R}$ par $${f}(x)=${expr}$. Calcule $${f}(${x})$.`,
    v,
    indice: `Remplace chaque $x$ par ${x}, en mettant des parenthèses autour de ${x}${x < 0 ? " (il est négatif)" : ""}. Le carré se calcule avant la multiplication.`,
    explication: `$${f}(${x})=${a}\\times${par(x)}^2${b === 0 ? "" : `${b > 0 ? "+" : "-"}${Math.abs(b)}\\times${par(x)}`}${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=${a * x * x}${b * x === 0 ? "" : `${b * x > 0 ? "+" : "-"}${Math.abs(b * x)}`}${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=${v}$.`,
  });
}

function fonCarre(h: Hasard): Question {
  const r = entre(h, 1, 9);
  const c = entre(h, -9, 9);
  const y = r * r + c;
  return questionPaire({
    type: "fon-carre",
    enonce: `Soit $f$ la fonction définie par $f(x)=x^2${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}$. Quels sont les antécédents de $${y}$ par $f$ ?`,
    a: r,
    b: -r,
    libre: true,
    champs: ["un antécédent", "l’autre antécédent"],
    indice: `Résous $f(x)=${y}$, c’est-à-dire $x^2${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=${y}$. Un carré peut être égal à un même nombre pour deux valeurs opposées.`,
    explication: `$x^2${c === 0 ? "" : `${c > 0 ? "+" : "-"}${Math.abs(c)}`}=${y}$ donne $x^2=${y - c}$, donc $x=${r}$ ou $x=-${r}$. Les antécédents de $${y}$ sont $${r}$ et $-${r}$.`,
  });
}

export const fonctions: Chapitre = {
  id: "fonctions",
  niveau: "seconde",
  titre: "Fonctions",
  description: "Lecture graphique, images, antécédents, variations, calculs",
  exercices: [
    { id: "image", titre: "Lire une image", description: "Sur la courbe, lis la valeur de f(a)." },
    { id: "antecedents", titre: "Compter les antécédents", description: "Combien de points de la courbe à une hauteur donnée ?" },
    { id: "extremum", titre: "Maximum ou minimum", description: "Où est le point le plus haut ou le plus bas, et quelle est sa valeur ?" },
    { id: "variations", titre: "Sens de variation", description: "Sur quel intervalle la fonction monte-t-elle ou descend-elle ?" },
    { id: "formule", titre: "Calculer avec la formule", description: "Calcule l’image d’un nombre par une fonction du second degré." },
    { id: "carre", titre: "Antécédents d’un carré", description: "Résous f(x) = y quand f(x) = x² + c." },
    MELANGE,
  ],
  generateurs: { image: fonLireImage, antecedents: fonAntecedents, extremum: fonExtremum, variations: fonVariations, formule: fonFormule, carre: fonCarre },
};

// ================================================================ Proportions et évolutions

function evoCoefficient(h: Hasard): Question {
  const t = parmi(h, [2, 3, 5, 8, 12, 15, 20, 25, 30, 35, 40, 60, 75, 120]);
  const hausse = vrai(h);
  const sens = vrai(h);
  if (sens) {
    const c = hausse ? 1 + t / 100 : 1 - t / 100;
    if (!hausse && t >= 100) return evoCoefficient(h);
    return questionNombre({
      type: "evo-coefficient",
      enonce: `Une quantité ${hausse ? "augmente" : "diminue"} de ${t} %. Par quel nombre faut-il la multiplier pour obtenir la nouvelle valeur ? (coefficient multiplicateur)`,
      v: arrondi(c, 4),
      indice: `${hausse ? "Augmenter" : "Diminuer"} de ${t} %, c’est multiplier par $1${hausse ? "+" : "-"}\\dfrac{${t}}{100}$.`,
      explication: `$CM=1${hausse ? "+" : "-"}\\dfrac{${t}}{100}=${dec(arrondi(c, 4))}$.`,
    });
  }
  const c = arrondi(hausse ? 1 + t / 100 : 1 - t / 100, 4);
  if (!hausse && t >= 100) return evoCoefficient(h);
  return questionNombre({
    type: "evo-coefficient",
    enonce: `Une quantité est multipliée par ${dec(c)}. Quel est le taux d’évolution, en pourcentage ?`,
    v: arrondi((c - 1) * 100, 2),
    unite: "%",
    consigne: "Réponds en pourcentage. Écris un nombre négatif pour une baisse (bouton ±).",
    indice: "Le taux d’évolution est $t=CM-1$ (puis × 100 pour l’écrire en pourcentage).",
    explication: `$t=${dec(c)}-1=${dec(arrondi(c - 1, 4))}$, soit ${dec(arrondi((c - 1) * 100, 2))} %.`,
  });
}

function evoTaux(h: Hasard): Question {
  for (;;) {
    const V0 = entre(h, 40, 400);
    const V1 = entre(h, 40, 400);
    const t = ((V1 - V0) / V0) * 100;
    if (V0 === V1 || Math.abs(t) > 90 || !arrondiSur(t, 1)) continue;
    return questionNombre({
      type: "evo-taux",
      enonce: `Le nombre d’adhérents d’un club passe de ${V0} à ${V1}. Calcule le taux d’évolution, en pourcentage, arrondi au dixième.`,
      v: arrondi(t, 1),
      unite: "%",
      consigne: "Réponds en pourcentage, arrondi au dixième. Écris un nombre négatif pour une baisse (bouton ±).",
      indice: "$t=\\dfrac{V_1-V_0}{V_0}$ (valeur finale moins valeur initiale, divisé par la valeur initiale).",
      explication: `$t=\\dfrac{${V1}-${V0}}{${V0}}=\\dfrac{${V1 - V0}}{${V0}}\\approx${dec(arrondi(t / 100, 4))}$, soit environ ${dec(arrondi(t, 1))} %.`,
    });
  }
}

function evoSuccessives(h: Hasard): Question {
  for (;;) {
    const t1 = nonNul(h, -40, 60);
    const t2 = nonNul(h, -40, 60);
    const g = ((1 + t1 / 100) * (1 + t2 / 100) - 1) * 100;
    if (!arrondiSur(g, 1)) continue;
    const mot = (t: number) => `${t > 0 ? "une hausse" : "une baisse"} de ${Math.abs(t)} %`;
    return questionNombre({
      type: "evo-successives",
      enonce: `Un prix subit ${mot(t1)}, puis ${mot(t2)}. Quel est le taux d’évolution global, en pourcentage, arrondi au dixième ?`,
      v: arrondi(g, 1),
      unite: "%",
      consigne: "Réponds en pourcentage, arrondi au dixième. Écris un nombre négatif pour une baisse (bouton ±).",
      indice: "Multiplie les deux coefficients multiplicateurs : $CM_{global}=CM_1\\times CM_2$. Le taux global est $CM_{global}-1$.",
      explication: `$CM_1=${dec(arrondi(1 + t1 / 100, 4))}$ et $CM_2=${dec(arrondi(1 + t2 / 100, 4))}$. $CM_{global}=${dec(arrondi((1 + t1 / 100) * (1 + t2 / 100), 6))}$, donc le taux global est environ ${dec(arrondi(g, 1))} %.`,
    });
  }
}

function evoReciproque(h: Hasard): Question {
  for (;;) {
    const t = parmi(h, [10, 20, 25, 30, 40, 50, 60, 75, 100, -10, -20, -25, -30, -40, -50]);
    const r = (1 / (1 + t / 100) - 1) * 100;
    if (!arrondiSur(r, 1)) continue;
    const mot = t > 0 ? "augmente" : "baisse";
    const retour = t > 0 ? "baisser" : "augmenter";
    return questionNombre({
      type: "evo-reciproque",
      enonce: `Un prix ${mot} de ${Math.abs(t)} %. De quel pourcentage doit-il ensuite ${retour} pour revenir à sa valeur de départ ? (arrondi au dixième)`,
      v: arrondi(r, 1),
      unite: "%",
      consigne: "Réponds en pourcentage, arrondi au dixième. Écris un nombre négatif pour une baisse (bouton ±).",
      indice: "Le coefficient de l’évolution réciproque est l’inverse du coefficient de départ : $CM'=\\dfrac{1}{CM}$.",
      explication: `$CM=${dec(arrondi(1 + t / 100, 4))}$, donc $CM'=\\dfrac{1}{${dec(arrondi(1 + t / 100, 4))}}\\approx${dec(arrondi(1 / (1 + t / 100), 4))}$. Le taux réciproque est environ ${dec(arrondi(r, 1))} %.`,
    });
  }
}

function evoInitial(h: Hasard): Question {
  const V0 = parmi(h, [40, 60, 80, 120, 150, 200, 250, 300, 400, 500]);
  const t = parmi(h, [3, 5, 8, 12, 15, 20, 25, 30, -5, -8, -12, -15, -20, -30]);
  const V1 = arrondi(V0 * (1 + t / 100), 2);
  return questionNombre({
    type: "evo-initial",
    enonce: `Après ${t > 0 ? "une hausse" : "une baisse"} de ${Math.abs(t)} %, un abonnement coûte ${dec(V1)} €. Quel était son prix initial, en euros ? (arrondi à l’unité)`,
    v: V0,
    unite: "€",
    consigne: "Réponds en euros, arrondi à l’unité.",
    indice: `Le prix initial multiplié par ${dec(arrondi(1 + t / 100, 4))} donne ${dec(V1)}. Pour retrouver le prix initial, divise.`,
    explication: `$V_0=\\dfrac{${dec(V1)}}{${dec(arrondi(1 + t / 100, 4))}}=${V0}$ €.`,
  });
}

function evoProportion(h: Hasard): Question {
  const p1 = parmi(h, [20, 25, 30, 40, 50, 60, 75, 80]);
  const p2 = parmi(h, [10, 20, 25, 30, 40, 50, 60]);
  const v = (p1 * p2) / 100;
  return questionNombre({
    type: "evo-proportion",
    enonce: `Dans un lycée, ${p1} % des élèves sont internes. Parmi les internes, ${p2} % sont en seconde. Quel pourcentage des élèves du lycée sont des internes de seconde ?`,
    v,
    unite: "%",
    indice: "Une proportion de proportion se calcule par un produit : $p=p_1\\times p_2$.",
    explication: `$\\dfrac{${p1}}{100}\\times\\dfrac{${p2}}{100}=${dec(p1 / 100)}\\times${dec(p2 / 100)}=${dec(v / 100)}$, soit ${dec(v)} %.`,
  });
}

export const evolutions: Chapitre = {
  id: "evolutions",
  niveau: "seconde",
  titre: "Proportions et évolutions",
  description: "Coefficient multiplicateur, taux, évolutions successives et réciproques",
  exercices: [
    { id: "coefficient", titre: "Coefficient et taux", description: "Passe du taux d’évolution au coefficient multiplicateur, et inversement." },
    { id: "taux", titre: "Calculer un taux", description: "À partir de la valeur de départ et d’arrivée." },
    { id: "successives", titre: "Évolutions successives", description: "Deux évolutions de suite : quel taux global ?" },
    { id: "reciproque", titre: "Évolution réciproque", description: "De combien faut-il baisser (ou augmenter) pour revenir au départ ?" },
    { id: "initial", titre: "Retrouver la valeur initiale", description: "On connaît la valeur finale et le taux." },
    { id: "proportion", titre: "Proportion de proportion", description: "Un pourcentage d’un pourcentage." },
    MELANGE,
  ],
  generateurs: { coefficient: evoCoefficient, taux: evoTaux, successives: evoSuccessives, reciproque: evoReciproque, initial: evoInitial, proportion: evoProportion },
};

// ================================================================ Droites et géométrie analytique

const pointTex = (nom: string, x: number, y: number) => `${nom}(${nb(x)}\\,;${nb(y)})`;
const signeTxt = (v: number) => (v < 0 ? "-" : "+");

function droitePente(h: Hasard): Question {
  for (;;) {
    const x1 = entre(h, -6, 4);
    const dx = parmi(h, [1, 2, 4, 5]);
    const x2 = x1 + dx;
    const y1 = entre(h, -6, 6);
    const dy = nonNul(h, -8, 8);
    const y2 = y1 + dy;
    const m = dy / dx;
    return questionNombre({
      type: "dr-pente",
      enonce: `Calcule le coefficient directeur de la droite $(AB)$ avec $${pointTex("A", x1, y1)}$ et $${pointTex("B", x2, y2)}$.`,
      v: m,
      consigne: "Écris un nombre décimal ou une fraction (comme 3/4).",
      indice: "$m=\\dfrac{y_B-y_A}{x_B-x_A}$ (la variation verticale divisée par la variation horizontale).",
      explication: `$m=\\dfrac{${y2}-${par(y1)}}{${x2}-${par(x1)}}=\\dfrac{${dy}}{${dx}}${Number.isInteger(m) ? `=${m}` : `\\approx${dec(arrondi(m, 3))}`}$.`,
    });
  }
}

function droiteEquation(h: Hasard): Question {
  const m = nonNul(h, -4, 4);
  const p = entre(h, -8, 8);
  const x1 = entre(h, -5, 2);
  const x2 = x1 + entre(h, 1, 4);
  const y1 = m * x1 + p;
  const y2 = m * x2 + p;
  return questionPaire({
    type: "dr-equation",
    enonce: `La droite $(AB)$ passe par $${pointTex("A", x1, y1)}$ et $${pointTex("B", x2, y2)}$. Son équation réduite est $y=mx+p$. Détermine $m$ puis $p$.`,
    a: m,
    b: p,
    champs: ["m", "p"],
    indice: `Calcule d’abord $m=\\dfrac{y_B-y_A}{x_B-x_A}$, puis écris que $A$ est sur la droite : $y_A=m\\,x_A+p$.`,
    explication: `$m=\\dfrac{${y2 - y1}}{${x2 - x1}}=${m}$. Puis $${y1}=${m}\\times${par(x1)}+p$ donne $p=${y1}-${par(m * x1)}=${p}$. Équation : $y=${affine(m, p)}$.`,
  });
}

function droiteIntersection(h: Hasard): Question {
  for (;;) {
    const x0 = entre(h, -6, 6);
    const y0 = entre(h, -8, 8);
    const m1 = nonNul(h, -4, 4);
    const m2 = nonNul(h, -4, 4);
    if (m1 === m2) continue;
    const p1 = y0 - m1 * x0;
    const p2 = y0 - m2 * x0;
    if (Math.abs(p1) > 14 || Math.abs(p2) > 14) continue;
    return questionPaire({
      type: "dr-intersection",
      enonce: `Les droites $d_1 : y=${affine(m1, p1)}$ et $d_2 : y=${affine(m2, p2)}$ se coupent en un point. Quelles sont ses coordonnées ?`,
      a: x0,
      b: y0,
      champs: ["abscisse", "ordonnée"],
      indice: "Au point d’intersection, les deux droites ont la même ordonnée : résous $m_1x+p_1=m_2x+p_2$ pour trouver $x$, puis calcule $y$.",
      explication: `$${affine(m1, p1)}=${affine(m2, p2)}$ donne $${m1 - m2}x=${p2 - p1}$, soit $x=${x0}$. Puis $y=${m1}\\times${par(x0)}${signeTxt(p1)}${Math.abs(p1)}=${y0}$. Le point est $(${nb(x0)}\\,;${nb(y0)})$.`,
    });
  }
}

function droiteMilieu(h: Hasard): Question {
  const x1 = entre(h, -7, 7);
  const y1 = entre(h, -7, 7);
  const x2 = entre(h, -7, 7);
  const y2 = entre(h, -7, 7);
  if (x1 === x2 && y1 === y2) return droiteMilieu(h);
  return questionPaire({
    type: "dr-milieu",
    enonce: `Soit $${pointTex("A", x1, y1)}$ et $${pointTex("B", x2, y2)}$. Quelles sont les coordonnées du milieu $I$ de $[AB]$ ?`,
    a: (x1 + x2) / 2,
    b: (y1 + y2) / 2,
    champs: ["abscisse de I", "ordonnée de I"],
    consigne: "Réponds par deux nombres (une virgule est acceptée, bouton ± pour un négatif).",
    indice: "Les coordonnées du milieu sont les moyennes des coordonnées : $x_I=\\dfrac{x_A+x_B}{2}$ et $y_I=\\dfrac{y_A+y_B}{2}$.",
    explication: `$x_I=\\dfrac{${nb(x1)}+${par(x2)}}{2}=${dec((x1 + x2) / 2)}$ et $y_I=\\dfrac{${nb(y1)}+${par(y2)}}{2}=${dec((y1 + y2) / 2)}$.`,
  });
}

function droiteDistance(h: Hasard): Question {
  const x1 = entre(h, -6, 3);
  const y1 = entre(h, -6, 3);
  let dx: number, dy: number;
  const exact = vrai(h, 0.5);
  if (exact) [dx, dy] = parmi(h, [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [3, 4]]) as [number, number];
  else {
    for (;;) {
      dx = entre(h, 1, 8);
      dy = entre(h, 1, 8);
      if (!Number.isInteger(Math.sqrt(dx * dx + dy * dy)) && arrondiSur(Math.sqrt(dx * dx + dy * dy), 1)) break;
    }
  }
  const x2 = x1 + (vrai(h) ? dx : -dx);
  const y2 = y1 + (vrai(h) ? dy : -dy);
  const d2 = dx * dx + dy * dy;
  const v = exact ? Math.sqrt(d2) : arrondi(Math.sqrt(d2), 1);
  return questionNombre({
    type: "dr-distance",
    enonce: `Dans un repère orthonormé, on donne $${pointTex("A", x1, y1)}$ et $${pointTex("B", x2, y2)}$. Calcule la distance $AB$${exact ? "" : ", arrondie au dixième"}.`,
    v,
    consigne: exact ? "Réponds par un nombre entier." : "Réponds par un nombre arrondi au dixième.",
    indice: "$AB=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$.",
    explication: `$AB^2=(${nb(x2)}-${par(x1)})^2+(${nb(y2)}-${par(y1)})^2=${(x2 - x1) ** 2}+${(y2 - y1) ** 2}=${d2}$. Donc $AB=\\sqrt{${d2}}${exact ? `=${v}` : `\\approx${dec(v)}`}$.`,
  });
}

function droiteAppartient(h: Hasard): Question {
  const m = nonNul(h, -4, 4);
  const p = entre(h, -6, 6);
  const x = entre(h, -5, 5);
  const sur = vrai(h);
  const y = m * x + p + (sur ? 0 : nonNul(h, -2, 2));
  return questionChoix(h, {
    type: "dr-appartient",
    enonce: `Le point $${pointTex("M", x, y)}$ appartient-il à la droite d’équation $y=${affine(m, p)}$ ?`,
    bonne: sur ? "Oui, il appartient à la droite" : "Non, il n’appartient pas à la droite",
    fausses: [sur ? "Non, il n’appartient pas à la droite" : "Oui, il appartient à la droite"],
    garderOrdre: true,
    indice: "Remplace $x$ par l’abscisse de $M$ dans l’équation, et compare le résultat avec l’ordonnée de $M$.",
    explication: `Pour $x=${nb(x)}$ : $${m}\\times${par(x)}${signeTxt(p)}${Math.abs(p)}=${m * x + p}$. ${sur ? `C’est l’ordonnée de $M$ : le point est sur la droite.` : `Ce n’est pas ${nb(y)} : le point n’est pas sur la droite.`}`,
  });
}

export const droites: Chapitre = {
  id: "droites",
  niveau: "seconde",
  titre: "Droites et géométrie analytique",
  description: "Coefficient directeur, équation réduite, intersection, milieu, distance",
  exercices: [
    { id: "pente", titre: "Coefficient directeur", description: "À partir de deux points d’une droite." },
    { id: "equation", titre: "Équation réduite", description: "Trouve m et p à partir de deux points." },
    { id: "appartient", titre: "Le point est-il sur la droite ?", description: "Teste un point dans une équation." },
    { id: "intersection", titre: "Intersection de deux droites", description: "Trouve les coordonnées du point commun." },
    { id: "milieu", titre: "Milieu d’un segment", description: "Calcule les coordonnées du milieu." },
    { id: "distance", titre: "Distance entre deux points", description: "Utilise la formule dans un repère orthonormé." },
    MELANGE,
  ],
  generateurs: { pente: droitePente, equation: droiteEquation, appartient: droiteAppartient, intersection: droiteIntersection, milieu: droiteMilieu, distance: droiteDistance },
};

// ================================================================ Équations et inéquations

function equLineaire(h: Hasard): Question {
  for (;;) {
    const x = entre(h, -9, 9);
    const a = nonNul(h, -9, 9);
    const c = nonNul(h, -9, 9);
    if (a === c) continue;
    const b = entre(h, -15, 15);
    const d = a * x + b - c * x;
    if (Math.abs(d) > 25) continue;
    return questionNombre({
      type: "equ-lineaire",
      enonce: `Résous l’équation $${affine(a, b)}=${affine(c, d)}$.`,
      v: x,
      consigne: "Réponds par la valeur de $x$ (bouton ± pour un négatif).",
      indice: "Regroupe les termes en $x$ d’un côté et les nombres de l’autre côté.",
      explication: `On regroupe : $${a}x${c < 0 ? "+" : "-"}${Math.abs(c) === 1 ? "" : Math.abs(c)}x=${d}-${par(b)}$ donne $${a - c}x=${d - b}$, donc $x=\\dfrac{${d - b}}{${nb(a - c)}}=${x}$.`,
    });
  }
}

function equInequation(h: Hasard): Question {
  const a = nonNul(h, -6, 6);
  if (Math.abs(a) === 1) return equInequation(h);
  const x = entre(h, -8, 8);
  const b = entre(h, -12, 12);
  const sens = parmi(h, ["<", ">", "\\leq", "\\geq"]);
  const c = a * x + b;
  // a x + b (sens) c  <=>  x (sens') x0
  const inverse = a < 0;
  const flip: Record<string, string> = { "<": ">", ">": "<", "\\leq": "\\geq", "\\geq": "\\leq" };
  const sensFinal = inverse ? flip[sens] : sens;
  const options = (["<", ">", "\\leq", "\\geq"] as const).map((s) => `$x${s}${nb(x)}$`);
  const bonne = `$x${sensFinal}${nb(x)}$`;
  return questionChoix(h, {
    type: "equ-inequation",
    enonce: `Résous l’inéquation $${affine(a, b)}${sens}${c}$.`,
    bonne,
    fausses: options.filter((o) => o !== bonne),
    indice: `Isole $x$ comme pour une équation. Attention : si tu divises (ou multiplies) par un nombre négatif, le sens de l’inégalité change.`,
    explication: `$${affine(a, b)}${sens}${c}$ donne $${nb(a)}x${sens}${c - b}$. On divise par ${nb(a)}${a < 0 ? ", qui est négatif : le sens de l’inégalité change" : ""} : $x${sensFinal}${nb(x)}$.`,
  });
}

function equCarre(h: Hasard): Question {
  const r = entre(h, 1, 12);
  return questionPaire({
    type: "equ-carre",
    enonce: `Résous l’équation $x^2=${r * r}$. Écris les deux solutions.`,
    a: r,
    b: -r,
    libre: true,
    champs: ["une solution", "l’autre solution"],
    indice: "Un carré égal à un nombre positif a deux solutions : la racine carrée et son opposé.",
    explication: `$x^2=${r * r}$ donne $x=\\sqrt{${r * r}}=${r}$ ou $x=-${r}$.`,
  });
}

function equProduitNul(h: Hasard): Question {
  for (;;) {
    const a = parmi(h, [1, 2, 2, 3, 4]);
    const c = parmi(h, [1, 2, 3, 4]);
    const b = nonNul(h, -9, 9);
    const d = nonNul(h, -9, 9);
    const r1 = -b / a;
    const r2 = -d / c;
    if (r1 === r2) continue;
    if (!Number.isInteger(r1 * 4) || !Number.isInteger(r2 * 4)) continue; // quarts au plus : décimaux propres
    const f1 = `${affine(a, b)}`;
    const f2 = `${affine(c, d)}`;
    return questionPaire({
      type: "equ-produit-nul",
      enonce: `Résous l’équation $(${f1})(${f2})=0$. Écris les deux solutions (en décimal ou en fraction).`,
      a: r1,
      b: r2,
      libre: true,
      champs: ["une solution", "l’autre solution"],
      indice: "Un produit est nul si l’un de ses facteurs est nul : résous $" + f1 + "=0$ puis $" + f2 + "=0$.",
      explication: `$${f1}=0$ donne $x=${dec(r1)}$ et $${f2}=0$ donne $x=${dec(r2)}$.`,
    });
  }
}

function equSigne(h: Hasard): Question {
  for (;;) {
    const a = entre(h, -8, 8);
    const b = entre(h, -8, 8);
    if (a >= b) continue;
    const sens = parmi(h, ["<", ">", "\\leq", "\\geq"]);
    const fa = affine(1, -a);
    const fb = affine(1, -b);
    const dedans = sens === "<" || sens === "\\leq";
    const large = sens === "\\leq" || sens === "\\geq";
    const ouvert = (v: string, droite: boolean) => (large ? (droite ? `${v}]` : `[${v}`) : droite ? `${v}[` : `]${v}`);
    const interieur = `${large ? "[" : "]"}${a}\\,;${b}${large ? "]" : "["}`;
    const exterieur = `]-\\infty\\,;${a}${large ? "]" : "["}\\cup${large ? "[" : "]"}${b}\\,;+\\infty[`;
    void ouvert;
    const inverseLarge = !large;
    const interieurFaux = `${inverseLarge ? "[" : "]"}${a}\\,;${b}${inverseLarge ? "]" : "["}`;
    const exterieurFaux = `]-\\infty\\,;${a}${inverseLarge ? "]" : "["}\\cup${inverseLarge ? "[" : "]"}${b}\\,;+\\infty[`;
    const bonne = `$${dedans ? interieur : exterieur}$`;
    return questionChoix(h, {
      type: "equ-signe",
      enonce: `Résous l’inéquation $(${fa})(${fb})${sens}0$.`,
      bonne,
      fausses: [`$${dedans ? exterieur : interieur}$`, `$${dedans ? interieurFaux : exterieurFaux}$`, `$${dedans ? exterieurFaux : interieurFaux}$`],
      indice: `Les racines sont $${a}$ et $${b}$. Un produit de deux facteurs du premier degré est du signe de $a$ (positif ici) à l’extérieur des racines et du signe contraire entre les racines. Regarde aussi si les bornes sont comprises.`,
      explication: `Le produit $(${fa})(${fb})$ s’annule en $${a}$ et $${b}$ ; il est négatif entre les racines et positif à l’extérieur. Pour « $${sens}0$ », l’ensemble des solutions est $${dedans ? interieur : exterieur}$ (bornes ${large ? "comprises" : "exclues"}).`,
    });
  }
}

export const equations2: Chapitre = {
  id: "equations-inequations",
  niveau: "seconde",
  titre: "Équations et inéquations",
  description: "Équations du 1er degré, carrés, produits nuls, inéquations et signes",
  exercices: [
    { id: "lineaire", titre: "Équation du 1er degré", description: "Des x des deux côtés : regroupe et résous." },
    { id: "carre", titre: "x² = a", description: "Une équation avec deux solutions opposées." },
    { id: "produit-nul", titre: "Équation produit nul", description: "(ax + b)(cx + d) = 0." },
    { id: "inequation", titre: "Inéquation du 1er degré", description: "Attention au sens quand on divise par un nombre négatif." },
    { id: "signe", titre: "Inéquation produit", description: "(x − a)(x − b) < 0 : choisis le bon ensemble de solutions." },
    MELANGE,
  ],
  generateurs: { lineaire: equLineaire, carre: equCarre, "produit-nul": equProduitNul, inequation: equInequation, signe: equSigne },
};

// ================================================================ Statistiques et probabilités

function statPonderee(h: Hasard): Question {
  for (;;) {
    const total = parmi(h, [10, 20, 25]);
    const k = entre(h, 3, 5);
    const valeurs = melanger(h, Array.from({ length: 12 }, (_, i) => i + 6)).slice(0, k).sort((a, b) => a - b);
    // répartition des effectifs
    const eff = Array.from({ length: k }, () => 1);
    for (let r = total - k; r > 0; r--) eff[entre(h, 0, k - 1)]++;
    const somme = valeurs.reduce((s, v, i) => s + v * eff[i], 0);
    const m = somme / total;
    if (!Number.isFinite(m)) continue;
    return questionNombre({
      type: "st2-moyenne",
      enonce: `Voici les notes d’une classe de ${total} élèves : ${valeurs.map((v, i) => `${v} (effectif ${eff[i]})`).join(" ; ")}. Calcule la moyenne de la classe.`,
      v: m,
      consigne: "Réponds par un nombre décimal (tu peux écrire une virgule).",
      indice: "Moyenne pondérée : multiplie chaque note par son effectif, additionne, puis divise par l’effectif total.",
      explication: `$\\dfrac{${valeurs.map((v, i) => `${v}\\times${eff[i]}`).join("+")}}{${total}}=\\dfrac{${somme}}{${total}}=${dec(m)}$.`,
    });
  }
}

function statMedianeEff(h: Hasard): Question {
  const total = parmi(h, [11, 12, 15, 16, 20, 21]);
  const k = entre(h, 4, 5);
  const valeurs = melanger(h, Array.from({ length: 10 }, (_, i) => i + 5)).slice(0, k).sort((a, b) => a - b);
  const eff = Array.from({ length: k }, () => 1);
  for (let r = total - k; r > 0; r--) eff[entre(h, 0, k - 1)]++;
  const liste: number[] = [];
  valeurs.forEach((v, i) => liste.push(...Array(eff[i]).fill(v)));
  const med = total % 2 ? liste[(total - 1) / 2] : (liste[total / 2 - 1] + liste[total / 2]) / 2;
  return questionNombre({
    type: "st2-mediane",
    enonce: `Voici une série statistique de ${total} valeurs : ${valeurs.map((v, i) => `${v} (effectif ${eff[i]})`).join(" ; ")}. Quelle est la médiane ?`,
    v: med,
    indice: "Écris la série dans l’ordre croissant (chaque valeur répétée selon son effectif) et repère la valeur du milieu.",
    explication: `Dans l’ordre : ${liste.join(" ; ")}. ${total % 2 ? `La médiane est la ${(total + 1) / 2}ᵉ valeur : ${med}.` : `La médiane est la moyenne de la ${total / 2}ᵉ valeur (${liste[total / 2 - 1]}) et de la ${total / 2 + 1}ᵉ (${liste[total / 2]}) : ${dec(med)}.`}`,
  });
}

function statQuartiles(h: Hasard): Question {
  for (;;) {
    const n = parmi(h, [8, 12, 16, 20]);
    const valeurs = Array.from({ length: n }, () => entre(h, 2, 40));
    const tri = [...valeurs].sort((a, b) => a - b);
    const q1 = tri[Math.ceil(n / 4) - 1];
    const q3 = tri[Math.ceil((3 * n) / 4) - 1];
    if (q1 === q3) continue;
    return questionPaire({
      type: "st2-quartiles",
      enonce: `Voici une série de ${n} valeurs : ${valeurs.join(" ; ")}. Détermine le premier quartile $Q_1$ puis le troisième quartile $Q_3$.`,
      a: q1,
      b: q3,
      champs: ["Q₁", "Q₃"],
      indice: `Range les valeurs dans l’ordre croissant. $Q_1$ est la valeur de rang $\\dfrac{${n}}{4}$ arrondi à l’entier supérieur, $Q_3$ celle de rang $\\dfrac{3\\times${n}}{4}$ arrondi à l’entier supérieur.`,
      explication: `Dans l’ordre : ${tri.join(" ; ")}. $\\dfrac{${n}}{4}=${dec(n / 4)}$ : $Q_1$ est la ${Math.ceil(n / 4)}ᵉ valeur, soit ${q1}. $\\dfrac{3\\times${n}}{4}=${dec((3 * n) / 4)}$ : $Q_3$ est la ${Math.ceil((3 * n) / 4)}ᵉ valeur, soit ${q3}.`,
    });
  }
}

function statDes(h: Hasard): Question {
  const s = entre(h, 2, 12);
  const cas = 6 - Math.abs(s - 7);
  return questionNombre({
    type: "st2-des",
    enonce: `On lance deux dés équilibrés à 6 faces et on additionne les deux nombres obtenus. Quelle est la probabilité que la somme soit égale à $${s}$ ?`,
    v: cas / 36,
    consigne: "Écris une fraction (comme 5/36). Tu peux la simplifier ou non.",
    indice: "Il y a $6\\times6=36$ résultats équiprobables. Compte ceux dont la somme vaut " + s + ".",
    explication: `Il y a 36 couples possibles. La somme ${s} est obtenue par ${cas} couple${cas > 1 ? "s" : ""}. $P=\\dfrac{${cas}}{36}$.`,
  });
}

function statUnion(h: Hasard): Question {
  for (;;) {
    const pa = entre(h, 20, 70) / 100;
    const pb = entre(h, 20, 70) / 100;
    const pab = entre(h, 5, Math.min(pa * 100, pb * 100) - 5) / 100;
    if (!(pab > 0) || pa + pb - pab >= 1) continue;
    return questionNombre({
      type: "st2-union",
      enonce: `Pour deux événements $A$ et $B$, on sait que $P(A)=${dec(pa)}$, $P(B)=${dec(pb)}$ et $P(A\\cap B)=${dec(pab)}$. Calcule $P(A\\cup B)$.`,
      v: arrondi(pa + pb - pab, 4),
      consigne: "Écris un nombre décimal.",
      indice: "$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$.",
      explication: `$P(A\\cup B)=${dec(pa)}+${dec(pb)}-${dec(pab)}=${dec(arrondi(pa + pb - pab, 4))}$.`,
    });
  }
}

export const stats2: Chapitre = {
  id: "statistiques-probabilites",
  niveau: "seconde",
  titre: "Statistiques et probabilités",
  description: "Moyenne pondérée, médiane, quartiles, probabilités",
  exercices: [
    { id: "moyenne", titre: "Moyenne pondérée", description: "Des notes avec leurs effectifs." },
    { id: "mediane", titre: "Médiane avec effectifs", description: "Trouve la valeur du milieu d’une série en tableau." },
    { id: "quartiles", titre: "Quartiles", description: "Détermine Q₁ et Q₃." },
    { id: "des", titre: "Deux dés", description: "Probabilité d’une somme." },
    { id: "union", titre: "Réunion d’événements", description: "P(A ∪ B) avec la formule." },
    MELANGE,
  ],
  generateurs: { moyenne: statPonderee, mediane: statMedianeEff, quartiles: statQuartiles, des: statDes, union: statUnion },
};

// ================================================================ Arithmétique

function ariPgcd(h: Hasard): Question {
  for (;;) {
    const g = parmi(h, [2, 3, 4, 5, 6, 7, 8, 9, 12, 15]);
    const m = entre(h, 2, 12);
    const n = entre(h, 2, 12);
    if (m === n || pgcd(m, n) !== 1) continue;
    const a = g * m;
    const b = g * n;
    return questionNombre({
      type: "ari-pgcd",
      enonce: `Quel est le PGCD de $${a}$ et de $${b}$ ?`,
      v: g,
      consigne: "Réponds par un nombre entier.",
      indice: "Le PGCD est le plus grand entier qui divise les deux nombres. Tu peux utiliser l’algorithme d’Euclide : divisions successives.",
      explication: (() => {
        let x = Math.max(a, b);
        let y = Math.min(a, b);
        const lignes: string[] = [];
        while (y !== 0) {
          lignes.push(`$${x}=${y}\\times${Math.floor(x / y)}+${x % y}$`);
          [x, y] = [y, x % y];
        }
        return `Algorithme d’Euclide : ${lignes.join(" ; ")}. Le dernier reste non nul est ${x} : $PGCD(${a}\\,;${b})=${x}$.`;
      })(),
    });
  }
}

function ariFraction(h: Hasard): Question {
  for (;;) {
    const g = entre(h, 2, 9);
    const m = entre(h, 1, 9);
    const n = entre(h, 2, 12);
    if (m >= n || pgcd(m, n) !== 1) continue;
    return questionPaire({
      type: "ari-fraction",
      enonce: `Rends irréductible la fraction $\\dfrac{${g * m}}{${g * n}}$. Écris le numérateur, puis le dénominateur.`,
      a: m,
      b: n,
      champs: ["numérateur", "dénominateur"],
      consigne: "Réponds par deux nombres entiers : le numérateur puis le dénominateur.",
      indice: "Divise le numérateur et le dénominateur par leur PGCD.",
      explication: `$PGCD(${g * m}\\,;${g * n})=${g}$, donc $\\dfrac{${g * m}}{${g * n}}=\\dfrac{${m}}{${n}}$, fraction irréductible.`,
    });
  }
}

const PREMIERS = [37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const COMPOSES_PIEGES = [49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99, 111, 119, 121, 133];

function ariPremier(h: Hasard): Question {
  const p = parmi(h, PREMIERS);
  const autres = melanger(h, COMPOSES_PIEGES).slice(0, 3);
  const prem = (n: number) => {
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
    return n > 1;
  };
  const diviseur = (n: number) => {
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
    return n;
  };
  void prem;
  return questionChoix(h, {
    type: "ari-premier",
    enonce: "Parmi ces nombres, lequel est premier ?",
    bonne: String(p),
    fausses: autres.map(String),
    indice: "Un nombre premier n’a que deux diviseurs : 1 et lui-même. Teste les petits diviseurs : 2, 3, 5, 7, 11.",
    explication: `${p} n’est divisible par aucun nombre premier plus petit que sa racine carrée : il est premier. ${autres.map((a) => `${a} = ${diviseur(a)} × ${a / diviseur(a)}`).join(" ; ")} ne sont pas premiers.`,
  });
}

function ariDivisibilite(h: Hasard): Question {
  const d = parmi(h, [3, 4, 5, 6, 9, 11]);
  for (;;) {
    const base = entre(h, 12, 120) * d;
    const bonne = base;
    const fausses = new Set<number>();
    while (fausses.size < 3) {
      const f = base + entre(h, -30, 30);
      if (f > 10 && f % d !== 0) fausses.add(f);
    }
    if (bonne > 1500) continue;
    const critere: Record<number, string> = {
      3: "un nombre est divisible par 3 si la somme de ses chiffres l’est",
      4: "un nombre est divisible par 4 si le nombre formé par ses deux derniers chiffres l’est",
      5: "un nombre est divisible par 5 s’il se termine par 0 ou 5",
      6: "un nombre est divisible par 6 s’il est pair et divisible par 3",
      9: "un nombre est divisible par 9 si la somme de ses chiffres l’est",
      11: "un nombre est divisible par 11 si la différence entre la somme de ses chiffres de rang pair et celle de rang impair l’est",
    };
    return questionChoix(h, {
      type: "ari-divisibilite",
      enonce: `Parmi ces nombres, lequel est divisible par ${d} ?`,
      bonne: String(bonne),
      fausses: [...fausses].map(String),
      indice: `Rappel : ${critere[d]}.`,
      explication: `${bonne} = ${d} × ${bonne / d} : il est divisible par ${d}. Aucun des autres nombres proposés ne l’est (leur division par ${d} ne tombe pas juste).`,
    });
  }
}

function ariProbleme(h: Hasard): Question {
  for (;;) {
    const g = parmi(h, [3, 4, 5, 6, 7, 8, 9, 12]);
    const m = entre(h, 3, 12);
    const n = entre(h, 3, 12);
    if (m === n || pgcd(m, n) !== 1) continue;
    const a = g * m;
    const b = g * n;
    return questionNombre({
      type: "ari-probleme",
      enonce: `Un fleuriste a ${a} roses et ${b} tulipes. Il veut faire le plus grand nombre possible de bouquets identiques, en utilisant toutes les fleurs. Combien de bouquets fait-il ?`,
      v: g,
      consigne: "Réponds par un nombre entier.",
      indice: "Le nombre de bouquets doit diviser à la fois le nombre de roses et le nombre de tulipes. On cherche le plus grand : c’est un PGCD.",
      explication: `Le nombre de bouquets est le $PGCD(${a}\\,;${b})=${g}$. Chaque bouquet contient ${m} roses et ${n} tulipes.`,
    });
  }
}

export const arithmetique: Chapitre = {
  id: "arithmetique",
  niveau: "seconde",
  titre: "Arithmétique",
  description: "PGCD, fractions irréductibles, nombres premiers, divisibilité",
  exercices: [
    { id: "pgcd", titre: "PGCD", description: "Calcule le plus grand diviseur commun." },
    { id: "fraction", titre: "Fraction irréductible", description: "Simplifie jusqu’au bout avec le PGCD." },
    { id: "premier", titre: "Nombres premiers", description: "Repère le nombre premier." },
    { id: "divisibilite", titre: "Critères de divisibilité", description: "Quel nombre est divisible par 3, 4, 5, 6, 9 ou 11 ?" },
    { id: "probleme", titre: "Problème de partage", description: "Bouquets, paquets : utilise le PGCD." },
    MELANGE,
  ],
  generateurs: { pgcd: ariPgcd, fraction: ariFraction, premier: ariPremier, divisibilite: ariDivisibilite, probleme: ariProbleme },
};

export const CHAPITRES_2NDE: Chapitre[] = [fonctions, evolutions, droites, equations2, stats2, arithmetique];
