// Une question en cours, puis sa correction avec le classement.
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock, Flame, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import Question from "@/components/quiz/Question";
import { Classement } from "@/components/quiz/direct/Classement";
import { agirDirect, useReste, type EtatDirect } from "@/lib/quiz/direct";
import { cn } from "@/lib/utils";

interface Props {
  etat: EtatDirect;
  maintenant: () => number;
  rafraichir: () => void;
}

const Jeu = ({ etat, maintenant, rafraichir }: Props) => {
  const { question, correction, moi, phase } = etat;
  const [saisies, setSaisies] = useState<string[]>([]);
  const [envoyee, setEnvoyee] = useState(false);
  const [message, setMessage] = useState("");
  const envoi = useRef(false);
  const ouverte = phase === "question";
  const reste = useReste(ouverte ? etat.fin : etat.suite, maintenant);
  const aRepondu = envoyee || !!moi?.aRepondu;

  useEffect(() => {
    setSaisies([]);
    setEnvoyee(false);
    setMessage("");
    window.scrollTo({ top: 0 });
  }, [etat.index]);

  const repondre = useCallback(async () => {
    if (!question || !moi || aRepondu || envoi.current) return;
    envoi.current = true;
    setMessage("");
    try {
      await agirDirect("repondre", etat.code, {
        index: etat.index,
        saisies: question.champs.map((_, i) => saisies[i] ?? ""),
        tempsMs: Math.max(0, Math.round(maintenant() - etat.debut)),
      });
      setEnvoyee(true);
      rafraichir();
    } catch (e) {
      setMessage((e as Error).message);
    }
    envoi.current = false;
  }, [question, moi, aRepondu, etat.code, etat.index, etat.debut, saisies, maintenant, rafraichir]);

  // temps presque écoulé : ce qui est déjà tapé part tout seul
  const presqueFini = ouverte && etat.fin - maintenant() < 600;
  const aSaisi = saisies.some((s) => s?.trim());
  useEffect(() => {
    if (presqueFini && aSaisi && !message) repondre();
  }, [presqueFini, aSaisi, message, repondre, reste]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-muted-foreground">
        <span>Question {etat.index + 1} / {etat.nombre}{question && ` · ${question.theme}`}</span>
        {ouverte && (
          <span className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-base tabular-nums", reste <= 10 && "text-destructive")} role="timer">
            <Clock className="h-4 w-4" /> {Math.ceil(reste)} s
          </span>
        )}
      </div>
      {ouverte && (
        <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className={cn("h-full rounded-full transition-[width] duration-300 ease-linear", reste <= 10 ? "bg-destructive" : "bg-secondary")}
            style={{ width: `${Math.min(100, (100 * reste) / etat.secondes)}%` }} />
        </div>
      )}

      {message && <p role="alert" className="rounded-xl border-2 border-destructive/40 p-3 text-destructive">{message}</p>}

      {!question ? (
        <p className="text-muted-foreground">Chargement de la question...</p>
      ) : ouverte && moi && !aRepondu ? (
        <>
          <Question key={question.id} question={question} saisies={saisies} verrouille={false} onSaisies={setSaisies} onValider={repondre} />
          <Button size="lg" className="w-full" onClick={repondre} disabled={!aSaisi}>Valider</Button>
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-lg leading-relaxed"><Maths texte={question.enonce} /></p>
          {question.figure && <img src={question.figure} alt="Figure de la question" className="mx-auto max-h-64 max-w-full rounded-lg bg-white p-2" />}
        </div>
      )}

      {ouverte && (aRepondu || !moi) && (
        <p className="rounded-xl bg-muted/60 p-4 text-center font-semibold" aria-live="polite">
          {moi ? "Réponse envoyée. " : ""}
          {etat.repondu ?? 0} joueur{(etat.repondu ?? 0) > 1 ? "s" : ""} sur {etat.inscrits} {(etat.repondu ?? 0) > 1 ? "ont" : "a"} répondu.
        </p>
      )}

      {phase === "resultat" && (
        <div className="space-y-3" aria-live="polite">
          {moi && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={cn("flex items-center gap-2 font-display text-2xl", moi.dernier?.juste ? "text-rainbow-green" : "text-destructive")}>
                {moi.dernier?.juste ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                {moi.dernier?.juste ? `+ ${moi.dernier.points}` : moi.dernier ? "Pas encore" : "Pas de réponse"}
              </p>
              {(moi.serie ?? 0) > 1 && (
                <p className="flex items-center gap-1.5 rounded-full bg-secondary/25 px-3 py-1 font-semibold">
                  <Flame className="h-4 w-4 text-destructive" /> {moi.serie} d'affilée
                </p>
              )}
            </div>
          )}
          {correction && (
            <>
              <p><span className="font-semibold">Bonne réponse : </span><Maths texte={correction.solution} /></p>
              {correction.aRetenir && (
                <p className="rounded-xl bg-muted/60 p-3"><span className="font-semibold">À retenir : </span><Maths texte={correction.aRetenir} /></p>
              )}
            </>
          )}
          <h2 className="pt-2 font-display text-lg">Classement</h2>
          <Classement joueurs={etat.joueurs ?? []} limite={etat.mode === "anime" && etat.createur ? 10 : 5} />
          {etat.createur && etat.mode === "anime" ? (
            <Button size="lg" className="w-full" onClick={() => agirDirect("suivante", etat.code, { index: etat.index }).then(rafraichir).catch((e) => setMessage(e.message))}>
              {etat.index + 1 < etat.nombre ? "Question suivante" : "Voir le podium"}
            </Button>
          ) : (
            <p className="text-center text-sm font-semibold text-muted-foreground">
              {etat.mode === "anime" ? "Le professeur va passer à la suite."
                : `${etat.index + 1 < etat.nombre ? "Question suivante" : "Podium"} dans ${Math.ceil(reste)} s`}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Jeu;
