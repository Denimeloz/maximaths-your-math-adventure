// La fin d'une partie : le 3e, puis le 2e, puis le 1er et son feu d'artifice ; les 4e et 5e ensuite.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Classement, Podium } from "@/components/quiz/direct/Classement";
import FeuDArtifice from "@/components/quiz/direct/FeuDArtifice";
import type { EtatDirect } from "@/lib/quiz/direct";

// instant (ms) où chaque marche apparaît
const ARRIVEES = [
  { place: 3, apres: 900 },
  { place: 2, apres: 2_400 },
  { place: 1, apres: 4_400 },
];

const sansAnimation = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Final = ({ etat }: { etat: EtatDirect }) => {
  const joueurs = etat.joueurs ?? [];
  // plus petite place déjà dévoilée (4 : aucune)
  const [devoile, setDevoile] = useState(() => (sansAnimation() ? 1 : 4));
  const [tous, setTous] = useState(false);
  const fini = devoile === 1;

  useEffect(() => {
    if (sansAnimation()) return;
    const minuteries = ARRIVEES.map(({ place, apres }) => window.setTimeout(() => setDevoile(place), apres));
    return () => minuteries.forEach(window.clearTimeout);
  }, []);

  const { rang } = etat.moi ?? {};
  const titre = !fini ? "Et les gagnants sont..." : rang ? (rang === 1 ? "Tu as gagné !" : `Tu finis ${rang}e`) : "La partie est finie";
  // sous le podium : les 4e et 5e, et sa propre place si elle est plus loin
  const suivants = joueurs.filter((j, i) => i >= 3 && (i < 5 || j.moi));

  return (
    <div className="space-y-5">
      {fini && !sansAnimation() && <FeuDArtifice />}
      <h2 className="text-center font-display text-2xl" aria-live="polite">{titre}</h2>
      <Podium joueurs={joueurs} devoile={devoile} />
      {fini && (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {tous ? <Classement joueurs={joueurs} /> : suivants.length > 0 && <Classement joueurs={suivants} />}
          {etat.createur && joueurs.length > 5 && (
            <Button variant="ghost" className="w-full" onClick={() => setTous(!tous)}>
              {tous ? "Réduire le classement" : "Voir tout le classement"}
            </Button>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="outline" size="lg" className="flex-1"><Link to="/quiz">M'entraîner seul</Link></Button>
            <Button asChild size="lg" className="flex-1"><Link to="/quiz/direct">Nouvelle partie</Link></Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Final;
