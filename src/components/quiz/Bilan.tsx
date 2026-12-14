import { Link } from "react-router-dom";
import { Sparkles, ThumbsUp, TrendingUp, Zap, type LucideIcon } from "lucide-react";
import { levelLabel } from "@/lib/levels";
import type { BilanClasse, ChapitreJuge } from "@/lib/quiz/maitrise";
import { cn } from "@/lib/utils";

const Groupe = ({ titre, icone: Icone, couleur, barre, chapitres }: {
  titre: string;
  icone: LucideIcon;
  couleur: string;
  barre: string;
  chapitres: ChapitreJuge[];
}) =>
  chapitres.length ? (
    <div>
      <h4 className={cn("mb-2 flex items-center gap-1.5 text-sm font-bold", couleur)}>
        <Icone className="h-4 w-4" aria-hidden="true" /> {titre}
      </h4>
      <ul className="space-y-2.5">
        {chapitres.map((c) => (
          <li key={c.theme}>
            <div className="flex justify-between gap-3 text-sm">
              <span>{c.theme}</span>
              <span className="whitespace-nowrap font-semibold tabular-nums">
                {c.reussies} / {c.vues} · {c.taux} %
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full", barre)} style={{ width: `${c.taux}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

/**
 * Points forts, points faibles et chapitres pas encore vus, classe par classe.
 * `entrainer` : ajoute les liens vers un quiz sur ces chapitres (pour l'élève lui-même).
 */
const Bilan = ({ classes, entrainer }: { classes: BilanClasse[]; entrainer?: boolean }) => (
  <div className="space-y-6">
    {classes.map((c) => (
      <div key={c.level} className="space-y-4">
        <h3 className="font-display">{levelLabel(c.level)}</h3>
        <Groupe titre="Points faibles" icone={Zap} couleur="text-destructive" barre="bg-destructive" chapitres={c.faibles} />
        <Groupe titre="À consolider" icone={TrendingUp} couleur="text-rainbow-orange" barre="bg-rainbow-orange" chapitres={c.moyens} />
        <Groupe titre="Points forts" icone={ThumbsUp} couleur="text-green-700" barre="bg-green-600" chapitres={c.forts} />
        <Groupe titre="Encore trop peu de questions pour juger" icone={Sparkles} couleur="text-muted-foreground" barre="bg-muted-foreground/50" chapitres={c.peu} />
        {c.nonVus.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-bold text-muted-foreground">Pas encore vu</h4>
            <ul className="flex flex-wrap gap-1.5">
              {c.nonVus.map((t) => (
                <li key={t} className="rounded-full border border-border px-2.5 py-1 text-xs">{t}</li>
              ))}
            </ul>
          </div>
        )}
        {entrainer && (c.faibles.length > 0 || c.nonVus.length > 0) && (
          <div className="flex flex-wrap gap-2">
            {c.faibles.length > 0 && (
              <Link to={`/quiz?classe=${c.level}&revoir=faibles`}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                <Zap className="h-4 w-4" aria-hidden="true" /> Travailler mes points faibles
              </Link>
            )}
            {c.nonVus.length > 0 && (
              <Link to={`/quiz?classe=${c.level}&revoir=nouveau`}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-border px-4 py-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Découvrir ce que je n'ai pas vu
              </Link>
            )}
          </div>
        )}
      </div>
    ))}
  </div>
);

export default Bilan;
