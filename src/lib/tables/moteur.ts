// Maxi Tables : le tirage, les jeux et le suivi, sans rien d'affiché (voir tests/jeux/tables.test.ts).
import { juger, type Statut } from "../quiz/maitrise.ts";

export const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
export const FACTEURS = [2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Un calcul : la table travaillée `a` et le facteur `b`, dans l'ordre affiché. */
export interface Fait {
  a: number;
  b: number;
}

/** Ce qu'on retient d'un calcul : combien de fois vu, réussi, et la série de réussites en cours. */
export interface Stat {
  vues: number;
  reussies: number;
  serie: number;
}

/** Une entrée par calcul, 7 × 8 et 8 × 7 confondus. */
export type Progres = Record<string, Stat>;

export interface Reponse extends Fait {
  juste: boolean;
}

export type Alea = () => number;

export const cle = (a: number, b: number) => `${Math.min(a, b)}x${Math.max(a, b)}`;

export function melanger<T>(liste: T[], alea: Alea = Math.random): T[] {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

/** Les calculs des tables choisies, sans doublon (3 × 4 et 4 × 3 n'en font qu'un). */
export function faitsDe(tables: number[]): Fait[] {
  const vus = new Map<string, Fait>();
  for (const a of tables) for (const b of FACTEURS) if (!vus.has(cle(a, b))) vus.set(cle(a, b), { a, b });
  return [...vus.values()];
}

/** Un calcul raté revient bien plus souvent qu'un calcul su. */
export function poids(stat?: Stat): number {
  if (!stat) return 3;
  if (stat.serie === 0) return 6;
  return stat.serie === 1 ? 3 : stat.serie === 2 ? 1.5 : 0.5;
}

/** `n` calculs, les moins sûrs d'abord probables ; la réserve se remplit de nouveau si elle est trop petite. */
export function tirer(tables: number[], n: number, progres: Progres, alea: Alea = Math.random): Fait[] {
  const tous = faitsDe(tables);
  const tirage: Fait[] = [];
  let reserve: Fait[] = [];
  while (tirage.length < n && tous.length) {
    // pas deux fois de suite le même calcul au moment où la réserve se remplit
    if (!reserve.length) reserve = tous.filter((f) => tous.length === 1 || f !== tirage[tirage.length - 1]);
    const total = reserve.reduce((s, f) => s + poids(progres[cle(f.a, f.b)]), 0);
    let reste = alea() * total;
    let i = 0;
    while (i < reserve.length - 1 && (reste -= poids(progres[cle(reserve[i].a, reserve[i].b)])) >= 0) i++;
    tirage.push(...reserve.splice(i, 1));
  }
  return tirage;
}

export function noter(progres: Progres, reponses: Reponse[]): Progres {
  const suite = { ...progres };
  for (const { a, b, juste } of reponses) {
    const avant = suite[cle(a, b)] ?? { vues: 0, reussies: 0, serie: 0 };
    suite[cle(a, b)] = {
      vues: avant.vues + 1,
      reussies: avant.reussies + (juste ? 1 : 0),
      serie: juste ? avant.serie + 1 : 0,
    };
  }
  return suite;
}

export interface BilanTable {
  table: number;
  vues: number;
  reussies: number;
  taux: number;
  statut: Statut | "nonVu";
}

/** Table par table, avec les mêmes seuils que les chapitres du quiz. */
export function parTable(progres: Progres): BilanTable[] {
  return TABLES.map((table) => {
    let vues = 0;
    let reussies = 0;
    for (const b of FACTEURS) {
      const s = progres[cle(table, b)];
      vues += s?.vues ?? 0;
      reussies += s?.reussies ?? 0;
    }
    const juge = juger({ level: "", theme: "", vues, reussies });
    return { table, vues, reussies, taux: juge.taux, statut: vues ? juge.statut : "nonVu" };
  });
}

export const tablesFaibles = (progres: Progres) => parTable(progres).filter((t) => t.statut === "faible").map((t) => t.table);

export const tablesNonVues = (progres: Progres) => parTable(progres).filter((t) => t.statut === "nonVu").map((t) => t.table);

// La Récolte : une grille de nombres, on cueille les deux dont le produit donne la cible.

export interface Fruit {
  id: number;
  n: number;
}

export function panier(tables: number[], paires: number, progres: Progres, alea: Alea = Math.random): Fruit[] {
  const nombres = tirer(tables, paires, progres, alea).flatMap((f) => [f.a, f.b]);
  return melanger(nombres, alea).map((n, id) => ({ id, n }));
}

/** La cible est le produit de deux fruits encore là : la grille peut toujours être vidée. */
export function cible(restants: Fruit[], tables: number[], alea: Alea = Math.random): { valeur: number; paire: [number, number] } | null {
  if (restants.length < 2) return null;
  const melange = melanger(restants, alea);
  const premier = melange.find((f) => tables.includes(f.n)) ?? melange[0];
  const second = melange.find((f) => f.id !== premier.id)!;
  return { valeur: premier.n * second.n, paire: [premier.n, second.n] };
}

// La Chaîne : des dominos « résultat | calcul » qui se ferment en boucle.

export interface Domino extends Fait {
  /** Le résultat du calcul du domino précédent. */
  valeur: number;
}

/** `longueur` dominos au plus, en nombre pair et aux résultats tous différents : la boucle n'a qu'une solution. */
export function boucle(tables: number[], longueur: number, progres: Progres, alea: Alea = Math.random): Domino[] {
  const calculs: Fait[] = [];
  const produits = new Set<number>();
  for (const f of tirer(tables, faitsDe(tables).length, progres, alea)) {
    if (calculs.length === longueur) break;
    if (!produits.has(f.a * f.b)) {
      produits.add(f.a * f.b);
      calculs.push(f);
    }
  }
  if (calculs.length % 2) calculs.pop();
  return calculs.map((f, i) => {
    const avant = calculs[(i + calculs.length - 1) % calculs.length];
    return { ...f, valeur: avant.a * avant.b };
  });
}

/** Les jointures fausses d'une boucle posée : `i` désigne celle entre la place `i` et la suivante. */
export function jointuresFausses(poses: (Domino | undefined)[]): number[] {
  return poses.flatMap((d, i) => {
    const suivant = poses[(i + 1) % poses.length];
    return d && suivant && d.a * d.b !== suivant.valeur ? [i] : [];
  });
}

/** Où dessiner chaque place d'un anneau de dominos, en demi-dominos ; `vers` : le sens de lecture. */
export interface Place {
  x: number;
  y: number;
  vers: "droite" | "bas" | "gauche" | "haut";
}

export function anneau(n: number): { places: Place[]; largeur: number; hauteur: number } {
  const hauts = n >= 10 ? 3 : n >= 6 ? 2 : 1;
  const cotes = n / 2 - hauts;
  const places: Place[] = [
    ...Array.from({ length: hauts }, (_, i): Place => ({ x: 2 * i, y: 0, vers: "droite" })),
    ...Array.from({ length: cotes }, (_, i): Place => ({ x: 2 * hauts - 1, y: 1 + 2 * i, vers: "bas" })),
    ...Array.from({ length: hauts }, (_, i): Place => ({ x: 2 * (hauts - 1 - i), y: 2 * cotes + 1, vers: "gauche" })),
    ...Array.from({ length: cotes }, (_, i): Place => ({ x: 0, y: 2 * (cotes - 1 - i) + 1, vers: "haut" })),
  ];
  return { places, largeur: 2 * hauts, hauteur: 2 * cotes + 2 };
}

/** Trois étoiles pour un sans-faute, puis deux, puis une. */
export const etoiles = (justes: number, total: number) => (justes >= total ? 3 : justes >= total * 0.8 ? 2 : justes >= total * 0.5 ? 1 : 0);

/** Quatre réponses proposées, des erreurs vraisemblables autour de la bonne. */
export function propositions({ a, b }: Fait, alea: Alea = Math.random): number[] {
  const juste = a * b;
  const voisines = melanger([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, juste + 10, juste - 10, juste + 2, juste - 2], alea);
  const fausses = [...new Set(voisines.filter((n) => n > 0 && n !== juste))].slice(0, 3);
  return melanger([juste, ...fausses], alea);
}

/** Points d'une bonne réponse à deux : 100, plus jusqu'à 50 pour la vitesse. */
export const points = (juste: boolean, secondes: number) => (juste ? 100 + Math.max(0, Math.round(50 - 5 * secondes)) : 0);

/** 75 secondes : « 1:15 ». */
export const duree = (secondes: number) => `${Math.floor(secondes / 60)}:${String(Math.floor(secondes % 60)).padStart(2, "0")}`;
