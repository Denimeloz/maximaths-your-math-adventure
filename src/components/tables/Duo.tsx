// Les jeux à deux sur le même appareil posé entre les joueurs : la moitié du haut est retournée.
// - « face » : Face-à-face, les mêmes calculs dans un autre ordre, justesse et vitesse ;
// - « ruses » : Coups malins, trois réussites de suite permettent de gêner l'adversaire ;
// - « pirogues » : réponse à choisir, chaque réussite fait avancer sa pirogue vers le village.
// Ces parties ne sont pas gardées dans le compte : deux personnes jouent.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Wand2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { melanger, points, propositions, tirer, type Fait } from "@/lib/tables/moteur";
import { cn } from "@/lib/utils";
import { Cadre, Choix, Pave } from "./Commun";

export type ModeDuo = "face" | "ruses" | "pirogues";

const ARRIVEE = 10;
const NOMS = ["Bleu", "Orange"];

type Ruse = "melange" | "brouillard" | "trou";
const RUSES: Record<Ruse, string> = {
  melange: "Clavier mélangé !",
  brouillard: "Brouillard : retiens vite le calcul !",
  trou: "Calcul à trou !",
};

interface Joueur {
  calculs: Fait[];
  index: number;
  score: number;
  serie: number;
  ruse?: Ruse;
  prochaine?: Ruse;
  /** Dernière réponse, affichée un instant avant la suite. */
  retour?: boolean;
  erreurs: Fait[];
}

const fin = (j: Joueur) => j.index >= j.calculs.length;

const Moitie = ({ joueur, numero, mode, rusable, onReponse, onRuse }: {
  joueur: Joueur;
  numero: number;
  mode: ModeDuo;
  /** L'adversaire joue encore : une ruse peut le gêner. */
  rusable: boolean;
  onReponse: (juste: boolean, secondes: number) => void;
  onRuse: () => void;
}) => {
  const [valeur, setValeur] = useState("");
  const [cache, setCache] = useState(false);
  const [ordre, setOrdre] = useState<number[]>();
  const [choix, setChoix] = useState<number[]>([]);
  const debut = useRef(Date.now());
  const f = joueur.calculs[joueur.index];
  const trou = joueur.ruse === "trou";

  // à chaque nouveau calcul
  useEffect(() => {
    if (!f) return;
    debut.current = Date.now();
    setValeur("");
    setCache(false);
    setOrdre(joueur.ruse === "melange" ? melanger([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) : undefined);
    if (mode === "pirogues") setChoix(propositions(f));
    if (joueur.ruse !== "brouillard") return;
    const id = window.setTimeout(() => setCache(true), 2000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joueur.index, joueur.calculs]);

  const repondre = (n: number) => {
    if (joueur.retour !== undefined || !f) return;
    onReponse(n === (trou ? f.b : f.a * f.b), (Date.now() - debut.current) / 1000);
  };

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-y-auto p-3", numero === 0 ? "bg-primary/10" : "bg-rainbow-orange/10")}>
      <div className="flex items-center justify-between gap-2 text-sm font-semibold">
        <span>{NOMS[numero]} · <span className="tabular-nums">{mode === "pirogues" ? `${joueur.score} / ${ARRIVEE}` : `${joueur.score} points`}</span></span>
        {mode === "ruses" && joueur.serie >= 3 && rusable && !fin(joueur) && (
          <button type="button" onClick={onRuse}
            className="inline-flex animate-pulse items-center gap-1.5 rounded-full bg-rainbow-purple px-3 py-1.5 text-white">
            <Wand2 className="h-4 w-4" aria-hidden="true" /> Lancer une ruse
          </button>
        )}
        {mode !== "pirogues" && !fin(joueur) && <span className="tabular-nums text-muted-foreground">{joueur.index + 1} / {joueur.calculs.length}</span>}
      </div>
      {!f ? (
        <p className="flex-1 content-center text-center font-display text-2xl">Terminé ! Attends l'autre joueur.</p>
      ) : (
        <>
          <div className="text-center">
            {joueur.ruse && <p className="text-xs font-bold text-rainbow-purple">{RUSES[joueur.ruse]}</p>}
            <p className={cn("font-display text-4xl font-bold tabular-nums",
              joueur.retour === true ? "text-green-700" : joueur.retour === false ? "text-destructive" : "text-foreground")}>
              {joueur.retour !== undefined ? `${f.a} × ${f.b} = ${f.a * f.b}`
                : cache ? `? = ${valeur}`
                : trou ? `${f.a} × ${valeur || "?"} = ${f.a * f.b}`
                : `${f.a} × ${f.b} = ${valeur || "?"}`}
            </p>
          </div>
          {mode === "pirogues" ? (
            <div className="grid grid-cols-2 gap-2">
              {choix.map((n) => (
                <button key={n} type="button" disabled={joueur.retour !== undefined} onClick={() => repondre(n)}
                  className="h-14 rounded-2xl border-2 border-border bg-card font-display text-2xl font-bold tabular-nums active:scale-95 disabled:opacity-40">
                  {n}
                </button>
              ))}
            </div>
          ) : (
            <Pave compact valeur={valeur} onValeur={setValeur} ordre={ordre} desactive={joueur.retour !== undefined}
              onValider={() => repondre(Number(valeur))} />
          )}
        </>
      )}
    </div>
  );
};

const Pirogue = ({ couleur }: { couleur: string }) => (
  <svg viewBox="0 0 48 28" className={cn("h-7 w-12", couleur)} aria-hidden="true">
    <circle cx="20" cy="7" r="4.5" fill="currentColor" />
    <path d="M20 11 L19 19 M20 13 L31 17" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M28 8 L37 26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M2 17 Q24 30 46 17 Q36 27 24 27 Q12 27 2 17 Z" fill="currentColor" />
  </svg>
);

const Riviere = ({ scores }: { scores: number[] }) => (
  <div className="relative shrink-0 bg-sky-200 py-1">
    {scores.map((s, i) => (
      <div key={i} className="relative mr-14 h-8 border-b border-dashed border-sky-400 last:border-0">
        <div className="absolute bottom-0 transition-all duration-500" style={{ left: `calc(${(100 * s) / ARRIVEE}% - ${(48 * s) / ARRIVEE}px)` }}>
          <Pirogue couleur={i === 0 ? "text-primary" : "text-orange-600"} />
        </div>
      </div>
    ))}
    {/* le village, au bout de la rivière */}
    <svg viewBox="0 0 48 64" className="absolute right-1 top-1 h-16 w-12" aria-hidden="true">
      <rect width="48" height="64" rx="6" fill="#86c06c" />
      {[[14, 16], [30, 36], [14, 50]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x - 7} y={y} width="14" height="9" fill="#c8966a" />
          <path d={`M${x - 10} ${y + 1} L${x} ${y - 9} L${x + 10} ${y + 1} Z`} fill="#8a5a2b" />
        </g>
      ))}
    </svg>
  </div>
);

const Duo = ({ tables, mode, choix }: { tables: number[]; mode: ModeDuo; choix: ReactNode }) => {
  const [nombre, setNombre] = useState(10);
  const [joueurs, setJoueurs] = useState<Joueur[]>();
  const attentes = useRef<number[]>([]);
  const arreter = () => attentes.current.forEach((id) => window.clearTimeout(id));
  useEffect(() => arreter, []);

  const commencer = () => {
    arreter();
    // aux pirogues, la partie s'arrête au village : la série est longue
    const calculs = tirer(tables, mode === "pirogues" ? 60 : nombre, {});
    setJoueurs([0, 1].map(() => ({ calculs: melanger(calculs), index: 0, score: 0, serie: 0, erreurs: [] })));
  };

  const changer = (n: number, f: (j: Joueur) => Joueur) => setJoueurs((js) => js?.map((j, i) => (i === n ? f(j) : j)));

  const repondre = (n: number, juste: boolean, secondes: number) => {
    changer(n, (j) => ({
      ...j,
      retour: juste,
      score: j.score + (mode === "pirogues" ? (juste ? 1 : 0) : points(juste, secondes)),
      serie: juste ? j.serie + 1 : 0,
      erreurs: juste ? j.erreurs : [...j.erreurs, j.calculs[j.index]],
    }));
    // aux pirogues, une erreur bloque un moment : répondre au hasard ne paie pas
    const pause = juste ? 500 : mode === "pirogues" ? 2000 : 1300;
    attentes.current.push(
      window.setTimeout(() => changer(n, (j) => ({ ...j, retour: undefined, index: j.index + 1, ruse: j.prochaine, prochaine: undefined })), pause),
    );
  };

  const ruser = (n: number) => {
    const ruses = Object.keys(RUSES) as Ruse[];
    const ruse = ruses[Math.floor(Math.random() * ruses.length)];
    changer(n, (j) => ({ ...j, serie: 0 }));
    changer(1 - n, (j) => ({ ...j, prochaine: ruse }));
  };

  const fini = !!joueurs && (mode === "pirogues" ? joueurs.some((j) => j.score >= ARRIVEE) || joueurs.every(fin) : joueurs.every(fin));

  if (!joueurs) {
    return (
      <Cadre>
        {choix}
        <p className="text-sm text-muted-foreground">Posez l'appareil à plat entre vous deux : chacun joue de son côté.</p>
        {mode !== "pirogues" && (
          <Choix titre="Nombre de calculs" valeur={nombre} onChange={setNombre}
            options={[10, 15, 20].map((n) => ({ valeur: n, label: String(n) }))} />
        )}
        <Button size="lg" className="w-full" onClick={commencer} disabled={!tables.length}>
          {tables.length ? "Commencer" : "Choisis au moins une table"}
        </Button>
      </Cadre>
    );
  }

  const [a, b] = joueurs;
  const gagnant = a.score === b.score ? null : a.score > b.score ? 0 : 1;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex flex-col bg-background" role="dialog" aria-modal="true" aria-label="Partie à deux">
      {fini ? (
        <div className="flex flex-1 flex-col items-center gap-4 overflow-y-auto p-6 text-center">
          <p className="mt-6 font-display text-4xl text-rainbow-purple">
            {gagnant === null ? "Égalité !" : `${NOMS[gagnant]} gagne !`}
          </p>
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            {joueurs.map((j, i) => (
              <div key={i} className="rounded-2xl border-2 border-border bg-card p-3">
                <p className="font-semibold">{NOMS[i]}</p>
                <p className="font-display text-3xl tabular-nums">{j.score}</p>
                {j.erreurs.length ? (
                  <ul className="mt-2 space-y-0.5 text-sm tabular-nums text-muted-foreground">
                    {j.erreurs.map((e, k) => <li key={k}>{e.a} × {e.b} = {e.a * e.b}</li>)}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">Sans faute</p>
                )}
              </div>
            ))}
          </div>
          <div className="flex w-full max-w-md gap-2">
            <Button size="lg" className="flex-1" onClick={commencer}>Revanche</Button>
            <Button size="lg" variant="outline" className="flex-1" onClick={() => setJoueurs(undefined)}>Quitter</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex min-h-0 flex-1 rotate-180 flex-col">
            <Moitie joueur={b} numero={1} mode={mode} rusable={a.index < a.calculs.length - 1} onReponse={(j, s) => repondre(1, j, s)} onRuse={() => ruser(1)} />
          </div>
          <div className="relative shrink-0 border-y-2 border-border">
            {mode === "pirogues" && <Riviere scores={[a.score, b.score]} />}
            <button type="button" aria-label="Quitter la partie" onClick={() => { arreter(); setJoueurs(undefined); }}
              className={cn("flex items-center justify-center rounded-full border-2 border-border bg-card shadow",
                mode === "pirogues" ? "absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2" : "mx-auto my-1 h-8 w-8")}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            <Moitie joueur={a} numero={0} mode={mode} rusable={b.index < b.calculs.length - 1} onReponse={(j, s) => repondre(0, j, s)} onRuse={() => ruser(0)} />
          </div>
        </>
      )}
    </div>,
    document.body,
  );
};

export default Duo;
