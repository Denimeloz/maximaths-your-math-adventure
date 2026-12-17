// MaxiPixel : des calculs dont le résultat donne une couleur. Chaque compétence sait fabriquer des calculs de trois
// niveaux ; on en fabrique beaucoup, on les range par résultat, puis on associe un résultat à chaque couleur du motif.
// Tout est calculé ici, sans serveur : ce sont des calculs fabriqués au hasard, pas des questions à garder secrètes.
import { MOTIFS, type Motif } from "./motifs.ts";

export type Niveau = 1 | 2 | 3;
export type Hasard = () => number;

export interface Calcul {
  /** Le calcul, en LaTeX (sans les $). */
  tex: string;
  /** Ce qui suit le calcul à l'écran : « = » ou « donc x = ». */
  invite: string;
  /** La réponse attendue : un entier. */
  valeur: number;
  /** Le calcul écrit pour l'ordinateur et ce qu'il doit valoir : sert aux tests (autre chemin de calcul). */
  verif: { ascii: string; vaut: number };
}

export interface Competence {
  id: string;
  nom: string;
  description: string;
  niveaux: [string, string, string];
  fabriquer: (niveau: Niveau, h: Hasard) => Calcul | null;
}

// ---------- outils ----------

export const entier = (h: Hasard, min: number, max: number) => min + Math.floor(h() * (max - min + 1));
const choix = <T,>(h: Hasard, liste: T[]): T => liste[Math.floor(h() * liste.length)];
const peutEtreEntier = (x: number) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;

/** Un relatif entre parenthèses quand il est négatif : (-7). */
const par = (n: number) => (n < 0 ? `(${n})` : String(n));
const sg = (n: number) => String(n);
const dec = (x: number) => String(x).replace(".", "{,}");

function calcul(tex: string, ascii: string, valeur: number, invite = "="): Calcul | null {
  if (!peutEtreEntier(valeur)) return null;
  const v = Math.round(valeur);
  return { tex, invite, valeur: v, verif: { ascii, vaut: v } };
}

// ---------- les compétences ----------

const relatifs: Competence["fabriquer"] = (niveau, h) => {
  if (niveau === 1) {
    const a = entier(h, -12, 12), b = entier(h, -12, 12), op = choix(h, ["+", "-"]);
    const v = op === "+" ? a + b : a - b;
    return calcul(`${sg(a)} ${op} ${par(b)}`, `${sg(a)}${op}${par(b)}`, v);
  }
  if (niveau === 2) {
    if (h() < 0.5) {
      const a = entier(h, -10, 10), b = entier(h, -10, 10), c = entier(h, -10, 10);
      const o1 = choix(h, ["+", "-"]), o2 = choix(h, ["+", "-"]);
      const v = (o1 === "+" ? a + b : a - b) + (o2 === "+" ? c : -c);
      return calcul(`${sg(a)} ${o1} ${par(b)} ${o2} ${par(c)}`, `${sg(a)}${o1}${par(b)}${o2}${par(c)}`, v);
    }
    const a = entier(h, -9, 9), b = entier(h, -9, 9);
    return calcul(`${par(a)} \\times ${par(b)}`, `${par(a)}*${par(b)}`, a * b);
  }
  if (h() < 0.5) {
    const b = entier(h, -9, 9) || 3, q = entier(h, -9, 9), a = b * q;
    return calcul(`${par(a)} \\div ${par(b)}`, `${par(a)}/${par(b)}`, q);
  }
  const a = entier(h, -9, 9), b = entier(h, -9, 9), c = entier(h, -15, 15);
  return calcul(`${par(a)} \\times ${par(b)} + ${par(c)}`, `${par(a)}*${par(b)}+${par(c)}`, a * b + c);
};

const priorites: Competence["fabriquer"] = (niveau, h) => {
  if (niveau === 1) {
    const a = entier(h, 1, 12), b = entier(h, 2, 9), c = entier(h, 2, 9);
    return h() < 0.5
      ? calcul(`${a} + ${b} \\times ${c}`, `${a}+${b}*${c}`, a + b * c)
      : calcul(`${a * 2 + 10} - ${b} \\times ${c}`, `${a * 2 + 10}-${b}*${c}`, a * 2 + 10 - b * c);
  }
  if (niveau === 2) {
    const a = entier(h, 1, 12), b = entier(h, 1, 12), c = entier(h, 2, 9), d = entier(h, 1, 20);
    return choix(h, [
      () => calcul(`(${a} + ${b}) \\times ${c}`, `(${a}+${b})*${c}`, (a + b) * c),
      () => calcul(`${d} + ${a} \\times ${c} - ${b}`, `${d}+${a}*${c}-${b}`, d + a * c - b),
      () => calcul(`${a} \\times ${c} - ${b} \\times 2`, `${a}*${c}-${b}*2`, a * c - b * 2),
    ])();
  }
  const a = entier(h, 1, 15), b = entier(h, 1, 15), c = entier(h, 1, 9), d = entier(h, 2, 6);
  return choix(h, [
    () => calcul(`(${a} - ${b}) \\times (${c} + ${d})`, `(${a}-${b})*(${c}+${d})`, (a - b) * (c + d)),
    () => calcul(`${a} - (${b} - ${c}) \\times ${d}`, `${a}-(${b}-${c})*${d}`, a - (b - c) * d),
    () => calcul(`${a} + (${b * d} - ${c * d}) \\div ${d}`, `${a}+(${b * d}-${c * d})/${d}`, a + (b - c)),
  ])();
};

const fractions: Competence["fabriquer"] = (niveau, h) => {
  const frac = (n: number, d: number) => `\\frac{${n}}{${d}}`;
  if (niveau === 1) {
    const d = choix(h, [2, 3, 4, 5]), n = entier(h, 1, d - 1), k = entier(h, 1, 6) * d;
    return calcul(`${frac(n, d)} \\times ${k}`, `${n}/${d}*${k}`, (n * k) / d);
  }
  if (niveau === 2) {
    const d = choix(h, [2, 3, 4, 5, 6]), total = d * entier(h, 1, 12), op = choix(h, ["+", "-"]);
    // la somme (ou la différence) des numérateurs est un multiple de d : le résultat est entier
    const n2 = op === "+" ? entier(h, 1, Math.max(1, total - 1)) : entier(h, 1, 4 * d);
    const n1 = op === "+" ? total - n2 : total + n2;
    return calcul(`${frac(n1, d)} ${op} ${frac(n2, d)}`, `${n1}/${d}${op}${n2}/${d}`, total / d);
  }
  const d1 = choix(h, [2, 3, 4, 5]), d2 = choix(h, [2, 3, 4, 5]);
  const n1 = entier(h, 1, d1 - 1), n2 = entier(h, 1, d2 - 1), k1 = d1 * entier(h, 1, 5), k2 = d2 * entier(h, 1, 5);
  return calcul(
    `${frac(n1, d1)} \\times ${k1} + ${frac(n2, d2)} \\times ${k2}`,
    `${n1}/${d1}*${k1}+${n2}/${d2}*${k2}`,
    (n1 * k1) / d1 + (n2 * k2) / d2,
  );
};

const puissances: Competence["fabriquer"] = (niveau, h) => {
  if (niveau === 1) {
    return choix(h, [
      () => { const a = entier(h, 2, 12); return calcul(`${a}^2`, `${a}^2`, a * a); },
      () => { const a = entier(h, 2, 9), b = entier(h, 1, 9); return calcul(`${a}^2 + ${b}`, `${a}^2+${b}`, a * a + b); },
      () => { const a = entier(h, 3, 10), b = entier(h, 1, 9); return calcul(`${a}^2 - ${b}`, `${a}^2-${b}`, a * a - b); },
      () => { const n = entier(h, 2, 6), b = entier(h, 0, 9); return calcul(b ? `2^${n} + ${b}` : `2^${n}`, `2^${n}+${b}`, 2 ** n + b); },
      () => { const n = entier(h, 1, 3); return calcul(`10^${n}`, `10^${n}`, 10 ** n); },
    ])();
  }
  if (niveau === 2) {
    return choix(h, [
      () => { const a = entier(h, 2, 15); return calcul(`\\sqrt{${a * a}}`, `sqrt(${a * a})`, a); },
      () => { const a = entier(h, 2, 12), b = entier(h, 1, 20); return calcul(`\\sqrt{${a * a}} + ${b}`, `sqrt(${a * a})+${b}`, a + b); },
      () => { const a = entier(h, 2, 4), b = entier(h, 1, 5); return calcul(`${a}^3 \\times ${b}`, `${a}^3*${b}`, a ** 3 * b); },
      () => { const a = entier(h, 2, 9), b = entier(h, 2, 5); return calcul(`${a}^2 \\times ${b}`, `${a}^2*${b}`, a * a * b); },
      () => { const a = entier(h, 3, 12), b = entier(h, 1, 30); return calcul(`${a}^2 + ${b}`, `${a}^2+${b}`, a * a + b); },
    ])();
  }
  return choix(h, [
    () => { const a = entier(h, 2, 9), b = entier(h, 1, 30); return calcul(`(-${a})^2 - ${b}`, `(-${a})^2-${b}`, a * a - b); },
    () => { const a = entier(h, 3, 12), b = entier(h, 2, 4); return calcul(`\\sqrt{${a * a}} - ${b}^3`, `sqrt(${a * a})-${b}^3`, a - b ** 3); },
    () => { const a = entier(h, 2, 3), c = entier(h, 5, 40); return calcul(`(-${a})^3 + ${c}`, `(-${a})^3+${c}`, -(a ** 3) + c); },
    () => { const a = entier(h, 2, 9), b = entier(h, 2, 9); return calcul(`${a}^2 - \\sqrt{${b * b}}`, `${a}^2-sqrt(${b * b})`, a * a - b); },
    () => { const a = entier(h, 2, 6), b = entier(h, 2, 6); return calcul(`${a}^3 - ${b}^2`, `${a}^3-${b}^2`, a ** 3 - b * b); },
  ])();
};

const pourcentages: Competence["fabriquer"] = (niveau, h) => {
  const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : a);
  // une base qui donne un résultat entier : multiple de 100 / pgcd(p, 100)
  const base = (p: number, max: number) => (100 / pgcd(p, 100)) * entier(h, 1, Math.floor(max / (100 / pgcd(p, 100))));
  if (niveau === 1) {
    const p = choix(h, [10, 50, 25, 10, 50]), b = base(p, 300);
    return calcul(`${p}\\,\\% \\text{ de } ${b}`, `${p}/100*${b}`, (p * b) / 100);
  }
  if (niveau === 2) {
    const p = choix(h, [20, 30, 5, 15, 75, 40, 60, 80]), b = base(p, 400);
    return calcul(`${p}\\,\\% \\text{ de } ${b}`, `${p}/100*${b}`, (p * b) / 100);
  }
  const p = choix(h, [10, 20, 25, 50, 5, 30]), b = base(p, 400);
  return h() < 0.5
    ? calcul(`${b} \\text{ augmenté de } ${p}\\,\\%`, `${b}*(1+${p}/100)`, b + (b * p) / 100)
    : calcul(`${b} \\text{ diminué de } ${p}\\,\\%`, `${b}*(1-${p}/100)`, b - (b * p) / 100);
};

const decimaux: Competence["fabriquer"] = (niveau, h) => {
  if (niveau === 1) {
    const a = entier(h, 1, 20) / 2, b = entier(h, 1, 20) / 2;
    return h() < 0.5
      ? calcul(`${dec(a)} + ${dec(b)}`, `${a}+${b}`, a + b)
      : calcul(`${dec(a + b)} - ${dec(b)}`, `${a + b}-${b}`, a);
  }
  if (niveau === 2) {
    return choix(h, [
      () => { const a = entier(h, 1, 20), k = choix(h, [4, 8, 12, 16]); return calcul(`${dec(a / 4)} \\times ${k}`, `${a / 4}*${k}`, (a / 4) * k); },
      () => { const b = choix(h, [2, 4, 5]), q = entier(h, 1, 15); return calcul(`${dec((q * b) / 2)} \\div ${dec(b / 2)}`, `${(q * b) / 2}/${b / 2}`, q); },
      () => { const a = entier(h, 1, 9) / 10, k = choix(h, [10, 20, 30, 40]); return calcul(`${dec(a)} \\times ${k}`, `${a}*${k}`, a * k); },
    ])();
  }
  const a = entier(h, 1, 20) / 10, k = choix(h, [5, 10, 15, 20]), b = entier(h, 1, 9) / 2, c = entier(h, 2, 8);
  return h() < 0.5
    ? calcul(`${dec(a)} \\times ${k} + ${dec(b)} \\times ${c}`, `${a}*${k}+${b}*${c}`, a * k + b * c)
    : calcul(`${dec(a * k + 0.5)} - ${dec(0.5)}`, `${a * k + 0.5}-0.5`, a * k);
};

const equations: Competence["fabriquer"] = (niveau, h) => {
  const x = entier(h, -9, 9);
  const eq = (tex: string, ascii: string, vaut: number): Calcul => ({ tex, invite: "donc x =", valeur: x, verif: { ascii, vaut } });
  if (niveau === 1) {
    if (h() < 0.5) {
      const a = entier(h, 1, 15);
      return eq(`x + ${a} = ${x + a}`, `${x}+${a}`, x + a);
    }
    const a = entier(h, 2, 9);
    return eq(`${a}x = ${a * x}`, `${a}*${x < 0 ? `(${x})` : x}`, a * x);
  }
  if (niveau === 2) {
    const a = entier(h, 2, 9), b = entier(h, -12, 12) || 4;
    const bs = b < 0 ? `- ${-b}` : `+ ${b}`;
    return eq(`${a}x ${bs} = ${a * x + b}`, `${a}*(${x})+(${b})`, a * x + b);
  }
  const a = entier(h, 3, 9), c = entier(h, 1, a - 1), b = entier(h, -10, 10), d = a * x + b - c * x;
  const signe = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
  return eq(`${a}x ${signe(b)} = ${c}x ${signe(d)}`, `${a}*(${x})+(${b})-(${c}*(${x})+(${d}))`, 0);
};

export const COMPETENCES: Competence[] = [
  { id: "relatifs", nom: "Nombres relatifs", description: "Additions, soustractions, produits et quotients de nombres positifs et négatifs.",
    niveaux: ["Sommes et différences", "Plusieurs termes et produits", "Produits, quotients, mélanges"], fabriquer: relatifs },
  { id: "priorites", nom: "Priorités opératoires", description: "Faire les calculs dans le bon ordre, avec ou sans parenthèses.",
    niveaux: ["Une multiplication et une addition", "Parenthèses et plusieurs opérations", "Parenthèses, soustractions, divisions"], fabriquer: priorites },
  { id: "fractions", nom: "Fractions", description: "Fractions d'un nombre, sommes et différences de fractions (résultats entiers).",
    niveaux: ["Fraction d'un nombre", "Somme et différence", "Deux fractions de nombres"], fabriquer: fractions },
  { id: "puissances", nom: "Puissances et racines", description: "Carrés, puissances de 2 et de 10, racines carrées.",
    niveaux: ["Carrés et puissances simples", "Racines et petits calculs", "Puissances de relatifs, racines"], fabriquer: puissances },
  { id: "pourcentages", nom: "Pourcentages", description: "Prendre un pourcentage, augmenter, diminuer.",
    niveaux: ["10 %, 25 %, 50 %", "5 %, 15 %, 20 %, 30 %, 75 %", "Augmenter et diminuer"], fabriquer: pourcentages },
  { id: "decimaux", nom: "Nombres décimaux", description: "Opérations avec des nombres à virgule (résultats entiers).",
    niveaux: ["Additions et soustractions", "Produits et quotients", "Calculs en deux étapes"], fabriquer: decimaux },
  { id: "equations", nom: "Équations", description: "Trouver la valeur de x (la solution est la couleur).",
    niveaux: ["x + a = b ou ax = b", "ax + b = c", "ax + b = cx + d"], fabriquer: equations },
];

// ---------- la préparation d'une partie ----------

export interface CalculJeu {
  numero: number;
  tex: string;
  invite: string;
  valeur: number;
  couleur: string;
  /** Les cases que ce calcul colorie : [ligne, colonne]. */
  cases: [number, number][];
}

export interface Partie {
  motif: Motif;
  competence: string;
  niveau: Niveau;
  calculs: CalculJeu[];
  /** Une valeur par couleur, rangées de la plus petite à la plus grande. */
  legende: { couleur: string; valeur: number }[];
}

export const NOMBRES_DE_CALCULS = [20, 30, 40];

function melanger<T>(liste: T[], h: Hasard): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Beaucoup de calculs, rangés par résultat, sans doublon. */
export function fabriquerReserve(c: Competence, niveau: Niveau, h: Hasard, essais = 4000): Map<number, Calcul[]> {
  const reserve = new Map<number, Calcul[]>();
  const vus = new Set<string>();
  for (let i = 0; i < essais; i++) {
    const k = c.fabriquer(niveau, h);
    if (!k || vus.has(k.tex) || Math.abs(k.valeur) > 99) continue;
    vus.add(k.tex);
    const liste = reserve.get(k.valeur) ?? [];
    liste.push(k);
    reserve.set(k.valeur, liste);
  }
  return reserve;
}

/** Combien de calculs pour chaque couleur : à peu près proportionnel au nombre de cases, au moins un. */
export function repartir(casesParCouleur: Map<string, number>, nombre: number): Map<string, number> {
  const total = [...casesParCouleur.values()].reduce((a, b) => a + b, 0);
  const parts = new Map<string, number>();
  for (const [c, n] of casesParCouleur) parts.set(c, Math.max(1, Math.min(n, Math.round((nombre * n) / total))));
  const somme = () => [...parts.values()].reduce((a, b) => a + b, 0);
  const tri = () => [...parts.entries()].sort((a, b) => b[1] - a[1]);
  while (somme() < nombre) {
    const [c] = tri().find(([c, n]) => n < (casesParCouleur.get(c) ?? 0)) ?? [];
    if (!c) break;
    parts.set(c, parts.get(c)! + 1);
  }
  while (somme() > nombre) {
    const [c] = tri().find(([, n]) => n > 1) ?? [];
    if (!c) break;
    parts.set(c, parts.get(c)! - 1);
  }
  return parts;
}

export function preparerPartie(motifId: string, competenceId: string, niveau: Niveau, nombre: number, h: Hasard = Math.random): Partie {
  const motif = MOTIFS.find((m) => m.id === motifId);
  const competence = COMPETENCES.find((c) => c.id === competenceId);
  if (!motif || !competence) throw new Error("Motif ou compétence inconnu.");

  // les cases de chaque couleur, dans l'ordre de lecture
  const cases = new Map<string, [number, number][]>();
  motif.lignes.forEach((ligne, r) =>
    [...ligne].forEach((lettre, c) => {
      if (lettre === ".") return;
      cases.set(lettre, [...(cases.get(lettre) ?? []), [r, c]]);
    }));
  const parCouleur = repartir(new Map([...cases].map(([l, v]) => [l, v.length])), nombre);

  for (let tentative = 0; tentative < 20; tentative++) {
    const reserve = fabriquerReserve(competence, niveau, h);
    // les couleurs qui ont besoin du plus de calculs choisissent d'abord un résultat bien fourni ; si un résultat
    // n'a pas assez de calculs différents (puissances simples, par exemple), la couleur aura moins de morceaux
    const couleurs = [...parCouleur.entries()].sort((a, b) => b[1] - a[1]);
    const valeurs = melanger([...reserve.keys()], h);
    const choisies = new Map<string, { valeur: number; combien: number }>();
    const prises = new Set<number>();
    let ok = true;
    for (const [couleur, besoin] of couleurs) {
      let meilleur: { valeur: number; combien: number } | undefined;
      for (const v of valeurs) {
        if (prises.has(v)) continue;
        const combien = Math.min(besoin, reserve.get(v)?.length ?? 0);
        if (combien > (meilleur?.combien ?? 0)) meilleur = { valeur: v, combien };
        if (combien === besoin) break;
      }
      if (!meilleur) { ok = false; break; }
      prises.add(meilleur.valeur);
      choisies.set(couleur, meilleur);
    }
    if (!ok) continue;

    const tous: Omit<CalculJeu, "numero">[] = [];
    for (const [couleur] of couleurs) {
      const { valeur, combien } = choisies.get(couleur)!;
      const calculs = melanger(reserve.get(valeur)!, h).slice(0, combien);
      const liste = cases.get(couleur)!;
      calculs.forEach((k, i) => {
        // des morceaux de taille presque égale, dans l'ordre de lecture
        const debut = Math.floor((i * liste.length) / combien), fin = Math.floor(((i + 1) * liste.length) / combien);
        tous.push({ tex: k.tex, invite: k.invite, valeur, couleur, cases: liste.slice(debut, fin) });
      });
    }
    return {
      motif, competence: competenceId, niveau,
      calculs: melanger(tous, h).map((k, i) => ({ ...k, numero: i + 1 })),
      legende: [...choisies.entries()].map(([couleur, { valeur }]) => ({ couleur, valeur })).sort((a, b) => a.valeur - b.valeur),
    };
  }
  throw new Error("Impossible de préparer cette partie : réessaie.");
}

/** Lit ce que l'élève a tapé (« −3 », « 2,5 ») ; null si ce n'est pas un nombre. */
export function lireNombre(saisie: string): number | null {
  const t = saisie.trim().replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}
