// Le choix de la classe : une carte illustrée par classe, au lieu de simples boutons.
import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { ficheClasse } from "@/lib/classes";
import { levelLabel } from "@/lib/levels";
import { jouer } from "@/lib/sons";
import { cn } from "@/lib/utils";
import Motif from "./Motif";

interface Props {
  classes: { id: string; titre?: string }[];
  choisie?: string | null;
  onChoisir: (id: string) => void;
  /** `rangee` : une ligne qui défile ; `grille` : des cartes en colonnes. */
  forme?: "rangee" | "grille";
  /** `onglets` pour changer de vue ; sinon des boutons à bascule. */
  onglets?: boolean;
  className?: string;
}

const OngletsClasses = ({ classes, choisie, onChoisir, forme = "rangee", onglets, className }: Props) => {
  const liste = useRef<HTMLDivElement>(null);

  // la classe choisie reste visible dans la rangée, sans faire défiler la page
  useEffect(() => {
    const rangee = liste.current;
    const carte = rangee?.querySelector<HTMLElement>("[data-choisie=true]");
    if (forme !== "rangee" || !rangee || !carte) return;
    rangee.scrollTo({ left: carte.offsetLeft - (rangee.clientWidth - carte.clientWidth) / 2, behavior: "smooth" });
  }, [choisie, forme, classes.length]);

  return (
    <div ref={liste} role={onglets ? "tablist" : "group"} aria-label="Classe"
      className={cn(
        forme === "rangee" ? "relative -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3 pt-2" : "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
        className,
      )}>
      {classes.map((c, i) => {
        const fiche = ficheClasse(c.id);
        const actif = c.id === choisie;
        return (
          <motion.button key={c.id} type="button" data-choisie={actif}
            {...(onglets ? { role: "tab", "aria-selected": actif } : { "aria-pressed": actif })}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }}
            onClick={() => { jouer("touche"); onChoisir(c.id); }}
            className={cn(
              "relative overflow-hidden rounded-2xl border-b-[5px] border-black/25 text-white shadow-md outline-none focus-visible:ring-4 focus-visible:ring-ring",
              forme === "rangee" && "w-32 shrink-0 snap-center",
              actif && "ring-4 ring-amber-400 ring-offset-2 ring-offset-background",
            )}
            style={{ background: `linear-gradient(150deg, ${fiche?.de ?? "#64748b"}, ${fiche?.a ?? "#334155"})` }}>
            <Motif level={c.id} className="mx-auto mt-2 h-auto w-[84%]" />
            <span className="block px-1 pb-2 pt-1 text-center font-display text-base font-bold leading-tight drop-shadow">
              {c.titre ?? levelLabel(c.id)}
            </span>
            {actif && (
              <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-indigo-950 shadow">
                <Check className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
};

export default OngletsClasses;
