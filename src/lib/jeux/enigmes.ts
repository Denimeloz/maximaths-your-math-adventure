// Énigmes de maths : nombre mystère, suites logiques, balances, carrés magiques, petits problèmes de logique.
// Tout est tiré d'une graine ; les réponses sont calculées (et le nombre mystère est vérifié : une seule solution).
import { entre, hasard, melanger, parmi, type Hasard } from "../exercices/commun.ts";
import type { NiveauJeu } from "./enquetes.ts";

export const NB_ENIGMES = 5;

export interface Enigme {
  type: string;
  titre: string;
  /** Énoncé, lignes séparées par \n, formules entre $...$. */
  enonce: string;
  /** Un tableau à afficher sous l'énoncé (carré magique) ; null = case à trouver. */
  grille?: (number | null)[][];
  reponse: number;
  indice: string;
  explication: string;
}

type Generateur = (h: Hasard, niveau: NiveauJeu) => Enigme;

// ---------------------------------------------------------------- nombre mystère

interface Propriete {
  texte: string;
  vrai: (n: number) => boolean;
}

const chiffres = (n: number) => String(n).split("").map(Number);
const estPremier = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
const estCarre = (n: number) => Number.isInteger(Math.sqrt(n));

function proprietes(h: Hasard, secret: number): Propriete[] {
  const liste: Propriete[] = [];
  for (const k of [3, 4, 5, 6, 7, 9, 11]) {
    liste.push({ texte: `suis un multiple de ${k}`, vrai: (n) => n % k === 0 });
    liste.push({ texte: `ne suis pas un multiple de ${k}`, vrai: (n) => n % k !== 0 });
  }
  liste.push({ texte: "suis pair", vrai: (n) => n % 2 === 0 });
  liste.push({ texte: "suis impair", vrai: (n) => n % 2 === 1 });
  liste.push({ texte: "suis un carré parfait", vrai: estCarre });
  liste.push({ texte: "ne suis pas un carré parfait", vrai: (n) => !estCarre(n) });
  liste.push({ texte: "suis un nombre premier", vrai: estPremier });
  liste.push({ texte: "ne suis pas un nombre premier", vrai: (n) => !estPremier(n) });
  for (const s of [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]) liste.push({ texte: `ai des chiffres dont la somme vaut ${s}`, vrai: (n) => chiffres(n).reduce((a, b) => a + b, 0) === s });
  for (let u = 0; u <= 9; u++) liste.push({ texte: `ai pour chiffre des unités ${u}`, vrai: (n) => n % 10 === u });
  const borne = Math.round(secret / 10) * 10;
  liste.push({ texte: `suis inférieur à ${borne + entre(h, 1, 15)}`, vrai: (n) => n < borne + 1 });
  return liste;
}

/** Les énigmes un peu plus simples du collège. */
const college = (niveau: NiveauJeu) => ["6eme", "5eme", "4eme", "3eme"].includes(niveau);

const nombreMystere: Generateur = (h, niveau) => {
  const max = college(niveau) ? 99 : niveau === "seconde" ? 150 : 250;
  for (let essai = 0; essai < 300; essai++) {
    const secret = entre(h, 12, max);
    // les propriétés avec une borne sont construites à part pour rester vraies
    const bas = Math.max(10, secret - entre(h, 5, 25));
    const haut = secret + entre(h, 5, 25);
    const toutes: Propriete[] = [
      ...proprietes(h, secret).filter((p) => !p.texte.startsWith("suis inférieur")),
      { texte: `suis plus grand que ${bas}`, vrai: (n) => n > bas },
      { texte: `suis plus petit que ${haut}`, vrai: (n) => n < haut },
    ].filter((p) => p.vrai(secret));
    let candidats = Array.from({ length: max - 9 }, (_, i) => i + 10);
    const retenues: Propriete[] = [];
    for (const p of melanger(h, toutes)) {
      const reste = candidats.filter(p.vrai);
      if (reste.length === candidats.length) continue; // n'apprend rien
      candidats = reste;
      retenues.push(p);
      if (candidats.length === 1 || retenues.length >= 5) break;
    }
    if (candidats.length !== 1 || retenues.length < 3) continue;
    return {
      type: "nombre-mystere",
      titre: "Nombre mystère",
      enonce: `Je suis un nombre entier entre 10 et ${max}.\n${retenues.map((p, i) => `${i + 1}. Je ${p.texte}.`).join("\n")}\nQui suis-je ?`,
      reponse: secret,
      indice: "Commence par la propriété qui élimine le plus de nombres, puis teste ceux qui restent.",
      explication: `Seul ${secret} vérifie les ${retenues.length} propriétés à la fois.`,
    };
  }
  throw new Error("nombre mystère introuvable");
};

// ---------------------------------------------------------------- suites logiques

const suiteLogique: Generateur = (h, niveau) => {
  const types = college(niveau) ? ["arith", "carres", "diff"] : ["arith", "carres", "diff", "geo", "fibo"];
  const t = parmi(h, types);
  let termes: number[] = [];
  let regle = "";
  if (t === "arith") {
    const a = entre(h, 1, 20);
    const r = entre(h, 2, 9) * parmi(h, [1, 1, -1]);
    termes = Array.from({ length: 6 }, (_, i) => a + i * r);
    regle = `on ajoute ${r < 0 ? `(${r})` : r} à chaque fois`;
  } else if (t === "carres") {
    const c = entre(h, -3, 6);
    termes = Array.from({ length: 6 }, (_, i) => (i + 1) ** 2 + c);
    regle = `ce sont les carrés 1, 4, 9, 16... ${c >= 0 ? `plus ${c}` : `moins ${-c}`}`;
  } else if (t === "diff") {
    const a = entre(h, 1, 10);
    const d0 = entre(h, 1, 4);
    const e = entre(h, 1, 3);
    termes = [a];
    for (let i = 0; i < 5; i++) termes.push(termes[i] + d0 + e * i);
    regle = `les écarts successifs valent ${d0}, ${d0 + e}, ${d0 + 2 * e}... et augmentent de ${e} à chaque fois`;
  } else if (t === "geo") {
    const a = entre(h, 1, 5);
    const q = parmi(h, [2, 3]);
    termes = Array.from({ length: 6 }, (_, i) => a * q ** i);
    regle = `on multiplie par ${q} à chaque fois`;
  } else {
    const a = entre(h, 1, 4);
    const b = entre(h, 1, 6);
    termes = [a, b];
    for (let i = 2; i < 6; i++) termes.push(termes[i - 1] + termes[i - 2]);
    regle = "chaque terme est la somme des deux précédents";
  }
  const donnes = termes.slice(0, 5);
  return {
    type: "suite",
    titre: "Suite logique",
    enonce: `Complète la suite :\n${donnes.join(" ; ")} ; ?`,
    reponse: termes[5],
    indice: "Regarde l'écart entre deux termes consécutifs, puis le rapport.",
    explication: `Ici ${regle}. Le terme suivant est ${termes[5]}.`,
  };
};

// ---------------------------------------------------------------- balances

const FRUITS: [string, string][] = [["🍎", "pomme"], ["🍌", "banane"], ["🍇", "raisin"], ["🍓", "fraise"], ["🍊", "orange"]];

const balance: Generateur = (h, niveau) => {
  const [f1, f2, f3] = melanger(h, FRUITS);
  const max = college(niveau) ? 9 : 14;
  const a = entre(h, 2, max);
  const b = entre(h, 2, max);
  const c = entre(h, 2, max);
  const rep = (s: string, n: number) => Array(n).fill(s).join(" ");
  const k = entre(h, 2, 3);
  return {
    type: "balance",
    titre: "Les fruits du marché",
    enonce: `${rep(f1[0], k)} = ${k * a}\n${f1[0]} + ${rep(f2[0], 2)} = ${a + 2 * b}\n${f2[0]} + ${rep(f3[0], 2)} = ${b + 2 * c}\n${f1[0]} + ${f2[0]} + ${f3[0]} = ?`,
    reponse: a + b + c,
    indice: `La première ligne donne le prix d'une ${f1[1]}.`,
    explication: `${f1[1]} = ${a}, puis ${f2[1]} = (${a + 2 * b} − ${a}) ÷ 2 = ${b}, puis ${f3[1]} = (${b + 2 * c} − ${b}) ÷ 2 = ${c}. Total : ${a} + ${b} + ${c} = ${a + b + c}.`,
  };
};

// ---------------------------------------------------------------- carré magique

const carreMagique: Generateur = (h) => {
  const base = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  const k = entre(h, 1, 4);
  const d = entre(h, 0, 6);
  // le carré peut être retourné ou pivoté
  let g = base.map((l) => [...l]);
  for (let r = entre(h, 0, 3); r > 0; r--) g = g[0].map((_, j) => g.map((l) => l[j]).reverse());
  const valeurs = g.map((l) => l.map((x) => x * k + d));
  const lignes: number[][][] = [];
  for (let i = 0; i < 3; i++) {
    lignes.push([[i, 0], [i, 1], [i, 2]]);
    lignes.push([[0, i], [1, i], [2, i]]);
  }
  lignes.push([[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]);
  const ai = entre(h, 0, 2);
  const aj = entre(h, 0, 2);
  const lignesA = lignes.filter((l) => l.some(([i, j]) => i === ai && j === aj));
  const ligneUtile = parmi(h, lignesA);
  // une seconde case cachée, hors de la ligne utile
  const autres: [number, number][] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i !== ai || j !== aj) && !ligneUtile.some(([x, y]) => x === i && y === j)) autres.push([i, j]);
  const [bi, bj] = parmi(h, autres);
  const cache = (i: number, j: number) => (i === ai && j === aj) || (i === bi && j === bj);
  const grille: (number | null)[][] = valeurs.map((l, i) => l.map((v, j) => (i === ai && j === aj ? ETOILE : cache(i, j) ? null : v)));
  const complete = lignes.find((l) => !l.some(([i, j]) => cache(i, j))) as number[][];
  const somme = complete.reduce((t, [i, j]) => t + valeurs[i][j], 0);
  const connus = ligneUtile.filter(([i, j]) => i !== ai || j !== aj).map(([i, j]) => valeurs[i][j]);
  return {
    type: "carre-magique",
    titre: "Carré magique",
    enonce: "Dans ce carré magique, les lignes, les colonnes et les deux diagonales ont toutes la même somme. Une case est cachée par un « ? » : tu n'as pas besoin de la trouver. Quel nombre faut-il écrire à la place de l'étoile ?",
    grille,
    reponse: valeurs[ai][aj],
    indice: "Trouve une ligne, une colonne ou une diagonale déjà complète : elle donne la somme magique.",
    explication: `Une ligne complète donne la somme magique : ${complete.map(([i, j]) => valeurs[i][j]).join(" + ")} = ${somme}. La ligne de l'étoile contient ${connus.join(" et ")} : ${somme} − ${connus.join(" − ")} = ${valeurs[ai][aj]}.`,
  };
};

// ---------------------------------------------------------------- petits problèmes

const parking: Generateur = (h) => {
  const c = entre(h, 4, 16);
  const mo = entre(h, 4, 16);
  return {
    type: "parking",
    titre: "Au parking",
    enonce: `Un parking contient des voitures (4 roues) et des motos (2 roues). On compte ${c + mo} véhicules et ${4 * c + 2 * mo} roues. Combien y a-t-il de voitures ?`,
    reponse: c,
    indice: `Si tous les véhicules étaient des motos, il y aurait ${2 * (c + mo)} roues.`,
    explication: `Il manque ${4 * c + 2 * mo} − ${2 * (c + mo)} = ${2 * c} roues, et chaque voiture en apporte 2 de plus : ${c} voitures.`,
  };
};

const poignees: Generateur = (h, niveau) => {
  const n = entre(h, 5, 14);
  const total = (n * (n - 1)) / 2;
  if (college(niveau) || h() < 0.4) {
    return {
      type: "poignees",
      titre: "Poignées de main",
      enonce: `${n} amis se retrouvent. Chacun serre la main de chacun des autres, une seule fois. Combien y a-t-il de poignées de main en tout ?`,
      reponse: total,
      indice: `Chacun serre ${n - 1} mains, mais chaque poignée est comptée deux fois.`,
      explication: `$${n} \\times ${n - 1} \\div 2 = ${total}$.`,
    };
  }
  return {
    type: "poignees",
    titre: "Poignées de main",
    enonce: `Dans une fête, chaque invité serre la main de chacun des autres, une seule fois. Il y a eu ${total} poignées de main. Combien y avait-il d'invités ?`,
    reponse: n,
    indice: "Pour n invités, le nombre de poignées est $\\dfrac{n(n-1)}{2}$. Essaie des valeurs de n.",
    explication: `$\\dfrac{${n} \\times ${n - 1}}{2} = ${total}$ : il y avait ${n} invités.`,
  };
};

const sommeProduit: Generateur = (h) => {
  const a = entre(h, 2, 14);
  const b = a + entre(h, 1, 9);
  return {
    type: "somme-produit",
    titre: "Deux nombres",
    enonce: `Deux nombres entiers positifs ont pour somme ${a + b} et pour produit ${a * b}. Quel est le plus grand des deux ?`,
    reponse: b,
    indice: "Cherche les couples d'entiers dont la somme est donnée, et regarde leur produit.",
    explication: `${a} + ${b} = ${a + b} et ${a} × ${b} = ${a * b}, donc le plus grand est ${b}.`,
  };
};

const unites: Generateur = (h) => {
  const a = parmi(h, [2, 3, 7, 8, 9]);
  const n = entre(h, 20, 99);
  const seq: number[] = [a % 10];
  while ((seq[seq.length - 1] * a) % 10 !== seq[0]) seq.push((seq[seq.length - 1] * a) % 10);
  const longueur = seq.length;
  const res = seq[(n - 1) % longueur];
  return {
    type: "chiffre-unites",
    titre: "Chiffre des unités",
    enonce: `Quel est le chiffre des unités de $${a}^{${n}}$ ?`,
    reponse: res,
    indice: `Écris les chiffres des unités de $${a}^1$, $${a}^2$, $${a}^3$... : ils se répètent.`,
    explication: `Les chiffres des unités se répètent par blocs de ${longueur} : ${seq.join(", ")}. Comme ${n} = ${Math.floor((n - 1) / longueur)} × ${longueur} + ${((n - 1) % longueur) + 1}, c'est ${res}.`,
  };
};

const GENERATEURS: Record<NiveauJeu, Generateur[]> = {
  "6eme": [nombreMystere, suiteLogique, balance, carreMagique, parking, poignees],
  "5eme": [nombreMystere, suiteLogique, balance, carreMagique, parking, poignees],
  "4eme": [nombreMystere, suiteLogique, balance, carreMagique, parking, poignees],
  "3eme": [nombreMystere, suiteLogique, balance, carreMagique, parking, poignees],
  seconde: [nombreMystere, suiteLogique, balance, carreMagique, parking, poignees, sommeProduit],
  // des énigmes de logique : les trois parcours de Première jouent les mêmes types
  premiere_spe: [nombreMystere, suiteLogique, balance, carreMagique, poignees, sommeProduit, unites],
  premiere_tc: [nombreMystere, suiteLogique, balance, carreMagique, poignees, sommeProduit, unites],
  premiere_stmg: [nombreMystere, suiteLogique, balance, carreMagique, poignees, sommeProduit, unites],
  terminale: [nombreMystere, suiteLogique, balance, carreMagique, poignees, sommeProduit, unites],
};

/** Une énigme au hasard, du type demandé si on le précise. */
export function genererEnigme(niveau: NiveauJeu, graine: number): Enigme {
  const h = hasard(graine);
  return parmi(h, GENERATEURS[niveau])(h, niveau);
}

/** Une série de cinq énigmes, de types différents autant que possible. */
export function genererSerieEnigmes(niveau: NiveauJeu, graine: number): Enigme[] {
  const h = hasard(graine);
  const gens = melanger(h, GENERATEURS[niveau]);
  const vus = new Set<string>();
  const serie: Enigme[] = [];
  for (let i = 0; serie.length < NB_ENIGMES && i < 100; i++) {
    const e = gens[i % gens.length](h, niveau);
    if (vus.has(e.enonce)) continue;
    vus.add(e.enonce);
    serie.push(e);
  }
  return serie;
}

/** Une graine commune à tous pour un jour donné (l'énigme du jour). */
export function graineDuJour(date = new Date()): number {
  const j = `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(2, "0")}`;
  return Number(j) % 1_000_003;
}

export const ETOILE = -999999;
