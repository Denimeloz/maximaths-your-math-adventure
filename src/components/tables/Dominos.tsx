// La Chaîne : des dominos « résultat | calcul » à poser en boucle, puis à vérifier.
// Le premier domino est posé ; les autres sont au milieu de la table, à glisser ou à toucher.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { motion } from "motion/react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { anneau, boucle, duree, jointuresFausses, melanger, type Domino, type Place, type Progres, type Reponse } from "@/lib/tables/moteur";
import { jouer, vibrer } from "@/lib/tables/sons";
import { cn } from "@/lib/utils";
import { BoutonJouer, Cadre, Choix } from "./Commun";
import { FinDePartie } from "./Fete";

interface Props {
  tables: number[];
  progres: Progres;
  garder: (r: Reponse[]) => void;
  /** Le choix des tables, affiché avec les réglages. */
  choix: ReactNode;
}

const TOURNE = { droite: 0, bas: 90, gauche: 180, haut: 270 };

/** Les deux moitiés d'un domino ; `u` est le côté d'une moitié. Le texte reste droit dans tous les sens. */
const Tuile = ({ d, u, vers, faux }: { d: Domino; u: number; vers: Place["vers"]; faux?: { valeur: boolean; calcul: boolean } }) => (
  <span
    className={cn("flex overflow-hidden rounded-lg border-2 border-indigo-950 bg-white font-display font-bold tabular-nums text-indigo-950 shadow-md",
      vers === "droite" ? "flex-row" : vers === "gauche" ? "flex-row-reverse" : vers === "bas" ? "flex-col" : "flex-col-reverse")}
    style={vers === "droite" || vers === "gauche" ? { width: 2 * u, height: u } : { width: u, height: 2 * u }}>
    <span className={cn("flex flex-1 items-center justify-center", faux?.valeur ? "bg-red-500 text-white" : "bg-amber-300")}
      style={{ fontSize: u * 0.4 }}>
      {d.valeur}
    </span>
    <span className={cn("flex flex-1 items-center justify-center", faux?.calcul && "bg-red-500 text-white")} style={{ fontSize: u * 0.29 }}>
      {d.a}×{d.b}
    </span>
  </span>
);

const Glissable = ({ id, onClick, children, fixe, style, label }: {
  id: number;
  onClick?: () => void;
  children: ReactNode;
  fixe?: boolean;
  style?: CSSProperties;
  label: string;
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `d${id}`, disabled: fixe });
  return (
    <button ref={setNodeRef} type="button" {...attributes} {...listeners} onClick={onClick} aria-label={label}
      className={cn("block rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-ring", !fixe && "cursor-grab", isDragging && "opacity-30")}
      style={{ touchAction: fixe ? undefined : "none", ...style }}>
      {children}
    </button>
  );
};

const Emplacement = ({ id, className, style, children }: { id: string; className?: string; style?: CSSProperties; children?: ReactNode }) => {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={cn(className, isOver && "ring-4 ring-amber-400")} style={style}>
      {children}
    </div>
  );
};

/** La taille d'un domino posé au milieu pour que les `n` tiennent dans `largeur` × `hauteur`. */
function tailleReserve(n: number, largeur: number, hauteur: number, maximum: number) {
  let meilleure = 0;
  for (const colonnes of [1, 2, 3, 4]) {
    const lignes = Math.ceil(n / colonnes);
    meilleure = Math.max(meilleure, Math.min((largeur - 6 * (colonnes - 1)) / colonnes, (2 * (hauteur - 6 * (lignes - 1))) / lignes));
  }
  return Math.max(56, Math.min(maximum, meilleure));
}

/** Les annonces des lecteurs d'écran pendant un glissé. */
const ANNONCES = {
  onDragStart: () => "Domino pris.",
  onDragOver: () => undefined,
  onDragEnd: () => "Domino lâché.",
  onDragCancel: () => "Déplacement annulé.",
};

/** Le point où le domino de la place `i` touche le suivant, en demi-dominos. */
function jointure(places: Place[], i: number) {
  const p = places[i];
  const q = places[(i + 1) % places.length];
  const sortie = { droite: [p.x + 2, p.y + 0.5], bas: [p.x + 0.5, p.y + 2], gauche: [p.x, p.y + 0.5], haut: [p.x + 0.5, p.y] }[p.vers];
  const entree = { droite: [q.x, q.y + 0.5], bas: [q.x + 0.5, q.y], gauche: [q.x + 2, q.y + 0.5], haut: [q.x + 0.5, q.y + 2] }[q.vers];
  // dans un coin, c'est le bout du domino vertical qui touche l'autre
  const debout = (v: Place["vers"]) => v === "bas" || v === "haut";
  const [x, y] = debout(q.vers) && !debout(p.vers) ? entree : sortie;
  return { x, y };
}

const Chaine = ({ tables, progres, garder, choix }: Props) => {
  const [longueur, setLongueur] = useState(8);
  const [dominos, setDominos] = useState<Domino[]>([]);
  const [poses, setPoses] = useState<(number | undefined)[]>([]);
  const [reserve, setReserve] = useState<number[]>([]);
  const [faux, setFaux] = useState<number[]>([]);
  const [essais, setEssais] = useState(0);
  const [reussi, setReussi] = useState(false);
  const [temps, setTemps] = useState(0);
  const [tenu, setTenu] = useState<number>();
  const [large, setLarge] = useState(0);
  const table = useRef<HTMLDivElement>(null);
  const capteurs = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const enJeu = dominos.length > 0;

  useEffect(() => {
    if (!enJeu || reussi) return;
    const id = window.setInterval(() => setTemps((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [enJeu, reussi]);

  useLayoutEffect(() => {
    const el = table.current;
    if (!el) return;
    const mesurer = () => setLarge(el.clientWidth);
    mesurer();
    const veilleur = new ResizeObserver(mesurer);
    veilleur.observe(el);
    return () => veilleur.disconnect();
  }, [enJeu]);

  // la boucle entière sous les yeux dès la distribution
  useEffect(() => {
    const haut = table.current?.closest("section")?.getBoundingClientRect().top;
    if (dominos.length && haut !== undefined) window.scrollTo({ top: haut + window.scrollY - 88 });
  }, [dominos]);

  const commencer = () => {
    const nouveaux = boucle(tables, longueur, progres);
    setDominos(nouveaux);
    setPoses([0, ...Array(nouveaux.length - 1).fill(undefined)]);
    setReserve(melanger(nouveaux.map((_, i) => i).slice(1)));
    setFaux([]);
    setEssais(0);
    setTemps(0);
    setReussi(false);
  };

  /** Met le domino `d` à la place `k` (ou le remet au milieu) ; une place occupée échange les deux. */
  const deplacer = (d: number, k: number | undefined) => {
    const depuis = poses.indexOf(d);
    if (reussi || k === 0 || depuis === 0 || (k === undefined && depuis < 0)) return;
    const suite = [...poses];
    const deloge = k === undefined ? undefined : suite[k];
    if (depuis >= 0) suite[depuis] = deloge;
    if (k !== undefined) suite[k] = d;
    setPoses(suite);
    setFaux([]);
    jouer("pose");
    vibrer(20);
  };

  const toucher = (d: number) => {
    if (poses.includes(d)) return deplacer(d, undefined);
    const libre = poses.indexOf(undefined);
    if (libre >= 0) deplacer(d, libre);
  };

  const lacher = ({ active, over }: DragEndEvent) => {
    setTenu(undefined);
    if (!over) return;
    const d = Number(String(active.id).slice(1));
    deplacer(d, over.id === "milieu" ? undefined : Number(String(over.id).slice(1)));
  };

  const complet = enJeu && !poses.includes(undefined);
  const verifier = () => {
    if (!complet || reussi) return;
    const boucleposee = poses.map((i) => dominos[i!]);
    const erreurs = jointuresFausses(boucleposee);
    // seule la première vérification compte pour le suivi
    if (!essais) garder(boucleposee.map((d, i) => ({ a: d.a, b: d.b, juste: !erreurs.includes(i) })));
    setEssais((e) => e + 1);
    setFaux(erreurs);
    if (erreurs.length) {
      jouer("faux");
      vibrer(150);
    } else {
      setReussi(true);
    }
  };

  if (!enJeu) {
    return (
      <Cadre>
        {choix}
        <Choix titre="Longueur de la boucle" valeur={longueur} onChange={setLongueur}
          options={[8, 12, 16].map((n) => ({ valeur: n, label: `${n} dominos` }))} />
        <BoutonJouer onClick={commencer} disabled={!tables.length} className="disabled:opacity-50">
          {tables.length ? "Distribuer les dominos" : "Choisis au moins une table"}
        </BoutonJouer>
      </Cadre>
    );
  }

  const n = dominos.length;
  const { places, largeur, hauteur } = anneau(n);
  // assez petit pour que la boucle tienne aussi dans la hauteur de l'écran
  const u = Math.max(42, Math.min(64, Math.floor(large / largeur) || 48, Math.floor((window.innerHeight - 250) / hauteur)));
  const largeurMilieu = (largeur - 2) * u - 12;
  const hauteurMilieu = (hauteur - 2) * u - 12;
  const enAttente = reserve.filter((d) => !poses.includes(d));
  const uMilieu = tailleReserve(n - 1, largeurMilieu, hauteurMilieu, 2 * u) / 2;
  const nom = (d: Domino) => `Domino ${d.valeur}, puis ${d.a} fois ${d.b}`;

  return (
    <Cadre className="px-3">
      <div className="flex items-center justify-between gap-3 text-sm font-bold tabular-nums text-muted-foreground">
        <span>{poses.filter((p) => p !== undefined).length} / {n} posés</span>
        <span>{duree(temps)}{essais > 0 && ` · ${essais} vérification${essais > 1 ? "s" : ""}`}</span>
      </div>

      {reussi ? (
        <FinDePartie etoiles={essais === 1 ? 3 : essais === 2 ? 2 : 1} titre="Boucle fermée !">
          <p className="text-muted-foreground">
            {n} dominos en {duree(temps)}, {essais === 1 ? "du premier coup" : `en ${essais} vérifications`}.
          </p>
        </FinDePartie>
      ) : (
        <p className="text-center text-sm text-muted-foreground" aria-live="polite">
          {faux.length
            ? `${faux.length} jointure${faux.length > 1 ? "s" : ""} en rouge : le résultat ne suit pas le calcul.`
            : "Après chaque calcul vient le domino qui porte son résultat."}
        </p>
      )}

      <DndContext sensors={capteurs} collisionDetection={pointerWithin}
        accessibility={{ announcements: ANNONCES, screenReaderInstructions: { draggable: "Touche le domino pour le poser ou le reprendre." } }}
        onDragStart={(e) => setTenu(Number(String(e.active.id).slice(1)))} onDragCancel={() => setTenu(undefined)} onDragEnd={lacher}>
        <div ref={table} className="w-full">
          <div className="relative mx-auto" style={{ width: largeur * u, height: hauteur * u }}>
            {/* le milieu de la table : les dominos à poser */}
            {!reussi && (
              <Emplacement id="milieu" style={{ left: u + 4, top: u + 4, width: (largeur - 2) * u - 8, height: (hauteur - 2) * u - 8 }}
                className="absolute flex flex-wrap content-center items-center justify-center gap-1.5 rounded-2xl bg-emerald-800/90 p-0.5">
                {enAttente.map((d, k) => (
                  <motion.span key={d} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1, rotate: ((k * 37) % 7) - 3 }}>
                    <Glissable id={d} onClick={() => toucher(d)} label={nom(dominos[d])}>
                      <Tuile d={dominos[d]} u={uMilieu} vers="droite" />
                    </Glissable>
                  </motion.span>
                ))}
              </Emplacement>
            )}
            {places.map((p, k) => {
              const d = poses[k];
              const couche = p.vers === "droite" || p.vers === "gauche";
              return (
                <Emplacement key={k} id={`s${k}`} className="absolute rounded-lg"
                  style={{ left: p.x * u, top: p.y * u, width: (couche ? 2 : 1) * u, height: (couche ? 1 : 2) * u }}>
                  {d === undefined ? (
                    <span className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-indigo-300 bg-indigo-50/60">
                      <ArrowRight className="h-5 w-5 text-indigo-400" style={{ transform: `rotate(${TOURNE[p.vers]}deg)` }} aria-hidden="true" />
                    </span>
                  ) : (
                    <motion.span key={d} className="block" initial={{ scale: 1.25 }} animate={{ scale: 1 }}>
                      <Glissable id={d} onClick={k ? () => toucher(d) : undefined} fixe={k === 0 || reussi} label={nom(dominos[d])}>
                        <Tuile d={dominos[d]} u={u} vers={p.vers}
                          faux={{ valeur: faux.includes((k + n - 1) % n), calcul: faux.includes(k) }} />
                      </Glissable>
                    </motion.span>
                  )}
                </Emplacement>
              );
            })}
            {(reussi ? places.map((_, i) => i) : faux).map((i) => {
              const j = jointure(places, i);
              return (
                <motion.span key={`${i}-${reussi}`} initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ delay: reussi ? i * 0.08 : 0, type: "spring" }}
                  className={cn("pointer-events-none absolute z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-white shadow",
                    reussi ? "bg-green-600" : "bg-red-600")}
                  style={{ left: j.x * u - 12, top: j.y * u - 12 }} aria-hidden="true">
                  {reussi ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                </motion.span>
              );
            })}
          </div>
        </div>
        <DragOverlay dropAnimation={null}>
          {tenu === undefined ? null : (
            <span className="block rotate-3 cursor-grabbing drop-shadow-2xl">
              <Tuile d={dominos[tenu]} u={u} vers="droite" />
            </span>
          )}
        </DragOverlay>
      </DndContext>

      {reussi ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <BoutonJouer onClick={commencer}>Nouvelle boucle</BoutonJouer>
          <button type="button" onClick={() => setDominos([])} className="w-full py-2 text-sm font-bold text-muted-foreground underline">
            Changer les réglages
          </button>
        </div>
      ) : (
        <>
          <BoutonJouer onClick={verifier} disabled={!complet} className="disabled:opacity-40">Vérifier la boucle</BoutonJouer>
          <div className="flex justify-between gap-3 text-sm font-bold text-muted-foreground">
            <button type="button" className="inline-flex items-center gap-1.5 py-1"
              onClick={() => { setPoses([0, ...Array(n - 1).fill(undefined)]); setFaux([]); }}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Tout replacer
            </button>
            <button type="button" className="py-1 underline" onClick={() => setDominos([])}>Arrêter</button>
          </div>
        </>
      )}
    </Cadre>
  );
};

export default Chaine;
