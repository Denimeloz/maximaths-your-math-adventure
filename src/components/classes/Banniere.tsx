// La bannière d'une classe : son dessin, son nom, ce qu'on y travaille.
import { motion, useReducedMotion } from "motion/react";
import { ficheClasse } from "@/lib/classes";
import { levelLabel } from "@/lib/levels";
import { cn } from "@/lib/utils";
import Motif from "./Motif";

const SYMBOLES = [
  ["π", "6%", "8%", 2.6], ["√", "52%", "4%", 2.2], ["∞", "40%", "72%", 2.4],
  ["÷", "92%", "62%", 2], ["Σ", "3%", "68%", 2], ["×", "63%", "78%", 1.8],
] as const;

/** `compacte` : en tête d'une rubrique, sans la description. `titre` : le niveau du titre dans la page. */
const Banniere = ({ level, compacte, titre: Titre = "h2" }: { level: string; compacte?: boolean; titre?: "h2" | "p" }) => {
  const calme = useReducedMotion();
  const fiche = ficheClasse(level);
  if (!fiche) return null;

  return (
    <div className="overflow-hidden rounded-3xl border-2 border-white/70 bg-card shadow-xl">
      <div className="relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${fiche.de}, ${fiche.a})` }}>
        {/* quadrillage et symboles en filigrane */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true"
          style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
        {SYMBOLES.map(([s, x, y, taille], i) => (
          <motion.span key={s} aria-hidden="true" className="pointer-events-none absolute select-none font-serif font-bold text-white/20"
            style={{ left: x, top: y, fontSize: `${taille}rem` }}
            animate={calme ? undefined : { y: [0, -8, 0] }} transition={{ duration: 4 + i * 0.6, repeat: Infinity, ease: "easeInOut" }}>
            {s}
          </motion.span>
        ))}
        <div className={cn("relative flex flex-col-reverse items-center gap-2 px-5 sm:flex-row sm:gap-6 sm:px-8", compacte ? "py-4" : "py-6 sm:py-8")}>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1 pr-3 text-xs font-extrabold tracking-wide text-indigo-950">
              <img src="/icon-192.png" alt="" width={24} height={24} className="h-6 w-6" /> MAXIMATHS
            </p>
            <Titre className={cn("mt-2 font-display font-bold leading-tight text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.25)]", compacte ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl")}>
              Mathématiques en {fiche.nom}
            </Titre>
            <p className="mt-1 font-semibold text-white">{fiche.accroche}</p>
          </div>
          <motion.div key={level} initial={{ scale: 0.7, rotate: 8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 14 }} className={cn("w-full shrink-0", compacte ? "max-w-[10rem] sm:max-w-[13rem]" : "max-w-[20rem]")}>
            <Motif level={level} instruments className="h-auto w-full" />
          </motion.div>
        </div>
      </div>
      {!compacte && (
        <div className="space-y-3 p-5 sm:px-8">
          <p className="text-muted-foreground">{fiche.description}</p>
          <ul className="flex flex-wrap gap-2" aria-label={`Au programme en ${levelLabel(level)}`}>
            {fiche.notions.map((n, i) => (
              <motion.li key={n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06 }}
                className="rounded-full border-2 px-3 py-1 text-sm font-bold text-foreground"
                style={{ borderColor: `${fiche.de}88`, backgroundColor: `${fiche.de}1a` }}>
                {n}
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Banniere;
