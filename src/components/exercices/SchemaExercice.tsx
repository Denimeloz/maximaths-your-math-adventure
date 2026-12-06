// Les schémas des exercices : figures de géométrie annotées (Pythagore, Thalès) et courbes dans un repère gradué.
import type { Courbe, Dessin, Schema } from "@/lib/exercices/commun";

const COULEURS = { bleu: "#2563eb", orange: "#ea580c", vert: "#16a34a", rose: "#db2777", noir: "#0f172a" } as const;

const moins = (v: number) => (v < 0 ? `−${Math.abs(v)}` : String(v));

// ---------------------------------------------------------------- dessin de géométrie

const DECALAGES: Record<string, [number, number, "start" | "middle" | "end"]> = {
  haut: [0, -12, "middle"],
  bas: [0, 22, "middle"],
  gauche: [-11, 5, "end"],
  droite: [11, 5, "start"],
  hg: [-9, -9, "end"],
  hd: [9, -9, "start"],
  bg: [-9, 20, "end"],
  bd: [9, 20, "start"],
};

const DessinGeo = ({ d }: { d: Dessin }) => {
  const xs = [...d.points.map((p) => p.x), ...d.segments.flatMap((s) => [s.de[0], s.vers[0]])];
  const ys = [...d.points.map((p) => p.y), ...d.segments.flatMap((s) => [s.de[1], s.vers[1]])];
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const marge = 52;
  const bw = Math.max(x1 - x0, 0.01);
  const bh = Math.max(y1 - y0, 0.01);
  const u = Math.min(340 / bw, 250 / bh, 80);
  const W = bw * u + 2 * marge;
  const H = bh * u + 2 * marge;
  const X = (x: number) => marge + (x - x0) * u;
  const Y = (y: number) => marge + (y1 - y) * u;
  const cx = xs.reduce((s, v) => s + v, 0) / xs.length;
  const cy = ys.reduce((s, v) => s + v, 0) / ys.length;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-[460px] select-none rounded-2xl bg-white shadow-sm ring-1 ring-slate-200" role="img" aria-label="Figure de l’exercice">
      {d.segments.map((s, i) => {
        const couleur = COULEURS[s.couleur ?? "noir"];
        return <line key={i} x1={X(s.de[0])} y1={Y(s.de[1])} x2={X(s.vers[0])} y2={Y(s.vers[1])} stroke={couleur} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={s.pointille ? "7 6" : undefined} />;
      })}
      {(d.angles ?? []).map((a, i) => {
        const taille = 13;
        const v1: [number, number] = [X(a.a[0]) - X(a.sommet[0]), Y(a.a[1]) - Y(a.sommet[1])];
        const v2: [number, number] = [X(a.b[0]) - X(a.sommet[0]), Y(a.b[1]) - Y(a.sommet[1])];
        const n1 = Math.hypot(...v1) || 1;
        const n2 = Math.hypot(...v2) || 1;
        const p1: [number, number] = [X(a.sommet[0]) + (v1[0] / n1) * taille, Y(a.sommet[1]) + (v1[1] / n1) * taille];
        const p2: [number, number] = [X(a.sommet[0]) + (v2[0] / n2) * taille, Y(a.sommet[1]) + (v2[1] / n2) * taille];
        const coin: [number, number] = [p1[0] + p2[0] - X(a.sommet[0]), p1[1] + p2[1] - Y(a.sommet[1])];
        return <polyline key={i} points={`${p1[0]},${p1[1]} ${coin[0]},${coin[1]} ${p2[0]},${p2[1]}`} fill="none" stroke={COULEURS.noir} strokeWidth={1.8} />;
      })}
      {d.segments.map((s, i) => {
        if (!s.label) return null;
        const mx = (s.de[0] + s.vers[0]) / 2;
        const my = (s.de[1] + s.vers[1]) / 2;
        // le texte est poussé du côté opposé au centre de la figure
        let nx = -(s.vers[1] - s.de[1]);
        let ny = s.vers[0] - s.de[0];
        const norme = Math.hypot(nx, ny) || 1;
        nx /= norme;
        ny /= norme;
        const sens = (mx - cx) * nx + (my - cy) * ny >= 0 ? 1 : -1;
        const cote = s.cote ?? sens;
        const px = X(mx) + nx * cote * 20;
        const py = Y(my) - ny * cote * 16;
        const interrogation = s.label === "?";
        return (
          <text key={i} x={px} y={py + 5} textAnchor="middle" fontSize={interrogation ? 20 : 15} fontWeight={700} fill={interrogation ? COULEURS.orange : "#334155"} stroke="#fff" strokeWidth={4} paintOrder="stroke">
            {s.label}
          </text>
        );
      })}
      {d.points.map((p) => {
        const [dx, dy, ancre] = DECALAGES[p.place ?? "haut"];
        return (
          <g key={p.nom}>
            <circle cx={X(p.x)} cy={Y(p.y)} r={3.8} fill={COULEURS.noir} />
            <text x={X(p.x) + dx} y={Y(p.y) + dy} textAnchor={ancre} fontSize={17} fontWeight={700} fill={COULEURS.noir} stroke="#fff" strokeWidth={4} paintOrder="stroke">{p.nom}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- courbe dans un repère

const U = 32;
const M = 30;

/** Un chemin lisse (cubiques de Bézier, tangentes de Fritsch-Carlson) : la courbe ne dépasse jamais ses sommets. */
function cheminLisse(pts: [number, number][], X: (x: number) => number, Y: (y: number) => number): string {
  const n = pts.length;
  const dx = pts.slice(1).map((p, i) => p[0] - pts[i][0]);
  const pente = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / dx[i]);
  const m: number[] = new Array(n);
  m[0] = pente[0];
  m[n - 1] = pente[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = pente[i - 1] * pente[i] <= 0 ? 0 : (2 * pente[i - 1] * pente[i]) / (pente[i - 1] + pente[i]);
  let d = `M${X(pts[0][0])},${Y(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${X(pts[i][0] + h)},${Y(pts[i][1] + m[i] * h)} ${X(pts[i + 1][0] - h)},${Y(pts[i + 1][1] - m[i + 1] * h)} ${X(pts[i + 1][0])},${Y(pts[i + 1][1])}`;
  }
  return d;
}

const CourbeRepere = ({ c }: { c: Courbe }) => {
  const largeur = (c.xmax - c.xmin) * U + 2 * M;
  const hauteur = (c.ymax - c.ymin) * U + 2 * M;
  const X = (x: number) => M + (x - c.xmin) * U;
  const Y = (y: number) => M + (c.ymax - y) * U;
  const ent = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const chemin = c.droite
    ? `M${X(c.pts[0][0])},${Y(c.pts[0][1])} L${X(c.pts[c.pts.length - 1][0])},${Y(c.pts[c.pts.length - 1][1])}`
    : cheminLisse(c.pts, X, Y);
  return (
    <svg viewBox={`0 0 ${largeur} ${hauteur}`} className="mx-auto h-auto w-full max-w-[400px] select-none rounded-2xl bg-white shadow-sm ring-1 ring-slate-200" role="img" aria-label="Courbe de l’exercice">
      {ent(c.xmin, c.xmax).map((x) => (
        <line key={`v${x}`} x1={X(x)} y1={Y(c.ymax)} x2={X(x)} y2={Y(c.ymin)} stroke={x === 0 ? "#334155" : "#dbe3ee"} strokeWidth={x === 0 ? 1.6 : 1} />
      ))}
      {ent(c.ymin, c.ymax).map((y) => (
        <line key={`h${y}`} x1={X(c.xmin)} y1={Y(y)} x2={X(c.xmax)} y2={Y(y)} stroke={y === 0 ? "#334155" : "#dbe3ee"} strokeWidth={y === 0 ? 1.6 : 1} />
      ))}
      <g fontSize={11} fill="#475569">
        {ent(c.xmin, c.xmax).filter((x) => x !== 0).map((x) => (
          <text key={`gx${x}`} x={X(x)} y={Y(0) + 15} textAnchor="middle">{moins(x)}</text>
        ))}
        {ent(c.ymin, c.ymax).filter((y) => y !== 0).map((y) => (
          <text key={`gy${y}`} x={X(0) - 6} y={Y(y) + 4} textAnchor="end">{moins(y)}</text>
        ))}
        <text x={X(0) - 6} y={Y(0) + 15} textAnchor="end">0</text>
        <text x={X(c.xmax) + 3} y={Y(0) - 5} fontStyle="italic">x</text>
        <text x={X(0) + 6} y={Y(c.ymax) - 4} fontStyle="italic">y</text>
      </g>
      {c.horizontale !== undefined && (
        <g>
          <line x1={X(c.xmin)} y1={Y(c.horizontale)} x2={X(c.xmax)} y2={Y(c.horizontale)} stroke={COULEURS.orange} strokeWidth={2.2} strokeDasharray="7 6" />
          <text x={X(c.xmax) - 4} y={Y(c.horizontale) - 6} textAnchor="end" fontSize={13} fontWeight={700} fill={COULEURS.orange} stroke="#fff" strokeWidth={3.5} paintOrder="stroke">y = {moins(c.horizontale)}</text>
        </g>
      )}
      <path d={chemin} fill="none" stroke={COULEURS.bleu} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      {(c.marques ?? []).map((p, i) => (
        <g key={i}>
          <circle cx={X(p.x)} cy={Y(p.y)} r={4.5} fill={COULEURS.rose} stroke="#fff" strokeWidth={1.5} />
          {p.nom && <text x={X(p.x) + 8} y={Y(p.y) - 8} fontSize={14} fontWeight={700} fill={COULEURS.rose}>{p.nom}</text>}
        </g>
      ))}
    </svg>
  );
};

const SchemaExercice = ({ schema }: { schema: Schema }) => (schema.genre === "dessin" ? <DessinGeo d={schema} /> : <CourbeRepere c={schema} />);

export default SchemaExercice;
