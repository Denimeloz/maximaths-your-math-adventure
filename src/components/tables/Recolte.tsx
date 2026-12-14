// La Récolte : cueillir dans le champ les deux nombres dont le produit donne la commande, jusqu'à tout ramasser.
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cible, panier, type Fruit, duree, type Progres, type Reponse } from "@/lib/tables/moteur";
import { cn } from "@/lib/utils";
import { Cadre, Choix } from "./Commun";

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
    if (choisi === undefined) return setChoisi(fruit.id);
    if (choisi === fruit.id) return setChoisi(undefined);
    const premier = champ[choisi];
    if (premier.n * fruit.n === commande.valeur) {
      const restent = [...cueillis, premier.id, fruit.id];
      setCueillis(restent);
      setChoisi(undefined);
      garder([{ a: premier.n, b: fruit.n, juste: true }]);
      setCommande(cible(champ.filter((f) => !restent.includes(f.id)), tables));
    } else {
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
          <>
            <p className="font-display text-4xl text-rainbow-purple">Champ récolté !</p>
            <p className="text-muted-foreground">
              En {duree(temps)}, avec {erreurs ? `${erreurs} erreur${erreurs > 1 ? "s" : ""}` : "aucune erreur"}.
            </p>
          </>
        )}
        {choix}
        <Choix titre="Taille du champ" valeur={taille} onChange={setTaille}
          options={[{ valeur: 8, label: "16 nombres" }, { valeur: 12, label: "24 nombres" }, { valeur: 18, label: "36 nombres" }]} />
        <Button size="lg" className="w-full" onClick={commencer} disabled={!tables.length}>
          {!tables.length ? "Choisis au moins une table" : fini ? "Recommencer" : "Commencer"}
        </Button>
      </Cadre>
    );
  }

  return (
    <Cadre>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">La commande</p>
          <p className="font-display text-5xl font-bold tabular-nums text-rainbow-purple" aria-live="polite">{commande?.valeur}</p>
        </div>
        <p className="text-right text-sm font-semibold tabular-nums text-muted-foreground">
          {duree(temps)}<br />{erreurs} erreur{erreurs > 1 ? "s" : ""}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">Touche les deux nombres dont le produit donne la commande.</p>
      <div className={cn("grid gap-1.5", taille === 18 ? "grid-cols-6" : "grid-cols-4 sm:grid-cols-6")}>
        {champ.map((f) => (
          <button key={f.id} type="button" onClick={() => toucher(f)} disabled={cueillis.includes(f.id)}
            aria-pressed={choisi === f.id}
            className={cn("aspect-square rounded-2xl border-2 font-display text-2xl font-bold tabular-nums outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring",
              cueillis.includes(f.id) ? "scale-75 border-transparent opacity-0"
                : rates.includes(f.id) ? "border-destructive bg-destructive/10 text-destructive"
                : choisi === f.id ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-primary/60")}>
            {f.n}
          </button>
        ))}
      </div>
      <Button variant="ghost" className="w-full" onClick={() => setChamp([])}>Arrêter</Button>
    </Cadre>
  );
};

export default Recolte;
