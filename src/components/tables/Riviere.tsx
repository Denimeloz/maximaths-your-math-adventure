// La rivière des pirogues : l'eau qui bouge, les deux embarcations et le village à l'arrivée.
import { motion } from "motion/react";
import { Avatar } from "@/components/quiz/direct/Avatar";
import type { Profil } from "./Joueurs";

const vague = "M0 8 " + Array.from({ length: 24 }, (_, i) => `q10 ${i % 2 ? 7 : -7} 20 0`).join(" ");

const Riviere = ({ profils, scores, arrivee }: { profils: Profil[]; scores: number[]; arrivee: number }) => (
  <div className="relative h-32 shrink-0 overflow-hidden bg-gradient-to-b from-cyan-300 to-sky-600">
    {[14, 48, 80, 112].map((y, i) => (
      <motion.svg key={y} viewBox="0 0 480 16" preserveAspectRatio="none" className="absolute left-0 h-4 w-[480px] min-w-[150%]"
        style={{ top: y }} animate={{ x: i % 2 ? [-40, 0] : [0, -40] }} transition={{ duration: 1.8 + i * 0.3, repeat: Infinity, ease: "linear" }}
        aria-hidden="true">
        <path d={vague} fill="none" stroke="#fff" strokeWidth="2" opacity="0.45" />
      </motion.svg>
    ))}
    {scores.map((s, i) => (
      <div key={i} className="absolute left-1 right-16 h-14" style={{ top: 6 + (1 - i) * 62 }}
        role="img" aria-label={`${profils[i].pseudo} : ${s} sur ${arrivee}`}>
        <motion.div className="absolute w-16" initial={false}
          animate={{ left: `calc(${(100 * s) / arrivee}% - ${(64 * s) / arrivee}px)` }} transition={{ type: "spring", stiffness: 90, damping: 14 }}>
          {/* les éclaboussures à chaque coup de rame */}
          {s > 0 && (
            <motion.span key={s} className="absolute -left-3 bottom-1 block h-6 w-6 rounded-full border-4 border-white"
              initial={{ scale: 0.2, opacity: 1 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 0.6 }} />
          )}
          <motion.div animate={{ y: [0, 3, 0], rotate: [-2, 2, -2] }} transition={{ duration: 1.4 + i * 0.2, repeat: Infinity }}>
            <Avatar valeur={`${profils[i].animal}.rien`} className="relative z-10 mx-auto -mb-2.5 h-8 w-8" />
            <svg viewBox="0 0 64 22" className="h-6 w-16" aria-hidden="true">
              <path d="M1 3 Q32 22 63 3 Q52 20 32 20 Q12 20 1 3 Z" fill={profils[i].couleur} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
              <path d="M44 0 L56 20" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    ))}
    {/* le village, au bout de la rivière */}
    <svg viewBox="0 0 60 128" preserveAspectRatio="xMaxYMid slice" className="absolute right-0 top-0 h-32 w-[60px]" aria-hidden="true">
      <path d="M14 0 H60 V128 H14 Q2 100 12 64 Q2 30 14 0 Z" fill="#65a30d" />
      <path d="M14 0 Q2 30 12 64 Q2 100 14 128" fill="none" stroke="#fde68a" strokeWidth="6" />
      {[30, 68, 108].map((y) => (
        <g key={y} transform={`translate(34 ${y})`}>
          <rect x="-11" y="-2" width="22" height="13" fill="#d9a066" />
          <rect x="-3" y="3" width="6" height="8" fill="#5b3413" />
          <path d="M-15 0 L0 -15 L15 0 Z" fill="#92510f" />
        </g>
      ))}
      <path d="M50 46 V22" stroke="#3f3f46" strokeWidth="2" />
      <motion.path d="M50 22 h-14 l4 5 -4 5 h14 Z" fill="#ef4444" animate={{ scaleX: [1, 0.85, 1] }} style={{ originX: 1 }}
        transition={{ duration: 1.2, repeat: Infinity }} />
    </svg>
  </div>
);

export default Riviere;
