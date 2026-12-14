// La Récolte : cueillir dans le champ les deux nombres dont le produit donne la commande, jusqu'à tout ramasser.
import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { cible, etoiles, panier, type Fruit, duree, type Progres, type Reponse } from "@/lib/tables/moteur";
import { jouer, vibrer } from "@/lib/tables/sons";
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

type Commande = ReturnType<typeof cible>;

const Recolte = ({ tables, progres, garder, choix }: Props) => {
  const [taille, setTaille] = useState(12);
  const [champ, setChamp] = useState<Fruit[]>([]);
  const [cueillis, setCueillis] = useState<number[]>([]);
  const [choisi, setChoisi] = useState<number>();
  const [commande, setCommande] = useState<Commande>(null);
  const [rates, setRates] = useState<number[]>([]);
  const [erreurs, setErreurs] = useState(0);
  const [temps, setTemps] = useState(0);
  const fini = champ.length > 0 && cueillis.length === champ.length;

  useEffect(() => {
    if (!champ.length || fini) return;
    const id = window.setInterval(() => setTemps((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [champ, fini]);

  const commencer = () => {
    const nouveau = panier(tables, taille, progres);
    setChamp(nouveau);
    setCueillis([]);
    setChoisi(undefined);
    setRates([]);
    setErreurs(0);
    setTemps(0);
    setCommande(cible(nouveau, tables));
    window.scrollTo({ top: 0 });
  };

  const toucher = (fruit: Fruit) => {
    if (!commande || rates.length) return;
    if (choisi === undefined) {
      jouer("touche");
      return setChoisi(fruit.id);
    }
    if (choisi === fruit.id) return setChoisi(undefined);
    const premier = champ[choisi];
    if (premier.n * fruit.n === commande.valeur) {
      const restent = [...cueillis, premier.id, fruit.id];
      setCueillis(restent);
      setChoisi(undefined);
      garder([{ a: premier.n, b: fruit.n, juste: true }]);
      setCommande(cible(champ.filter((f) => !restent.includes(f.id)), tables));
      jouer("juste");
      vibrer(30);
    } else {
      jouer("faux");
      vibrer(150);
      setErreurs((e) => e + 1);
      setRates([premier.id, fruit.id]);
      garder([{ a: commande.paire[0], b: commande.paire[1], juste: false }]);
      window.setTimeout(() => { setRates([]); setChoisi(undefined); }, 700);
    }
  };

  if (!champ.length || fini) {
    return (
      <Cadre className="text-center">
        {fini && (
          <FinDePartie etoiles={etoiles(taille - Math.min(erreurs, taille), taille)} titre="Champ récolté !">
            <p className="text-muted-foreground">
              En {duree(temps)}, avec {erreurs ? `${erreurs} erreur${erreurs > 1 ? "s" : ""}` : "aucune erreur"}.
            </p>
          </FinDePartie>
        )}
        {choix}
        <Choix titre="Taille du champ" valeur={taille} onChange={setTaille}
          options={[{ valeur: 8, label: "16 nombres" }, { valeur: 12, label: "24 nombres" }, { valeur: 18, label: "36 nombres" }]} />
        <BoutonJouer onClick={commencer} disabled={!tables.length} className="disabled:opacity-50">
          {!tables.length ? "Choisis au moins une table" : fini ? "Recommencer" : "Commencer"}
        </BoutonJouer>
      </Cadre>
    );
  }

  return (
    <Cadre className="px-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 rounded-2xl border-b-4 border-amber-900 bg-amber-700 px-4 py-2 text-white" aria-live="polite">
          <span className="text-sm font-bold leading-tight">La<br />commande</span>
          <motion.span key={commande?.valeur} initial={{ scale: 0.3, rotate: -15 }} animate={{ scale: 1, rotate: 0 }}
            className="min-w-20 rounded-xl bg-amber-50 px-3 text-center font-display text-4xl font-bold tabular-nums text-amber-900">
            {commande?.valeur}
          </motion.span>
        </div>
        <p className="text-right text-sm font-bold tabular-nums text-muted-foreground">
          {duree(temps)}<br />{erreurs} erreur{erreurs > 1 ? "s" : ""}
        </p>
      </div>
      <p className="text-center text-sm text-muted-foreground">Cueille les deux fruits dont le produit donne la commande.</p>
      <div className={cn("grid gap-2 rounded-3xl bg-gradient-to-b from-emerald-600 to-emerald-800 p-3", taille === 18 ? "grid-cols-6" : "grid-cols-4 sm:grid-cols-6")}>
        {champ.map((f) => (
          <motion.button key={f.id} type="button" onClick={() => toucher(f)} disabled={cueillis.includes(f.id)}
            aria-pressed={choisi === f.id}
            initial={{ scale: 0 }}
            animate={cueillis.includes(f.id) ? { scale: 0, rotate: 180, y: -30 } : rates.includes(f.id) ? { x: [-6, 6, -4, 4, 0], scale: 1 } : { scale: choisi === f.id ? 1.12 : 1, x: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className={cn(RELIEF, "relative rounded-[45%] font-display text-2xl font-bold tabular-nums", taille === 18 ? "aspect-square" : "h-14 sm:aspect-square sm:h-auto",
              rates.includes(f.id) ? "border-red-800 bg-red-500 text-white"
                : choisi === f.id ? "border-indigo-900 bg-indigo-600 text-white"
                : "border-orange-600 bg-gradient-to-br from-amber-200 to-orange-400 text-orange-950")}>
            {/* la petite feuille */}
            <span className="absolute -top-1.5 right-[22%] h-2.5 w-4 -rotate-12 rounded-[100%_0_100%_0] bg-lime-400" aria-hidden="true" />
            {f.n}
          </motion.button>
        ))}
      </div>
      <button type="button" className="w-full py-1 text-sm font-bold text-muted-foreground underline" onClick={() => setChamp([])}>Arrêter</button>
    </Cadre>
  );
};

export default Recolte;
