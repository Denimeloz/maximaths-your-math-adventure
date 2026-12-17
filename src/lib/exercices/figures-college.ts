// Figures de collège (6e et 4e), à l'échelle : rectangle, carré, triangles, disque, pyramide et cône.
// Les coordonnées sont en centimètres : une longueur dessinée est la longueur écrite dessus (sauf perspective).
import type { Dessin } from "./commun.ts";

const arrondi = (v: number) => Math.round(v * 100) / 100;

/** Rectangle L × l : longueur et largeur cotées. */
export function dessinRectangleCotes(L: number, l: number): Dessin {
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [0, 0], vers: [L, 0], label: `${L} cm` },
      { de: [L, 0], vers: [L, l] },
      { de: [L, l], vers: [0, l] },
      { de: [0, l], vers: [0, 0], label: `${l} cm`, cote: -1 },
    ],
    angles: [{ sommet: [0, 0], a: [1, 0], b: [0, 1] }],
  };
}

export function dessinCarreCote(c: number): Dessin {
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [0, 0], vers: [c, 0], label: `${c} cm` },
      { de: [c, 0], vers: [c, c] },
      { de: [c, c], vers: [0, c] },
      { de: [0, c], vers: [0, 0] },
    ],
    angles: [{ sommet: [0, 0], a: [1, 0], b: [0, 1] }],
  };
}

/** Triangle dont on connaît les trois côtés : le troisième sommet est placé par la formule d'Al-Kashi, donc la figure est à l'échelle. */
export function dessinTriangleCotes(a: number, b: number, c: number): Dessin {
  const x = (a * a + b * b - c * c) / (2 * a);
  const y = Math.sqrt(Math.max(0, b * b - x * x));
  const C: [number, number] = [arrondi(x), arrondi(y)];
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [0, 0], vers: [a, 0], label: `${a} cm` },
      { de: [a, 0], vers: C, label: `${c} cm`, cote: -1 },
      { de: C, vers: [0, 0], label: `${b} cm`, cote: 1 },
    ],
  };
}

/** Triangle rectangle : les deux côtés de l'angle droit cotés. */
export function dessinTriangleRectangleCotes(a: number, b: number): Dessin {
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [0, 0], vers: [a, 0], label: `${a} cm` },
      { de: [a, 0], vers: [0, b] },
      { de: [0, b], vers: [0, 0], label: `${b} cm`, cote: -1 },
    ],
    angles: [{ sommet: [0, 0], a: [1, 0], b: [0, 1] }],
  };
}

/** Cercle dont on connaît le diamètre (segment coté passant par le centre). */
export function dessinDisqueDiametre(d: number): Dessin {
  const r = d / 2;
  return {
    genre: "dessin",
    points: [{ nom: "O", x: 0, y: 0, place: "haut" }],
    segments: [{ de: [-r, 0], vers: [r, 0], label: `${d} cm`, couleur: "orange", cote: -1 }],
    cercles: [{ cx: 0, cy: 0, r }],
  };
}

/** Pyramide à base carrée en perspective cavalière : côté de la base et hauteur cotés, arêtes cachées en pointillés. */
export function dessinPyramide(c: number, H: number): Dessin {
  const d = arrondi(c * 0.35);
  const A: [number, number] = [0, 0];
  const B: [number, number] = [c, 0];
  const C: [number, number] = [c + d, d];
  const D: [number, number] = [d, d];
  const centre: [number, number] = [arrondi((c + d) / 2), arrondi(d / 2)];
  const S: [number, number] = [centre[0], arrondi(centre[1] + H)];
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: A, vers: B, label: `${c} cm` },
      { de: B, vers: C },
      { de: A, vers: D, pointille: true },
      { de: D, vers: C, pointille: true },
      { de: S, vers: A },
      { de: S, vers: B },
      { de: S, vers: C },
      { de: S, vers: D, pointille: true },
      { de: S, vers: centre, pointille: true, label: `${H} cm`, couleur: "bleu", cote: 1 },
    ],
  };
}

/** Cône de révolution : rayon de la base et hauteur cotés. */
export function dessinCone(r: number, H: number): Dessin {
  const ry = arrondi(r * 0.35);
  return {
    genre: "dessin",
    points: [],
    segments: [
      { de: [-r, 0], vers: [0, H] },
      { de: [r, 0], vers: [0, H] },
      { de: [0, 0], vers: [r, 0], label: `${r} cm`, couleur: "orange", cote: -1 },
      { de: [0, 0], vers: [0, H], pointille: true, label: `${H} cm`, couleur: "bleu", cote: 1 },
    ],
    ellipses: [{ cx: 0, cy: 0, rx: r, ry, fond: true }],
  };
}
