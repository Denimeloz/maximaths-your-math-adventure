// Memory des équivalences : retourne deux cartes, retrouve les écritures qui valent la même chose.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Grid2x2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import { NB_PAIRES, etoiles, genererMemory } from "@/lib/jeux/memory";
import type { NiveauJeu } from "@/lib/jeux/enquetes";

interface Props {
  niveau: NiveauJeu;
  graine: number;
  meilleur: number | null;
  onTermine: (coups: number) => void;
  onNouvelle: () => void;
  onQuitter: () => void;
}

const MemoryJeu = ({ niveau, graine, meilleur, onTermine, onNouvelle, onQuitter }: Props) => {
  const { cartes } = useMemo(() => genererMemory(niveau, graine), [niveau, graine]);
  const [ouvertes, setOuvertes] = useState<number[]>([]);
  const [trouvees, setTrouvees] = useState<number[]>([]); // numéros de paires
  const [coups, setCoups] = useState(0);
  const [bloque, setBloque] = useState(false);
  const minuteur = useRef<number | undefined>(undefined);
  const recordAvant = useRef(meilleur);

  useEffect(() => {
    window.clearTimeout(minuteur.current);
    recordAvant.current = meilleur;
    setOuvertes([]); setTrouvees([]); setCoups(0); setBloque(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartes]);

  useEffect(() => () => window.clearTimeout(minuteur.current), []);

  const termine = trouvees.length === NB_PAIRES;
  useEffect(() => {
    if (termine) onTermine(coups);
    // les coups ne changent plus une fois la partie finie
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termine]);

  const retourner = (id: number) => {
    if (bloque || ouvertes.includes(id) || trouvees.includes(cartes[id].paire)) return;
    const nouvelles = [...ouvertes, id];
    setOuvertes(nouvelles);
    if (nouvelles.length < 2) return;
    setCoups((c) => c + 1);
    const [a, b] = nouvelles;
    if (cartes[a].paire === cartes[b].paire) {
      setTrouvees((t) => [...t, cartes[a].paire]);
      setOuvertes([]);
    } else {
      setBloque(true);
      minuteur.current = window.setTimeout(() => { setOuvertes([]); setBloque(false); }, 1100);
    }
  };

  const nbEtoiles = etoiles(coups);
  const record = termine && (recordAvant.current === null || coups < recordAvant.current);

  return (
    <div>
      <Button variant="ghost" onClick={onQuitter} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Espace Game</Button>
      <div className="mb-2 flex items-center gap-3">
        <Grid2x2 className="h-7 w-7 text-rainbow-purple" aria-hidden="true" />
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">Memory des équivalences</h1>
      </div>
      <p className="mb-5 max-w-2xl text-muted-foreground">Retourne deux cartes à la fois. Quand elles valent la même chose, elles restent visibles. Trouve les {NB_PAIRES} paires en un minimum de coups.</p>

      <div className="mb-4 flex items-center justify-between text-foreground">
        <span className="font-display text-lg">{coups} coup{coups > 1 ? "s" : ""}</span>
        <span className="text-sm text-muted-foreground">{trouvees.length} / {NB_PAIRES} paires{meilleur !== null && ` · record : ${meilleur} coups`}</span>
      </div>

      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3" aria-label="Cartes">
        {cartes.map((c) => {
          const visible = ouvertes.includes(c.id) || trouvees.includes(c.paire);
          const ok = trouvees.includes(c.paire);
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => retourner(c.id)}
                disabled={ok}
                aria-label={visible ? c.texte.replace(/\$/g, "") : "Carte cachée"}
                className={`flex h-24 w-full items-center justify-center rounded-2xl p-2 text-center text-base font-semibold outline-none ring-1 transition-colors focus-visible:ring-2 focus-visible:ring-ring sm:h-28 sm:text-lg ${
                  ok ? "bg-emerald-50 text-emerald-900 ring-emerald-300" : visible ? "bg-white text-foreground ring-2 ring-primary" : "bg-primary text-primary-foreground ring-primary hover:bg-primary/90"
                }`}
              >
                {visible ? <Maths texte={c.texte} /> : <span className="font-display text-3xl opacity-70" aria-hidden="true">?</span>}
              </button>
            </li>
          );
        })}
      </ul>

      {termine && (
        <div className="mt-6 rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200" role="status">
          <div className="mb-2 flex justify-center gap-1" aria-label={`${nbEtoiles} étoile${nbEtoiles > 1 ? "s" : ""} sur 3`}>
            {[1, 2, 3].map((i) => <Star key={i} className={`h-9 w-9 ${i <= nbEtoiles ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} aria-hidden="true" />)}
          </div>
          <p className="font-display text-2xl text-foreground">{coups} coups {record && "· nouveau record !"}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button onClick={onNouvelle}>Nouvelle partie</Button>
            <Button variant="ghost" onClick={onQuitter}>Retour à l'Espace Game</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryJeu;
