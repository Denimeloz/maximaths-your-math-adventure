// Enquêtes de maths (façon cluedo) : chaque indice se gagne en résolvant un petit problème.
// Tout est tiré d'une graine : même graine, même enquête ; les réponses sont calculées par le code.

import * as college from "./contenu-enquetes.ts";

export type NiveauJeu = "6eme" | "5eme" | "4eme" | "3eme" | "seconde" | "premiere_spe" | "premiere_tc" | "premiere_stmg" | "terminale";

export const NIVEAUX_JEU: { id: NiveauJeu; titre: string }[] = [
  { id: "6eme", titre: "6ème" },
  { id: "5eme", titre: "5ème" },
  { id: "4eme", titre: "4ème" },
  { id: "3eme", titre: "3ème" },
  { id: "seconde", titre: "Seconde" },
  { id: "premiere_spe", titre: "Première spé maths" },
  { id: "premiere_tc", titre: "Première tronc commun" },
  { id: "premiere_stmg", titre: "Première STMG" },
  { id: "terminale", titre: "Terminale" },
];

export const niveauJeuValide = (v: string | null): v is NiveauJeu => NIVEAUX_JEU.some((n) => n.id === v);

/** Le niveau d'un lien : les anciens liens « premiere » (avant la séparation des parcours) mènent à la spé maths. */
export const niveauJeuDepuis = (v: string | null): NiveauJeu | null => (v === "premiere" ? "premiere_spe" : niveauJeuValide(v) ? v : null);

/** Quelques générateurs d'une liste, choisis par leur numéro (sert à bâtir les listes des parcours de Première). */
export const choisir = <T,>(liste: readonly T[], numeros: readonly number[]): T[] => numeros.map((i) => liste[i]);

// ---------------------------------------------------------------- hasard

export type Hasard = () => number;

export function hasard(graine: number): Hasard {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const entre = (h: Hasard, a: number, b: number) => a + Math.floor(h() * (b - a + 1));
const parmi = <T,>(h: Hasard, liste: readonly T[]): T => liste[Math.floor(h() * liste.length)];
function melanger<T>(h: Hasard, liste: readonly T[]): T[] {
  const r = [...liste];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// ---------------------------------------------------------------- problèmes

export interface Probleme {
  /** Énoncé, avec $...$ pour les formules. */
  enonce: string;
  /** Réponse attendue (nombre). */
  reponse: number;
  /** Précision de la réponse attendue, par exemple « arrondie au dixième ». */
  precision?: string;
  indice: string;
  explication: string;
}

type Generateur = (h: Hasard) => Probleme;

/** Écrit un nombre à la française (virgule, espace insécable pour les milliers). */
export const nb = (x: number): string => {
  const arrondi = Math.round(x * 1e6) / 1e6;
  return arrondi.toLocaleString("fr-FR", { maximumFractionDigits: 6 }).replace(/[\u202f\u00a0]/g, "\u00a0");
};
const m = (x: number) => nb(x).replace("-", "−");
const par = (x: number) => (x < 0 ? `(${m(x)})` : m(x));
const terme = (c: number, v: string, premier = false) => {
  if (c === 0) return "";
  const signe = c < 0 ? "-" : premier ? "" : "+";
  const val = Math.abs(c) === 1 ? "" : String(Math.abs(c));
  return `${signe}${val}${v}`;
};
const lin = (a: number, b: number) => `${terme(a, "x", true)}${b === 0 ? "" : b > 0 ? `+${b}` : String(b)}`;

const TRIPLETS: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10]];

const troisieme: Generateur[] = [
  (h) => {
    const [a, b, c] = parmi(h, TRIPLETS);
    const k = entre(h, 1, 3);
    return {
      enonce: `Un triangle ABC est rectangle en A, avec $AB = ${a * k}$ cm et $AC = ${b * k}$ cm. Quelle est la longueur de l'hypoténuse $BC$, en cm ?`,
      reponse: c * k,
      indice: "Théorème de Pythagore : BC² = AB² + AC².",
      explication: `$BC^2 = ${a * k}^2 + ${b * k}^2 = ${(a * a + b * b) * k * k}$, donc $BC = ${c * k}$ cm.`,
    };
  },
  (h) => {
    const prix = entre(h, 4, 30) * 10;
    const taux = parmi(h, [10, 20, 25, 30, 40]);
    return {
      enonce: `Un article coûte ${prix} €. Pendant les soldes, il est vendu avec ${taux} % de réduction. Quel est son nouveau prix, en euros ?`,
      reponse: (prix * (100 - taux)) / 100,
      indice: `Multiplie par ${(100 - taux) / 100 === 0.75 ? "0,75" : nb((100 - taux) / 100)}.`,
      explication: `$${prix} \\times ${nb((100 - taux) / 100)} = ${nb((prix * (100 - taux)) / 100)}$ €.`,
    };
  },
  (h) => {
    const a = entre(h, 2, 9);
    const x = entre(h, -6, 9);
    const b = entre(h, -12, 12);
    return {
      enonce: `Résous l'équation $${lin(a, b)} = ${a * x + b}$. Quelle est la valeur de $x$ ?`,
      reponse: x,
      indice: `Isole $${terme(a, "x", true)}$, puis divise par ${a}.`,
      explication: `$${terme(a, "x", true)} = ${a * x + b} ${b > 0 ? "-" : "+"} ${Math.abs(b)} = ${a * x}$, donc $x = ${x}$.`,
    };
  },
  (h) => {
    const notes = Array.from({ length: 5 }, () => entre(h, 6, 18));
    const reste = notes.reduce((s, v) => s + v, 0) % 5;
    if (reste !== 0) notes[0] += 5 - reste;
    const total = notes.reduce((s, v) => s + v, 0);
    return {
      enonce: `Voici les notes de Léa en maths : ${notes.join(" ; ")}. Quelle est sa moyenne ?`,
      reponse: total / 5,
      indice: "Additionne toutes les notes, puis divise par leur nombre.",
      explication: `$(${notes.join("+")}) \\div 5 = ${total / 5}$.`,
    };
  },
  (h) => {
    const a = entre(h, -5, 6) || 3;
    const b = entre(h, -9, 9);
    const n = entre(h, -4, 7);
    return {
      enonce: `Soit $f(x) = ${lin(a, b)}$. Calcule $f(${n})$.`,
      reponse: a * n + b,
      indice: `Remplace $x$ par ${n < 0 ? `(${n})` : n} dans la formule.`,
      explication: `$f(${n}) = ${a} \\times ${n < 0 ? `(${n})` : n} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${a * n + b}$.`,
    };
  },
  (h) => {
    const a = entre(h, 3, 12);
    const b = entre(h, 3, 9);
    const c = entre(h, 3, 8);
    return {
      enonce: `Un pavé droit mesure ${a} cm de long, ${b} cm de large et ${c} cm de haut. Quel est son volume, en cm³ ?`,
      reponse: a * b * c,
      indice: "Volume = longueur × largeur × hauteur.",
      explication: `$${a} \\times ${b} \\times ${c} = ${a * b * c}$ cm³.`,
    };
  },
  (h) => {
    const a = entre(h, 2, 9);
    const b = entre(h, 2, 9);
    const c = entre(h, 2, 9);
    return {
      enonce: `Calcule $${a} + ${b} \\times ${c}^2$.`,
      reponse: a + b * c * c,
      indice: "Priorités : d'abord la puissance, puis la multiplication, puis l'addition.",
      explication: `$${a} + ${b} \\times ${c * c} = ${a} + ${b * c * c} = ${a + b * c * c}$.`,
    };
  },
  (h) => {
    const n = entre(h, 3, 9);
    const k = entre(h, 2, 6);
    return {
      enonce: `Un triangle ABC est agrandi en A'B'C' avec un coefficient ${k}. Si $AB = ${n}$ cm, quelle est la longueur $A'B'$, en cm ?`,
      reponse: n * k,
      indice: "Toutes les longueurs sont multipliées par le coefficient.",
      explication: `$${n} \\times ${k} = ${n * k}$ cm.`,
    };
  },
  (h) => {
    const k = entre(h, 2, 9);
    return {
      enonce: `Un triangle ABC est rectangle en A. On a $BC = ${2 * k}$ cm et $\\widehat{ABC} = 30^\\circ$. Quelle est la longueur de $AC$, en cm ?`,
      reponse: k,
      indice: "Dans un triangle rectangle, $\\sin(30^\\circ) = 0{,}5$ et $\\sin = \\dfrac{\\text{côté opposé}}{\\text{hypoténuse}}$.",
      explication: `$AC = BC \\times \\sin 30^\\circ = ${2 * k} \\times 0{,}5 = ${k}$ cm.`,
    };
  },
  (h) => {
    const [a, b] = parmi(h, [[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5], [3, 7]] as const);
    const k = entre(h, 2, 9);
    return {
      enonce: `Une fleuriste a ${a * k} roses et ${b * k} tulipes. Elle veut faire le plus grand nombre possible de bouquets identiques en utilisant toutes les fleurs. Combien de bouquets fait-elle ?`,
      reponse: k,
      indice: "Cherche le plus grand diviseur commun des deux nombres.",
      explication: `Le PGCD de ${a * k} et ${b * k} est ${k} : elle fait ${k} bouquets.`,
    };
  },
  (h) => {
    const [a, b, c] = [entre(h, 2, 6), entre(h, 3, 8), entre(h, 2, 5)];
    return {
      enonce: `Un aquarium en forme de pavé droit mesure ${a} dm de long, ${b} dm de large et ${c} dm de haut. Quelle est sa contenance, en litres ?`,
      reponse: a * b * c,
      indice: "$1\\ \\text{dm}^3 = 1$ litre.",
      explication: `$${a} \\times ${b} \\times ${c} = ${a * b * c}$ dm³, soit ${a * b * c} litres.`,
    };
  },
  (h) => {
    const v = parmi(h, [12, 18, 24, 30, 36]);
    const t = parmi(h, [15, 20, 30, 40, 45]);
    const d = (v * t) / 60;
    return {
      enonce: `Un cycliste parcourt ${nb(d)} km en ${t} minutes à vitesse constante. Quelle est sa vitesse, en km/h ?`,
      reponse: v,
      indice: "Vitesse = distance ÷ durée, avec la durée exprimée en heures.",
      explication: `$${nb(d)} \\div \\dfrac{${t}}{60} = ${v}$ km/h.`,
    };
  },
  (h) => {
    const k = entre(h, 2, 5);
    const s = entre(h, 2, 9);
    return {
      enonce: `On agrandit une figure en multipliant ses longueurs par ${k}. Son aire initiale est ${s} cm². Quelle est l'aire de l'agrandissement, en cm² ?`,
      reponse: s * k * k,
      indice: "Les aires sont multipliées par le carré du rapport.",
      explication: `$${s} \\times ${k}^2 = ${s * k * k}$ cm².`,
    };
  },
  (h) => {
    const x = entre(h, -5, 9);
    const k = entre(h, 2, 6);
    const c = entre(h, 1, 12);
    return {
      enonce: `Programme de calcul : on choisit un nombre, on le multiplie par ${k}, puis on ajoute ${c}. On obtient ${nb(k * x + c)}. Quel nombre a-t-on choisi ?`,
      reponse: x,
      indice: "Remonte le programme à l'envers : soustrais, puis divise.",
      explication: `$(${nb(k * x + c)} - ${c}) \\div ${k} = ${x}$.`,
    };
  },
];

const seconde: Generateur[] = [
  (h) => {
    const xa = entre(h, -8, 6);
    const xb = xa + 2 * entre(h, 1, 6);
    return {
      enonce: `Dans un repère, $A(${xa}\\,;\\,${entre(h, -5, 5)})$ et $B(${xb}\\,;\\,${entre(h, -5, 5)})$. Quelle est l'abscisse du milieu de $[AB]$ ?`,
      reponse: (xa + xb) / 2,
      indice: "Abscisse du milieu = moyenne des abscisses.",
      explication: `$\\dfrac{${m(xa)} + ${m(xb)}}{2} = ${m((xa + xb) / 2)}$.`,
    };
  },
  (h) => {
    const taux = parmi(h, [5, 10, 20, 25, 50]);
    const v0 = entre(h, 4, 40) * 20;
    return {
      enonce: `Une grandeur de ${v0} augmente de ${taux} %. Quelle est sa nouvelle valeur ?`,
      reponse: (v0 * (100 + taux)) / 100,
      indice: `Le coefficient multiplicateur est ${nb((100 + taux) / 100)}.`,
      explication: `$${v0} \\times ${nb((100 + taux) / 100)} = ${nb((v0 * (100 + taux)) / 100)}$.`,
    };
  },
  (h) => {
    const a = entre(h, 1, 4);
    const b = entre(h, -6, 6);
    const c = entre(h, -8, 8);
    const x = entre(h, -4, 4);
    const v = a * x * x + b * x + c;
    return {
      enonce: `Soit $f(x) = ${terme(a, "x^2", true)}${b === 0 ? "" : terme(b, "x")}${c === 0 ? "" : c > 0 ? `+${c}` : c}$. Calcule $f(${x})$.`,
      reponse: v,
      indice: `Attention : $x^2$ avec $x = ${x}$ vaut ${x * x}.`,
      explication: `$f(${x}) = ${a} \\times ${x * x} ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\times ${x < 0 ? `(${x})` : x} ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${v}$.`,
    };
  },
  (h) => {
    const [a, b, c] = parmi(h, TRIPLETS);
    const k = entre(h, 1, 2);
    return {
      enonce: `Dans un repère orthonormé, le vecteur $\\vec{u}$ a pour coordonnées $(${a * k}\\,;\\,${b * k})$. Quelle est sa norme $\\|\\vec{u}\\|$ ?`,
      reponse: c * k,
      indice: "Norme = racine de (x² + y²).",
      explication: `$\\sqrt{${a * k}^2 + ${b * k}^2} = \\sqrt{${(a * a + b * b) * k * k}} = ${c * k}$.`,
    };
  },
  (h) => {
    const g = parmi(h, [3, 4, 5, 6, 7, 8, 9, 12]);
    const [u, v] = parmi(h, [[2, 3], [3, 5], [4, 5], [5, 7], [2, 5], [3, 4], [5, 6]] as const);
    return {
      enonce: `Quel est le PGCD de ${g * u} et ${g * v} ?`,
      reponse: g,
      indice: "Cherche le plus grand diviseur commun, ou utilise l'algorithme d'Euclide.",
      explication: `${g * u} = ${g} × ${u} et ${g * v} = ${g} × ${v}, avec ${u} et ${v} premiers entre eux : le PGCD est ${g}.`,
    };
  },
  (h) => {
    const x1 = entre(h, -3, 3);
    const y1 = entre(h, -4, 4);
    const pente = entre(h, -4, 4) || 2;
    const dx = entre(h, 1, 4);
    return {
      enonce: `La droite (AB) passe par $A(${x1}\\,;\\,${y1})$ et $B(${x1 + dx}\\,;\\,${y1 + pente * dx})$. Quel est son coefficient directeur ?`,
      reponse: pente,
      indice: "Coefficient directeur = (yB − yA) / (xB − xA).",
      explication: `$\\dfrac{${m(y1 + pente * dx)} - ${y1 < 0 ? `(${y1})` : y1}}{${m(x1 + dx)} - ${x1 < 0 ? `(${x1})` : x1}} = \\dfrac{${m(pente * dx)}}{${dx}} = ${m(pente)}$.`,
    };
  },
  (h) => {
    const sol = entre(h, 2, 12);
    return {
      enonce: `Résous $x^2 = ${sol * sol}$ avec $x > 0$. Quelle est la valeur de $x$ ?`,
      reponse: sol,
      indice: "Cherche le nombre positif dont le carré est donné.",
      explication: `$x = \\sqrt{${sol * sol}} = ${sol}$.`,
    };
  },
  (h) => {
    const v1 = entre(h, 1, 5) * 80;
    const t1 = parmi(h, [10, 20, 25, 50]);
    const t2 = parmi(h, [10, 20, 25, 50]);
    const final = (v1 * (100 + t1) * (100 - t2)) / 10000;
    return {
      enonce: `Un prix de ${v1} € augmente de ${t1} %, puis baisse de ${t2} %. Quel est le prix final, en euros ?`,
      reponse: final,
      indice: "Multiplie les deux coefficients multiplicateurs.",
      explication: `$${v1} \\times ${nb((100 + t1) / 100)} \\times ${nb((100 - t2) / 100)} = ${nb(final)}$.`,
    };
  },
  (h) => {
    const [a, b, c] = parmi(h, TRIPLETS);
    const k = entre(h, 1, 3);
    const [x1, y1] = [entre(h, -4, 3), entre(h, -4, 3)];
    return {
      enonce: `Dans un repère orthonormé, $A(${m(x1)}\\,;\\,${m(y1)})$ et $B(${m(x1 + a * k)}\\,;\\,${m(y1 + b * k)})$. Quelle est la distance $AB$ ?`,
      reponse: c * k,
      indice: "$AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.",
      explication: `$AB = \\sqrt{${a * k}^2 + ${b * k}^2} = \\sqrt{${(a * a + b * b) * k * k}} = ${c * k}$.`,
    };
  },
  (h) => {
    const a = entre(h, 2, 6);
    const b = entre(h, 2, 6);
    const k = parmi(h, [-3, -2, 2, 3]);
    return {
      enonce: `Les vecteurs $\\vec{u}(${a}\\,;\\,${b})$ et $\\vec{v}(x\\,;\\,${m(k * b)})$ sont colinéaires. Quelle est la valeur de $x$ ?`,
      reponse: k * a,
      indice: "Colinéaires : le déterminant $a\\,y' - x'\\,b$ est nul.",
      explication: `$${a} \\times ${par(k * b)} - x \\times ${b} = 0$ donne $x = ${m(k * a)}$.`,
    };
  },
  (h) => {
    const a = entre(h, -6, 7);
    const r = entre(h, 1, 8);
    return {
      enonce: `L'équation $|x ${a < 0 ? "+" : "-"} ${Math.abs(a)}| = ${r}$ a deux solutions. Quelle est leur somme ?`,
      reponse: 2 * a,
      indice: "Les deux solutions sont à la même distance du centre : elles sont symétriques.",
      explication: `Les solutions sont $${m(a - r)}$ et $${m(a + r)}$ ; leur somme vaut $${m(2 * a)}$.`,
    };
  },
  (h) => {
    const n = entre(h, 4, 12);
    return {
      enonce: `En Python : $s = 0$ puis, pour $i$ allant de 1 à ${n}, $s = s + i$. Quelle est la valeur finale de $s$ ?`,
      reponse: (n * (n + 1)) / 2,
      indice: "Additionne les entiers de 1 à n, ou utilise $\\dfrac{n(n+1)}{2}$.",
      explication: `$1 + 2 + \\dots + ${n} = \\dfrac{${n} \\times ${n + 1}}{2} = ${(n * (n + 1)) / 2}$.`,
    };
  },
  (h) => {
    const k = entre(h, 2, 9);
    const a = entre(h, 2, 6);
    return {
      enonce: `Pour $x = ${k}$, calcule $(x + ${a})^2 - x^2$.`,
      reponse: (k + a) ** 2 - k * k,
      indice: "Calcule chaque carré séparément, ou développe : $(x + a)^2 - x^2 = 2ax + a^2$.",
      explication: `$${k + a}^2 - ${k}^2 = ${(k + a) ** 2} - ${k * k} = ${(k + a) ** 2 - k * k}$.`,
    };
  },
  (h) => {
    const k = entre(h, 2, 12);
    return {
      enonce: `Quel est l'antécédent positif de $\\dfrac{1}{${k}}$ par la fonction inverse ?`,
      reponse: k,
      indice: "Résous $\\dfrac{1}{x} = \\dfrac{1}{" + k + "}$.",
      explication: `$\\dfrac{1}{x} = \\dfrac{1}{${k}}$ donne $x = ${k}$.`,
    };
  },
  (h) => {
    const n = entre(h, 5, 9);
    const p = entre(h, 1, 4);
    return {
      enonce: `Calcule $\\dfrac{2^{${n}}}{2^{${p}}}$.`,
      reponse: 2 ** (n - p),
      indice: "Un quotient de puissances du même nombre : on soustrait les exposants.",
      explication: `$2^{${n}-${p}} = 2^{${n - p}} = ${2 ** (n - p)}$.`,
    };
  },
];

const premiere: Generateur[] = [
  (h) => {
    const a = entre(h, 1, 3);
    const b = entre(h, -6, 6);
    const c = entre(h, -5, 3);
    return {
      enonce: `Calcule le discriminant $\\Delta$ de $${terme(a, "x^2", true)}${b === 0 ? "" : terme(b, "x")}${c === 0 ? "" : c > 0 ? `+${c}` : c}$.`,
      reponse: b * b - 4 * a * c,
      indice: "$\\Delta = b^2 - 4ac$.",
      explication: `$\\Delta = ${par(b)}^2 - 4 \\times ${a} \\times ${c < 0 ? `(${c})` : c} = ${b * b - 4 * a * c}$.`,
    };
  },
  (h) => {
    const a = entre(h, 1, 5);
    const b = entre(h, -6, 6);
    const n = entre(h, -3, 4);
    return {
      enonce: `Soit $f(x) = ${terme(a, "x^2", true)}${b === 0 ? "" : terme(b, "x")}$. Calcule $f'(${n})$.`,
      reponse: 2 * a * n + b,
      indice: `$f'(x) = ${2 * a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}$.`,
      explication: `$f'(${n}) = ${2 * a} \\times ${n < 0 ? `(${n})` : n} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${2 * a * n + b}$.`,
    };
  },
  (h) => {
    const u0 = entre(h, -5, 10);
    const r = entre(h, -4, 6) || 3;
    const n = entre(h, 6, 20);
    return {
      enonce: `La suite arithmétique $(u_n)$ a pour premier terme $u_0 = ${u0}$ et pour raison $r = ${r}$. Calcule $u_{${n}}$.`,
      reponse: u0 + n * r,
      indice: "$u_n = u_0 + n \\times r$.",
      explication: `$u_{${n}} = ${u0} + ${n} \\times ${m(r)} = ${u0 + n * r}$.`,
    };
  },
  (h) => {
    const q = parmi(h, [2, 3]);
    const n = entre(h, 3, 6);
    return {
      enonce: `La suite géométrique $(v_n)$ a pour premier terme $v_0 = 1$ et pour raison $q = ${q}$. Calcule $v_0 + v_1 + \\dots + v_{${n}}$.`,
      reponse: (q ** (n + 1) - 1) / (q - 1),
      indice: "$S = \\dfrac{q^{n+1} - 1}{q - 1}$ quand $v_0 = 1$.",
      explication: `$\\dfrac{${q}^{${n + 1}} - 1}{${q - 1}} = ${(q ** (n + 1) - 1) / (q - 1)}$.`,
    };
  },
  (h) => {
    const vals = [entre(h, 1, 4), entre(h, 5, 9), entre(h, 10, 20)];
    const pr = parmi(h, [[0.2, 0.5, 0.3], [0.5, 0.3, 0.2], [0.1, 0.6, 0.3]]);
    const e = vals.reduce((s, v, i) => s + v * pr[i], 0);
    return {
      enonce: `Une variable aléatoire $X$ prend les valeurs ${vals.join(", ")} avec les probabilités ${pr.map(nb).join(", ")}. Calcule l'espérance $E(X)$.`,
      reponse: Math.round(e * 100) / 100,
      precision: "au centième près",
      indice: "$E(X) = \\sum x_i \\, p_i$.",
      explication: `$${vals.map((v, i) => `${v} \\times ${nb(pr[i])}`).join(" + ")} = ${nb(Math.round(e * 100) / 100)}$.`,
    };
  },
  (h) => {
    const [a1, a2] = [entre(h, -4, 5), entre(h, -4, 5)];
    const [b1, b2] = [entre(h, -4, 5), entre(h, -4, 5)];
    return {
      enonce: `Dans un repère orthonormé, $\\vec{u}(${m(a1)}\\,;\\,${m(a2)})$ et $\\vec{v}(${m(b1)}\\,;\\,${m(b2)})$. Calcule $\\vec{u} \\cdot \\vec{v}$.`,
      reponse: a1 * b1 + a2 * b2,
      indice: "$x x' + y y'$.",
      explication: `$${m(a1)} \\times ${b1 < 0 ? `(${b1})` : b1} + ${a2 < 0 ? `(${a2})` : a2} \\times ${b2 < 0 ? `(${b2})` : b2} = ${a1 * b1 + a2 * b2}$.`,
    };
  },
  (h) => {
    const r1 = entre(h, -5, 5);
    const r2 = entre(h, -5, 5);
    const a = entre(h, 1, 3);
    return {
      enonce: `Le trinôme $${terme(a, "x^2", true)}${-a * (r1 + r2) === 0 ? "" : terme(-a * (r1 + r2), "x")}${a * r1 * r2 === 0 ? "" : a * r1 * r2 > 0 ? `+${a * r1 * r2}` : a * r1 * r2}$ a deux racines. Quelle est leur somme ?`,
      reponse: r1 + r2,
      indice: "La somme des racines vaut $-\\dfrac{b}{a}$.",
      explication: `Somme $= -\\dfrac{${-a * (r1 + r2)}}{${a}} = ${r1 + r2}$.`,
    };
  },
  (h) => {
    const p = parmi(h, [0.2, 0.3, 0.4, 0.5]);
    const n = entre(h, 3, 6);
    return {
      enonce: `$X$ suit la loi binomiale de paramètres $n = ${n * 5}$ et $p = ${nb(p)}$. Calcule son espérance $E(X)$.`,
      reponse: Math.round(n * 5 * p * 100) / 100,
      indice: "$E(X) = n \\times p$.",
      explication: `$${n * 5} \\times ${nb(p)} = ${nb(Math.round(n * 5 * p * 100) / 100)}$.`,
    };
  },
  (h) => {
    const a = entre(h, -5, 5);
    return {
      enonce: `Soit $f(x) = (x ${a < 0 ? "-" : "+"} ${Math.abs(a)})\\mathrm{e}^{x}$. Sa dérivée est $f'(x) = (x ${a + 1 < 0 ? "-" : "+"} ${Math.abs(a + 1)})\\mathrm{e}^{x}$. Pour quelle valeur de $x$ la dérivée s'annule-t-elle ?`,
      reponse: -a - 1,
      indice: "L'exponentielle ne s'annule jamais : résous $x + a + 1 = 0$.",
      explication: `$x ${a + 1 < 0 ? "-" : "+"} ${Math.abs(a + 1)} = 0$ donne $x = ${m(-a - 1)}$.`,
    };
  },
  (h) => {
    const [d, k, b] = parmi(h, [[30, 1, 6], [45, 1, 4], [60, 1, 3], [120, 2, 3], [135, 3, 4], [150, 5, 6]] as const);
    return {
      enonce: `Un angle mesure $\\dfrac{${k === 1 ? "" : k}\\pi}{${b}}$ radians. Quelle est sa mesure en degrés ?`,
      reponse: d,
      indice: "$\\pi$ radians correspondent à $180^\\circ$.",
      explication: `$\\dfrac{${k}}{${b}} \\times 180 = ${d}$ degrés.`,
    };
  },
  (h) => {
    const [p, q, r] = parmi(h, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
    const [a, b] = [entre(h, -4, 4), entre(h, -4, 4)];
    return {
      enonce: `Un cercle a pour centre $\\Omega(${m(a)}\\,;\\,${m(b)})$ et passe par $A(${m(a + p)}\\,;\\,${m(b + q)})$. Quel est son rayon ?`,
      reponse: r,
      indice: "Le rayon est la distance $\\Omega A$.",
      explication: `$\\Omega A = \\sqrt{${p}^2 + ${q}^2} = ${r}$.`,
    };
  },
  (h) => {
    const m1 = entre(h, 1, 5);
    const v = entre(h, 1, 9);
    return {
      enonce: `Pour une variable aléatoire $X$, $E(X^2) = ${v + m1 * m1}$ et $E(X) = ${m1}$. Calcule la variance $V(X)$.`,
      reponse: v,
      indice: "$V(X) = E(X^2) - (E(X))^2$.",
      explication: `$${v + m1 * m1} - ${m1}^2 = ${v}$.`,
    };
  },
  (h) => {
    const p = parmi(h, [0.1, 0.2, 0.3, 0.4, 0.5]);
    return {
      enonce: `$X$ suit la loi binomiale $\\mathcal{B}(2\\,;\\,${nb(p)})$. Calcule $P(X = 0)$.`,
      reponse: Math.round((1 - p) * (1 - p) * 100) / 100,
      indice: "$P(X = 0) = (1 - p)^n$.",
      explication: `$(1 - ${nb(p)})^2 = ${nb(Math.round((1 - p) * (1 - p) * 100) / 100)}$.`,
    };
  },
  (h) => {
    const [a, b] = [entre(h, 1, 5), entre(h, -5, 5) || 2];
    const [x0, y0] = [entre(h, -4, 4), entre(h, -4, 4)];
    return {
      enonce: `La droite $d$ d'équation $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}y + c = 0$ passe par le point $A(${m(x0)}\\,;\\,${m(y0)})$. Quelle est la valeur de $c$ ?`,
      reponse: -(a * x0 + b * y0),
      indice: "Remplace $x$ et $y$ par les coordonnées de $A$ et résous en $c$.",
      explication: `$${a} \\times ${par(x0)} ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\times ${par(y0)} + c = 0$ donne $c = ${m(-(a * x0 + b * y0))}$.`,
    };
  },
  (h) => {
    const a = entre(h, -4, 5);
    return {
      enonce: `Soit $f(x) = x^3 - 3x$. Calcule le nombre dérivé $f'(${m(a)})$.`,
      reponse: 3 * a * a - 3,
      indice: "$f'(x) = 3x^2 - 3$.",
      explication: `$3 \\times ${par(a)}^2 - 3 = ${3 * a * a - 3}$.`,
    };
  },
];

// Première tronc commun et STMG : le programme est plus court qu'en spé maths (ni trigonométrie, ni produit scalaire,
// ni loi binomiale), avec des rappels de Seconde (pourcentages, fonctions affines) pour garder des parties variées.
const premiereTc: Generateur[] = [...choisir(premiere, [2, 3]), ...choisir(seconde, [1, 2, 5, 7])];
const premiereStmg: Generateur[] = [...choisir(premiere, [0, 1, 2, 3, 4, 6]), ...choisir(seconde, [1])];

const GENERATEURS: Record<NiveauJeu, Generateur[]> = {
  "6eme": college.sixieme,
  "5eme": college.cinquieme,
  "4eme": college.quatrieme,
  "3eme": troisieme,
  seconde,
  premiere_spe: premiere,
  premiere_tc: premiereTc,
  premiere_stmg: premiereStmg,
  terminale: college.terminale,
};

// ---------------------------------------------------------------- enquêtes

export interface Attribut {
  nom: string;
  valeurs: [string, string];
}

export interface Scenario {
  id: string;
  titre: string;
  accroche: string;
  /** Ce qui a disparu. */
  objet: string;
  /** Où c'est arrivé. */
  lieu: string;
}

export const SCENARIOS: Scenario[] = [
  { id: "compas", titre: "Qui a pris le compas d'or ?", accroche: "Le compas d'or du club de maths a disparu pendant la récréation. Six personnes étaient dans la salle. Résous les problèmes pour obtenir des indices et démasque le coupable.", objet: "le compas d'or", lieu: "la salle de maths" },
  { id: "calculatrice", titre: "La calculatrice mystère", accroche: "La calculatrice du professeur a disparu juste avant le contrôle. Chaque indice se cache derrière un calcul.", objet: "la calculatrice du professeur", lieu: "le bureau du professeur" },
  { id: "theoreme", titre: "Le théorème volé", accroche: "Le cahier qui contient la démonstration du grand théorème a été volé au CDI. Un seul suspect colle à tous les indices.", objet: "le cahier de démonstrations", lieu: "le CDI" },
  { id: "cle", titre: "La clé du laboratoire", accroche: "La clé de la salle d'informatique a disparu juste avant le cours d'algorithmique. Chaque indice se cache derrière un calcul.", objet: "la clé du laboratoire", lieu: "la salle d'informatique" },
  { id: "trophee", titre: "Le trophée du tournoi", accroche: "Le trophée du grand tournoi de maths a disparu pendant la remise des prix. Retrouve celui qui l'a emporté, indice après indice.", objet: "le trophée du tournoi", lieu: "le hall du lycée" },
  { id: "cartable", titre: "Le cartable des copies", accroche: "Le cartable qui contenait toutes les copies du dernier devoir a disparu. Un seul suspect colle à tous les indices.", objet: "le cartable des copies", lieu: "la salle des professeurs" },
];

const NOMS = ["Euclide", "Pascal", "Fermat", "Gauss", "Germain", "Noether", "Descartes", "Thalès", "Fibonacci", "Lovelace", "Ramanujan", "Hypatie"] as const;
const TITRES = ["M.", "Mme"] as const;

const ATTRIBUTS: Attribut[] = [
  { nom: "lunettes", valeurs: ["porte des lunettes", "ne porte pas de lunettes"] },
  { nom: "gaucher", valeurs: ["est gaucher", "est droitier"] },
  { nom: "écharpe", valeurs: ["porte une écharpe", "ne porte pas d'écharpe"] },
  { nom: "cartable", valeurs: ["a un cartable rouge", "a un cartable bleu"] },
];

export interface Suspect {
  nom: string;
  /** Pour chaque attribut utilisé : 0 ou 1 (valeur de l'attribut). */
  traits: number[];
  couleur: string;
}

export interface Enquete {
  scenario: Scenario;
  niveau: NiveauJeu;
  graine: number;
  suspects: Suspect[];
  coupable: number;
  /** Les attributs retenus, dans l'ordre où les indices se débloquent. */
  attributs: Attribut[];
  problemes: Probleme[];
}

const COULEURS = ["#2563eb", "#ea580c", "#16a34a", "#db2777", "#7c3aed", "#0891b2"];
const NB_INDICES = 3;
const NB_SUSPECTS = 6;

export function genererEnquete(niveau: NiveauJeu, scenarioId: string, graine: number): Enquete {
  const h = hasard(graine * 31 + scenarioId.length * 7 + niveau.length);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const attributs = melanger(h, ATTRIBUTS).slice(0, NB_INDICES);

  // six combinaisons distinctes parmi les huit possibles : un seul coupable reste après les trois indices
  const combos = melanger(h, Array.from({ length: 8 }, (_, i) => [(i >> 2) & 1, (i >> 1) & 1, i & 1])).slice(0, NB_SUSPECTS);
  const noms = melanger(h, NOMS).slice(0, NB_SUSPECTS);
  const suspects: Suspect[] = combos.map((traits, i) => ({
    nom: `${parmi(h, TITRES)} ${noms[i]}`,
    traits,
    couleur: COULEURS[i],
  }));
  const coupable = entre(h, 0, NB_SUSPECTS - 1);

  // trois problèmes différents (énoncés distincts)
  const vus = new Set<string>();
  const problemes: Probleme[] = [];
  const gens = GENERATEURS[niveau];
  let essais = 0;
  while (problemes.length < NB_INDICES && essais++ < 200) {
    const p = parmi(h, gens)(h);
    if (vus.has(p.enonce)) continue;
    vus.add(p.enonce);
    problemes.push(p);
  }
  return { scenario, niveau, graine, suspects, coupable, attributs, problemes };
}

/** Texte de l'indice n (0, 1, 2) : ce que le coupable a de particulier. */
export const texteIndice = (e: Enquete, n: number): string => `Le coupable ${e.attributs[n].valeurs[e.suspects[e.coupable].traits[n]]}.`;

/** Suspects encore possibles quand les n premiers indices sont obtenus. */
export function suspectsRestants(e: Enquete, indicesObtenus: number): number[] {
  const coupable = e.suspects[e.coupable];
  return e.suspects.map((s, i) => ({ s, i })).filter(({ s }) => s.traits.slice(0, indicesObtenus).every((t, k) => t === coupable.traits[k])).map(({ i }) => i);
}

/** Libellé d'un trait d'un suspect, pour l'afficher sur sa fiche. */
export const traitDe = (e: Enquete, s: Suspect, k: number): string => e.attributs[k].valeurs[s.traits[k]];

// ---------------------------------------------------------------- réponses

/** Lit une réponse tapée : virgule ou point, fraction « 3/8 », espaces ignorés. */
export function lireNombre(texte: string): number | null {
  const t = texte.trim().replace(/\s/g, "").replace(",", ".").replace("−", "-");
  if (!t) return null;
  const frac = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(t);
  if (frac) return Number(frac[2]) === 0 ? null : Number(frac[1]) / Number(frac[2]);
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export const estJuste = (saisie: string, p: Probleme): boolean => {
  const v = lireNombre(saisie);
  return v !== null && Math.abs(v - p.reponse) < 1e-6 + Math.abs(p.reponse) * 1e-9;
};

/** Score sur 100 : chaque indice trouvé du premier coup vaut plus, et une mauvaise accusation coûte cher. */
export function scoreEnquete(premiersCoups: number, indicesAides: number, accusationsRatees: number): number {
  const base = premiersCoups * 25 + (NB_INDICES - premiersCoups) * 12 - indicesAides * 4;
  return Math.max(0, Math.min(100, base + 25 - accusationsRatees * 15));
}

export const NB_INDICES_ENQUETE = NB_INDICES;
