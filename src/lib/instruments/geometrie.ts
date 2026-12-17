// Les instruments de géométrie virtuels (règle, équerre, rapporteur, compas) : la géométrie, sans affichage.
// Toutes les longueurs sont en centimètres, l'axe des y descend (comme à l'écran) et les angles sont en degrés.

export type Pt = [number, number];

export type Genre = "regle" | "equerre" | "rapporteur";

/** La position d'un instrument sur la feuille : son point d'ancrage et son angle de rotation. */
export interface Pose {
  x: number;
  y: number;
  angle: number;
}

export const RAD = Math.PI / 180;

/** Les dimensions des instruments, en cm. */
export const REGLE = { longueur: 20, largeur: 3 };
export const EQUERRE = { cote: 14 };
export const RAPPORTEUR = { rayon: 7 };
export const COMPAS = { jambe: 12, rayonMax: 20, rayonMin: 0.4 };

export const distance = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Un point de l'instrument (repère de l'instrument) placé sur la feuille. */
export function versFeuille(p: Pt, pose: Pose): Pt {
  const c = Math.cos(pose.angle * RAD);
  const s = Math.sin(pose.angle * RAD);
  return [pose.x + p[0] * c - p[1] * s, pose.y + p[0] * s + p[1] * c];
}

/** Un point de la feuille dans le repère de l'instrument. */
export function versInstrument(p: Pt, pose: Pose): Pt {
  const c = Math.cos(pose.angle * RAD);
  const s = Math.sin(pose.angle * RAD);
  const dx = p[0] - pose.x;
  const dy = p[1] - pose.y;
  return [dx * c + dy * s, -dx * s + dy * c];
}

/** Les poignées de rotation, dans le repère de l'instrument (toujours à l'intérieur de la forme). */
export const POIGNEE: Record<Genre, Pt> = {
  regle: [REGLE.longueur - 1.2, 2.15],
  equerre: [EQUERRE.cote * 0.55, EQUERRE.cote * 0.2],
  rapporteur: [0, -RAPPORTEUR.rayon * 0.3],
};

/** Les bords droits sur lesquels on peut tracer, dans le repère de l'instrument. */
export function bords(genre: Genre): [Pt, Pt][] {
  if (genre === "regle") {
    const L = REGLE.longueur;
    const l = REGLE.largeur;
    return [[[0, 0], [L, 0]], [[0, l], [L, l]]];
  }
  if (genre === "equerre") {
    const c = EQUERRE.cote;
    return [[[0, 0], [c, 0]], [[0, 0], [0, c]], [[c, 0], [0, c]]];
  }
  const r = RAPPORTEUR.rayon;
  return [[[-r, 0], [r, 0]]];
}

/** Les bords d'un instrument posé sur la feuille. */
export function bordsSurFeuille(genre: Genre, pose: Pose): [Pt, Pt][] {
  return bords(genre).map(([a, b]) => [versFeuille(a, pose), versFeuille(b, pose)]);
}

export interface Projection {
  point: Pt;
  /** Position sur le segment, de 0 (début) à 1 (fin), après avoir ramené le point dans le segment. */
  t: number;
  distance: number;
}

/** Le point du segment [a, b] le plus proche de p. */
export function projeterSurSegment(p: Pt, a: Pt, b: Pt): Projection {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const carre = dx * dx + dy * dy;
  const t = carre === 0 ? 0 : Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / carre));
  const point: Pt = [a[0] + t * dx, a[1] + t * dy];
  return { point, t, distance: distance(p, point) };
}

/** Le bord le plus proche de p, s'il est à moins de `tolerance` cm. */
export function bordLePlusProche(p: Pt, bordsDispo: [Pt, Pt][], tolerance: number): [Pt, Pt] | null {
  let meilleur: [Pt, Pt] | null = null;
  let d = tolerance;
  for (const b of bordsDispo) {
    const q = projeterSurSegment(p, b[0], b[1]);
    if (q.distance <= d) {
      d = q.distance;
      meilleur = b;
    }
  }
  return meilleur;
}

/** L'angle (en degrés) de la direction centre → p. */
export const angleVers = (centre: Pt, p: Pt) => Math.atan2(p[1] - centre[1], p[0] - centre[0]) / RAD;

// ---------------------------------------------------------------- le compas

/** Un compas : la pointe sèche (le centre), l'écartement et la direction de la mine. */
export interface Compas {
  x: number;
  y: number;
  /** Direction de la pointe vers la mine, en degrés. */
  angle: number;
  /** Écartement, en cm. */
  rayon: number;
}

export const mine = (c: Compas): Pt => [c.x + c.rayon * Math.cos(c.angle * RAD), c.y + c.rayon * Math.sin(c.angle * RAD)];

/** L'articulation : à égale distance de la pointe et de la mine (la longueur des jambes), du côté haut de l'écran. */
export function articulation(c: Compas): Pt {
  const m = mine(c);
  const milieu: Pt = [(c.x + m[0]) / 2, (c.y + m[1]) / 2];
  const demi = c.rayon / 2;
  const h = Math.sqrt(Math.max(0, COMPAS.jambe * COMPAS.jambe - demi * demi));
  const dir: Pt = [Math.cos(c.angle * RAD), Math.sin(c.angle * RAD)];
  const haut: Pt = [milieu[0] + dir[1] * h, milieu[1] - dir[0] * h];
  const bas: Pt = [milieu[0] - dir[1] * h, milieu[1] + dir[0] * h];
  // les jambes restent toujours au-dessus de la feuille, quelle que soit la direction de la mine
  return haut[1] <= bas[1] ? haut : bas;
}

/** Le plus petit écart entre deux angles, entre −180 et 180. */
export function ecartAngle(de: number, vers: number): number {
  let e = (vers - de) % 360;
  if (e > 180) e -= 360;
  if (e <= -180) e += 360;
  return e;
}

/** Des points régulièrement espacés sur un arc de cercle, de l'angle a0 à l'angle a1 (dans ce sens, sans limite de tours). */
export function echantillonnerArc(cx: number, cy: number, r: number, a0: number, a1: number, pas = 2): Pt[] {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / pas));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + ((a1 - a0) * i) / n) * RAD;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

// ---------------------------------------------------------------- la gomme et les noms de points

/** La distance de p à une ligne brisée. */
export function distanceAuTrait(p: Pt, pts: Pt[]): number {
  if (pts.length === 0) return Infinity;
  if (pts.length === 1) return distance(p, pts[0]);
  let d = Infinity;
  for (let i = 1; i < pts.length; i++) d = Math.min(d, projeterSurSegment(p, pts[i - 1], pts[i]).distance);
  return d;
}

/** A, B, ..., Z, puis A', B', ... */
export function lettre(n: number): string {
  const base = String.fromCharCode(65 + (n % 26));
  return `${base}${"'".repeat(Math.floor(n / 26))}`;
}
