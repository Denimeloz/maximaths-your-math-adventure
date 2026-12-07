import { useCallback, useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import Maths from "@/components/quiz/Maths";
import QuizEditeur from "@/components/admin/QuizEditeur";
import { Button } from "@/components/ui/button";
import { levelLabel } from "@/lib/levels";
import { listerQuestions, PAR_PAGE, type QuestionComplete } from "@/lib/quiz/questions-admin";

/** La liste des questions d'un chapitre (ou d'une recherche), page par page, chacune modifiable. */
const QuizQuestions = ({ level, theme, recherche }: { level?: string; theme?: string; recherche?: string }) => {
  const [page, setPage] = useState(0);
  const [donnees, setDonnees] = useState<{ questions: QuestionComplete[]; total: number } | null>(null);
  const [echec, setEchec] = useState("");
  const [ouverte, setOuverte] = useState<string | null>(null);

  useEffect(() => {
    setPage(0);
    setOuverte(null);
  }, [level, theme, recherche]);

  const charger = useCallback(async () => {
    try {
      setDonnees(await listerQuestions({ level, theme, recherche, page }));
      setEchec("");
    } catch (e) {
      setEchec((e as Error).message);
    }
  }, [level, theme, recherche, page]);

  useEffect(() => {
    charger();
  }, [charger]);

  if (echec) return <p role="alert" className="text-destructive">Questions indisponibles : {echec}</p>;
  if (!donnees) return <p className="text-muted-foreground">Chargement...</p>;
  if (!donnees.total) return <p className="text-muted-foreground">Aucune question trouvée.</p>;

  const pages = Math.ceil(donnees.total / PAR_PAGE);

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        {donnees.total.toLocaleString("fr-FR")} question{donnees.total > 1 ? "s" : ""}
        {pages > 1 && ` · page ${page + 1} sur ${pages}`}
      </p>
      <ol className="space-y-2">
        {donnees.questions.map((q) => (
          <li key={q.id}>
            {ouverte === q.id ? (
              <QuizEditeur questionId={q.id} onFermer={() => setOuverte(null)} onEnregistre={charger} />
            ) : (
              <div className="flex flex-wrap items-start gap-3 rounded-lg border border-border bg-background p-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs text-muted-foreground">
                    {q.code}
                    {recherche && ` · ${levelLabel(q.level)} · ${q.theme}`}
                    {q.hidden && <span className="ml-2 font-semibold text-destructive">Masquée</span>}
                    {q.corrigee_le && <span className="ml-2 font-semibold text-emerald-700">Corrigée</span>}
                  </p>
                  <p><Maths texte={q.enonce} /></p>
                  {q.figure && <img src={q.figure} alt="Figure de la question" className="max-h-28 rounded bg-white p-1" />}
                  <p className="text-sm"><span className="font-semibold">Réponse : </span><Maths texte={q.solution} /></p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => setOuverte(q.id)} className="gap-1.5">
                  <Pencil className="h-4 w-4" /> Corriger
                </Button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédentes</Button>
          <Button type="button" variant="outline" size="sm" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Suivantes</Button>
        </div>
      )}
    </div>
  );
};

export default QuizQuestions;
