import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import Resultats from "@/components/quiz/Resultats";
import { Input } from "@/components/ui/input";
import { lireEleves, type Eleve } from "@/lib/quiz/notes";
import { levelLabel } from "@/lib/levels";
import { cn } from "@/lib/utils";

/** Administration : les résultats des quiz, élève par élève puis chapitre par chapitre. */
export const QuizResultats = () => {
  const [eleves, setEleves] = useState<Eleve[] | null>(null);
  const [echec, setEchec] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    lireEleves().then(setEleves).catch((e) => setEchec(e.message));
  }, []);

  if (echec) return <p className="text-destructive">Résultats indisponibles : {echec}</p>;
  if (!eleves) return <p className="text-muted-foreground">Chargement...</p>;
  if (!eleves.length) {
    return (
      <p className="text-muted-foreground">
        Aucun quiz enregistré. Seuls les quiz faits avec un compte (hors administrateurs) apparaissent ici.
      </p>
    );
  }

  const visibles = eleves.filter((e) => e.nom.toLowerCase().includes(recherche.trim().toLowerCase()));

  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-display text-foreground">Résultats des MaxiQuiz</h2>
      <Input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Chercher un nom" className="max-w-sm" />
      <ul className="space-y-2">
        {visibles.map((e) => (
          <li key={e.user_id} className="rounded-xl border-2 border-border bg-card">
            <button
              type="button"
              aria-expanded={ouvert === e.user_id}
              onClick={() => setOuvert(ouvert === e.user_id ? null : e.user_id)}
              className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-3 text-left"
            >
              <span className="min-w-40 flex-1">
                <span className="block font-semibold">{e.nom}</span>
                <span className="text-xs text-muted-foreground">
                  {e.classes.map((c) => levelLabel(c)).join(", ") || "Classe non précisée"} · dernier MaxiQuiz le{" "}
                  {new Date(e.dernier).toLocaleDateString("fr-FR")}
                </span>
              </span>
              <span className="text-sm tabular-nums">{e.quiz} quiz</span>
              <span className="text-sm font-semibold tabular-nums">moyenne {e.moyenne} %</span>
              <ChevronDown className={cn("h-4 w-4 transition-transform", ouvert === e.user_id && "rotate-180")} />
            </button>
            {ouvert === e.user_id && (
              <div className="border-t border-border p-3">
                <Resultats userId={e.user_id} classes={e.classes} vide="Aucune réponse." />
              </div>
            )}
          </li>
        ))}
      </ul>
      {!visibles.length && <p className="text-muted-foreground">Aucun nom ne correspond.</p>}
    </div>
  );
};
