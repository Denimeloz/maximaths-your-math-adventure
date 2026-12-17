// Le Labyrinthe : aller du départ à l'arrivée en ne passant que par les multiples de la table, case après case.
import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { etoiles, duree, labyrinthe, tirer, voisines, type Labyrinthe as Laby, type Progres, type Reponse } from "@/lib/tables/moteur";
import { jouer, vibrer } from "@/lib/sons";
import { cn } from "@/lib/utils";
import { BoutonJouer, Cadre, Choix, RELIEF } from "./Commun";
import { FinDePartie } from "./Fete";

interface Props {
  tables: number[];
  progres: Progres;
  garder: (r: Reponse[]) => void;
  /** Le choix des tables, affiché avec les réglages. */
  choix: ReactNode;
}

const Labyrinthe = ({ tables, progres, garder, choix }: Props) => {
  const [cote, setCote] = useState(5);
  const [laby, setLaby] = useState<Laby | null>(null);
  const [route, setRoute] = useState<number[]>([0]);
  const [raté, setRaté] = useState<number>();
  const [erreurs, setErreurs] = useState(0);
  const [temps, setTemps] = useState(0);
  const fini = !!laby && route[route.length - 1] === laby.cote * laby.cote - 1;

  useEffect(() => {
    if (!laby || fini) return;
    const id = window.setInterval(() => setTemps((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [laby, fini]);

  const commencer = () => {
    const table = tirer(tables, 1, progres)[0].a;
    setLaby(labyrinthe(table, cote, progres));
    setRoute([0]);
    setRaté(undefined);
    setErreurs(0);
    setTemps(0);
    window.scrollTo({ top: 0 });
  };

  const toucher = (i: number) => {
    if (!laby || fini || raté !== undefined) return;
    const dernier = route[route.length - 1];
    if (i === dernier) {
      // on recule d'une case
      if (route.length > 1) { setRoute(route.slice(0, -1)); jouer("touche"); }
      return;
    }
    if (route.includes(i) || !voisines(dernier, i, laby.cote)) return;
    const c = laby.cases[i];
    if (c.n % laby.table === 0) {
      setRoute([...route, i]);
      garder([{ ...c.fait, juste: true }]);
      jouer("juste");
      vibrer(30);
    } else {
      setErreurs((e) => e + 1);
      setRaté(i);
      garder([{ ...c.fait, juste: false }]);
      jouer("faux");
      vibrer(150);
      window.setTimeout(() => setRaté(undefined), 700);
    }
  };

  if (!laby || fini) {
    const pas = laby ? laby.cote * 2 - 2 : 0;
    return (
      <Cadre className="text-center">
        {fini && laby && (
          <FinDePartie etoiles={etoiles(Math.max(0, pas - erreurs), pas)} titre="Sortie trouvée !">
            <p className="text-muted-foreground">
              Les multiples de {laby.table}, en {duree(temps)}, avec {erreurs ? `${erreurs} erreur${erreurs > 1 ? "s" : ""}` : "aucune erreur"}.
            </p>
          </FinDePartie>
        )}
        {choix}
        <Choix titre="Taille du labyrinthe" valeur={cote} onChange={setCote}
          options={[{ valeur: 4, label: "4 × 4" }, { valeur: 5, label: "5 × 5" }, { valeur: 6, label: "6 × 6" }]} />
        <p className="text-sm text-muted-foreground">Une table des tables que tu as cochées est tirée au sort à chaque labyrinthe.</p>
        <BoutonJouer onClick={commencer} disabled={!tables.length} className="disabled:opacity-50">
          {!tables.length ? "Choisis au moins une table" : fini ? "Un autre labyrinthe" : "Commencer"}
        </BoutonJouer>
      </Cadre>
    );
  }

  const dernier = route[route.length - 1];
  return (
    <Cadre className="px-3">
      <div className="flex items-center justify-between gap-3">
        <div className="rounded-2xl border-b-4 border-purple-900 bg-purple-700 px-4 py-2 text-white" aria-live="polite">
          <span className="block text-xs font-bold">Ne passe que par les multiples de</span>
          <span className="block text-center font-display text-4xl font-bold tabular-nums text-amber-300">{laby.table}</span>
        </div>
        <p className="text-right text-sm font-bold tabular-nums text-muted-foreground">
          {duree(temps)}<br />{erreurs} erreur{erreurs > 1 ? "s" : ""}
        </p>
      </div>
      <p className="text-center text-sm text-muted-foreground">Touche une case voisine pour avancer. Touche ta dernière case pour reculer.</p>
      <div className="grid gap-1.5 rounded-3xl bg-gradient-to-b from-purple-900 to-indigo-950 p-3" style={{ gridTemplateColumns: `repeat(${laby.cote}, minmax(0, 1fr))` }}>
        {laby.cases.map((c, i) => {
          const dedans = route.includes(i);
          const accessible = !dedans && voisines(dernier, i, laby.cote);
          return (
            <motion.button key={i} type="button" onClick={() => toucher(i)}
              aria-label={`${c.n}${i === 0 ? ", départ" : i === laby.cases.length - 1 ? ", arrivée" : ""}${dedans ? ", dans ton chemin" : ""}`}
              animate={raté === i ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
              className={cn(RELIEF, "relative flex aspect-square items-center justify-center rounded-xl font-display text-xl font-bold tabular-nums sm:text-2xl",
                raté === i ? "border-red-800 bg-red-500 text-white"
                  : i === dernier ? "border-amber-600 bg-amber-300 text-indigo-950 ring-4 ring-amber-200"
                  : dedans ? "border-indigo-900 bg-indigo-500 text-white"
                  : accessible ? "border-slate-400 bg-white text-indigo-950"
                  : "border-slate-500 bg-slate-200 text-slate-700")}>
              {c.n}
              {i === 0 && <span className="absolute left-1 top-0.5 text-[10px] font-bold uppercase leading-none">départ</span>}
              {i === laby.cases.length - 1 && <span className="absolute bottom-0.5 right-1 text-[10px] font-bold uppercase leading-none">arrivée</span>}
            </motion.button>
          );
        })}
      </div>
      <button type="button" className="w-full py-1 text-sm font-bold text-muted-foreground underline" onClick={() => setLaby(null)}>Arrêter</button>
    </Cadre>
  );
};

export default Labyrinthe;
