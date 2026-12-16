// 110 m haies : une question à la fois, un temps court, pas de retour en arrière, pas de brouillon.
import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import Saisie from "@/components/joa/Saisie";
import { useCompteARebours } from "@/components/joa/useCompteARebours";
import type { EpreuveTiree, InfoEpreuve, QuestionJeu, Reponse } from "@/lib/joa/api";
import { cn } from "@/lib/utils";

const peutParler = typeof window !== "undefined" && "speechSynthesis" in window;

/** Lit le texte deux fois, à voix haute ; `fini` est appelé à la fin (ou tout de suite si la voix ne marche pas). */
function lireDeuxFois(texte: string, fini: () => void): () => void {
  if (!peutParler) {
    fini();
    return () => undefined;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  let termine = false;
  const terminer = () => {
    if (termine) return;
    termine = true;
    fini();
  };
  const dire = (suite?: () => void) => {
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = "fr-FR";
    u.rate = 0.9;
    u.onend = () => (suite ? suite() : terminer());
    u.onerror = terminer;
    synth.speak(u);
  };
  dire(() => setTimeout(() => dire(), 600));
  const secours = setTimeout(terminer, 15000);
  return () => {
    termine = true;
    clearTimeout(secours);
    synth.cancel();
  };
}

interface HaieProps {
  question: QuestionJeu;
  total: number;
  temps: number;
  voix: boolean;
  onFini: (valeurs: string[]) => void;
}

const Haie = ({ question, total, temps, voix, onFini }: HaieProps) => {
  const [valeurs, setValeurs] = useState<string[]>(() => question.champs.map(() => ""));
  const [lu, setLu] = useState(!voix);
  const fini = useRef(false);

  useEffect(() => {
    if (!voix) return;
    return lireDeuxFois(question.oral, () => setLu(true));
  }, [voix, question.oral]);

  const terminer = useCallback(() => {
    if (fini.current) return;
    fini.current = true;
    onFini(valeurs);
  }, [onFini, valeurs]);

  const restant = useCompteARebours(temps, lu, terminer);

  return (
    <div className="mx-auto max-w-xl text-center">
      <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Haie {question.numero} / {total}</p>
      <div className="card-sticker bg-card p-6 sm:p-8">
        <p className="min-h-[3.5rem] text-3xl sm:text-4xl"><Maths texte={question.enonce} /> =</p>
        <div className="mt-5 flex justify-center">
          <Saisie question={question} valeurs={valeurs} onChange={setValeurs} prefixe="joa-haie" autoFocus onEntree={terminer} />
        </div>
        <div className="mt-6 h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={temps} aria-valuenow={Math.ceil(restant)} aria-label="Temps restant">
          <div className={cn("h-full rounded-full bg-primary", restant <= 3 && "bg-destructive")} style={{ width: `${lu ? (restant / temps) * 100 : 100}%`, transition: "width 0.2s linear" }} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{lu ? `${Math.ceil(restant)} s` : "Écoute la question…"}</p>
        <Button className="mt-4" onClick={terminer}>{question.numero === total ? "Terminer" : "Suivant"}</Button>
      </div>
    </div>
  );
};

interface Props {
  tiree: EpreuveTiree;
  info: InfoEpreuve;
  onRendre: (reponses: Reponse[]) => void;
}

const Haies = ({ tiree, info, onRendre }: Props) => {
  const [i, setI] = useState(0);
  const [voix, setVoix] = useState(false);
  const feuille = useRef<string[][]>(tiree.questions.map((q) => q.champs.map(() => "")));
  const total = tiree.questions.length;

  const suivante = useCallback((valeurs: string[]) => {
    feuille.current[i] = valeurs;
    if (i + 1 >= total) onRendre(tiree.questions.map((q, k) => ({ id: q.id, saisies: feuille.current[k] })));
    else setI(i + 1);
  }, [i, total, onRendre, tiree.questions]);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-center gap-4">
        <div className="flex gap-1" aria-hidden="true">
          {tiree.questions.map((q, k) => (
            <span key={q.id} className={cn("h-2.5 w-2.5 rounded-full", k < i ? "bg-primary" : k === i ? "bg-primary/60 ring-2 ring-primary" : "border border-foreground/30 bg-card")} />
          ))}
        </div>
        {peutParler && (
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={voix} onChange={(e) => setVoix(e.target.checked)} className="h-4 w-4" />
            <Volume2 className="h-4 w-4" aria-hidden="true" /> Lire les questions à voix haute
          </label>
        )}
      </div>
      <Haie key={i} question={tiree.questions[i]} total={total} temps={info.temps} voix={voix} onFini={suivante} />
    </div>
  );
};

export default Haies;
