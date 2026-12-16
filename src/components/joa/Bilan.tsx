// La note, la correction question par question, et la méthode de chaque fiche rencontrée.
import { Check, Medal, RotateCcw, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import type { Bilan as BilanType, InfoEpreuve } from "@/lib/joa/api";
import { cn } from "@/lib/utils";

function medaille(note: number): { nom: string; couleur: string; phrase: string } {
  if (note >= 18) return { nom: "Médaille d'or", couleur: "text-amber-500", phrase: "Du calcul mental de champion !" };
  if (note >= 14) return { nom: "Médaille d'argent", couleur: "text-slate-400", phrase: "Très belle performance." };
  if (note >= 10) return { nom: "Médaille de bronze", couleur: "text-orange-700", phrase: "Bien joué, continue pour grimper." };
  return { nom: "Pas encore de médaille", couleur: "text-muted-foreground", phrase: "Lis les méthodes ci-dessous et rejoue : ça progresse vite." };
}

interface Props {
  info: InfoEpreuve;
  bilan: BilanType;
  record: { meilleur?: number; nouveau: boolean };
  onRejouer: () => void;
  onChanger: () => void;
}

const Bilan = ({ info, bilan, record, onRejouer, onChanger }: Props) => {
  const m = medaille(bilan.note);
  const perche = bilan.epreuve === "perche";
  const arret = perche ? bilan.score : -1; // à partir de là, plus rien ne compte

  return (
    <div>
      <div className="card-sticker bg-card p-6 text-center sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{info.titre}</p>
        <p className="mt-1 font-display text-6xl font-semibold tabular-nums">
          {bilan.score}<span className="text-3xl text-muted-foreground"> / {bilan.sur}</span>
        </p>
        <p className={cn("mt-2 flex items-center justify-center gap-2 font-display text-xl font-semibold", m.couleur)}>
          <Medal className="h-6 w-6" aria-hidden="true" /> {m.nom}
        </p>
        <p className="mt-1 text-muted-foreground">{m.phrase}</p>
        {perche && bilan.score < bilan.sur && (
          <p className="mt-2 text-sm text-muted-foreground">La barre est tombée à la question {bilan.score + 1} : seules les réponses justes avant comptent.</p>
        )}
        {record.nouveau && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 font-semibold text-secondary-foreground">
            <Trophy className="h-4 w-4" aria-hidden="true" /> Nouveau record sur cet appareil !
          </p>
        )}
        {!record.nouveau && record.meilleur !== undefined && (
          <p className="mt-3 text-sm text-muted-foreground">Ton record sur cet appareil : {record.meilleur} / {bilan.sur}</p>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={onRejouer}><RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" /> Rejouer (autres questions)</Button>
          <Button size="lg" variant="outline" onClick={onChanger}>Changer d'épreuve</Button>
        </div>
      </div>

      <h2 className="mb-3 mt-8 font-display text-2xl font-semibold">La correction</h2>
      <ol className="space-y-2">
        {bilan.resultats.map((r, i) => {
          const compte = !perche || i <= arret;
          return (
            <li key={r.id} className={cn("rounded-2xl border-2 bg-card p-3 sm:p-4", r.juste ? "border-emerald-300/60" : "border-rose-300/60", !compte && "opacity-60")}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white", r.juste ? "bg-emerald-600" : "bg-rose-600")}>
                  {r.juste ? <Check className="h-4 w-4" aria-label="Juste" /> : <X className="h-4 w-4" aria-label="Faux" />}
                </span>
                <span className="text-sm font-semibold text-muted-foreground">{info.objet} {r.numero}</span>
                <span className="text-lg"><Maths texte={r.enonce} /> = <strong>{r.attendu}</strong></span>
                {!r.juste && (
                  <span className="text-sm text-muted-foreground">
                    {r.saisies.every((s) => !s.trim()) ? "Pas de réponse" : <>Ta réponse : <span className="font-mono">{r.saisies.join(" / ")}</span></>}
                  </span>
                )}
                {r.juste && !compte && <span className="text-xs text-muted-foreground">(juste, mais après la barre tombée)</span>}
              </div>
              {!r.juste && r.solution && <p className="mt-1.5 pl-10 text-sm text-muted-foreground"><Maths texte={r.solution} /></p>}
            </li>
          );
        })}
      </ol>

      {bilan.methodes.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 font-display text-2xl font-semibold">Les méthodes</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {bilan.methodes.map((f) => (
              <li key={f.numero} className="rounded-2xl border-2 border-border bg-card p-4">
                <p className="font-semibold">{f.titre}</p>
                <p className="mt-1 text-sm text-muted-foreground">{f.methode}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default Bilan;
