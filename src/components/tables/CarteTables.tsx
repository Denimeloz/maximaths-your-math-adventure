// La carte des tables : une case par calcul, colorée selon ce que la personne en sait, et le résumé par table.
import { FACTEURS, TABLES, cle, parTable, type Progres } from "@/lib/tables/moteur";
import { cn } from "@/lib/utils";

const couleur = (vues: number, reussies: number, serie: number) =>
  !vues ? "bg-muted text-muted-foreground"
    : serie === 0 ? "bg-destructive text-white"
    : serie >= 2 && reussies / vues >= 0.6 ? "bg-green-600 text-white"
    : "bg-amber-300 text-amber-950";

const LEGENDE = [
  ["bg-green-600", "su"],
  ["bg-amber-300", "à confirmer"],
  ["bg-destructive", "raté la dernière fois"],
  ["bg-muted", "pas encore vu"],
];

const Liste = ({ titre, tables, classe }: { titre: string; tables: number[]; classe: string }) =>
  tables.length ? (
    <p className="text-sm">
      <span className={cn("font-bold", classe)}>{titre} : </span>
      {tables.map((t) => `table de ${t}`).join(", ")}
    </p>
  ) : null;

const CarteTables = ({ progres }: { progres: Progres }) => {
  const bilan = parTable(progres);
  const de = (statut: string) => bilan.filter((t) => t.statut === statut).map((t) => t.table);

  return (
    <div className="space-y-3">
      <Liste titre="Points faibles" tables={de("faible")} classe="text-destructive" />
      <Liste titre="À consolider" tables={de("moyen")} classe="text-rainbow-orange" />
      <Liste titre="Points forts" tables={de("fort")} classe="text-green-700" />
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0.5 text-center text-[11px] font-bold tabular-nums">
          <caption className="sr-only">Chaque calcul des tables de 2 à 13, coloré selon la maîtrise</caption>
          <thead>
            <tr>
              <th scope="col" className="w-7">×</th>
              {FACTEURS.map((b) => <th key={b} scope="col">{b}</th>)}
            </tr>
          </thead>
          <tbody>
            {TABLES.map((a) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                {FACTEURS.map((b) => {
                  const s = progres[cle(a, b)];
                  return (
                    <td key={b} className={cn("h-6 rounded", couleur(s?.vues ?? 0, s?.reussies ?? 0, s?.serie ?? 0))}
                      title={s ? `${a} × ${b} : ${s.reussies} réussite(s) sur ${s.vues}` : `${a} × ${b} : pas encore vu`}>
                      {a * b}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {LEGENDE.map(([c, l]) => (
          <li key={l} className="flex items-center gap-1.5">
            <span className={cn("h-3 w-3 rounded", c)} aria-hidden="true" /> {l}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CarteTables;
