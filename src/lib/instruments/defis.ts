// Les défis de construction : une consigne tirée au sort (segment, angle, perpendiculaire, parallèle, arc, triangle...)
// et la vérification du tracé fait sur la feuille. Logique pure : les tests la vérifient avec des tracés fabriqués.
// Les longueurs sont en cm de la feuille (celles de la règle et du compas virtuels).
import { RAD, distance, projeterSurSegment, type Pt } from "./geometrie.ts";

export type TraceDefi = { genre: "trait"; pts: Pt[] } | { genre: "point"; p: Pt; nom: string };

export interface Verdict {
  ok: boolean;
  message: string;
}

export interface Defi {
  type: string;
  consigne: string;
  /** Un conseil sur les instruments à utiliser. */
  conseil: string;
  verifier: (traces: TraceDefi[]) => Verdict;
}

const fmt = (v: number) => v.toFixed(1).replace(".", ",");

// ---------------------------------------------------------------- lire les tracés

export interface Segment {
  a: Pt;
  b: Pt;
  longueur: number;
}

/** Les segments : les traits droits (collés à un bord, ou tracés à main levée mais bien droits) d'au moins 5 mm. */
export function segments(traces: TraceDefi[]): Segment[] {
  const res: Segment[] = [];
  for (const t of traces) {
    if (t.genre !== "trait" || t.pts.length < 2) continue;
    const a = t.pts[0];
    const b = t.pts[t.pts.length - 1];
    const longueur = distance(a, b);
    if (longueur < 0.5) continue;
    if (t.pts.every((p) => projeterSurSegment(p, a, b).distance <= 0.2)) res.push({ a, b, longueur });
  }
  return res;
}

const PROCHE = 0.35;

/** Le sommet commun de deux segments (extrémités à moins de 3,5 mm) et les deux autres extrémités. */
function sommetCommun(s: Segment, t: Segment): { sommet: Pt; u: Pt; v: Pt } | null {
  let meilleur: { sommet: Pt; u: Pt; v: Pt; d: number } | null = null;
  for (const [p, u] of [[s.a, s.b], [s.b, s.a]] as [Pt, Pt][]) {
    for (const [q, v] of [[t.a, t.b], [t.b, t.a]] as [Pt, Pt][]) {
      const d = distance(p, q);
      if (d <= PROCHE && (!meilleur || d < meilleur.d)) meilleur = { sommet: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], u, v, d };
    }
  }
  return meilleur && { sommet: meilleur.sommet, u: meilleur.u, v: meilleur.v };
}

/** L'angle en degrés (entre 0 et 180) au sommet s, entre les directions vers u et vers v. */
export function angleAu(s: Pt, u: Pt, v: Pt): number {
  const a = Math.atan2(u[1] - s[1], u[0] - s[0]);
  const b = Math.atan2(v[1] - s[1], v[0] - s[0]);
  let e = Math.abs(a - b) / RAD;
  if (e > 180) e = 360 - e;
  return e;
}

/** La direction d'une droite, entre 0 et 180 degrés. */
const direction = (s: Segment) => {
  let d = (Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) / RAD) % 180;
  if (d < 0) d += 180;
  return d;
};

const ecartDirections = (x: Segment, y: Segment) => {
  const e = Math.abs(direction(x) - direction(y));
  return Math.min(e, 180 - e);
};

export interface Cercle {
  centre: Pt;
  rayon: number;
  /** L'étendue de l'arc, en degrés. */
  etendue: number;
  /** Écart maximal des points au cercle, en cm. */
  ecart: number;
}

/** Le cercle qui passe par le début, le milieu et la fin d'un tracé, et l'écart des autres points à ce cercle. */
export function ajusterCercle(pts: Pt[]): Cercle | null {
  if (pts.length < 8) return null;
  const a = pts[0];
  const b = pts[Math.floor(pts.length / 2)];
  const c = pts[pts.length - 1];
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-9) return null;
  const a2 = a[0] ** 2 + a[1] ** 2;
  const b2 = b[0] ** 2 + b[1] ** 2;
  const c2 = c[0] ** 2 + c[1] ** 2;
  const centre: Pt = [(a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d, (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d];
  const rayon = distance(centre, a);
  const ecart = Math.max(...pts.map((p) => Math.abs(distance(centre, p) - rayon)));
  // l'étendue : somme des petits écarts d'angle entre points consécutifs
  let etendue = 0;
  for (let i = 1; i < pts.length; i++) {
    let e = (Math.atan2(pts[i][1] - centre[1], pts[i][0] - centre[0]) - Math.atan2(pts[i - 1][1] - centre[1], pts[i - 1][0] - centre[0])) / RAD;
    if (e > 180) e -= 360;
    if (e < -180) e += 360;
    etendue += e;
  }
  return { centre, rayon, ecart, etendue: Math.abs(etendue) };
}

// ---------------------------------------------------------------- les vérifications

const TOL_LONGUEUR = 0.25;
const TOL_ANGLE = 2.5;

export function verifierSegment(L: number) {
  return (traces: TraceDefi[]): Verdict => {
    const segs = segments(traces);
    if (!segs.length) return { ok: false, message: "Je ne vois aucun segment : trace-le avec le crayon, le long de la règle." };
    const proche = segs.reduce((m, s) => (Math.abs(s.longueur - L) < Math.abs(m.longueur - L) ? s : m));
    if (Math.abs(proche.longueur - L) <= TOL_LONGUEUR) return { ok: true, message: `Bravo ! Ton segment mesure ${fmt(proche.longueur)} cm.` };
    return { ok: false, message: `Ton segment le plus proche mesure ${fmt(proche.longueur)} cm, il en faut ${L}.` };
  };
}

export function verifierAngle(alpha: number) {
  return (traces: TraceDefi[]): Verdict => {
    const segs = segments(traces);
    let meilleur: number | null = null;
    for (let i = 0; i < segs.length; i++) {
      for (let j = i + 1; j < segs.length; j++) {
        const c = sommetCommun(segs[i], segs[j]);
        if (!c || distance(c.sommet, c.u) < 2 || distance(c.sommet, c.v) < 2) continue;
        const ang = angleAu(c.sommet, c.u, c.v);
        if (meilleur === null || Math.abs(ang - alpha) < Math.abs(meilleur - alpha)) meilleur = ang;
      }
    }
    if (meilleur === null) return { ok: false, message: "Il faut deux segments d'au moins 2 cm qui partent du même point." };
    if (Math.abs(meilleur - alpha) <= TOL_ANGLE) return { ok: true, message: `Bravo ! Ton angle mesure environ ${Math.round(meilleur)}°.` };
    return { ok: false, message: `Ton angle mesure environ ${Math.round(meilleur)}°, il en faut ${alpha}.` };
  };
}

export function verifierPerpendiculaires(l1: number, l2: number) {
  return (traces: TraceDefi[]): Verdict => {
    const segs = segments(traces);
    let angleVu: number | null = null;
    for (let i = 0; i < segs.length; i++) {
      for (let j = i + 1; j < segs.length; j++) {
        const c = sommetCommun(segs[i], segs[j]);
        if (!c) continue;
        const ang = angleAu(c.sommet, c.u, c.v);
        angleVu = ang;
        const d1 = distance(c.sommet, c.u);
        const d2 = distance(c.sommet, c.v);
        const bonnes = (Math.abs(d1 - l1) <= TOL_LONGUEUR && Math.abs(d2 - l2) <= TOL_LONGUEUR) || (Math.abs(d1 - l2) <= TOL_LONGUEUR && Math.abs(d2 - l1) <= TOL_LONGUEUR);
        if (Math.abs(ang - 90) <= TOL_ANGLE && bonnes) return { ok: true, message: "Bravo ! L'angle est bien droit et les longueurs sont justes." };
        if (Math.abs(ang - 90) <= TOL_ANGLE) return { ok: false, message: `L'angle est droit, mais les longueurs sont ${fmt(d1)} cm et ${fmt(d2)} cm : il faut ${l1} cm et ${l2} cm.` };
      }
    }
    if (angleVu === null) return { ok: false, message: "Il faut deux segments qui partent du même point." };
    return { ok: false, message: `Ton angle mesure environ ${Math.round(angleVu)}° : il doit être droit (90°). Aide-toi de l'équerre.` };
  };
}

export function verifierParalleles(l1: number, l2: number, ecart: number) {
  return (traces: TraceDefi[]): Verdict => {
    const segs = segments(traces);
    if (segs.length < 2) return { ok: false, message: "Il faut deux segments : le premier, puis son parallèle." };
    let meilleur: { e: number; d: number } | null = null;
    for (let i = 0; i < segs.length; i++) {
      for (let j = 0; j < segs.length; j++) {
        if (i === j) continue;
        const s = segs[i];
        const t = segs[j];
        if (Math.abs(s.longueur - l1) > TOL_LONGUEUR || Math.abs(t.longueur - l2) > TOL_LONGUEUR) continue;
        const milieu: Pt = [(t.a[0] + t.b[0]) / 2, (t.a[1] + t.b[1]) / 2];
        const u: Pt = [(s.b[0] - s.a[0]) / s.longueur, (s.b[1] - s.a[1]) / s.longueur];
        const d = Math.abs((milieu[0] - s.a[0]) * u[1] - (milieu[1] - s.a[1]) * u[0]);
        const e = ecartDirections(s, t);
        if (!meilleur || e < meilleur.e) meilleur = { e, d };
        if (e <= TOL_ANGLE && Math.abs(d - ecart) <= TOL_LONGUEUR) return { ok: true, message: `Bravo ! Les segments sont parallèles, à ${fmt(d)} cm l'un de l'autre.` };
      }
    }
    if (!meilleur) return { ok: false, message: `Je ne retrouve pas un segment de ${l1} cm et un segment de ${l2} cm : vérifie les longueurs.` };
    if (meilleur.e > TOL_ANGLE) return { ok: false, message: "Les deux segments ne sont pas parallèles : fais glisser l'équerre le long de la règle." };
    return { ok: false, message: `Les segments sont parallèles, mais à ${fmt(meilleur.d)} cm : il faut ${ecart} cm.` };
  };
}

export function verifierCercle(r: number, etenduMin: number, mot: string) {
  return (traces: TraceDefi[]): Verdict => {
    let meilleur: Cercle | null = null;
    for (const t of traces) {
      if (t.genre !== "trait") continue;
      const c = ajusterCercle(t.pts);
      if (!c || c.ecart > 0.2) continue;
      if (!meilleur || c.etendue > meilleur.etendue) meilleur = c;
    }
    if (!meilleur) return { ok: false, message: `Je ne vois pas d'${mot} : trace-le avec le compas, en mode « Tracer un arc ».` };
    if (Math.abs(meilleur.rayon - r) > TOL_LONGUEUR) return { ok: false, message: `Ton ${mot} a un rayon de ${fmt(meilleur.rayon)} cm, il en faut ${r}.` };
    if (meilleur.etendue < etenduMin) return { ok: false, message: `Ton ${mot} est un peu court : continue de tourner la mine.` };
    return { ok: true, message: `Bravo ! Rayon ${fmt(meilleur.rayon)} cm.` };
  };
}

/** Un triangle formé de trois segments qui se rejoignent : ses sommets, dans l'ordre. */
function triangles(traces: TraceDefi[]): [Pt, Pt, Pt][] {
  const segs = segments(traces);
  const res: [Pt, Pt, Pt][] = [];
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      for (let k = j + 1; k < segs.length; k++) {
        const ij = sommetCommun(segs[i], segs[j]);
        const jk = sommetCommun(segs[j], segs[k]);
        const ik = sommetCommun(segs[i], segs[k]);
        if (!ij || !jk || !ik) continue;
        if (distance(ij.sommet, jk.sommet) < 1 || distance(jk.sommet, ik.sommet) < 1 || distance(ij.sommet, ik.sommet) < 1) continue;
        res.push([ij.sommet, jk.sommet, ik.sommet]);
      }
    }
  }
  return res;
}

const cotes = ([a, b, c]: [Pt, Pt, Pt]) => [distance(a, b), distance(b, c), distance(a, c)];

export function verifierTriangle(attendus: number[]) {
  const voulus = [...attendus].sort((x, y) => x - y);
  return (traces: TraceDefi[]): Verdict => {
    const trouves = triangles(traces);
    if (!trouves.length) return { ok: false, message: "Je ne vois pas de triangle : il faut trois segments qui se rejoignent par leurs extrémités." };
    let meilleur: number[] | null = null;
    for (const t of trouves) {
      const mesures = cotes(t).sort((x, y) => x - y);
      if (mesures.every((m, i) => Math.abs(m - voulus[i]) <= TOL_LONGUEUR)) return { ok: true, message: "Bravo ! Les trois côtés ont les bonnes longueurs." };
      meilleur = mesures;
    }
    return { ok: false, message: `Ton triangle a des côtés de ${meilleur!.map(fmt).join(" cm, ")} cm : il faut ${voulus.join(" cm, ")} cm.` };
  };
}

export function verifierRectangle(a: number, b: number) {
  return (traces: TraceDefi[]): Verdict => {
    const trouves = triangles(traces);
    if (!trouves.length) return { ok: false, message: "Je ne vois pas de triangle : il faut trois segments qui se rejoignent par leurs extrémités." };
    let angleVu = 0;
    for (const [p, q, r] of trouves) {
      for (const [s, u, v] of [[p, q, r], [q, p, r], [r, p, q]] as [Pt, Pt, Pt][]) {
        const ang = angleAu(s, u, v);
        angleVu = ang;
        if (Math.abs(ang - 90) > TOL_ANGLE) continue;
        const d1 = distance(s, u);
        const d2 = distance(s, v);
        const bonnes = (Math.abs(d1 - a) <= TOL_LONGUEUR && Math.abs(d2 - b) <= TOL_LONGUEUR) || (Math.abs(d1 - b) <= TOL_LONGUEUR && Math.abs(d2 - a) <= TOL_LONGUEUR);
        if (bonnes) return { ok: true, message: "Bravo ! Le triangle est rectangle, avec les bons côtés de l'angle droit." };
        return { ok: false, message: `Le triangle est rectangle, mais les côtés de l'angle droit mesurent ${fmt(d1)} cm et ${fmt(d2)} cm : il faut ${a} cm et ${b} cm.` };
      }
    }
    return { ok: false, message: `Ton triangle n'a pas d'angle droit (il en a un de ${Math.round(angleVu)}° environ). Utilise l'équerre.` };
  };
}

// ---------------------------------------------------------------- le tirage

/** Un petit générateur pseudo-aléatoire : la même graine donne toujours le même défi. */
function hasard(graine: number) {
  let s = (graine * 2654435761 + 12345) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const TYPES_DEFIS = ["segment", "angle", "perpendiculaires", "paralleles", "arc", "triangle", "rectangle"] as const;

/** Le défi numéro `graine` : le type tourne d'une graine à l'autre, les nombres sont tirés au sort. */
export function creerDefi(graine: number): Defi {
  const type = TYPES_DEFIS[((graine % TYPES_DEFIS.length) + TYPES_DEFIS.length) % TYPES_DEFIS.length];
  const alea = hasard(graine);
  const entre = (a: number, b: number) => a + Math.floor(alea() * (b - a + 1));
  switch (type) {
    case "segment": {
      const L = entre(3, 12) + (alea() < 0.4 ? 0.5 : 0);
      return { type, consigne: `Trace un segment de ${String(L).replace(".", ",")} cm.`, conseil: "Colle le crayon contre le bord de la règle et lis la graduation.", verifier: verifierSegment(L) };
    }
    case "angle": {
      const alpha = 10 * entre(2, 16);
      return { type, consigne: `Construis un angle de ${alpha}°.`, conseil: "Trace un premier côté, pose le centre du rapporteur sur son extrémité, repère l'angle, puis trace le second côté.", verifier: verifierAngle(alpha) };
    }
    case "perpendiculaires": {
      const l1 = entre(3, 8);
      const l2 = entre(3, 8);
      return { type, consigne: `Trace deux segments perpendiculaires qui partent d'un même point, de ${l1} cm et de ${l2} cm.`, conseil: "Trace le premier segment le long de la règle, puis pose l'équerre : son angle droit sur l'extrémité.", verifier: verifierPerpendiculaires(l1, l2) };
    }
    case "paralleles": {
      const l1 = entre(4, 9);
      const l2 = entre(4, 9);
      const ecart = entre(2, 5);
      return { type, consigne: `Trace un segment de ${l1} cm, puis un segment parallèle de ${l2} cm situé à ${ecart} cm du premier.`, conseil: "Appuie l'équerre sur la règle et fais-la glisser : son autre bord reste parallèle. Mesure l'écart avec la règle.", verifier: verifierParalleles(l1, l2, ecart) };
    }
    case "arc": {
      const r = entre(2, 8);
      const entier = alea() < 0.4;
      return {
        type,
        consigne: entier ? `Trace un cercle de rayon ${r} cm.` : `Trace un arc de cercle de rayon ${r} cm (au moins un quart de tour).`,
        conseil: "Écarte le compas à la bonne longueur avec la règle, plante la pointe, puis fais tourner la mine.",
        verifier: entier ? verifierCercle(r, 300, "cercle") : verifierCercle(r, 80, "arc de cercle"),
      };
    }
    case "triangle": {
      const a = entre(3, 8);
      const b = entre(3, 8);
      const c = entre(Math.abs(a - b) + 2, a + b - 2);
      return { type, consigne: `Construis un triangle dont les côtés mesurent ${a} cm, ${b} cm et ${c} cm.`, conseil: "Trace le plus grand côté, puis les deux autres avec des arcs de compas : ils se coupent au troisième sommet.", verifier: verifierTriangle([a, b, c]) };
    }
    default: {
      const a = entre(3, 8);
      const b = entre(3, 8);
      return { type, consigne: `Construis un triangle rectangle dont les côtés de l'angle droit mesurent ${a} cm et ${b} cm.`, conseil: "Trace un côté de l'angle droit, place l'équerre sur une extrémité pour tracer l'autre côté, puis ferme le triangle.", verifier: verifierRectangle(a, b) };
    }
  }
}

/** Le nom d'un défi tel qu'il apparaît dans le bilan de l'élève. */
export const NOMS_DEFIS: Record<string, string> = {
  segment: "tracer un segment",
  angle: "construire un angle",
  perpendiculaires: "perpendiculaires",
  paralleles: "parallèles",
  arc: "arc et cercle",
  triangle: "triangle de trois côtés",
  rectangle: "triangle rectangle",
};

export const notionDefi = (type: string) => `Défi de construction : ${NOMS_DEFIS[type] ?? type}`;
