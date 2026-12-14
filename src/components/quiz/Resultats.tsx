import { useEffect, useState } from "react";
import { lireChapitres, lireNotes, type Chapitre, type Note } from "@/lib/quiz/notes";
import { levelLabel, quizLevels } from "@/lib/levels";
import { lireInfos, type Niveau } from "@/lib/quiz/api";
import { bilan } from "@/lib/quiz/maitrise";
import Bilan from "./Bilan";

const jour = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

/**
 * Les points forts, les points faibles et les notes d'une personne : les siens sur la page du quiz et son profil,
 * ceux d'un élève dans l'administration. `classes` : ses classes ; `entrainer` : liens vers un quiz ciblé.
 */
const Resultats = ({ userId, vide, classes, entrainer }: { userId: string; vide: string; classes?: string[]; entrainer?: boolean }) => {
  const [donnees, setDonnees] = useState<{ notes: Note[]; chapitres: Chapitre[]; niveaux: Niveau[] } | null>(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    let actuel = true;
    setDonnees(null);
    setEchec(false);
    // sans la liste des chapitres du quiz, le bilan reste affiché, sans « pas encore vu »
    Promise.all([lireNotes(userId), lireChapitres(userId), lireInfos().then((i) => i.niveaux).catch(() => [] as Niveau[])])
      .then(([notes, chapitres, niveaux]) => actuel && setDonnees({ notes, chapitres, niveaux }))
      .catch(() => actuel && setEchec(true));
    return () => {
      actuel = false;
    };
  }, [userId]);

  if (echec) return <p className="text-muted-foreground">Les notes ne s'affichent pas pour le moment.</p>;
  if (!donnees) return <p className="text-muted-foreground">Chargement...</p>;
  if (!donnees.notes.length && !donnees.chapitres.length) return <p className="text-muted-foreground">{vide}</p>;

  return (
    <div className="space-y-5">
      {donnees.chapitres.length > 0 && (
        <Bilan classes={bilan(donnees.chapitres, donnees.niveaux, (classes ?? []).flatMap(quizLevels))} entrainer={entrainer} />
      )}
      {donnees.notes.length > 0 && (
        <div>
          <h3 className="mb-2 font-display">Derniers quiz</h3>
          <ul>
            {donnees.notes.map((n) => (
              <li key={n.id} className="flex justify-between gap-3 border-b border-border py-1.5 text-sm">
                <span>
                  {jour(n.created_at)} · {levelLabel(n.level)}
                  {n.repondues < n.nombre && (
                    <span className="text-muted-foreground"> · {n.repondues} réponse{n.repondues > 1 ? "s" : ""} sur {n.nombre}</span>
                  )}
                </span>
                <span className="font-semibold tabular-nums">{Math.round((100 * n.justes) / n.nombre)} %</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Resultats;
