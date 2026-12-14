// Les pièces communes des jeux de Maxi Tables : touches en relief, pavé de chiffres, choix des tables.
import { useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { Check, Delete, Sparkles, Volume2, VolumeX, X, Zap } from "lucide-react";
import { TABLES } from "@/lib/tables/moteur";
import { jouer, useSon, vibrer } from "@/lib/tables/sons";
import { cn } from "@/lib/utils";

/** Le relief d'une touche : un bord épais en bas, qui s'écrase quand on appuie. */
export const RELIEF =
  "border-2 border-b-[5px] outline-none transition-[transform,border-width] active:translate-y-[3px] active:border-b-2 focus-visible:ring-4 focus-visible:ring-ring disabled:pointer-events-none";

const PASTILLE = cn(RELIEF, "inline-flex items-center gap-1.5 rounded-full border-border bg-card px-3.5 py-1.5 text-sm font-bold text-foreground");

const TOUCHE = cn(RELIEF, "flex items-center justify-center rounded-2xl font-display font-bold disabled:opacity-40");

/** Le grand bouton qui lance une partie. */
export const BoutonJouer = ({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...props}
    className={cn(TOUCHE, "w-full border-green-800 bg-gradient-to-b from-green-500 to-green-600 px-4 py-3.5 text-xl text-white", className)}>
    {children}
  </button>
);

export const BoutonSon = ({ className }: { className?: string }) => {
  const [actif, basculer] = useSon();
  return (
    <button type="button" onClick={basculer} aria-pressed={actif} aria-label={actif ? "Couper le son" : "Activer le son"}
      className={cn(RELIEF, "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-border bg-card text-foreground", className)}>
      {actif ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5 opacity-50" aria-hidden="true" />}
    </button>
  );
};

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
  const taper = (v: string) => {
    jouer("touche");
    vibrer(15);
    onValeur(v.slice(0, 3));
  };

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

  const taille = compact ? "h-11 text-xl" : "h-14 text-2xl";
  return (
    <div className={cn("grid grid-cols-6", compact ? "gap-1.5" : "gap-2")}>
      {(ordre ?? [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]).map((n, i) => (
        <button key={n} type="button" disabled={desactive}
          className={cn(TOUCHE, taille, "border-indigo-300 bg-white text-indigo-950", i === 5 && "col-start-1")}
          onClick={() => taper(valeur + n)}>
          {n}
        </button>
      ))}
      <button type="button" aria-label="Effacer" disabled={desactive || !valeur}
        className={cn(TOUCHE, taille, "col-start-6 row-start-1 border-amber-600 bg-amber-300 text-amber-950")} onClick={() => taper(valeur.slice(0, -1))}>
        <Delete className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" aria-label="Valider" disabled={desactive || !valeur}
        className={cn(TOUCHE, taille, "col-start-6 row-start-2 border-green-800 bg-green-600 text-white")} onClick={onValider}>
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
            onClick={() => {
              jouer("touche");
              onChange(actif ? valeur.filter((x) => x !== t) : [...valeur, t].sort((a, b) => a - b));
            }}
            className={cn(TOUCHE, "h-12 text-lg", actif ? "border-indigo-900 bg-indigo-600 text-white" : "border-border bg-card text-foreground")}>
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
          className={cn("flex-1 rounded-full px-3 py-1.5 text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            o.valeur === valeur ? "bg-indigo-600 text-white shadow" : "text-foreground hover:bg-card")}>
          {o.label}
        </button>
      ))}
    </div>
  </fieldset>
);

export const Cadre = ({ children, className }: { children: ReactNode; className?: string }) => (
  <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
    className={cn("space-y-5 rounded-3xl border-2 border-white/60 bg-card/95 p-5 shadow-2xl shadow-indigo-950/30 backdrop-blur", className)}>
    {children}
  </motion.section>
);
