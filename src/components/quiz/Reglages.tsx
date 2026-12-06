// Les choix avant de commencer : la classe, les chapitres, puis le nombre de questions et le temps.
import { Check, Hourglass, Infinity as SansLimite, Timer, type LucideIcon } from "lucide-react";
import type { Niveau } from "@/lib/quiz/api";
import { MIN_QUESTIONS_CEINTURE, nomCeinture, PASTILLE, TAUX_CEINTURE } from "@/lib/quiz/ceintures";
import { LEVEL_IDS, levelLabel, type LevelId } from "@/lib/levels";
import { cn } from "@/lib/utils";

export type Temps = "question" | "total" | "aucun";
export const SECONDES_PAR_QUESTION = 60;
// durées d’une question en direct
const DUREES = [30, 60, 90];

const CHOIX_TEMPS: { id: Temps; label: string; detail: (nombre: number) => string; icone: LucideIcon }[] = [
  { id: "question", label: "Chrono", detail: () => "1 min par question", icone: Timer },
  { id: "total", label: "Temps total", detail: (n) => `${n} min en tout`, icone: Hourglass },
  { id: "aucun", label: "Sans chrono", detail: () => "À ton rythme", icone: SansLimite },
];

const CASE =
  "rounded-2xl border-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const CHOISIE = "border-primary bg-primary text-primary-foreground";
const LIBRE = "border-border bg-card text-foreground hover:border-primary/60";

const Etape = ({ numero, titre, children }: { numero: number; titre: string; children: React.ReactNode }) => (
  <fieldset className="min-w-0">
    <legend className="mb-3 flex items-center gap-2.5 font-display text-lg text-foreground">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground" aria-hidden="true">
        {numero}
      </span>
      {titre}
    </legend>
    {children}
  </fieldset>
);

interface Props {
  niveaux: Niveau[];
  niveau: Niveau;
  themes: string[];
  nombre: number;
  /** Quiz seul : le chrono. */
  temps?: Temps;
  /** Quiz en direct : la durée de chaque question. */
  secondes?: number;
  /** Quiz seul : la ceinture de calcul mental choisie (null : on choisit par chapitres). */
  ceinture?: string | null;
  /** Les ceintures déjà validées sur cet appareil pour cette classe. */
  validees?: Record<string, number>;
  onCeinture?: (ceinture: string | null) => void;
  onClasse: (level: string) => void;
  onThemes: (themes: string[]) => void;
  onNombre: (nombre: number) => void;
  onTemps?: (temps: Temps) => void;
  onSecondes?: (secondes: number) => void;
}

const Reglages = ({ niveaux, niveau, themes, nombre, temps, secondes, ceinture, validees = {}, onCeinture, onClasse, onThemes, onNombre, onTemps, onSecondes }: Props) => {
  const plusieursClasses = niveaux.length > 1;
  // le mode « ceintures » n'existe que pour le quiz seul, et pour les classes qui ont des ceintures
  const ceintures = onCeinture ? niveau.ceintures ?? [] : [];
  const parCeintures = ceintures.length > 0 && !!ceinture;
  const decalage = plusieursClasses ? 1 : 0;
  // de la 6e à la terminale, quel que soit l’ordre reçu du serveur
  const rang = (n: Niveau) => LEVEL_IDS.indexOf(n.level as LevelId);
  const basculer = (theme: string) =>
    onThemes(themes.includes(theme) ? themes.filter((t) => t !== theme) : [...themes, theme]);

  return (
    <div className="space-y-7">
      {plusieursClasses && (
        <Etape numero={1} titre="Ta classe">
          <div className="grid grid-cols-3 gap-2">
            {[...niveaux].sort((a, b) => rang(a) - rang(b)).map((n) => {
              const actif = n.level === niveau.level;
              return (
                <button key={n.level} type="button" aria-pressed={actif} onClick={() => onClasse(n.level)}
                  className={cn(CASE, "px-1 py-3.5 text-center", actif ? cn(CHOISIE, "shadow-md") : LIBRE)}>
                  <span className="block font-display text-base font-semibold sm:text-lg">{levelLabel(n.level)}</span>
                </button>
              );
            })}
          </div>
        </Etape>
      )}

      <Etape numero={1 + decalage} titre={ceintures.length ? "Ton entraînement" : "Les chapitres"}>
        {ceintures.length > 0 && (
          <div className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-muted p-1" role="group" aria-label="Mode d’entraînement">
            {[{ id: false, label: "Par chapitre" }, { id: true, label: "Ceintures" }].map(({ id, label }) => (
              <button key={label} type="button" aria-pressed={parCeintures === id}
                onClick={() => onCeinture?.(id ? ceintures.find((c) => !validees[c.ceinture])?.ceinture ?? ceintures[0].ceinture : null)}
                className={cn("rounded-full px-3 py-1.5 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  parCeintures === id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-card")}>
                {label}
              </button>
            ))}
          </div>
        )}
        {parCeintures ? (
          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              Du calcul mental, ceinture après ceinture. Pour valider une ceinture : {MIN_QUESTIONS_CEINTURE} questions ou plus
              et {Math.round(TAUX_CEINTURE * 100)} % de bonnes réponses.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ceintures.map(({ ceinture: c }) => {
                const actif = c === ceinture;
                const faite = !!validees[c];
                return (
                  <button key={c} type="button" aria-pressed={actif} onClick={() => onCeinture?.(c)}
                    className={cn(CASE, "flex min-w-0 items-center gap-3 px-3 py-3 text-left",
                      actif ? "border-primary bg-primary/10 text-foreground" : LIBRE)}>
                    <span aria-hidden="true" className={cn("h-6 w-6 shrink-0 rounded-full", PASTILLE[c])} />
                    <span className="min-w-0 flex-1 text-sm font-semibold leading-snug">{nomCeinture(c)}</span>
                    {faite && (
                      <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-rainbow-green">
                        <Check className="h-4 w-4" aria-hidden="true" /> validée
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
        <>
        <button type="button" aria-pressed={!themes.length} onClick={() => onThemes([])}
          className={cn(CASE, "mb-2 flex w-full items-center justify-between gap-3 px-4 py-3 text-left", !themes.length ? CHOISIE : LIBRE)}>
          <span className="font-semibold">Tous les chapitres</span>
          {!themes.length && <Check className="h-5 w-5 shrink-0" aria-hidden="true" />}
        </button>
        <div className="grid gap-2 sm:grid-cols-2">
          {niveau.themes.map((t) => {
            const actif = themes.includes(t.theme);
            return (
              <button key={t.theme} type="button" aria-pressed={actif} onClick={() => basculer(t.theme)}
                className={cn(CASE, "flex min-w-0 items-center justify-between gap-2 px-3 py-3 text-left",
                  actif ? "border-primary bg-primary/10 text-foreground" : LIBRE)}>
                <span className="min-w-0 hyphens-auto break-words text-sm font-semibold leading-snug">{t.theme}</span>
                <span aria-hidden="true"
                  className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border-2",
                    actif ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                  {actif && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
        </>
        )}
      </Etape>

      <Etape numero={2 + decalage} titre="Ton quiz">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-muted-foreground">Nombre de questions</span>
          <div className="grid w-full grid-cols-4 gap-1 rounded-full bg-muted p-1 sm:w-auto">
            {[5, 10, 15, 20].map((n) => (
              <button key={n} type="button" aria-pressed={n === nombre} onClick={() => onNombre(n)}
                className={cn("min-w-14 rounded-full px-3 py-1.5 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  n === nombre ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-card")}>
                {n}
              </button>
            ))}
          </div>
        </div>
        {secondes !== undefined ? (
          <div className="grid grid-cols-3 gap-2">
            {DUREES.map((s) => (
              <button key={s} type="button" aria-pressed={s === secondes} onClick={() => onSecondes?.(s)}
                className={cn(CASE, "flex flex-col items-center gap-1 px-1 py-3 text-center",
                  s === secondes ? "border-secondary bg-secondary/20 text-foreground" : LIBRE)}>
                <Timer className="h-6 w-6 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold leading-tight">{s} s</span>
                <span className="text-xs leading-tight text-muted-foreground">par question</span>
              </button>
            ))}
          </div>
        ) : (
        <div className="grid grid-cols-3 gap-2">
          {CHOIX_TEMPS.map(({ id, label, detail, icone: Icone }) => {
            const actif = id === temps;
            return (
              <button key={id} type="button" aria-pressed={actif} onClick={() => onTemps?.(id)}
                className={cn(CASE, "flex flex-col items-center gap-1 px-1 py-3 text-center",
                  actif ? "border-secondary bg-secondary/20 text-foreground" : LIBRE)}>
                <Icone className="h-6 w-6 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold leading-tight">{label}</span>
                <span className="text-xs leading-tight text-muted-foreground">{detail(nombre)}</span>
              </button>
            );
          })}
        </div>
        )}
      </Etape>
    </div>
  );
};

export default Reglages;
