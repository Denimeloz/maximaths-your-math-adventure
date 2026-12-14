// La Chaîne : le résultat du calcul désigne la carte suivante ; on accroche les maillons un à un.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chaine, melanger, duree, type Progres, type Reponse } from "@/lib/tables/moteur";
import { cn } from "@/lib/utils";
import { Cadre, Choix } from "./Commun";

interface Props {
  tables: number[];
  progres: Progres;
  garder: (r: Reponse[]) => void;
  /** Le choix des tables, affiché avec les réglages. */
  choix: ReactNode;
}

const Chaine = ({ tables, progres, garder, choix }: Props) => {
  const [longueur, setLongueur] = useState(8);
  const [partie, setPartie] = useState<ReturnType<typeof chaine>>();
  const [accroches, setAccroches] = useState(0);
  const [rate, setRate] = useState<number>();
  const [erreurs, setErreurs] = useState(0);
  const [temps, setTemps] = useState(0);
  const fini = !!partie && accroches === partie.cartes.length;
  const ordre = useMemo(() => (partie ? melanger(partie.cartes) : []), [partie]);
  const courant = partie && !fini ? (accroches === 0 ? partie.depart : partie.cartes[accroches - 1].calcul) : null;

  useEffect(() => {
    if (!partie || fini) return;
    const id = window.setInterval(() => setTemps((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [partie, fini]);

  const commencer = () => {
    setPartie(chaine(tables, longueur, progres));
    setAccroches(0);
    setErreurs(0);
    setTemps(0);
    setRate(undefined);
    window.scrollTo({ top: 0 });
  };

  const accrocher = (nombre: number) => {
    if (!courant) return;
    const juste = nombre === courant.a * courant.b;
    garder([{ ...courant, juste }]);
    if (juste) {
      setAccroches((n) => n + 1);
      setRate(undefined);
    } else {
      setErreurs((e) => e + 1);
      setRate(nombre);
    }
  };

  if (!partie || fini) {
    return (
      <Cadre className="text-center">
        {fini && (
          <>
            <p className="font-display text-4xl text-rainbow-purple">Chaîne complète !</p>
            <p className="text-muted-foreground">
              En {duree(temps)}, avec {erreurs ? `${erreurs} erreur${erreurs > 1 ? "s" : ""}` : "aucune erreur"}.
            </p>
          </>
        )}
        {choix}
        <Choix titre="Longueur de la chaîne" valeur={longueur} onChange={setLongueur}
          options={[8, 12, 16].map((n) => ({ valeur: n, label: `${n} maillons` }))} />
        <Button size="lg" className="w-full" onClick={commencer} disabled={!tables.length}>
          {!tables.length ? "Choisis au moins une table" : fini ? "Recommencer" : "Commencer"}
        </Button>
      </Cadre>
    );
  }

  return (
    <Cadre>
      <p className="flex justify-between gap-3 text-sm font-semibold tabular-nums text-muted-foreground">
        <span>{accroches} / {partie.cartes.length} maillons</span>
        <span>{duree(temps)} · {erreurs} erreur{erreurs > 1 ? "s" : ""}</span>
      </p>
      <ol className="flex flex-wrap items-center gap-1.5">
        {[partie.depart, ...partie.cartes.slice(0, accroches).map((c) => c.calcul)].slice(0, accroches).map((f, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold tabular-nums">{f!.a} × {f!.b} = {f!.a * f!.b}</span>
            <Link2 className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          </li>
        ))}
      </ol>
      <p className="text-center font-display text-5xl font-bold tabular-nums text-foreground" aria-live="polite">
        {courant!.a} × {courant!.b}
      </p>
      <p className="text-center text-sm text-muted-foreground">Accroche la carte qui porte le résultat.</p>
      <div className="grid grid-cols-4 gap-1.5">
        {ordre.map((c) => {
          const posee = partie.cartes.indexOf(c) < accroches;
          return (
            <button key={c.nombre} type="button" disabled={posee} onClick={() => accrocher(c.nombre)}
              className={cn("rounded-2xl border-2 px-1 py-3 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring",
                posee ? "border-transparent opacity-0" : rate === c.nombre ? "border-destructive bg-destructive/10" : "border-border bg-card hover:border-primary/60")}>
              <span className="block font-display text-2xl font-bold tabular-nums">{c.nombre}</span>
              <span className="block text-xs font-semibold tabular-nums text-muted-foreground">
                {c.calcul ? `puis ${c.calcul.a} × ${c.calcul.b}` : "arrivée"}
              </span>
            </button>
          );
        })}
      </div>
      <Button variant="ghost" className="w-full" onClick={() => setPartie(undefined)}>Arrêter</Button>
    </Cadre>
  );
};

export default Chaine;
