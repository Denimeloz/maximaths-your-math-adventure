// MaxiVisu : ce qui ne dépend ni du navigateur ni du réseau (code de séance, découpage des photos, affichage).
// Module sans React ni alias, pour être testé directement : node --test tests/visu/

/** Sans 0, O, 1, I, L, 5, S : un code lu sur un tableau ne se confond pas. */
export const ALPHABET_CODE = "234679ABCDEFGHJKMNPQRTUVWXYZ";
export const LONGUEUR_CODE = 6;

export function nouveauCode(hasard: () => number = Math.random): string {
  return Array.from({ length: LONGUEUR_CODE }, () => ALPHABET_CODE[Math.floor(hasard() * ALPHABET_CODE.length)]).join("");
}

/** Le code saisi ou lu dans un lien : majuscules, sans espaces ; null s'il n'est pas valide. */
export function lireCode(texte: string | null | undefined): string | null {
  const t = (texte ?? "").toUpperCase().replace(/\s/g, "");
  return t.length === LONGUEUR_CODE && [...t].every((c) => ALPHABET_CODE.includes(c)) ? t : null;
}

/** Les morceaux d'un fichier à envoyer un par un : le canal de données n'aime pas les gros messages. */
export function decouper(octets: Uint8Array, taille = 16_000): Uint8Array[] {
  const morceaux: Uint8Array[] = [];
  for (let debut = 0; debut < octets.length; debut += taille) morceaux.push(octets.subarray(debut, debut + taille));
  return morceaux;
}

export function assembler(morceaux: Uint8Array[]): Uint8Array {
  const total = morceaux.reduce((s, m) => s + m.length, 0);
  const tout = new Uint8Array(total);
  let place = 0;
  for (const m of morceaux) {
    tout.set(m, place);
    place += m.length;
  }
  return tout;
}

/** Ce que le professeur règle sur l'image. */
export interface Reglages {
  zoom: number;
  /** Où regarde le zoom : le centre de la zone visible, en fraction de l'image (0 = au milieu), dans les axes de l'image. */
  x: number;
  y: number;
  /** Quarts de tour dans le sens des aiguilles d'une montre : 0, 1, 2 ou 3. */
  quarts: number;
  miroir: boolean;
  noirEtBlanc: boolean;
  /** Luminosité de l'image : 1 = normale, plus pour éclaircir un cahier mal éclairé. */
  eclat: number;
}

export const REGLAGES_DEPART: Reglages = { zoom: 1, x: 0, y: 0, quarts: 0, miroir: false, noirEtBlanc: false, eclat: 1 };

export const ECLAT_MIN = 0.6;
export const ECLAT_MAX = 2.2;

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;

const borner = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const arrondir = (v: number) => Math.round(v * 1000) / 1000 || 0;

/** Combien de fois la boîte d'affichage est plus grande que l'image qu'elle contient (1 = elle la remplit ; plus : bandes noires). */
export interface Ouvert {
  x: number;
  y: number;
}
const REMPLI: Ouvert = { x: 1, y: 1 };

/** Un zoom et un centre valides : la boîte d'affichage ne montre jamais de noir au-delà du bord de l'image. */
export function limiterVue(zoom: number, x: number, y: number, max = ZOOM_MAX, ouvert: Ouvert = REMPLI): { zoom: number; x: number; y: number } {
  const z = arrondir(borner(zoom, ZOOM_MIN, max));
  const marge = (o: number) => Math.max(0, (1 - o / z) / 2);
  return { zoom: z, x: arrondir(borner(x, -marge(ouvert.x), marge(ouvert.x))), y: arrondir(borner(y, -marge(ouvert.y), marge(ouvert.y))) };
}

export const zoomer = (r: Reglages, pas: number, ouvert?: Ouvert): Reglages => ({ ...r, ...limiterVue(Math.round((r.zoom + pas) * 100) / 100, r.x, r.y, ZOOM_MAX, ouvert) });

/** Déplace le centre du zoom (dx, dy en fraction de l'image, dans les axes de l'image). */
export const deplacer = (r: Reglages, dx: number, dy: number, ouvert?: Ouvert): Reglages => ({ ...r, ...limiterVue(r.zoom, r.x + dx, r.y + dy, ZOOM_MAX, ouvert) });

export const tourner = (r: Reglages): Reglages => ({ ...r, quarts: (r.quarts + 1) % 4 });

/** Un glissement du doigt ou de la souris à l'écran (en fraction de l'image affichée, zoom compris) devient un déplacement dans l'image : on défait la rotation et le miroir. */
export function deplacementImage(dx: number, dy: number, r: Pick<Reglages, "quarts" | "miroir">): { dx: number; dy: number } {
  const [a, b] = [[dx, dy], [dy, -dx], [-dx, -dy], [-dy, dx]][r.quarts % 4];
  return { dx: arrondir(r.miroir ? -a : a), dy: arrondir(b) };
}

/** La taille que prend l'image d'une vidéo dans sa boîte (object-fit: contain), et de combien la boîte la dépasse. */
export function cadreAffiche(boiteL: number, boiteH: number, videoL: number, videoH: number): { largeur: number; hauteur: number; ouvert: Ouvert } {
  if (!videoL || !videoH || !boiteL || !boiteH) return { largeur: boiteL, hauteur: boiteH, ouvert: REMPLI };
  const echelle = Math.min(boiteL / videoL, boiteH / videoH);
  const largeur = videoL * echelle;
  const hauteur = videoH * echelle;
  return { largeur, hauteur, ouvert: { x: boiteL / largeur, y: boiteH / hauteur } };
}

/**
 * Le style de l'image : miroir, rotation, zoom, et noir et blanc contrasté pour lire un cahier.
 * `cadre` : la taille affichée de l'image d'une vidéo (px), pour décaler le zoom ; une photo, elle, se décale en pourcentage.
 */
export function styleImage(r: Reglages, cadre?: { largeur: number; hauteur: number }): { transform: string; filter: string } {
  const decale = r.x !== 0 || r.y !== 0
    ? cadre
      ? ` translate(${arrondir(-r.x * cadre.largeur)}px, ${arrondir(-r.y * cadre.hauteur)}px)`
      : ` translate(${arrondir(-r.x * 100)}%, ${arrondir(-r.y * 100)}%)`
    : "";
  return {
    transform: `rotate(${r.quarts * 90}deg) scale(${r.miroir ? -r.zoom : r.zoom}, ${r.zoom})${decale}`,
    filter: [r.noirEtBlanc && "grayscale(1) contrast(1.4)", r.eclat !== 1 && `brightness(${r.eclat})`].filter(Boolean).join(" ") || "none",
  };
}

// ---------------------------------------------------------------- projecteur

/** Un cadre qui laisse voir une partie de l'image et masque le reste : position et taille en fraction de l'écran. */
export interface Projecteur {
  x: number;
  y: number;
  l: number;
  h: number;
}

export const PROJECTEUR_DEPART: Projecteur = { x: 0.25, y: 0.3, l: 0.5, h: 0.4 };
const TAILLE_MIN = 0.08;

export const deplacerProjecteur = (p: Projecteur, dx: number, dy: number): Projecteur => ({
  ...p,
  x: arrondir(borner(p.x + dx, 0, 1 - p.l)),
  y: arrondir(borner(p.y + dy, 0, 1 - p.h)),
});

/** Tire le coin bas droit : le cadre ne sort jamais de l'écran et ne devient jamais trop petit. */
export const redimensionnerProjecteur = (p: Projecteur, dl: number, dh: number): Projecteur => ({
  ...p,
  l: arrondir(borner(p.l + dl, TAILLE_MIN, 1 - p.x)),
  h: arrondir(borner(p.h + dh, TAILLE_MIN, 1 - p.y)),
});

/** Réduit une image à `max` pixels sur le grand côté, sans jamais l'agrandir. */
export function tailleReduite(largeur: number, hauteur: number, max = 1600): { largeur: number; hauteur: number } {
  const echelle = Math.min(1, max / Math.max(largeur, hauteur));
  return { largeur: Math.round(largeur * echelle), hauteur: Math.round(hauteur * echelle) };
}

// ---------------------------------------------------------------- annotations

/** Ce que le professeur dessine sur une photo : les coordonnées sont celles de l'image (en pixels de la photo). */
export type Trace =
  | { genre: "trait"; couleur: string; largeur: number; opacite: number; points: [number, number][] }
  | { genre: "emoji"; emoji: string; x: number; y: number; taille: number };

export const COULEURS_STYLO = [
  { nom: "Rouge", valeur: "#dc2626" },
  { nom: "Bleu", valeur: "#2563eb" },
  { nom: "Vert", valeur: "#16a34a" },
  { nom: "Noir", valeur: "#111827" },
] as const;

export const COULEUR_SURLIGNEUR = "#facc15";

/** Pour valoriser un élève ou marquer une erreur. */
export const EMOJIS = ["✅", "❌", "✔️", "⭐", "🏆", "👏", "😊", "❓", "💡", "🔁"] as const;

/** Épaisseurs proportionnelles à la largeur de la photo, pour qu'un trait ait le même aspect sur toutes les photos. */
export const epaisseur = (largeurPhoto: number, outil: "stylo" | "surligneur") => largeurPhoto * (outil === "stylo" ? 0.008 : 0.03);
export const tailleEmoji = (largeurPhoto: number) => largeurPhoto * 0.07;

/** Le tracé SVG d'un trait ; un simple appui fait un point. */
export function cheminSvg(points: [number, number][]): string {
  if (!points.length) return "";
  const [x0, y0] = points[0];
  if (points.length === 1) return `M ${x0} ${y0} l 0.01 0`;
  return `M ${x0} ${y0} ` + points.slice(1).map(([x, y]) => `L ${x} ${y}`).join(" ");
}

function distanceSegment(px: number, py: number, [ax, ay]: [number, number], [bx, by]: [number, number]): number {
  const dx = bx - ax;
  const dy = by - ay;
  const long2 = dx * dx + dy * dy;
  const t = long2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / long2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** L'indice de la trace la plus proche du point (x, y), à moins de `rayon` ; -1 s'il n'y en a pas. La plus récente l'emporte. */
export function traceTouchee(traces: Trace[], x: number, y: number, rayon: number): number {
  for (let i = traces.length - 1; i >= 0; i--) {
    const t = traces[i];
    if (t.genre === "emoji") {
      if (Math.hypot(x - t.x, y - t.y) <= t.taille / 2 + rayon) return i;
    } else {
      const marge = rayon + t.largeur / 2;
      const proche = t.points.length === 1
        ? Math.hypot(x - t.points[0][0], y - t.points[0][1]) <= marge
        : t.points.some((p, k) => k > 0 && distanceSegment(x, y, t.points[k - 1], p) <= marge);
      if (proche) return i;
    }
  }
  return -1;
}

/**
 * Les mêmes traces dans un autre repère : on décale (dx, dy) puis on met à l'échelle (kx, ky).
 * Sert à reporter ce qui a été dessiné sur le direct vers la photo prise ensuite (même vue, autre taille),
 * ou vers la zone zoomée d'une photo. Les épaisseurs et les émojis suivent l'échelle horizontale.
 */
export function transformerTraces(traces: Trace[], r: { dx?: number; dy?: number; kx: number; ky?: number }): Trace[] {
  const { dx = 0, dy = 0, kx } = r;
  const ky = r.ky ?? kx;
  return traces.map((t) =>
    t.genre === "trait"
      ? { ...t, largeur: t.largeur * kx, points: t.points.map(([x, y]): [number, number] => [(x + dx) * kx, (y + dy) * ky]) }
      : { ...t, x: (t.x + dx) * kx, y: (t.y + dy) * ky, taille: t.taille * kx },
  );
}

export type Outil =
  | { genre: "stylo"; couleur: string }
  | { genre: "surligneur" }
  | { genre: "gomme" }
  | { genre: "emoji"; emoji: string };

export const OUTIL_DEPART: Outil = { genre: "stylo", couleur: COULEURS_STYLO[0].valeur };

