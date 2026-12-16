// Tir à l'arc et saut à la perche : la feuille de 20 calculs, avec un temps limité pour toute la feuille.
import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import Saisie from "@/components/joa/Saisie";
import { formaterTemps, useCompteARebours } from "@/components/joa/useCompteARebours";
import type { EpreuveTiree, InfoEpreuve, Reponse } from "@/lib/joa/api";
import { cn } from "@/lib/utils";

interface Props {
  tiree: EpreuveTiree;
  info: InfoEpreuve;
  onRendre: (reponses: Reponse[]) => void;
}

const Feuille = ({ tiree, info, onRendre }: Props) => {
  const [saisies, setSaisies] = useState<string[][]>(() => tiree.questions.map((q) => q.champs.map(() => "")));
  const rendu = useRef(false);

  const rendre = useCallback(() => {
    if (rendu.current) return;
    rendu.current = true;
    onRendre(tiree.questions.map((q, i) => ({ id: q.id, saisies: saisies[i] })));
  }, [onRendre, tiree.questions, saisies]);

  const restant = useCompteARebours(tiree.temps, true, rendre);
  const remplies = saisies.filter((s) => s.every((v) => v.trim() !== "")).length;

  return (
    <div>
      <div className="sticky top-[4.5rem] z-10 -mx-1 mb-5 rounded-2xl border-2 border-border bg-card/95 px-4 py-3 shadow-md backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <p className={cn("font-display text-3xl font-semibold tabular-nums", restant <= 30 && "text-destructive")} aria-live="off">
            {formaterTemps(restant)}
          </p>
          <p className="text-sm text-muted-foreground">{remplies} / {tiree.questions.length} remplies</p>
          <Button onClick={rendre}>Rendre ma feuille</Button>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className={cn("h-full rounded-full bg-primary transition-[width] duration-200", restant <= 30 && "bg-destructive")} style={{ width: `${(restant / tiree.temps) * 100}%` }} />
        </div>
      </div>

      <ol className="grid gap-3 md:grid-cols-2">
        {tiree.questions.map((q, i) => (
          <li key={q.id} className="card-sticker flex flex-col gap-2 bg-card p-4">
            <span className="text-sm font-semibold text-muted-foreground">{info.objet} {q.numero}</span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-xl"><Maths texte={q.enonce} /> =</span>
              <Saisie
                question={q}
                valeurs={saisies[i]}
                onChange={(v) => setSaisies((s) => s.map((x, k) => (k === i ? v : x)))}
                prefixe={`joa-${i}`}
                autoFocus={i === 0}
              />
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex justify-center">
        <Button size="lg" onClick={rendre}>Rendre ma feuille</Button>
      </div>
    </div>
  );
};

export default Feuille;
