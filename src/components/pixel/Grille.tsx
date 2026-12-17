// La grille 16 x 16 de MaxiPixel : chaque case est un petit carré de la couleur de son calcul.
import { PALETTE, type Motif } from "@/lib/pixel/motifs";

export const INCONNUE = "?";

interface Props {
  motif: Motif;
  /** Couleur posée sur chaque case (« ligne,colonne » → lettre de la palette, ou « ? »). Absente : la case reste vide. */
  posees: Map<string, string>;
  /** Les cases du calcul en cours, entourées. */
  surlignees?: [number, number][];
  /** Le motif complet, sans la grille du jeu (fin de partie). */
  revele?: boolean;
  className?: string;
  titre?: string;
}

const Grille = ({ motif, posees, surlignees = [], revele = false, className, titre }: Props) => {
  const cases: JSX.Element[] = [];
  motif.lignes.forEach((ligne, r) => {
    [...ligne].forEach((lettre, c) => {
      const cle = `${r},${c}`;
      const fond = lettre === ".";
      const posee = revele ? lettre : posees.get(cle);
      const fill = posee === INCONNUE ? "#b8bfcc" : posee ? PALETTE[posee] : fond ? "#f4f7fc" : "#e3e9f4";
      cases.push(<rect key={cle} x={c} y={r} width={1} height={1} fill={fill} stroke="#cfd7e6" strokeWidth={0.03} />);
    });
  });
  return (
    <svg
      viewBox="0 0 16 16"
      role="img"
      aria-label={titre ?? "La grille à colorier"}
      shapeRendering="crispEdges"
      className={className}
    >
      {cases}
      {posees.size > 0 && !revele && [...posees.entries()].filter(([, v]) => v === INCONNUE).map(([cle]) => {
        const [r, c] = cle.split(",").map(Number);
        return <text key={`q${cle}`} x={c + 0.5} y={r + 0.78} fontSize={0.7} textAnchor="middle" fill="#fff" style={{ fontWeight: 700 }}>?</text>;
      })}
      {surlignees.map(([r, c]) => (
        <rect key={`s${r},${c}`} x={c + 0.06} y={r + 0.06} width={0.88} height={0.88} fill="none" stroke="#2563eb" strokeWidth={0.14} />
      ))}
    </svg>
  );
};

export default Grille;
