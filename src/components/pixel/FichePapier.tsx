// MaxiPixel sur papier : la grille dont chaque case porte le numéro du calcul qui la colorie, la légende (nombre = couleur)
// et la liste des calculs. Le corrigé montre l'image coloriée et les résultats. Se voit à l'écran et s'imprime (A4).
import Maths from "@/components/quiz/Maths";
import { COMPETENCES, type Partie } from "@/lib/pixel/generateur";
import { NOMS_COULEURS } from "@/lib/pixel/couleurs";
import { PALETTE } from "@/lib/pixel/motifs";

const moins = (n: number) => String(n).replace("-", "{-}");

const FichePapier = ({ partie, corrige }: { partie: Partie; corrige: boolean }) => {
  const numeros = new Map<string, number>();
  for (const k of partie.calculs) for (const [r, c] of k.cases) numeros.set(`${r},${c}`, k.numero);
  const competence = COMPETENCES.find((c) => c.id === partie.competence);
  const calculs = [...partie.calculs].sort((a, b) => a.numero - b.numero);

  return (
    <article className="mx-auto max-w-[190mm] bg-white p-4 text-black print:max-w-none print:p-0" aria-label={corrige ? "Corrigé à imprimer" : "Fiche élève à imprimer"}>
      <style>{"@media print { @page { size: A4 portrait; margin: 12mm; } body { background: #fff !important; } }"}</style>
      <header className="mb-3 flex items-end justify-between gap-4 border-b-2 border-black pb-2">
        <div>
          <h2 className="font-display text-2xl font-bold">MaxiPixel{corrige ? " · corrigé" : ""}</h2>
          <p className="text-sm">{competence?.nom} · niveau {partie.niveau} · {partie.calculs.length} calculs</p>
        </div>
        {!corrige && <p className="text-sm">Nom : ______________________ &nbsp; Date : ____ / ____</p>}
      </header>

      {!corrige && (
        <p className="mb-3 text-sm">
          Fais chaque calcul. Le résultat te donne une couleur (voir la légende). Colorie toutes les cases qui portent le numéro du calcul : une image apparaît.
        </p>
      )}

      <div className="flex flex-wrap items-start gap-4 print:flex-nowrap">
        <svg viewBox="0 0 16 16" className="w-[120mm] shrink-0 border border-black" shapeRendering="crispEdges" role="img" aria-label="La grille à colorier">
          {partie.motif.lignes.flatMap((ligne, r) =>
            [...ligne].map((lettre, c) => {
              const n = numeros.get(`${r},${c}`);
              return (
                <g key={`${r},${c}`}>
                  <rect x={c} y={r} width={1} height={1} fill={corrige && lettre !== "." ? PALETTE[lettre] : "#fff"} stroke="#555" strokeWidth={0.03} />
                  {n !== undefined && !corrige && <text x={c + 0.5} y={r + 0.68} fontSize={0.45} textAnchor="middle" fill="#000">{n}</text>}
                </g>
              );
            }),
          )}
        </svg>

        <div className="min-w-[45mm] flex-1">
          <h3 className="mb-1 font-bold">Légende</h3>
          <table className="w-full border-collapse text-sm">
            <tbody>
              {partie.legende.map((l) => (
                <tr key={l.couleur} className="border border-black">
                  <td className="w-8 border-r border-black p-1"><span className="block h-5 w-6 border border-black" style={{ background: corrige ? PALETTE[l.couleur] : "#fff" }} /></td>
                  <td className="p-1 text-center font-semibold"><Maths texte={`$${moins(l.valeur)}$`} /></td>
                  <td className="border-l border-black p-1">{NOMS_COULEURS[l.couleur] ?? l.couleur}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {corrige && <p className="mt-2 text-xs">Les résultats sont à lire dans la liste des calculs.</p>}
        </div>
      </div>

      <h3 className="mb-1 mt-4 font-bold">Les calculs</h3>
      <ol className="columns-2 gap-6 text-base print:columns-2" style={{ listStyle: "none" }}>
        {calculs.map((k) => (
          <li key={k.numero} className="mb-1.5 break-inside-avoid">
            <span className="mr-1 inline-block w-6 text-right font-bold">{k.numero}.</span>
            <Maths texte={`$${k.tex}$`} />
            {corrige
              ? <> <Maths texte={`$${k.invite === "donc x =" ? "\\Rightarrow x =" : "="} ${moins(k.valeur)}$`} /> <span className="text-xs">({NOMS_COULEURS[k.couleur]})</span></>
              : <span> {k.invite === "donc x =" ? "donc x =" : "="} ________</span>}
          </li>
        ))}
      </ol>
    </article>
  );
};

export default FichePapier;
