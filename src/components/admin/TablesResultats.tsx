import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Grid3x3 } from "lucide-react";
import CarteTables from "@/components/tables/CarteTables";
import { Input } from "@/components/ui/input";
import { levelLabel } from "@/lib/levels";
import { lireTablesDesEleves, progresDeLaClasse, type EleveTables } from "@/lib/tables/classe";
import { parTable } from "@/lib/tables/moteur";
import { cn } from "@/lib/utils";

/** Administration : Maxi Tables, ce que chaque élève connecté sait de ses tables. */
export const TablesResultats = () => {
  const [eleves, setEleves] = useState<EleveTables[] | null>(null);
  const [echec, setEchec] = useState("");

  useEffect(() => {
    lireTablesDesEleves().then(setEleves).catch((e) => setEchec(e.message));
  }, []);

  if (echec) return <p className="text-destructive">Maxi Tables indisponible : {echec}</p>;
  if (!eleves) return <p className="text-muted-foreground">Chargement...</p>;
  return <TablesResultatsVue eleves={eleves} />;
};

export const TablesResultatsVue = ({ eleves }: { eleves: EleveTables[] }) => {
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");

  // les tables que tout le monde retient le moins bien, d'après tous les élèves ensemble
  const aTravailler = useMemo(() => {
    if (!eleves.length) return [];
    return parTable(progresDeLaClasse(eleves))
      .filter((t) => t.vues >= 10)
      .sort((a, b) => a.taux - b.taux)
      .slice(0, 3);
  }, [eleves]);

  const visibles = eleves.filter((e) => e.nom.toLowerCase().includes(recherche.trim().toLowerCase()));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-display text-foreground">
          <Grid3x3 className="h-6 w-6 text-primary" aria-hidden="true" />
          Maxi Tables
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Les tables de multiplication des élèves connectés. Seuls les calculs faits avec un compte (hors administrateurs) apparaissent ici : un joueur sans compte garde son suivi sur son appareil.
        </p>
      </div>

      {!eleves.length ? (
        <p className="rounded-xl border-2 border-dashed border-border p-6 text-muted-foreground">Aucun élève connecté n'a encore joué aux tables.</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border-2 border-border bg-card p-4">
              <p className="text-3xl font-bold tabular-nums">{eleves.length}</p>
              <p className="text-sm text-muted-foreground">élève{eleves.length > 1 ? "s" : ""} qui joue{eleves.length > 1 ? "nt" : ""}</p>
            </div>
            <div className="rounded-xl border-2 border-border bg-card p-4">
              <p className="text-3xl font-bold tabular-nums">{Math.round(eleves.reduce((n, e) => n + e.sues, 0) / eleves.length)} / 12</p>
              <p className="text-sm text-muted-foreground">tables sues en moyenne</p>
            </div>
            <div className="rounded-xl border-2 border-border bg-card p-4">
              <p className="text-base font-semibold">
                {aTravailler.length ? aTravailler.map((t) => `×${t.table}`).join(", ") : "Pas assez de calculs"}
              </p>
              <p className="text-sm text-muted-foreground">tables que les élèves retiennent le moins bien</p>
            </div>
          </div>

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
                      {e.classes.map((c) => levelLabel(c)).join(", ") || "Classe non précisée"} · dernière partie le {new Date(e.dernier).toLocaleDateString("fr-FR")}
                    </span>
                  </span>
                  <span className="text-sm tabular-nums">{e.essayes} / 108 calculs essayés</span>
                  <span className="text-sm font-semibold tabular-nums">{e.sues} / 12 tables sues</span>
                  <ChevronDown className={cn("h-4 w-4 transition-transform", ouvert === e.user_id && "rotate-180")} />
                </button>
                {ouvert === e.user_id && (
                  <div className="border-t border-border p-3">
                    <CarteTables progres={e.progres} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          {!visibles.length && <p className="text-muted-foreground">Aucun nom ne correspond.</p>}
        </>
      )}
    </div>
  );
};

export default TablesResultats;
