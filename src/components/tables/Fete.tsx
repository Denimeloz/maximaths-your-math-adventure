// La fête de fin de partie : confettis, étoiles, feu d'artifice.
import { useEffect, type ReactNode } from "react";
import confetti from "canvas-confetti";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import FeuDArtifice from "@/components/quiz/direct/FeuDArtifice";
import { jouer, vibrer } from "@/lib/tables/sons";
import { cn } from "@/lib/utils";

/** Une gerbe de confettis (rien si l'appareil demande moins d'animations). */
export function confettis(x = 0.5, y = 0.7, nombre = 90) {
  void confetti({ particleCount: nombre, spread: 75, startVelocity: 40, origin: { x, y }, zIndex: 90, disableForReducedMotion: true });
}

const Etoiles = ({ n }: { n: number }) => (
  <div className="flex justify-center gap-2" role="img" aria-label={`${n} étoile${n > 1 ? "s" : ""} sur 3`}>
    {[0, 1, 2].map((i) => (
      <motion.span key={i} initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.25 + 0.25 * i, type: "spring", stiffness: 260, damping: 14 }}
        className={cn(i === 1 && "-translate-y-2")}>
        <Star className={cn("h-14 w-14", i < n ? "fill-amber-400 text-amber-500 drop-shadow" : "fill-muted text-muted-foreground/30")} aria-hidden="true" />
      </motion.span>
    ))}
  </div>
);

/** La fin d'une partie en solo : étoiles, et la fête quand elle est méritée. */
export const FinDePartie = ({ etoiles, titre, children }: { etoiles: number; titre: string; children?: ReactNode }) => {
  useEffect(() => {
    jouer(etoiles >= 2 ? "victoire" : "second");
    if (etoiles < 2) return;
    vibrer(200);
    confettis(0.5, 0.6, etoiles === 3 ? 160 : 90);
    if (etoiles < 3) return;
    const id = window.setTimeout(() => {
      confettis(0.15, 0.65, 60);
      confettis(0.85, 0.65, 60);
    }, 500);
    return () => window.clearTimeout(id);
  }, [etoiles]);

  return (
    <motion.div className="space-y-3 text-center" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      {etoiles === 3 && <FeuDArtifice />}
      <Etoiles n={etoiles} />
      <p className="font-display text-3xl text-rainbow-purple">{titre}</p>
      {children}
    </motion.div>
  );
};
