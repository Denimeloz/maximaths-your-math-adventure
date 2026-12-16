import { useState } from "react";
import { Check, Lightbulb, Loader2, Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import Question from "@/components/quiz/Question";
import { corriger, ErreurEnquete, type Cadre, type EnigmeJeu, type EpisodeJeu as Episode, type Identite, type Verdict } from "@/lib/enquete/api";
import { cn } from "@/lib/utils";

/** Un texte en paragraphes (deux retours à la ligne), avec des formules entre $...$. */
export const Paragraphes = ({ texte, className }: { texte: string; className?: string }) => (
  <div className={cn("space-y-3", className)}>
    {texte.split(/\n{2,}/).map((p, i) => (
      <p key={i} className="leading-relaxed">
        <Maths texte={p} />
      </p>
    ))}
  </div>
);

export const dateLongue = (jour: string) =>
  new Date(`${jour}T00:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

interface EnigmeProps {
  enigme: EnigmeJeu;
  numero: number;
  identite: Identite;
  /** Rechargement de l'état après une réponse. */
  onMaj: () => Promise<void>;
}

const Enigme = ({ enigme, numero, identite, onMaj }: EnigmeProps) => {
  const [saisies, setSaisies] = useState<string[]>(() => enigme.champs.map(() => ""));
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const fini = enigme.statut !== "a-faire";

  const valider = async () => {
    if (envoi || fini) return;
    setEnvoi(true);
    setErreur("");
    try {
      const v = await corriger(identite, enigme.id, saisies);
      setVerdict(v);
      if (v.juste || v.revelee) await onMaj();
      else if (v.essais > 0) setSaisies(enigme.champs.map(() => ""));
    } catch (e) {
      setErreur(e instanceof ErreurEnquete ? e.message : "Réponse non envoyée. Réessaie.");
    } finally {
      setEnvoi(false);
    }
  };

  const restants = verdict ? verdict.restants : Math.max(0, 3 - enigme.essais);
  const messages = verdict?.champs.map((c) => c.message).filter(Boolean) ?? [];

  return (
    <article className="card-sticker bg-card p-5" aria-labelledby={`enigme-${enigme.id}`}>
      <h3 id={`enigme-${enigme.id}`} className="mb-3 flex items-center gap-2 font-display text-lg font-semibold">
        Énigme {numero}
        <span className="ml-auto rounded-full bg-secondary/30 px-2.5 py-0.5 text-sm font-normal">{enigme.points} points</span>
      </h3>

      {fini ? (
        <div className="space-y-3">
          <p className="text-lg leading-relaxed">
            <Maths texte={enigme.enonce} />
          </p>
          {enigme.figure && <img src={enigme.figure} alt="Figure de l'énigme" className="mx-auto max-h-64 max-w-full rounded-lg bg-white p-2" />}
          <div className={cn("rounded-lg p-3", enigme.statut === "juste" ? "bg-green-100 text-green-950 dark:bg-green-950/40 dark:text-green-100" : "bg-amber-100 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100")}>
            <p className="flex items-center gap-2 font-semibold">
              {enigme.statut === "juste" ? <Check className="h-5 w-5" aria-hidden="true" /> : <X className="h-5 w-5" aria-hidden="true" />}
              {enigme.statut === "juste" ? `Bien joué ! +${enigme.gagnes} point${enigme.gagnes > 1 ? "s" : ""}` : "Solution révélée, 0 point"}
            </p>
            {enigme.solution && <Paragraphes texte={enigme.solution} className="mt-2" />}
          </div>
        </div>
      ) : (
        <>
          <Question question={enigme} saisies={saisies} verrouille={envoi} onSaisies={setSaisies} onValider={valider} focusAuto={false} />
          {verdict && !verdict.juste && !verdict.revelee && (
            <p role="status" className="mt-4 rounded-lg bg-destructive/10 p-3 text-destructive">
              Ce n'est pas ça. {messages.length ? messages.join(" ") : ""} Il te reste {restants} essai{restants > 1 ? "s" : ""}.
            </p>
          )}
          {erreur && <p role="alert" className="mt-4 rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}
          <Button className="mt-4" onClick={valider} disabled={envoi || saisies.every((s) => !s.trim())}>
            {envoi && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            Valider ma réponse
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">3 essais : 100 % des points au premier, 60 % au deuxième, 30 % au troisième.</p>
        </>
      )}
    </article>
  );
};

interface Props {
  episode: Episode;
  identite: Identite;
  onMaj: () => Promise<void>;
  cadre: Cadre;
}

/** Un épisode : le récit, les énigmes, puis l'indice quand tout est terminé. */
const EpisodeJeu = ({ episode, identite, onMaj, cadre }: Props) => {
  const ecartees = (["suspects", "armes", "lieux"] as const).flatMap((k) =>
    (episode.elimine?.[k] ?? []).map((id) => cadre[k].find((c) => c.id === id)?.nom ?? id),
  );
  if (!episode.ouvert) {
    return (
      <div className="card-sticker flex items-center gap-3 bg-muted/40 p-5" role="status">
        <Lock className="h-6 w-6 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p>
          L'épisode {episode.numero} s'ouvrira le <strong>{dateLongue(episode.ouvertLe)}</strong>.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Épisode {episode.numero}</p>
        <h2 className="font-display text-2xl font-semibold">{episode.titre}</h2>
      </header>
      {episode.recit && <Paragraphes texte={episode.recit} className="card-sticker bg-card p-5" />}
      {episode.enigmes?.map((e, i) => (
        <Enigme key={e.id} enigme={e} numero={i + 1} identite={identite} onMaj={onMaj} />
      ))}
      {episode.termine && episode.indice && (
        <aside className="card-sticker border-amber-400 bg-amber-50 p-5 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100" aria-labelledby={`indice-${episode.numero}`}>
          <h3 id={`indice-${episode.numero}`} className="mb-2 flex items-center gap-2 font-display text-lg font-semibold">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
            Indice de l'épisode {episode.numero}
          </h3>
          <Paragraphes texte={episode.indice} />
          {ecartees.length > 0 && <p className="mt-3 text-sm font-semibold">Pistes écartées : {ecartees.join(", ")}. Regarde le tableau d'enquête.</p>}
        </aside>
      )}
    </div>
  );
};

export default EpisodeJeu;
