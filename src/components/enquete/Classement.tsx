import { Trophy } from "lucide-react";
import type { LigneClassement } from "@/lib/enquete/api";
import { cn } from "@/lib/utils";

interface Props {
  lignes: LigneClassement[];
  total: number;
  /** Le pseudo du joueur, mis en valeur. */
  moi?: string;
  rang?: number;
  points?: number;
  pointsMax: number;
}

const MEDAILLES = ["🥇", "🥈", "🥉"];

/** Le classement général d'une saison : les dix premiers, et la place du joueur s'il est plus loin. */
const Classement = ({ lignes, total, moi, rang, points, pointsMax }: Props) => {
  const dansLeHaut = !!moi && lignes.some((l) => l.pseudo === moi);
  return (
    <section aria-labelledby="classement-titre" className="card-sticker bg-card p-5">
      <h2 id="classement-titre" className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
        <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
        Classement général
        <span className="ml-auto text-sm font-normal text-muted-foreground">
          {total} enquêteur{total > 1 ? "s" : ""}
        </span>
      </h2>
      {lignes.length === 0 ? (
        <p className="mt-3 text-muted-foreground">Personne n'a encore marqué de point. Sois le premier du classement !</p>
      ) : (
        <ol className="mt-3 divide-y divide-border">
          {lignes.map((l) => (
            <li key={l.rang} className={cn("flex items-center gap-3 py-2", l.pseudo === moi && "-mx-2 rounded-lg bg-secondary/20 px-2 font-semibold")}>
              <span className="w-8 text-center text-lg">{MEDAILLES[l.rang - 1] ?? l.rang}</span>
              <span className="min-w-0 flex-1 truncate">{l.pseudo}</span>
              <span className="tabular-nums text-muted-foreground">{l.points} pts</span>
            </li>
          ))}
        </ol>
      )}
      {moi && !dansLeHaut && rang && points !== undefined && (
        <p className="mt-3 rounded-lg bg-secondary/20 px-3 py-2 text-sm">
          <strong>{moi}</strong>, tu es {rang}
          {rang === 1 ? "er" : "e"} avec {points} points.
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Total possible : {pointsMax} points. À points égaux, le premier arrivé passe devant.</p>
    </section>
  );
};

export default Classement;
