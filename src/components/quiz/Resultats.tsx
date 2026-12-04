import { useEffect, useState } from "react";
import { lireChapitres, lireNotes, type Chapitre, type Note } from "@/lib/quiz/notes";
import { levelLabel } from "@/lib/levels";

const jour = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

/** Les notes et la progression d'une personne : la sienne sur la page du quiz, celle d'un élève dans l'administration. */
const Resultats = ({ userId, vide }: { userId: string; vide: string }) => {
  const [donnees, setDonnees] = useState<{ notes: Note[]; chapitres: Chapitre[] } | null>(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    let actuel = true;
    setDonnees(null);
    setEchec(false);
    Promise.all([lireNotes(userId), lireChapitres(userId)])
      .then(([notes, chapitres]) => actuel && setDonnees({ notes, chapitres }))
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
        <div>
          <h3 className="mb-2 font-display">Par chapitre</h3>
          <ul className="space-y-3">
            {donnees.chapitres.map((c) => (
              <li key={`${c.level}-${c.theme}`}>
                <div className="flex justify-between gap-3 text-sm">
                  <span>{c.theme}</span>
                  <span className="whitespace-nowrap font-semibold tabular-nums">
                    {c.reussies} / {c.vues} réussie{c.reussies > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${Math.round((100 * c.reussies) / c.vues)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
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
