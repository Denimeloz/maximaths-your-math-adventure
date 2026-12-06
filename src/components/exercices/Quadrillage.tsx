// Le quadrillage des exercices sur les vecteurs : points, vecteurs, axes gradués, et un point qu'on place en cliquant.
import { useRef, useState } from "react";
import type { Figure, Pt } from "@/lib/exercices/vecteurs";

const CARREAU = 38; // pixels par unité
const MARGE = 30;

const COULEURS = { bleu: "#2563eb", orange: "#ea580c", vert: "#16a34a", rose: "#db2777" } as const;

interface Props {
  figure: Figure;
  /** Le point choisi par l'élève (clic ou saisie). */
  point?: Pt | null;
  /** Les déplacements horizontal puis vertical (indice). */
  escalier?: boolean;
  /** La bonne réponse, montrée une fois la question terminée. */
  solution?: Pt | null;
  verrouille?: boolean;
  onChoisir?: (p: Pt) => void;
}

const moins = (v: number) => (v < 0 ? `−${Math.abs(v)}` : String(v));

const Quadrillage = ({ figure, point, escalier, solution, verrouille, onChoisir }: Props) => {
  const svg = useRef<SVGSVGElement>(null);
  const [survol, setSurvol] = useState<Pt | null>(null);
  const { xmin, xmax, ymin, ymax, repere } = figure;
  const largeur = (xmax - xmin) * CARREAU + 2 * MARGE;
  const hauteur = (ymax - ymin) * CARREAU + 2 * MARGE;
  const X = (x: number) => MARGE + (x - xmin) * CARREAU;
  const Y = (y: number) => MARGE + (ymax - y) * CARREAU;
  const clic = figure.clic && !verrouille ? figure.clic : null;

  /** Le nœud du quadrillage le plus proche du doigt ou de la souris. */
  const noeud = (e: { clientX: number; clientY: number }): Pt | null => {
    const el = svg.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * largeur;
    const py = ((e.clientY - r.top) / r.height) * hauteur;
    const x = Math.round(xmin + (px - MARGE) / CARREAU);
    const y = Math.round(ymax - (py - MARGE) / CARREAU);
    return { x: Math.min(xmax, Math.max(xmin, x)), y: Math.min(ymax, Math.max(ymin, y)) };
  };

  const entiers = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const fleche = (de: Pt, vers: Pt, couleur: string, id: string, pointille = false) => (
    <line x1={X(de.x)} y1={Y(de.y)} x2={X(vers.x)} y2={Y(vers.y)} stroke={couleur} strokeWidth={3.2} strokeLinecap="round" strokeDasharray={pointille ? "7 6" : undefined} markerEnd={`url(#pointe-${id})`} />
  );
  const mx = escalier && figure.escalier ? figure.escalier : null;

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${largeur} ${hauteur}`}
      className="mx-auto h-auto w-full max-w-[560px] touch-manipulation select-none rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"
      role="img"
      aria-label="Quadrillage de l’exercice"
      onPointerMove={clic ? (e) => setSurvol(noeud(e)) : undefined}
      onPointerLeave={clic ? () => setSurvol(null) : undefined}
      onClick={clic && onChoisir ? (e) => {
        const p = noeud(e);
        if (p) onChoisir(p);
      } : undefined}
      style={clic ? { cursor: "crosshair" } : undefined}
    >
      <defs>
        {Object.entries(COULEURS).map(([nom, c]) => (
          <marker key={nom} id={`pointe-${nom}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 L2.5,5 z" fill={c} />
          </marker>
        ))}
      </defs>

      {/* quadrillage */}
      {entiers(xmin, xmax).map((x) => (
        <line key={`v${x}`} x1={X(x)} y1={Y(ymax)} x2={X(x)} y2={Y(ymin)} stroke={repere && x === 0 ? "#334155" : "#dbe3ee"} strokeWidth={repere && x === 0 ? 1.6 : 1} />
      ))}
      {entiers(ymin, ymax).map((y) => (
        <line key={`h${y}`} x1={X(xmin)} y1={Y(y)} x2={X(xmax)} y2={Y(y)} stroke={repere && y === 0 ? "#334155" : "#dbe3ee"} strokeWidth={repere && y === 0 ? 1.6 : 1} />
      ))}

      {/* graduations du repère */}
      {repere && (
        <g fontSize={11} fill="#475569" fontFamily="inherit">
          {entiers(xmin, xmax).filter((x) => x !== 0 && x % (xmax - xmin > 12 ? 2 : 1) === 0).map((x) => (
            <text key={`gx${x}`} x={X(x)} y={Y(0) + 15} textAnchor="middle">{moins(x)}</text>
          ))}
          {entiers(ymin, ymax).filter((y) => y !== 0).map((y) => (
            <text key={`gy${y}`} x={X(0) - 6} y={Y(y) + 4} textAnchor="end">{moins(y)}</text>
          ))}
          <text x={X(0) - 6} y={Y(0) + 15} textAnchor="end">0</text>
          <text x={X(xmax) + 4} y={Y(0) + 4} fontStyle="italic">x</text>
          <text x={X(0) + 6} y={Y(ymax) - 4} fontStyle="italic">y</text>
        </g>
      )}

      {/* indice : les déplacements horizontal puis vertical */}
      {mx && (
        <g>
          <polyline points={`${X(mx.de.x)},${Y(mx.de.y)} ${X(mx.vers.x)},${Y(mx.de.y)} ${X(mx.vers.x)},${Y(mx.vers.y)}`} fill="none" stroke={COULEURS.orange} strokeWidth={2.4} strokeDasharray="6 5" />
          {mx.vers.x !== mx.de.x && (
            <text x={(X(mx.de.x) + X(mx.vers.x)) / 2} y={Y(mx.de.y) + (mx.vers.y >= mx.de.y ? 18 : -9)} textAnchor="middle" fontSize={14} fontWeight={700} fill={COULEURS.orange}>
              {mx.vers.x - mx.de.x > 0 ? "+" : "−"}{Math.abs(mx.vers.x - mx.de.x)}
            </text>
          )}
          {mx.vers.y !== mx.de.y && (
            <text x={X(mx.vers.x) + (mx.vers.x >= mx.de.x ? 9 : -9)} y={(Y(mx.de.y) + Y(mx.vers.y)) / 2 + 5} textAnchor={mx.vers.x >= mx.de.x ? "start" : "end"} fontSize={14} fontWeight={700} fill={COULEURS.orange}>
              {mx.vers.y - mx.de.y > 0 ? "+" : "−"}{Math.abs(mx.vers.y - mx.de.y)}
            </text>
          )}
        </g>
      )}

      {/* vecteurs dessinés par l'exercice */}
      {figure.vecteurs.map((v, i) => (
        <g key={`vec${i}`}>{fleche(v.de, v.vers, COULEURS[v.couleur], v.couleur)}</g>
      ))}

      {/* le vecteur tracé par l'élève, et la solution */}
      {clic && point && fleche(clic.depart, point, COULEURS.rose, "rose")}
      {solution && figure.clic && fleche(figure.clic.depart, solution, COULEURS.vert, "vert", true)}

      {/* fantôme sous le doigt */}
      {clic && survol && !(point && point.x === survol.x && point.y === survol.y) && (
        <circle cx={X(survol.x)} cy={Y(survol.y)} r={7} fill="none" stroke={COULEURS.rose} strokeWidth={2} strokeDasharray="3 3" opacity={0.7} />
      )}

      {/* points */}
      {figure.points.map((p) => (
        <g key={p.nom}>
          <circle cx={X(p.x)} cy={Y(p.y)} r={5} fill="#0f172a" />
          <text x={X(p.x) + 9} y={Y(p.y) - 8} fontSize={15} fontWeight={700} fill="#0f172a" stroke="#fff" strokeWidth={4} paintOrder="stroke">{p.nom}</text>
        </g>
      ))}
      {clic && point && (
        <g>
          <circle cx={X(point.x)} cy={Y(point.y)} r={6.5} fill={COULEURS.rose} stroke="#fff" strokeWidth={2} />
          <text x={X(point.x) + 10} y={Y(point.y) - 9} fontSize={15} fontWeight={700} fill={COULEURS.rose} stroke="#fff" strokeWidth={4} paintOrder="stroke">{clic.nom}</text>
        </g>
      )}
      {solution && (
        <g>
          <circle cx={X(solution.x)} cy={Y(solution.y)} r={6.5} fill={COULEURS.vert} stroke="#fff" strokeWidth={2} />
          <text x={X(solution.x) + 10} y={Y(solution.y) - 9} fontSize={15} fontWeight={700} fill={COULEURS.vert} stroke="#fff" strokeWidth={4} paintOrder="stroke">{figure.clic?.nom ?? "D"}</text>
        </g>
      )}
    </svg>
  );
};

export default Quadrillage;
