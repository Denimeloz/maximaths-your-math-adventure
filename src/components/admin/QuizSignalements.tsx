import { useCallback, useEffect, useState } from "react";
import Maths from "@/components/quiz/Maths";
import QuizEditeur from "@/components/admin/QuizEditeur";
import { Button } from "@/components/ui/button";
import { classerSignalements, lireATraiter, masquerQuestion, type QuestionAdmin, type Signalement } from "@/lib/quiz/signalements";

const Question = ({ question }: { question: QuestionAdmin }) => (
  <div className="space-y-2">
    <p className="text-xs text-muted-foreground">
      {question.theme} · {question.code}
      {question.hidden && <span className="ml-2 font-semibold text-destructive">Masquée</span>}
    </p>
    <p><Maths texte={question.enonce} /></p>
    {question.figure && <img src={question.figure} alt="Figure de la question" className="max-h-40 rounded-lg bg-white p-2" />}
    <p className="text-sm"><span className="font-semibold">Bonne réponse attendue : </span><Maths texte={question.solution} /></p>
  </div>
);

/** Administration : les erreurs signalées dans le quiz, et les questions masquées. */
export const QuizSignalements = ({ onChange }: { onChange?: () => void }) => {
  const [donnees, setDonnees] = useState<Awaited<ReturnType<typeof lireATraiter>> | null>(null);
  const [echec, setEchec] = useState("");
  const [attente, setAttente] = useState(false);
  const [aCorriger, setACorriger] = useState<string | null>(null);

  const recharger = useCallback(async () => {
    try {
      setDonnees(await lireATraiter());
      setEchec("");
    } catch (e) {
      setEchec((e as Error).message);
    }
    onChange?.();
  }, [onChange]);

  useEffect(() => {
    recharger();
  }, [recharger]);

  const agir = async (action: () => Promise<void>) => {
    setAttente(true);
    try {
      await action();
      await recharger();
    } catch (e) {
      setEchec((e as Error).message);
    }
    setAttente(false);
  };

  if (!donnees) {
    return echec
      ? <p className="text-destructive">Signalements indisponibles : {echec}</p>
      : <p className="text-muted-foreground">Chargement...</p>;
  }

  const { signalements, signalees, masquees } = donnees;
  const parQuestion = signalements.reduce<Map<string, Signalement[]>>(
    (groupes, s) => groupes.set(s.question_id, [...(groupes.get(s.question_id) ?? []), s]),
    new Map(),
  );
  const autresMasquees = masquees.filter((q) => !parQuestion.has(q.id));

  return (
    <div className="space-y-6">
      {echec && <p role="alert" className="text-destructive">{echec}</p>}
      <section className="space-y-3">
        <h2 className="text-2xl font-display text-foreground">Erreurs signalées</h2>
        {!parQuestion.size && <p className="text-muted-foreground">Rien à traiter.</p>}
        {[...parQuestion].map(([id, liste]) => {
          const question = signalees.find((q) => q.id === id);
          if (!question) return null;
          return (
            <article key={id} className="space-y-3 rounded-xl border-2 border-border bg-card p-4">
              <Question question={question} />
              <ul className="space-y-2 border-t border-border pt-3 text-sm">
                {liste.map((s) => (
                  <li key={s.id}>
                    <span className="text-muted-foreground">
                      {new Date(s.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })} · réponse tapée :{" "}
                    </span>
                    <span className="font-semibold">{s.saisies.filter(Boolean).join(" ; ") || "aucune"}</span>
                    {s.message && <p className="whitespace-pre-wrap break-words">« {s.message} »</p>}
                  </li>
                ))}
              </ul>
              {aCorriger === id && <QuizEditeur questionId={id} onFermer={() => setACorriger(null)} onEnregistre={recharger} />}
              <div className="flex flex-wrap gap-2">
                {aCorriger !== id && <Button onClick={() => setACorriger(id)}>Corriger la question</Button>}
                <Button variant="outline" disabled={attente} onClick={() => agir(() => masquerQuestion(id, !question.hidden))}>
                  {question.hidden ? "Réafficher la question" : "Masquer la question"}
                </Button>
                <Button variant="outline" disabled={attente} onClick={() => agir(() => classerSignalements(liste.map((s) => s.id)))}>
                  Classer, c'est traité
                </Button>
              </div>
            </article>
          );
        })}
      </section>

      {autresMasquees.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-display text-foreground">Questions masquées</h2>
          {autresMasquees.map((question) => (
            <article key={question.id} className="space-y-3 rounded-xl border-2 border-border bg-card p-4">
              <Question question={question} />
              <Button variant="outline" disabled={attente} onClick={() => agir(() => masquerQuestion(question.id, false))}>
                Réafficher la question
              </Button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
