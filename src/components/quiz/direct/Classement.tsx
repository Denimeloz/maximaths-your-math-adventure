// Le classement d'une partie, et son podium à la fin.
import { Trophy } from "lucide-react";
import type { JoueurVu } from "@/lib/quiz/direct";
import { Avatar } from "@/components/quiz/direct/Avatar";
import { cn } from "@/lib/utils";

export const Classement = ({ joueurs, limite }: { joueurs: JoueurVu[]; limite?: number }) => {
  const tete = limite ? joueurs.slice(0, limite) : joueurs;
  // sous les premiers, sa propre place reste visible
  const moi = joueurs.find((j) => j.moi);
  const liste = moi && !tete.includes(moi) ? [...tete, moi] : tete;
  return (
    <ol className="space-y-1.5">
      {liste.map((j) => (
        <li key={j.pseudo}
          className={cn("flex items-center gap-3 rounded-xl border-2 px-3 py-2",
            j.moi ? "border-secondary bg-secondary/20" : "border-border bg-card")}>
          <span className="w-7 font-display text-lg text-primary tabular-nums">{j.rang}</span>
          <Avatar valeur={j.avatar} />
          <span className="min-w-0 flex-1 truncate font-semibold">{j.pseudo}</span>
          <span className="font-display tabular-nums">{j.score}</span>
        </li>
      ))}
    </ol>
  );
};

const MARCHES = [
  { rang: 2, haut: "h-20", fond: "bg-primary/70 text-primary-foreground" },
  { rang: 1, haut: "h-28", fond: "bg-secondary text-secondary-foreground" },
  { rang: 3, haut: "h-14", fond: "bg-primary/45 text-primary-foreground" },
];

/** `devoile` : plus petite place déjà montrée ; les marches arrivent l'une après l'autre. */
export const Podium = ({ joueurs, devoile }: { joueurs: JoueurVu[]; devoile: number }) => (
  <div className="grid min-h-72 grid-cols-3 items-end gap-2" aria-label="Podium">
    {MARCHES.map(({ rang, haut, fond }) => {
      const j = joueurs[rang - 1];
      return (
        <div key={rang} className="min-w-0 text-center">
          {j && rang >= devoile && (
            <div className="animate-in fade-in slide-in-from-bottom-8 zoom-in-75 duration-700">
              {rang === 1 && <Trophy className="mx-auto mb-1 h-8 w-8 animate-bounce text-secondary motion-reduce:animate-none" aria-hidden="true" />}
              <Avatar valeur={j.avatar} className={cn("mx-auto mb-1", rang === 1 ? "h-20 w-20" : "h-14 w-14")} />
              <p className="truncate font-semibold">{j.pseudo}</p>
              <p className="mb-1 text-sm text-muted-foreground tabular-nums">{j.score}</p>
              <div className={cn("flex items-start justify-center rounded-t-xl pt-2 font-display text-2xl", haut, fond)}>{j.rang}</div>
            </div>
          )}
        </div>
      );
    })}
  </div>
);
