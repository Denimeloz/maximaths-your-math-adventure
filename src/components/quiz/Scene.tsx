// L'univers du quiz : une scène de nuit avec ses projecteurs, le chrono en anneau et la progression.
import type { ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const ETOILES = [[8, 14], [22, 62], [35, 8], [48, 40], [63, 12], [72, 70], [86, 26], [94, 58], [14, 86], [56, 84]];
const SYMBOLES = [["π", "4%", "56%"], ["√x", "88%", "8%"], ["∑", "78%", "74%"], ["½", "30%", "78%"]];

export const Scene = ({ children, className }: { children: ReactNode; className?: string }) => {
  const calme = useReducedMotion();
  return (
    <div className={cn("relative isolate overflow-hidden rounded-[2rem] supports-[overflow:clip]:overflow-clip border-2 border-indigo-400/30 bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#4c1d95] text-white shadow-2xl", className)}>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        {/* les deux projecteurs */}
        {[["12%", -18, 18], ["88%", 18, -18]].map(([gauche, de, a]) => (
          <motion.span key={String(gauche)} className="absolute -top-10 h-[130%] w-40 origin-top -translate-x-1/2"
            style={{ left: String(gauche), background: "linear-gradient(rgba(253,224,71,0.30), rgba(253,224,71,0))", clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)" }}
            initial={{ rotate: Number(de) }} animate={calme ? undefined : { rotate: [Number(de), Number(a) / 2, Number(de)] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
        ))}
        {ETOILES.map(([x, y], i) => (
          <motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-white" style={{ left: `${x}%`, top: `${y}%` }}
            animate={calme ? undefined : { opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 2 + (i % 4) * 0.7, repeat: Infinity }} />
        ))}
        {SYMBOLES.map(([s, x, y], i) => (
          <motion.span key={s} className="absolute select-none font-serif text-3xl font-bold text-white/15" style={{ left: x, top: y }}
            animate={calme ? undefined : { y: [0, -10, 0], rotate: [-6, 6, -6] }} transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}>
            {s}
          </motion.span>
        ))}
      </div>
      {children}
    </div>
  );
};

/** Le temps qui reste, en anneau. */
export const Anneau = ({ restant, total }: { restant: number; total: number }) => {
  const s = Math.max(0, Math.ceil(restant));
  const part = Math.max(0, Math.min(1, restant / total));
  const presse = s <= 10;
  return (
    <span role="timer" aria-label={`${s} secondes restantes`} className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="rgba(0,0,0,0.25)" stroke="rgba(255,255,255,0.18)" strokeWidth="7" />
        <circle cx="32" cy="32" r="27" fill="none" stroke={presse ? "#fb7185" : "#facc15"} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 27} strokeDashoffset={2 * Math.PI * 27 * (1 - part)} className="transition-[stroke-dashoffset] duration-300" />
      </svg>
      <span className={cn("relative text-sm font-extrabold tabular-nums", presse && "animate-pulse text-rose-200")}>
        {s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : s}
      </span>
    </span>
  );
};

/** Une case par question : verte si elle est réussie, rouge sinon, dorée pour celle en cours. */
export const Progression = ({ etats, courante }: { etats: (boolean | undefined)[]; courante: number }) => (
  <ol className="flex gap-1" aria-hidden="true">
    {etats.map((juste, i) => (
      <li key={i} className={cn("h-2 flex-1 rounded-full transition-colors",
        juste === true ? "bg-emerald-400" : juste === false ? "bg-rose-400" : i === courante ? "animate-pulse bg-amber-300" : "bg-white/20")} />
    ))}
  </ol>
);

/** « 3 d'affilée » : paraît à partir de deux bonnes réponses qui se suivent. */
export const Serie = ({ n }: { n: number }) => (
  n < 2 ? null : (
    <motion.span key={n} initial={{ scale: 0.4, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 12 }}
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-b from-amber-300 to-orange-500 px-3 py-1 text-sm font-extrabold text-indigo-950">
      <Flame className="h-4 w-4" aria-hidden="true" />
      <span className="sm:hidden" aria-hidden="true">×{n}</span>
      <span className="sr-only sm:not-sr-only">{n} d'affilée</span>
    </motion.span>
  )
);

/** La note sur cent, qui monte pendant que l'anneau se remplit. */
export const Score = ({ pourcentage }: { pourcentage: number }) => {
  const calme = useReducedMotion();
  const valeur = useMotionValue(calme ? pourcentage : 0);
  const texte = useTransform(valeur, (v) => `${Math.round(v)} %`);
  const trait = useTransform(valeur, (v) => 2 * Math.PI * 70 * (1 - v / 100));

  useEffect(() => {
    const course = animate(valeur, pourcentage, { duration: calme ? 0 : 1.3, ease: "easeOut" });
    return () => course.stop();
  }, [pourcentage, valeur, calme]);

  return (
    <div className="relative mx-auto h-44 w-44" role="img" aria-label={`${pourcentage} %`}>
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r="70" fill="rgba(0,0,0,0.25)" stroke="rgba(255,255,255,0.15)" strokeWidth="14" />
        <motion.circle cx="80" cy="80" r="70" fill="none" strokeWidth="14" strokeLinecap="round" strokeDasharray={2 * Math.PI * 70}
          stroke={pourcentage >= 70 ? "#34d399" : pourcentage >= 40 ? "#facc15" : "#fb7185"} style={{ strokeDashoffset: trait }} />
      </svg>
      <motion.span className="absolute inset-0 flex items-center justify-center font-display text-4xl font-bold" aria-hidden="true">
        {texte}
      </motion.span>
    </div>
  );
};
