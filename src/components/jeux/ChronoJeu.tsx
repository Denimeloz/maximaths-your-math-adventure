// Calcul éclair : 60 secondes, un calcul à la fois, Entrée pour valider.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Timer, Trophy, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import { DUREE_CHRONO, genererCalculs } from "@/lib/jeux/chrono";
import type { NiveauJeu } from "@/lib/jeux/enquetes";
import { lireReel } from "@/lib/exercices/commun";
import { useSuivi } from "@/lib/suivi/suivi";

interface Props {
  niveau: NiveauJeu;
  graine: number;
  meilleur: number | null;
  onTermine: (score: number) => void;
  onNouvelle: () => void;
  onQuitter: () => void;
}

type Phase = "attente" | "jeu" | "fin";

const ChronoJeu = ({ niveau, graine, meilleur, onTermine, onNouvelle, onQuitter }: Props) => {
  const calculs = useMemo(() => genererCalculs(niveau, graine), [niveau, graine]);
  const [phase, setPhase] = useState<Phase>("attente");
  const [index, setIndex] = useState(0);
  const [saisie, setSaisie] = useState("");
  const [justes, setJustes] = useState(0);
  const [rates, setRates] = useState(0);
  const [reste, setReste] = useState(DUREE_CHRONO);
  const [retour, setRetour] = useState<{ ok: boolean; texte: string } | null>(null);
  const fin = useRef(0);
  const champ = useRef<HTMLInputElement>(null);
  const suivre = useSuivi();
  // le record d'avant la partie : la page enregistre le nouveau score dès la fin
  const recordAvant = useRef(meilleur);

  useEffect(() => {
    recordAvant.current = meilleur;
    setPhase("attente"); setIndex(0); setSaisie(""); setJustes(0); setRates(0); setReste(DUREE_CHRONO); setRetour(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculs]);

  useEffect(() => {
    if (phase !== "jeu") return;
    const t = window.setInterval(() => {
      const r = Math.max(0, (fin.current - Date.now()) / 1000);
      setReste(r);
      if (r <= 0) setPhase("fin");
    }, 100);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "fin") return;
    onTermine(justes);
    // une partie compte pour une fois, avec sa part de bonnes réponses
    if (justes + rates) suivre("jeux", niveau, "Calcul éclair", justes / (justes + rates));
    // le score ne change plus une fois le temps écoulé
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    if (phase === "jeu") champ.current?.focus({ preventScroll: true });
  }, [phase, index]);

  const demarrer = () => {
    fin.current = Date.now() + DUREE_CHRONO * 1000;
    setReste(DUREE_CHRONO);
    setPhase("jeu");
  };

  const valider = () => {
    if (phase !== "jeu" || !saisie.trim()) return;
    const c = calculs[index];
    const v = lireReel(saisie);
    if (v !== null && Math.abs(v - c.reponse) < 1e-9) {
      setJustes((n) => n + 1);
      setRetour({ ok: true, texte: "Juste !" });
    } else {
      setRates((n) => n + 1);
      setRetour({ ok: false, texte: `C'était ${String(c.reponse).replace(".", ",")}` });
    }
    setSaisie("");
    setIndex((i) => Math.min(i + 1, calculs.length - 1));
  };

  const pourcentage = (reste / DUREE_CHRONO) * 100;

  if (phase === "fin") {
    const avant = recordAvant.current;
    const record = avant === null || justes > avant;
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
        <Trophy className="mx-auto h-12 w-12 text-amber-500" aria-hidden="true" />
        <p className="mt-3 font-display text-5xl text-primary">{justes} <span className="text-2xl text-muted-foreground">bonne{justes > 1 ? "s" : ""} réponse{justes > 1 ? "s" : ""}</span></p>
        <p className="mt-2 text-muted-foreground">{rates} erreur{rates > 1 ? "s" : ""} · {record ? "Nouveau record !" : `meilleur score : ${avant}`}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={onNouvelle} className="gap-2"><Zap className="h-5 w-5" aria-hidden="true" /> Rejouer</Button>
          <Button size="lg" variant="ghost" onClick={onQuitter}>Retour à l'Espace Game</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Button variant="ghost" onClick={onQuitter} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Espace Game</Button>
      <div className="mb-4 flex items-center gap-3">
        <Zap className="h-7 w-7 text-rainbow-purple" aria-hidden="true" />
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">Calcul éclair</h1>
      </div>

      {phase === "attente" ? (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
          <p className="mx-auto mb-2 max-w-md text-lg text-foreground">{DUREE_CHRONO} secondes : réponds au plus de calculs possible.</p>
          <p className="mx-auto mb-6 max-w-md text-muted-foreground">Écris ta réponse puis appuie sur Entrée. Une erreur ne coûte rien, mais fait perdre du temps. {meilleur !== null && `Ton record : ${meilleur}.`}</p>
          <Button size="lg" onClick={demarrer} className="gap-2"><Timer className="h-5 w-5" aria-hidden="true" /> C'est parti</Button>
        </div>
      ) : (
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-8" aria-live="polite">
          <div className="mb-5 flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 font-display text-lg text-foreground"><Check className="h-5 w-5 text-emerald-600" aria-hidden="true" /> {justes}</span>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={DUREE_CHRONO} aria-valuenow={Math.ceil(reste)} aria-label="Temps restant">
              <div className={`h-full rounded-full transition-[width] duration-100 ease-linear ${reste <= 10 ? "bg-rose-500" : "bg-primary"}`} style={{ width: `${pourcentage}%` }} />
            </div>
            <span className="w-10 text-right font-display text-lg tabular-nums text-foreground">{Math.ceil(reste)} s</span>
          </div>
          <p className="my-6 text-center font-display text-4xl text-foreground sm:text-5xl"><Maths texte={calculs[index].enonce} /></p>
          <form className="flex flex-wrap items-center justify-center gap-3" onSubmit={(e) => { e.preventDefault(); valider(); }}>
            <label htmlFor="reponse-chrono" className="sr-only">Ta réponse</label>
            <input
              id="reponse-chrono"
              ref={champ}
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              autoComplete="off"
              enterKeyHint="send"
              placeholder="="
              className="h-14 w-44 rounded-2xl border border-slate-300 bg-white px-4 text-center text-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" size="lg" disabled={!saisie.trim()}>Valider</Button>
          </form>
          <p className={`mt-4 h-6 text-center text-sm font-medium ${retour?.ok ? "text-emerald-700" : "text-rose-700"}`}>
            {retour && (retour.ok ? <Check className="mr-1 inline h-4 w-4" aria-hidden="true" /> : <X className="mr-1 inline h-4 w-4" aria-hidden="true" />)}
            {retour?.texte}
          </p>
        </section>
      )}
    </div>
  );
};

export default ChronoJeu;
