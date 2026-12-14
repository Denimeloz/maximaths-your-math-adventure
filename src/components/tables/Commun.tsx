// Les pièces communes des jeux de Maxi Tables : pavé de chiffres, choix des tables, choix d'une valeur.
import { useEffect, type ReactNode } from "react";
import { Check, Delete, Sparkles, X, Zap } from "lucide-react";
import { TABLES } from "@/lib/tables/moteur";
import { cn } from "@/lib/utils";

const PASTILLE =
  "inline-flex items-center gap-1.5 rounded-full border-2 border-border bg-card px-3.5 py-2 text-sm font-semibold text-foreground outline-none hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";

const TOUCHE =
  "flex items-center justify-center rounded-2xl border-2 border-border bg-card font-display font-bold text-foreground shadow-sm outline-none active:scale-95 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";

/** Pavé de chiffres ; `ordre` sert aux ruses du jeu à deux, `clavier` écoute aussi les touches de l'ordinateur. */
export const Pave = ({ valeur, onValeur, onValider, desactive, ordre, compact, clavier }: {
  valeur: string;
  onValeur: (v: string) => void;
  onValider: () => void;
  desactive?: boolean;
  ordre?: number[];
  compact?: boolean;
  clavier?: boolean;
}) => {
  useEffect(() => {
    if (!clavier || desactive) return;
    const touche = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) onValeur((valeur + e.key).slice(0, 3));
      else if (e.key === "Backspace") onValeur(valeur.slice(0, -1));
      else if (e.key === "Enter" && valeur) {
        e.preventDefault();
        onValider();
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [clavier, desactive, valeur, onValeur, onValider]);

  const taille = compact ? "h-10 text-lg" : "h-14 text-2xl";
  return (
    <div className={cn("grid grid-cols-6", compact ? "gap-1.5" : "gap-2")}>
      {(ordre ?? [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]).map((n, i) => (
        <button key={n} type="button" disabled={desactive} className={cn(TOUCHE, taille, i === 5 && "col-start-1")}
          onClick={() => onValeur((valeur + n).slice(0, 3))}>
          {n}
        </button>
      ))}
      <button type="button" aria-label="Effacer" disabled={desactive || !valeur}
        className={cn(TOUCHE, taille, "col-start-6 row-start-1")} onClick={() => onValeur(valeur.slice(0, -1))}>
        <Delete className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" aria-label="Valider" disabled={desactive || !valeur}
        className={cn(TOUCHE, taille, "col-start-6 row-start-2 border-green-600 bg-green-600 text-white")} onClick={onValider}>
        <Check className="h-6 w-6" aria-hidden="true" />
      </button>
    </div>
  );
};

export const ChoixTables = ({ valeur, onChange, faibles = [], nonVues = [] }: {
  valeur: number[];
  onChange: (t: number[]) => void;
  faibles?: number[];
  nonVues?: number[];
}) => (
  <fieldset className="min-w-0">
    <legend className="mb-3 font-display text-lg text-foreground">Les tables</legend>
    <div className="mb-3 flex flex-wrap gap-2">
      {faibles.length > 0 && (
        <button type="button" className={PASTILLE} onClick={() => onChange(faibles)}>
          <Zap className="h-4 w-4 text-rainbow-orange" aria-hidden="true" /> Mes points faibles
        </button>
      )}
      {nonVues.length > 0 && nonVues.length < TABLES.length && (
        <button type="button" className={PASTILLE} onClick={() => onChange(nonVues)}>
          <Sparkles className="h-4 w-4 text-rainbow-orange" aria-hidden="true" /> Ce que je n'ai pas encore vu
        </button>
      )}
      <button type="button" className={PASTILLE} onClick={() => onChange(valeur.length === TABLES.length ? [] : TABLES)}>
        {valeur.length === TABLES.length ? <X className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
        {valeur.length === TABLES.length ? "Tout décocher" : "Tout cocher"}
      </button>
    </div>
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {TABLES.map((t) => {
        const actif = valeur.includes(t);
        return (
          <button key={t} type="button" aria-pressed={actif}
            onClick={() => onChange(actif ? valeur.filter((x) => x !== t) : [...valeur, t].sort((a, b) => a - b))}
            className={cn(TOUCHE, "h-12 text-lg", actif && "border-primary bg-primary text-primary-foreground")}>
            {t}
          </button>
        );
      })}
    </div>
  </fieldset>
);

export const Choix = <T extends string | number>({ titre, valeur, options, onChange }: {
  titre: string;
  valeur: T;
  options: { valeur: NoInfer<T>; label: string }[];
  onChange: (v: NoInfer<T>) => void;
}) => (
  <fieldset className="min-w-0">
    <legend className="mb-2 text-sm font-semibold text-muted-foreground">{titre}</legend>
    <div className="flex flex-wrap gap-1 rounded-3xl bg-muted p-1">
      {options.map((o) => (
        <button key={o.valeur} type="button" aria-pressed={o.valeur === valeur} onClick={() => onChange(o.valeur)}
          className={cn("flex-1 rounded-full px-3 py-1.5 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
            o.valeur === valeur ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-card")}>
          {o.label}
        </button>
      ))}
    </div>
  </fieldset>
);

export const Cadre = ({ children, className }: { children: ReactNode; className?: string }) => (
  <section className={cn("card-sticker space-y-5 border-rainbow-purple/30 bg-card p-5", className)}>{children}</section>
);
