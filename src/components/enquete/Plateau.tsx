import { useState } from "react";
import { Check, Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Cadre, Carte, Etat } from "@/lib/enquete/api";
import { cn } from "@/lib/utils";

const CLES = ["suspects", "armes", "lieux"] as const;
const TITRES = { suspects: "Les suspects", armes: "Les armes", lieux: "Les lieux" };

type Cle = (typeof CLES)[number];
type Choix = Record<Cle, string>;

interface Props {
  cadre: Cadre;
  elimines: Etat["elimines"];
  accusation: Etat["accusation"];
  onAccuser: (suspect: string, arme: string, lieu: string) => Promise<void>;
}

const nomDe = (cadre: Cadre, cle: Cle, id: string) => cadre[cle].find((c) => c.id === id)?.nom ?? id;

/** Le tableau d'enquête : chaque indice écarte des suspects, des armes ou des lieux. Quand tout est élucidé, on accuse. */
const Plateau = ({ cadre, elimines, accusation, onAccuser }: Props) => {
  const [choix, setChoix] = useState<Choix>({ suspects: "", armes: "", lieux: "" });
  const [envoi, setEnvoi] = useState(false);
  const complet = !!(choix.suspects && choix.armes && choix.lieux);
  const coupable = accusation.coupable;

  const carte = (cle: Cle, c: Carte) => {
    const ecartee = elimines[cle].includes(c.id);
    const verdict = coupable?.[cle === "suspects" ? "suspect" : cle === "armes" ? "arme" : "lieu"] === c.id;
    const choisie = choix[cle] === c.id;
    const peutChoisir = accusation.possible && !ecartee;
    return (
      <li key={c.id}>
        <button
          type="button"
          disabled={!peutChoisir}
          aria-pressed={choisie}
          onClick={() => setChoix({ ...choix, [cle]: choisie ? "" : c.id })}
          className={cn(
            "flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left transition-colors",
            ecartee ? "border-border bg-muted/50 text-muted-foreground" : "border-border bg-card",
            peutChoisir && "cursor-pointer hover:border-primary",
            choisie && "border-primary bg-primary/10",
            verdict && "border-green-600 bg-green-50 dark:bg-green-950/30",
          )}
        >
          <span className="mt-0.5 shrink-0" aria-hidden="true">
            {ecartee ? <X className="h-5 w-5 text-destructive" /> : verdict || choisie ? <Check className="h-5 w-5 text-green-600" /> : <Search className="h-5 w-5 text-muted-foreground" />}
          </span>
          <span className="min-w-0">
            <span className={cn("block font-semibold", ecartee && "line-through")}>
              {c.nom}
              {ecartee && <span className="sr-only"> (écarté)</span>}
            </span>
            {c.detail && <span className="block text-sm text-muted-foreground">{c.detail}</span>}
          </span>
        </button>
      </li>
    );
  };

  const accuser = async () => {
    setEnvoi(true);
    try {
      await onAccuser(choix.suspects, choix.armes, choix.lieux);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Chaque épisode terminé t'apporte un indice qui écarte des pistes. Quand tu as tout terminé, accuse le coupable, le moyen utilisé et la cachette.
      </p>
      <div className="grid gap-5 md:grid-cols-3">
        {CLES.map((cle) => (
          <section key={cle} aria-labelledby={`plateau-${cle}`}>
            <h3 id={`plateau-${cle}`} className="mb-2 font-display text-lg font-semibold">
              {cadre.libelles?.[cle] ?? TITRES[cle]}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                ({cadre[cle].length - elimines[cle].length} possible{cadre[cle].length - elimines[cle].length > 1 ? "s" : ""})
              </span>
            </h3>
            <ul className="space-y-2">{cadre[cle].map((c) => carte(cle, c))}</ul>
          </section>
        ))}
      </div>

      {accusation.possible && (
        <section className="card-sticker bg-secondary/15 p-5" aria-labelledby="accusation-titre">
          <h3 id="accusation-titre" className="font-display text-xl font-semibold">Passer à l'accusation</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Choisis un suspect, un moyen et une cachette parmi ceux qui restent. Tu as {accusation.essaisMax - accusation.essais} essai
            {accusation.essaisMax - accusation.essais > 1 ? "s" : ""} (30 points au premier, 15 au second).
          </p>
          {complet && (
            <p className="mt-3 text-lg">
              Mon accusation : <strong>{nomDe(cadre, "suspects", choix.suspects)}</strong>, <strong>{nomDe(cadre, "armes", choix.armes)}</strong>,{" "}
              <strong>{nomDe(cadre, "lieux", choix.lieux)}</strong>.
            </p>
          )}
          <Button className="mt-3" disabled={!complet || envoi} onClick={accuser}>
            {envoi && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            J'accuse !
          </Button>
        </section>
      )}
    </div>
  );
};

export default Plateau;
