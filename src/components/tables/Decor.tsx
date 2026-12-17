// L'univers de MaxiTables : une lagune au coucher du soleil, et un dessin par jeu (SVG, aucune image à télécharger).
import type { ReactNode } from "react";
import { motion } from "motion/react";

export type Jeu = "echauffement" | "recolte" | "chaine" | "face" | "ruses" | "pirogues" | "labyrinthe";

/** Les couleurs de chaque jeu : dégradé de sa carte et ombre du relief. */
export const TEINTES: Record<Jeu, string> = {
  echauffement: "from-amber-400 to-orange-600 border-orange-800",
  recolte: "from-lime-400 to-emerald-600 border-emerald-800",
  chaine: "from-sky-400 to-indigo-600 border-indigo-800",
  face: "from-rose-400 to-pink-600 border-pink-800",
  ruses: "from-violet-400 to-purple-700 border-purple-900",
  pirogues: "from-cyan-400 to-teal-600 border-teal-800",
  labyrinthe: "from-fuchsia-400 to-purple-700 border-purple-900",
};

const Palmier = ({ className }: { className: string }) => (
  <svg viewBox="-34 -108 90 110" className={className} fill="#1c1145">
    <path d="M-3 0 Q2 -40 10 -70 L15 -69 Q8 -36 6 0 Z" />
    {[
      "M12 -70 Q-6 -92 -30 -78 Q-8 -80 12 -68 Z",
      "M12 -70 Q6 -100 -16 -104 Q4 -92 9 -68 Z",
      "M12 -70 Q28 -100 50 -96 Q28 -88 16 -68 Z",
      "M12 -70 Q40 -82 52 -62 Q32 -74 13 -66 Z",
    ].map((d) => <path key={d} d={d} />)}
  </svg>
);

/** Le fond de toutes les pages de MaxiTables. */
export const Lagune = ({ children }: { children: ReactNode }) => (
  <div className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-indigo-950 via-fuchsia-800 to-orange-400">
    <div className="pointer-events-none fixed inset-x-0 bottom-0 h-64" aria-hidden="true">
      {/* le soleil se couche derrière l'eau */}
      <div className="absolute bottom-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-amber-300/90" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[#3b1d73]">
        {[["12px", "9rem"], ["28px", "6rem"], ["44px", "3.5rem"]].map(([haut, large]) => (
          <span key={haut} className="absolute left-1/2 h-[3px] -translate-x-1/2 rounded-full bg-amber-300/60" style={{ top: haut, width: large }} />
        ))}
      </div>
      <Palmier className="absolute bottom-20 left-0 h-36 w-28" />
      <Palmier className="absolute bottom-20 right-0 h-44 w-36 -scale-x-100" />
      {/* une pirogue passe au loin */}
      <motion.svg viewBox="0 0 48 20" className="absolute bottom-8 h-5 w-12" initial={{ left: "-15%" }}
        animate={{ left: "110%" }} transition={{ duration: 45, repeat: Infinity, ease: "linear" }}>
        <circle cx="22" cy="4" r="3.5" fill="#1c1145" />
        <path d="M22 7 v6 M22 9 l10 6" stroke="#1c1145" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M2 12 Q24 22 46 12 Q36 20 24 20 Q12 20 2 12 Z" fill="#1c1145" />
      </motion.svg>
    </div>
    <div className="relative">{children}</div>
  </div>
);

const domino = (x: number, y: number, r: number) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x="-16" y="-8" width="32" height="16" rx="3" fill="#fff" />
    <path d="M0 -6 V6" stroke="#312e81" strokeWidth="1.5" />
    <circle cx="-8" cy="0" r="2.2" fill="#312e81" />
    <circle cx="6" cy="-3" r="1.8" fill="#312e81" />
    <circle cx="10" cy="3" r="1.8" fill="#312e81" />
  </g>
);

const mangue = (x: number, y: number, r: number) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M0 -12 C12 -12 14 4 4 11 C-6 16 -13 6 -11 -2 C-10 -9 -6 -12 0 -12 Z" fill="#fbbf24" />
    <path d="M-1 -11 C7 -10 11 -2 8 5" stroke="#f97316" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M0 -12 q6 -8 12 -5 q-4 7 -12 5 Z" fill="#166534" />
  </g>
);

const DESSINS: Record<Jeu, ReactNode> = {
  echauffement: (
    <>
      <circle cx="32" cy="32" r="25" fill="#fff" opacity="0.25" />
      <path d="M36 6 L14 36 H29 L25 58 L50 25 H34 Z" fill="#fff" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  recolte: (
    <>
      {mangue(22, 25, -18)}
      {mangue(42, 23, 20)}
      {mangue(32, 30, 0)}
      <path d="M9 34 H55 L48 56 H16 Z" fill="#92400e" />
      <path d="M13 42 H51 M15 49 H49 M24 35 l2 20 M40 35 l-2 20" stroke="#fcd34d" strokeWidth="1.6" />
    </>
  ),
  chaine: (
    <>
      {domino(20, 18, 0)}
      {domino(44, 28, 90)}
      {domino(30, 46, 0)}
    </>
  ),
  face: (
    <>
      <path d="M10 12 L32 8 L24 30 L30 32 L10 58 L16 36 L8 34 Z" fill="#fff" />
      <path d="M54 52 L32 56 L40 34 L34 32 L54 6 L48 28 L56 30 Z" fill="#fde047" />
    </>
  ),
  ruses: (
    <>
      <path d="M12 54 L40 26" stroke="#3b0764" strokeWidth="7" strokeLinecap="round" />
      <path d="M36 30 L42 24" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      {[[46, 14, 9], [18, 18, 6], [52, 38, 5]].map(([x, y, r]) => (
        <path key={x} fill="#fde047"
          d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} />
      ))}
    </>
  ),
  pirogues: (
    <>
      <circle cx="27" cy="17" r="6" fill="#fff" />
      <path d="M27 23 v16 M27 27 l14 8" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M36 18 L49 46" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
      <path d="M5 37 Q32 56 59 37 Q47 52 32 52 Q17 52 5 37 Z" fill="#7c2d12" />
      <path d="M4 58 q7 -5 14 0 t14 0 t14 0 t14 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  labyrinthe: (
    <>
      <rect x="8" y="8" width="48" height="48" rx="6" fill="#fff" opacity="0.25" />
      <path d="M14 14 H38 V26 H20 V38 H44 V50" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="14" cy="14" r="4.5" fill="#fde047" />
      <path d="M44 42 l8 8 l-8 0 Z" fill="#fde047" />
    </>
  ),
};

export const Illustration = ({ jeu, className }: { jeu: Jeu; className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">{DESSINS[jeu]}</svg>
);
