// Décors sobres : du trait fin, des maths et de la lumière, sans personnages ni dessins d'enfant.
// Tout est dessiné en SVG (rien à télécharger). Les traits gardent la même épaisseur à l'écran (vector-effect),
// donc ils restent nets dans les vignettes du menu comme en plein écran.
import type { ReactNode } from "react";
import type { Theme } from "@/lib/themes";

const ENCRE = "hsl(218 55% 30%)";
const ENCRE_PALE = "hsl(218 35% 62%)";
const OR = "hsl(40 85% 48%)";
const OR_PALE = "hsl(42 80% 78%)";
const hsl = (c: string) => `hsl(${c})`;

type Scene = (theme: Theme, mini: boolean) => ReactNode;

const SANS_EPAISSEUR = "[&_*]:[vector-effect:non-scaling-stroke]";
const POLICE = "Cambria Math, Cambria, Georgia, serif";

/** Une toile qui remplit l'écran en recadrant (le motif continue au-delà des bords). */
function Toile({ children, vue = "0 0 1600 900" }: { children: ReactNode; vue?: string }) {
  return (
    <svg viewBox={vue} preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full ${SANS_EPAISSEUR}`} focusable="false">
      {children}
    </svg>
  );
}

/** Deux compositions : en largeur (ordinateur, tablette) et en hauteur (téléphone), pour que rien ne sorte de l'écran. */
function Double({ mini, paysage, portrait }: { mini: boolean; paysage: ReactNode; portrait: ReactNode }) {
  if (mini) return <Toile>{paysage}</Toile>;
  return (
    <>
      <div className="absolute inset-0 hidden sm:block"><Toile>{paysage}</Toile></div>
      <div className="absolute inset-0 sm:hidden"><Toile vue="0 0 600 1000">{portrait}</Toile></div>
    </>
  );
}

const trait = (couleur: string, largeur = 1.5, extra: object = {}) => ({ fill: "none", stroke: couleur, strokeWidth: largeur, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, ...extra });
const POINTILLES = "5 5";

/* ------------------------------------------------------------------ Repères et courbes */

const courbe = (f: (x: number) => number, x0: number, x1: number, n = 200) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${f(x).toFixed(1)}`;
  }).join(" ");

const quadrillage = (pas: number, largeur: number, hauteur: number) => {
  let d = "";
  for (let x = 0; x <= largeur; x += pas) d += `M${x} 0V${hauteur}`;
  for (let y = 0; y <= hauteur; y += pas) d += `M0 ${y}H${largeur}`;
  return d;
};

const ORIGINE = { x: 720, y: 600 };
const SINUS = courbe((x) => ORIGINE.y - 120 * Math.sin((x - ORIGINE.x) / 85), 0, 1600);
const PARABOLE = courbe((x) => 140 + (x - 1050) ** 2 / 650, 330, 1600);
// tangente à la parabole en x = 1250
const T = { x: 1250, y: 140 + (1250 - 1050) ** 2 / 650, pente: (2 * (1250 - 1050)) / 650 };

const repere: Scene = (t) => (
  <Toile>
    <path d={quadrillage(50, 1600, 900)} {...trait(hsl(t.fonds[3]), 1)} />
    <path d={quadrillage(250, 1600, 900)} {...trait("hsl(214 30% 84%)", 1.4)} />
    {/* axes */}
    <g {...trait(ENCRE, 1.6)} opacity="0.55">
      <path d={`M0 ${ORIGINE.y}H1600M${ORIGINE.x} 0V900`} />
      <path d={`M1584 ${ORIGINE.y - 7}L1598 ${ORIGINE.y}L1584 ${ORIGINE.y + 7}M${ORIGINE.x - 7} 16L${ORIGINE.x} 2L${ORIGINE.x + 7} 16`} />
    </g>
    <g fill={ENCRE} opacity="0.6" fontFamily={POLICE} fontStyle="italic" fontSize="26">
      <text x="1560" y={ORIGINE.y - 16}>x</text>
      <text x={ORIGINE.x + 14} y="34">y</text>
      <text x={ORIGINE.x - 22} y={ORIGINE.y + 26}>O</text>
    </g>
    {/* courbes */}
    <path d={SINUS} {...trait(ENCRE, 2.4)} opacity="0.5" />
    <path d={PARABOLE} {...trait(OR, 2.6)} opacity="0.85" />
    <path d={`M${T.x - 170} ${T.y - 170 * T.pente}L${T.x + 170} ${T.y + 170 * T.pente}`} {...trait(ENCRE, 1.5, { strokeDasharray: POINTILLES })} opacity="0.55" />
    <circle cx={T.x} cy={T.y} r="6" fill={OR} stroke="#fff" strokeWidth="2" />
    <g fill={ENCRE} opacity="0.6" fontFamily={POLICE} fontStyle="italic" fontSize="30">
      <text x="1330" y={T.y + 120}>𝒞<tspan fontSize="20" dy="6">f</tspan></text>
      <text x="260" y={ORIGINE.y - 140}>g</text>
    </g>
    {/* cercle trigonométrique */}
    <g transform="translate(250 700)">
      <circle r="150" {...trait(ENCRE, 1.8)} opacity="0.5" />
      <path d="M-175 0H175M0 -175V175" {...trait(ENCRE, 1.2)} opacity="0.4" />
      <path d={`M0 0L${150 * Math.cos(Math.PI / 3)} ${-150 * Math.sin(Math.PI / 3)}`} {...trait(OR, 2.4)} />
      <path d={`M${150 * Math.cos(Math.PI / 3)} ${-150 * Math.sin(Math.PI / 3)}V0M${150 * Math.cos(Math.PI / 3)} 0H0`} {...trait(ENCRE, 1.4, { strokeDasharray: POINTILLES })} opacity="0.6" />
      <path d="M60 0A60 60 0 0 0 30 -52" {...trait(OR, 2)} />
      <circle cx={150 * Math.cos(Math.PI / 3)} cy={-150 * Math.sin(Math.PI / 3)} r="6" fill={OR} stroke="#fff" strokeWidth="2" />
      <text x="70" y="-18" fontFamily={POLICE} fontStyle="italic" fontSize="26" fill={ENCRE} opacity="0.6">θ</text>
    </g>
  </Toile>
);

/* ------------------------------------------------------------------ Spirale d'or */

interface Carre { x: number; y: number; s: number }
/** Les carrés de Fibonacci posés en spirale, et l'arc de cercle de chacun (coordonnées en « unités »). */
function spiraleDOr(n = 8) {
  const carres: Carre[] = [{ x: 0, y: 0, s: 1 }];
  const arcs: { c: [number, number]; d: [number, number]; f: [number, number]; r: number }[] = [];
  let b = { x0: 0, y0: 0, x1: 1, y1: 1 };
  let a = 1;
  let c = 1;
  for (let k = 1; k < n; k++) {
    const s = k === 1 ? 1 : a + c; // 1, 1, 2, 3, 5...
    const dir = (k - 1) % 4; // droite, bas, gauche, haut
    let q: Carre;
    if (dir === 0) q = { x: b.x1, y: b.y0, s };
    else if (dir === 1) q = { x: b.x0, y: b.y1, s };
    else if (dir === 2) q = { x: b.x0 - s, y: b.y0, s };
    else q = { x: b.x0, y: b.y0 - s, s };
    carres.push(q);
    b = { x0: Math.min(b.x0, q.x), y0: Math.min(b.y0, q.y), x1: Math.max(b.x1, q.x + s), y1: Math.max(b.y1, q.y + s) };
    c = a;
    a = s;
  }
  // arcs : de la fin de l'arc précédent, autour du coin voisin de l'ensemble déjà posé
  let debut: [number, number] = [0, 1];
  let bornes = { x0: 0, y0: 0, x1: 1, y1: 1 };
  const premier: Carre = carres[0];
  arcs.push({ c: [1, 1], d: [0, 1], f: [1, 0], r: premier.s });
  debut = [1, 0];
  for (let k = 1; k < carres.length; k++) {
    const q = carres[k];
    const coins: [number, number][] = [[q.x, q.y], [q.x + q.s, q.y], [q.x + q.s, q.y + q.s], [q.x, q.y + q.s]];
    const voisins = coins.filter(([px, py]) => (px === debut[0]) !== (py === debut[1]));
    const dedans = ([px, py]: [number, number]) => px >= bornes.x0 && px <= bornes.x1 && py >= bornes.y0 && py <= bornes.y1;
    const centre = voisins.find(dedans) ?? voisins[0];
    const fin = coins.find(([px, py]) => ((px === centre[0]) !== (py === centre[1])) && !(px === debut[0] && py === debut[1])) as [number, number];
    arcs.push({ c: centre, d: debut, f: fin, r: q.s });
    debut = fin;
    bornes = { x0: Math.min(bornes.x0, q.x), y0: Math.min(bornes.y0, q.y), x1: Math.max(bornes.x1, q.x + q.s), y1: Math.max(bornes.y1, q.y + q.s) };
  }
  return { carres, arcs, bornes };
}

const SPIRALE = spiraleDOr(8);
const FIBO = [1, 1, 2, 3, 5, 8, 13, 21];

/** La spirale dessinée dans une boîte de `largeur` pixels, posée en (x, y). */
function Spirale({ x, y, largeur, tailleTexte = 1 }: { x: number; y: number; largeur: number; tailleTexte?: number }) {
  const { carres, arcs, bornes } = SPIRALE;
  const k = largeur / (bornes.x1 - bornes.x0);
  const P = (u: number, v: number) => `${((u - bornes.x0) * k).toFixed(1)} ${((v - bornes.y0) * k).toFixed(1)}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      {carres.map((q, i) => (
        <rect key={i} x={(q.x - bornes.x0) * k} y={(q.y - bornes.y0) * k} width={q.s * k} height={q.s * k}
          fill={i % 2 ? "hsl(42 75% 90%)" : "hsl(44 85% 85%)"} opacity="0.75" stroke={OR} strokeWidth="1.4" />
      ))}
      {carres.map((q, i) => q.s >= 3 && (
        <text key={`t${i}`} x={(q.x - bornes.x0 + q.s / 2) * k} y={(q.y - bornes.y0 + q.s / 2) * k + 8 * tailleTexte}
          textAnchor="middle" fontFamily={POLICE} fontSize={Math.min(34, q.s * k * 0.22) * tailleTexte} fill={ENCRE} opacity="0.4">{FIBO[i]}</text>
      ))}
      {arcs.map((a, i) => {
        const [ax, ay] = [a.d[0] - a.c[0], a.d[1] - a.c[1]];
        const [bx, by] = [a.f[0] - a.c[0], a.f[1] - a.c[1]];
        const sens = ax * by - ay * bx > 0 ? 1 : 0;
        return <path key={i} d={`M${P(...a.d)}A${(a.r * k).toFixed(1)} ${(a.r * k).toFixed(1)} 0 0 ${sens} ${P(...a.f)}`} {...trait(ENCRE, 2.4)} />;
      })}
    </g>
  );
}

const spirale: Scene = (_t, mini) => (
  <Double
    mini={mini}
    paysage={
      <>
        <Spirale x={1130} y={250} largeur={440} tailleTexte={0.85} />
        <text x="70" y="380" fontFamily={POLICE} fontSize="190" fill={OR} opacity="0.55">φ</text>
        <text x="76" y="440" fontFamily={POLICE} fontSize="26" fill={ENCRE} opacity="0.5">(1 + √5) / 2 ≈ 1,618</text>
        <text x="76" y="480" fontFamily={POLICE} fontSize="22" fill={ENCRE} opacity="0.4">1 · 1 · 2 · 3 · 5 · 8 · 13</text>
        <path d="M76 520H330" {...trait(OR, 2)} opacity="0.6" />
      </>
    }
    portrait={
      <>
        <Spirale x={150} y={690} largeur={420} tailleTexte={0.8} />
        <text x="40" y="170" fontFamily={POLICE} fontSize="150" fill={OR} opacity="0.5">φ</text>
        <text x="46" y="220" fontFamily={POLICE} fontSize="26" fill={ENCRE} opacity="0.45">(1 + √5) / 2</text>
      </>
    }
  />
);

/* ------------------------------------------------------------------ Courbes de niveau */

function contour(cx: number, cy: number, rayon: number, rang: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * 2 * Math.PI;
    const r = rayon * (1 + 0.11 * Math.sin(2 * a + rang * 0.13) + 0.06 * Math.sin(3 * a + 1.4 + rang * 0.09) + 0.03 * Math.sin(5 * a + rang * 0.2));
    pts.push(`${i ? "L" : "M"}${(cx + r * 1.3 * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `${pts.join("")}Z`;
}

const COLLINE_A = Array.from({ length: 12 }, (_, k) => contour(1300, 220, 36 + k * 32, k));
const COLLINE_B = Array.from({ length: 12 }, (_, k) => contour(250, 720, 30 + k * 33, k + 3));
const COLLINE_C = Array.from({ length: 6 }, (_, k) => contour(900, 880, 30 + k * 30, k + 6));

const niveau: Scene = () => (
  <Toile>
    {[COLLINE_A, COLLINE_B, COLLINE_C].map((lignes, h) =>
      lignes.map((d, k) => {
        const maitresse = k % 4 === 3;
        return <path key={`${h}-${k}`} d={d} {...trait(maitresse ? "hsl(150 30% 42%)" : "hsl(110 22% 68%)", maitresse ? 2 : 1.2)} opacity={maitresse ? 0.6 : 0.8} />;
      }),
    )}
    <circle cx="1300" cy="220" r="6" fill={OR} stroke="#fff" strokeWidth="2" />
    <circle cx="250" cy="720" r="6" fill={OR} stroke="#fff" strokeWidth="2" />
    <g fontFamily={POLICE} fontStyle="italic" fontSize="24" fill="hsl(150 30% 32%)" opacity="0.65">
      <text x="1316" y="214">412 m</text>
      <text x="266" y="714">286 m</text>
    </g>
    {/* repères de carte */}
    <g {...trait(ENCRE_PALE, 1.4)} opacity="0.6">
      <path d="M40 40H80M40 40V80M1560 40H1520M1560 40V80M40 860H80M40 860V820M1560 860H1520M1560 860V820" />
    </g>
  </Toile>
);

/* ------------------------------------------------------------------ Constellations */

const graine = (n: number) => { let g = n; return () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646; };
const ETOILES = (() => {
  const h = graine(11);
  return Array.from({ length: 70 }, () => ({ x: h() * 1600, y: h() * 900, r: 2 + h() * 4, o: 0.25 + h() * 0.4 }));
})();

const quatrePointes = (x: number, y: number, r: number, couleur: string, o: number) => (
  <path key={`${x}${y}`} d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={couleur} opacity={o} />
);

const GRANDE_OURSE: [number, number][] = [[1040, 150], [1160, 185], [1275, 160], [1390, 215], [1370, 335], [1240, 320], [1215, 235]];
const TRIANGLE: [number, number][] = [[190, 700], [470, 770], [330, 560]];
const CENTRE_T: [number, number] = [(190 + 470 + 330) / 3, (700 + 770 + 560) / 3];
const PENTAGONE: [number, number][] = Array.from({ length: 5 }, (_, i) => [1280 + 150 * Math.sin((i * 2 * Math.PI) / 5), 690 - 150 * Math.cos((i * 2 * Math.PI) / 5)]);
const CASSIOPEE: [number, number][] = [[150, 170], [250, 270], [360, 190], [450, 290], [560, 205]];

const reliee = (pts: [number, number][], ferme = false) => `${pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")}${ferme ? "Z" : ""}`;

const constellations: Scene = () => (
  <Toile>
    {/* orbites */}
    <g transform="translate(1600 0)" {...trait(ENCRE_PALE, 1.2)} opacity="0.55">
      {[220, 340, 460, 580].map((r) => <circle key={r} r={r} strokeDasharray={r === 340 ? undefined : "2 7"} />)}
      <circle cx={-340 * Math.cos(0.9)} cy={340 * Math.sin(0.9)} r="7" fill={OR} stroke="#fff" strokeWidth="2" />
    </g>
    {ETOILES.map((e, i) => quatrePointes(e.x, e.y, e.r * 2.2, i % 5 === 0 ? OR : ENCRE_PALE, e.o))}
    <g {...trait(ENCRE, 1.4)} opacity="0.4">
      <path d={reliee(CASSIOPEE)} />
      <path d={reliee(GRANDE_OURSE, false)} />
      <path d={reliee(TRIANGLE, true)} />
      <path d={`M${CENTRE_T[0]} ${CENTRE_T[1]}L${(TRIANGLE[1][0] + TRIANGLE[2][0]) / 2} ${(TRIANGLE[1][1] + TRIANGLE[2][1]) / 2}M${CENTRE_T[0]} ${CENTRE_T[1]}L${(TRIANGLE[0][0] + TRIANGLE[2][0]) / 2} ${(TRIANGLE[0][1] + TRIANGLE[2][1]) / 2}M${CENTRE_T[0]} ${CENTRE_T[1]}L${(TRIANGLE[0][0] + TRIANGLE[1][0]) / 2} ${(TRIANGLE[0][1] + TRIANGLE[1][1]) / 2}`} strokeDasharray={POINTILLES} />
      <path d={reliee([PENTAGONE[0], PENTAGONE[2], PENTAGONE[4], PENTAGONE[1], PENTAGONE[3]], true)} />
      <path d={reliee(PENTAGONE, true)} opacity="0.7" />
    </g>
    {[...CASSIOPEE, ...GRANDE_OURSE, ...TRIANGLE, ...PENTAGONE, CENTRE_T].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="9" fill="#fff" opacity="0.5" />
        <circle cx={x} cy={y} r="4.5" fill={i % 4 === 0 ? OR : ENCRE} opacity="0.85" />
      </g>
    ))}
  </Toile>
);

/* ------------------------------------------------------------------ Solides filaires */

const plein = { ...trait(ENCRE, 1.6) };
const cache = { ...trait(ENCRE, 1.3, { strokeDasharray: POINTILLES }), opacity: 0.55 };
const teinte = (c: string, o = 0.4) => ({ fill: c, opacity: o });

const cube = (
  <g>
    <path d="M8 32L34 6H94L68 32Z" {...teinte("hsl(205 60% 88%)", 0.7)} stroke="none" />
    <path d="M68 32L94 6V66L68 92Z" {...teinte("hsl(210 55% 84%)", 0.7)} stroke="none" />
    <path d="M8 32H68V92H8Z" {...teinte("hsl(205 60% 92%)", 0.6)} stroke="none" />
    <path d="M8 32H68V92H8ZM8 32L34 6H94V66L68 92M68 32L94 6" {...plein} />
    <path d="M34 66L8 92M34 66H94M34 66V6" {...cache} />
  </g>
);
const tetraedre = (
  <g>
    <path d="M52 6L8 80L70 96Z" {...teinte("hsl(205 60% 90%)", 0.7)} stroke="none" />
    <path d="M52 6L70 96L94 60Z" {...teinte("hsl(210 55% 84%)", 0.7)} stroke="none" />
    <path d="M52 6L8 80L70 96L94 60ZM52 6L70 96M8 80L70 96" {...plein} />
    <path d="M8 80L94 60" {...cache} />
  </g>
);
const sphere = (
  <g>
    <circle cx="50" cy="50" r="42" fill="hsl(205 60% 92%)" opacity="0.7" />
    <circle cx="50" cy="50" r="42" {...plein} />
    <path d="M8 50A42 12 0 0 0 92 50" {...plein} />
    <path d="M8 50A42 12 0 0 1 92 50" {...cache} />
    <path d="M50 8V92" {...cache} />
    <circle cx="50" cy="50" r="3.5" fill={OR} />
  </g>
);
const cone = (
  <g>
    <path d="M50 6L12 82A38 11 0 0 0 88 82Z" fill="hsl(205 60% 90%)" opacity="0.7" />
    <path d="M50 6L12 82M50 6L88 82M12 82A38 11 0 0 0 88 82" {...plein} />
    <path d="M12 82A38 11 0 0 1 88 82" {...cache} />
    <path d="M50 6V82" {...trait(OR, 1.8, { strokeDasharray: POINTILLES })} />
    <circle cx="50" cy="82" r="3" fill={OR} />
  </g>
);
const cylindre = (
  <g>
    <path d="M16 20V80A34 10 0 0 0 84 80V20Z" fill="hsl(205 60% 90%)" opacity="0.7" />
    <ellipse cx="50" cy="20" rx="34" ry="10" fill="hsl(205 60% 95%)" {...plein} />
    <path d="M16 20V80M84 20V80M16 80A34 10 0 0 0 84 80" {...plein} />
    <path d="M16 80A34 10 0 0 1 84 80" {...cache} />
    <path d="M50 20V80" {...trait(OR, 1.8, { strokeDasharray: POINTILLES })} />
  </g>
);

const place = (objet: ReactNode, x: number, y: number, e: number, rotation = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation} ${50 * e} ${50 * e}) scale(${e})`}>{objet}</g>
);

const solides: Scene = (t, mini) => (
  <Double
    mini={mini}
    paysage={
      <>
        <path d={quadrillage(80, 1600, 900)} {...trait(hsl(t.fonds[3]), 1)} opacity="0.7" />
        {place(cube, 110, 110, 2.6, -6)}
        {place(cone, 170, 540, 2.3)}
        {place(tetraedre, 60, 400, 1.3)}
        {place(sphere, 1210, 90, 2.4)}
        {place(cylindre, 1290, 520, 2.3)}
        {place(tetraedre, 1100, 700, 1.5, 8)}
      </>
    }
    portrait={
      <>
        <path d={quadrillage(60, 600, 1000)} {...trait(hsl(t.fonds[3]), 1)} opacity="0.7" />
        {place(cube, 24, 40, 1.6, -6)}
        {place(sphere, 410, 70, 1.5)}
        {place(cone, 14, 780, 1.6)}
        {place(cylindre, 420, 760, 1.5)}
      </>
    }
  />
);

/* ------------------------------------------------------------------ Aurore */

const aurore: Scene = (t, mini) => (
  <>
    <div
      className="absolute inset-0"
      style={{
        background: [
          `radial-gradient(60% 75% at 12% 18%, ${hsl(t.fonds[0])} 0%, transparent 72%)`,
          `radial-gradient(55% 70% at 88% 12%, ${hsl(t.fonds[1])} 0%, transparent 72%)`,
          `radial-gradient(65% 65% at 84% 92%, ${hsl(t.fonds[2])} 0%, transparent 72%)`,
          `radial-gradient(55% 60% at 8% 96%, ${hsl(t.fonds[3])} 0%, transparent 72%)`,
        ].join(","),
      }}
    />
    <div
      className="absolute inset-0"
      style={{
        backgroundImage: "radial-gradient(circle, hsl(218 45% 45% / 0.22) 1.2px, transparent 1.6px)",
        backgroundSize: mini ? "9px 9px" : "30px 30px",
        maskImage: "radial-gradient(ellipse at 50% 45%, transparent 28%, black 85%)",
        WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, transparent 28%, black 85%)",
      }}
    />
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full ${SANS_EPAISSEUR}`} focusable="false">
      <g {...trait("hsl(0 0% 100%)", 1.6)} opacity="0.85">
        <circle cx="1400" cy="760" r="210" />
        <circle cx="1400" cy="760" r="300" />
        <circle cx="200" cy="140" r="170" />
        <circle cx="200" cy="140" r="250" />
      </g>
      <circle cx="1400" cy="550" r="7" fill={OR_PALE} stroke={OR} strokeWidth="1.6" />
      <circle cx="200" cy="310" r="7" fill={OR_PALE} stroke={OR} strokeWidth="1.6" />
    </svg>
  </>
);

const SCENES_SOBRES: Record<string, Scene> = { repere, spirale, niveau, constellations, solides, aurore };

/** Le décor d'un thème sobre (rien pour « sans image »). */
const DecorSobre = ({ theme, mini }: { theme: Theme; mini: boolean }) => <>{SCENES_SOBRES[theme.id]?.(theme, mini)}</>;

export default DecorSobre;
