// Les schémas des exercices : figures de géométrie annotées (Pythagore, Thalès) et courbes dans un repère gradué.
import type { CercleTrigo, Courbe, Dessin, Schema } from "@/lib/exercices/commun";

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
  const xs = [
    ...d.points.map((p) => p.x), ...d.segments.flatMap((s) => [s.de[0], s.vers[0]]),
    ...(d.cercles ?? []).flatMap((c) => [c.cx - c.r, c.cx + c.r]), ...(d.ellipses ?? []).flatMap((e) => [e.cx - e.rx, e.cx + e.rx]),
  ];
  const ys = [
    ...d.points.map((p) => p.y), ...d.segments.flatMap((s) => [s.de[1], s.vers[1]]),
    ...(d.cercles ?? []).flatMap((c) => [c.cy - c.r, c.cy + c.r]), ...(d.ellipses ?? []).flatMap((e) => [e.cy - e.ry, e.cy + e.ry]),
  ];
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
      {(d.cercles ?? []).map((c, i) => <circle key={`c${i}`} cx={X(c.cx)} cy={Y(c.cy)} r={c.r * u} fill="none" stroke={COULEURS.noir} strokeWidth={2.6} />)}
      {(d.ellipses ?? []).map((e, i) => {
        const g = `${X(e.cx - e.rx)},${Y(e.cy)}`;
        const dr = `${X(e.cx + e.rx)},${Y(e.cy)}`;
        if (!e.fond) return <ellipse key={`e${i}`} cx={X(e.cx)} cy={Y(e.cy)} rx={e.rx * u} ry={e.ry * u} fill="none" stroke={COULEURS.noir} strokeWidth={2.6} />;
        return (
          <g key={`e${i}`} fill="none" stroke={COULEURS.noir} strokeWidth={2.6}>
            <path d={`M${g} A${e.rx * u},${e.ry * u} 0 0 0 ${dr}`} />
            <path d={`M${g} A${e.rx * u},${e.ry * u} 0 0 1 ${dr}`} strokeDasharray="7 6" />
          </g>
        );
      })}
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
      {(d.arcsAngle ?? []).map((a, i) => {
        const sx = X(a.sommet[0]);
        const sy = Y(a.sommet[1]);
        const ta = Math.atan2(Y(a.a[1]) - sy, X(a.a[0]) - sx);
        const tb = Math.atan2(Y(a.b[1]) - sy, X(a.b[0]) - sx);
        let ecart = tb - ta;
        while (ecart > Math.PI) ecart -= 2 * Math.PI;
        while (ecart <= -Math.PI) ecart += 2 * Math.PI;
        const r = 26;
        const tm = ta + ecart / 2;
        const interrogation = a.label === "?";
        return (
          <g key={`a${i}`}>
            <path d={`M${sx + r * Math.cos(ta)},${sy + r * Math.sin(ta)} A${r},${r} 0 0 ${ecart > 0 ? 1 : 0} ${sx + r * Math.cos(tb)},${sy + r * Math.sin(tb)}`} fill="none" stroke={COULEURS.orange} strokeWidth={2.2} />
            <text x={sx + (r + 16) * Math.cos(tm)} y={sy + (r + 16) * Math.sin(tm) + 5} textAnchor="middle" fontSize={interrogation ? 20 : 14} fontWeight={700} fill={interrogation ? COULEURS.orange : "#334155"} stroke="#fff" strokeWidth={4} paintOrder="stroke">
              {a.label}
            </text>
          </g>
        );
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

// ---------------------------------------------------------------- cercle trigonométrique

const CercleTrigonometrique = ({ c }: { c: CercleTrigo }) => {
  const T = 300;
  const O = T / 2;
  const R = 100;
  const X = (x: number) => O + x * R;
  const Y = (y: number) => O - y * R;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  return (
    <svg viewBox={`0 0 ${T} ${T}`} className="mx-auto h-auto w-full max-w-[340px] select-none rounded-2xl bg-white shadow-sm ring-1 ring-slate-200" role="img" aria-label="Cercle trigonométrique">
      <circle cx={O} cy={O} r={R} fill="#f8fafc" stroke={COULEURS.bleu} strokeWidth={2.6} />
      <line x1={14} y1={O} x2={T - 14} y2={O} stroke="#334155" strokeWidth={1.6} />
      <line x1={O} y1={T - 14} x2={O} y2={14} stroke="#334155" strokeWidth={1.6} />
      <g fontSize={13} fill="#475569" fontWeight={600}>
        <text x={T - 12} y={O + 17} textAnchor="end" fontStyle="italic">cos</text>
        <text x={O + 8} y={22} fontStyle="italic">sin</text>
        <text x={X(1) + 4} y={O + 16}>1</text>
        <text x={X(-1) - 4} y={O + 16} textAnchor="end">−1</text>
        <text x={O + 8} y={Y(1) - 4}>1</text>
        <text x={O + 8} y={Y(-1) + 14}>−1</text>
        <text x={O - 8} y={O + 16} textAnchor="end">O</text>
      </g>
      {c.verticale && (
        <g>
          <line x1={X(c.verticale.x)} y1={Y(1.15)} x2={X(c.verticale.x)} y2={Y(-1.15)} stroke={COULEURS.orange} strokeWidth={2.2} strokeDasharray="7 6" />
          <text x={X(c.verticale.x)} y={Y(-1.15) + 14} textAnchor="middle" fontSize={13} fontWeight={700} fill={COULEURS.orange} stroke="#fff" strokeWidth={3.5} paintOrder="stroke">x = {c.verticale.label}</text>
          {Math.abs(c.verticale.x) < 0.999 &&
            [1, -1].map((signe) => {
              const y = signe * Math.sqrt(1 - c.verticale!.x ** 2);
              return (
                <g key={signe}>
                  <line x1={O} y1={O} x2={X(c.verticale!.x)} y2={Y(y)} stroke={COULEURS.rose} strokeWidth={2.2} />
                  <circle cx={X(c.verticale!.x)} cy={Y(y)} r={4.6} fill={COULEURS.rose} stroke="#fff" strokeWidth={1.5} />
                </g>
              );
            })}
        </g>
      )}
      {c.points.map((p, i) => {
        const cx = Math.cos(rad(p.angle));
        const cy = Math.sin(rad(p.angle));
        const ra = 0.3 * R;
        const arc = p.angle !== 0 && (
          <path d={`M${O + ra},${O} A${ra},${ra} 0 ${Math.abs(p.angle) > 180 ? 1 : 0} ${p.angle > 0 ? 0 : 1} ${O + ra * cx},${O - ra * cy}`} fill="none" stroke={COULEURS.vert} strokeWidth={2.4} />
        );
        const milieu = rad(p.angle / 2);
        const sur = (v: number) => Math.abs(v) < 0.02;
        return (
          <g key={i}>
            <line x1={O} y1={O} x2={X(cx)} y2={Y(cy)} stroke={COULEURS.rose} strokeWidth={2.2} />
            {arc}
            {p.angleNom && p.angle !== 0 && (
              <text x={O + 0.6 * R * Math.cos(milieu)} y={O - 0.6 * R * Math.sin(milieu) + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={COULEURS.vert} stroke="#fff" strokeWidth={3.5} paintOrder="stroke">{p.angleNom}</text>
            )}
            {p.projections && !sur(cy) && <line x1={X(cx)} y1={Y(cy)} x2={X(cx)} y2={O} stroke={COULEURS.orange} strokeWidth={1.8} strokeDasharray="5 4" />}
            {p.projections && !sur(cx) && <line x1={X(cx)} y1={Y(cy)} x2={O} y2={Y(cy)} stroke={COULEURS.orange} strokeWidth={1.8} strokeDasharray="5 4" />}
            <circle cx={X(cx)} cy={Y(cy)} r={4.6} fill={COULEURS.rose} stroke="#fff" strokeWidth={1.5} />
            <text x={X(1.2 * cx)} y={Y(1.2 * cy) + 5} textAnchor="middle" fontSize={16} fontWeight={700} fill={COULEURS.rose} stroke="#fff" strokeWidth={3.5} paintOrder="stroke">{p.nom}</text>
          </g>
        );
      })}
    </svg>
  );
};

const SchemaExercice = ({ schema }: { schema: Schema }) =>
  schema.genre === "dessin" ? <DessinGeo d={schema} /> : schema.genre === "cercle" ? <CercleTrigonometrique c={schema} /> : <CourbeRepere c={schema} />;

export default SchemaExercice;
