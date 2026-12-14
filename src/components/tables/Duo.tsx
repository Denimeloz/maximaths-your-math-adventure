// Les jeux à deux sur le même appareil posé entre les joueurs : la moitié du haut est retournée.
// - « face » : Face-à-face, les mêmes calculs dans un autre ordre, justesse et vitesse ;
// - « ruses » : Coups malins, trois réussites de suite permettent de gêner l'adversaire ;
// - « pirogues » : réponse à choisir, chaque réussite fait avancer sa pirogue vers le village.
// Ces parties ne sont pas gardées dans le compte : deux personnes jouent.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Flame, Wand2, X } from "lucide-react";
import { Avatar } from "@/components/quiz/direct/Avatar";
import FeuDArtifice from "@/components/quiz/direct/FeuDArtifice";
import { melanger, points, propositions, tirer, type Fait } from "@/lib/tables/moteur";
import { jouer, vibrer } from "@/lib/tables/sons";
import { cn } from "@/lib/utils";
import { BoutonJouer, BoutonSon, Cadre, Choix, Pave, RELIEF } from "./Commun";
import { confettis } from "./Fete";
import Joueurs, { type Profil } from "./Joueurs";
import Riviere from "./Riviere";

export type ModeDuo = "face" | "ruses" | "pirogues";

const ARRIVEE = 10;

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
  gain: number;
  erreurs: Fait[];
}

const fin = (j: Joueur) => j.index >= j.calculs.length;

const Moitie = ({ joueur, profil, mode, rusable, onReponse, onRuse }: {
  joueur: Joueur;
  profil: Profil;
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
    <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto" style={{ backgroundColor: `${profil.couleur}1f` }}>
      <div className="flex items-center gap-2 px-3 py-1.5 text-sm font-bold text-white" style={{ backgroundColor: profil.couleur }}>
        <Avatar valeur={`${profil.animal}.rien`} className="h-8 w-8 rounded-full ring-2 ring-white" />
        <span className="min-w-0 flex-1 truncate font-display text-base">{profil.pseudo}</span>
        {mode === "ruses" && joueur.serie >= 3 && rusable && !fin(joueur) ? (
          <motion.button type="button" onClick={onRuse} animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1 text-indigo-950">
            <Wand2 className="h-4 w-4" aria-hidden="true" /> Lancer une ruse
          </motion.button>
        ) : joueur.serie >= 2 ? (
          <span className="inline-flex items-center gap-0.5"><Flame className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden="true" />{joueur.serie}</span>
        ) : null}
        {mode !== "pirogues" && !fin(joueur) && <span className="tabular-nums opacity-80">{joueur.index + 1}/{joueur.calculs.length}</span>}
        <motion.span key={joueur.score} initial={{ scale: 1.5 }} animate={{ scale: 1 }}
          className="rounded-full bg-white px-2.5 py-0.5 font-display text-base tabular-nums" style={{ color: profil.couleur }}>
          {mode === "pirogues" ? `${joueur.score}/${ARRIVEE}` : joueur.score}
        </motion.span>
      </div>
      {!f ? (
        <p className="flex-1 content-center p-3 text-center font-display text-2xl">Terminé ! Attends l'autre joueur.</p>
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-2 p-3">
          <div className="relative text-center">
            {joueur.ruse && <p className="text-xs font-bold text-rainbow-purple">{RUSES[joueur.ruse]}</p>}
            <motion.p key={`${joueur.index}-${joueur.retour}`}
              initial={joueur.retour === false ? { x: 0 } : { scale: 0.7, opacity: 0 }}
              animate={joueur.retour === false ? { x: [-10, 10, -7, 7, 0] } : { scale: 1, opacity: 1 }}
              className={cn("font-display text-4xl font-bold tabular-nums",
                joueur.retour === true ? "text-green-600" : joueur.retour === false ? "text-destructive" : "text-foreground")}>
              {joueur.retour !== undefined ? `${f.a} × ${f.b} = ${f.a * f.b}`
                : cache ? `? = ${valeur}`
                : trou ? `${f.a} × ${valeur || "?"} = ${f.a * f.b}`
                : `${f.a} × ${f.b} = ${valeur || "?"}`}
            </motion.p>
            <AnimatePresence>
              {joueur.retour && (
                <motion.span initial={{ y: 0, opacity: 1 }} animate={{ y: -34, opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                  className="pointer-events-none absolute right-3 top-0 font-display text-2xl font-bold text-green-600">
                  +{joueur.gain}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          {mode === "pirogues" ? (
            <div className="grid grid-cols-2 gap-2">
              {choix.map((n) => (
                <button key={n} type="button" disabled={joueur.retour !== undefined} onClick={() => repondre(n)}
                  className={cn(RELIEF, "h-14 rounded-2xl bg-white font-display text-2xl font-bold tabular-nums text-indigo-950 disabled:opacity-40")}
                  style={{ borderColor: profil.couleur }}>
                  {n}
                </button>
              ))}
            </div>
          ) : (
            <Pave compact valeur={valeur} onValeur={setValeur} ordre={ordre} desactive={joueur.retour !== undefined}
              onValider={() => repondre(Number(valeur))} />
          )}
        </div>
      )}
    </div>
  );
};

/** 3, 2, 1... lisible des deux côtés. */
const Compte = ({ onFini }: { onFini: () => void }) => {
  const [reste, setReste] = useState(3);
  useEffect(() => {
    jouer(reste ? "compte" : "depart");
    vibrer(reste ? 40 : 160);
    const id = window.setTimeout(() => (reste ? setReste(reste - 1) : onFini()), reste ? 800 : 500);
    return () => window.clearTimeout(id);
  }, [reste, onFini]);

  const chiffre = (
    <motion.span key={reste} initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      className="font-display text-9xl font-bold text-white drop-shadow-lg">
      {reste || "Partez !"}
    </motion.span>
  );
  return (
    <div className="flex flex-1 flex-col bg-gradient-to-b from-indigo-900 via-fuchsia-800 to-indigo-900" role="status">
      <div className="flex flex-1 rotate-180 items-center justify-center">{chiffre}</div>
      <div className="flex flex-1 items-center justify-center">{chiffre}</div>
    </div>
  );
};

const Carte = ({ profil, joueur, premier, unite }: { profil: Profil; joueur: Joueur; premier: boolean; unite: string }) => (
  <motion.div initial={{ y: 60, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}
    className={cn("w-full max-w-md rounded-3xl border-4 bg-white p-3 text-indigo-950 shadow-xl", premier ? "border-amber-400" : "border-slate-300")}>
    <div className="flex items-center gap-3">
      <Avatar valeur={`${profil.animal}.${premier ? "couronne" : "rien"}`} className={premier ? "h-20 w-20" : "h-14 w-14"} />
      <div className="min-w-0 flex-1 text-left">
        <p className={cn("inline-block rounded-full px-3 text-sm font-bold", premier ? "bg-amber-300" : "bg-slate-200")}>
          {premier ? "1er" : "2e"}
        </p>
        <p className={cn("truncate font-display font-bold", premier ? "text-2xl" : "text-lg")} style={{ color: profil.couleur }}>{profil.pseudo}</p>
      </div>
      <p className="text-right font-display text-3xl font-bold tabular-nums">
        {joueur.score}<span className="block text-xs font-semibold text-indigo-950/60">{unite}</span>
      </p>
    </div>
    <p className="mt-1 text-sm tabular-nums text-indigo-950/70">
      {joueur.erreurs.length ? `À revoir : ${joueur.erreurs.slice(0, 6).map((e) => `${e.a} × ${e.b} = ${e.a * e.b}`).join(" · ")}` : "Sans faute !"}
    </p>
  </motion.div>
);

/** La fin : la deuxième place d'abord, puis la première sous les feux d'artifice. */
const Final = ({ profils, joueurs, unite, onRevanche, onChanger, onQuitter }: {
  profils: Profil[];
  joueurs: Joueur[];
  unite: string;
  onRevanche: () => void;
  onChanger: () => void;
  onQuitter: () => void;
}) => {
  const egalite = joueurs[0].score === joueurs[1].score;
  const premier = joueurs[1].score > joueurs[0].score ? 1 : 0;
  const [etape, setEtape] = useState(egalite ? 2 : 0);

  useEffect(() => {
    if (egalite) return;
    const attentes = [
      window.setTimeout(() => { setEtape(1); jouer("second"); }, 500),
      window.setTimeout(() => setEtape(2), 2300),
    ];
    return () => attentes.forEach((id) => window.clearTimeout(id));
  }, [egalite]);

  useEffect(() => {
    if (etape < 2) return;
    jouer("victoire");
    vibrer(300);
    confettis(0.2, 0.6, 80);
    confettis(0.8, 0.6, 80);
  }, [etape]);

  const titre = egalite ? "Égalité parfaite !" : `${profils[premier].pseudo} gagne !`;

  return (
    <div className="flex flex-1 flex-col items-center gap-3 overflow-y-auto bg-gradient-to-b from-indigo-950 via-indigo-800 to-fuchsia-800 p-4 text-center text-white">
      {etape >= 2 && <FeuDArtifice />}
      {/* le même titre, à l'endroit pour le joueur d'en face */}
      <p className="min-h-10 rotate-180 font-display text-3xl font-bold">{etape >= 2 ? titre : ""}</p>
      <div className="flex w-full flex-1 flex-col items-center justify-center gap-3">
        <p className="min-h-12 font-display text-4xl font-bold text-amber-300" aria-live="assertive">{etape >= 2 ? titre : "Et le classement est..."}</p>
        {etape >= 2 && <Carte profil={profils[premier]} joueur={joueurs[premier]} premier unite={unite} />}
        {etape >= 1 && <Carte profil={profils[1 - premier]} joueur={joueurs[1 - premier]} premier={egalite} unite={unite} />}
      </div>
      {etape >= 2 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="w-full max-w-md space-y-2">
          <BoutonJouer onClick={onRevanche}>Revanche</BoutonJouer>
          <div className="flex justify-center gap-6 pb-1 text-sm font-bold">
            <button type="button" onClick={onChanger} className="py-1 underline">Changer de joueurs</button>
            <button type="button" onClick={onQuitter} className="py-1 underline">Quitter</button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

type Phase = "reglages" | "joueurs" | "compte" | "jeu";

const Duo = ({ tables, mode, choix }: { tables: number[]; mode: ModeDuo; choix: ReactNode }) => {
  const [nombre, setNombre] = useState(10);
  const [phase, setPhase] = useState<Phase>("reglages");
  const [profils, setProfils] = useState<Profil[]>([]);
  const [joueurs, setJoueurs] = useState<Joueur[]>([]);
  const attentes = useRef<number[]>([]);
  const arreter = () => attentes.current.forEach((id) => window.clearTimeout(id));
  useEffect(() => arreter, []);

  // plein écran : la page derrière ne défile pas
  useEffect(() => {
    if (phase === "reglages") return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = avant;
    };
  }, [phase]);

  const distribuer = () => {
    arreter();
    // aux pirogues, la partie s'arrête au village : la série est longue
    const calculs = tirer(tables, mode === "pirogues" ? 60 : nombre, {});
    setJoueurs([0, 1].map(() => ({ calculs: melanger(calculs), index: 0, score: 0, serie: 0, gain: 0, erreurs: [] })));
    setPhase("compte");
  };
  const partir = useRef(() => setPhase("jeu")).current;

  const changer = (n: number, f: (j: Joueur) => Joueur) => setJoueurs((js) => js.map((j, i) => (i === n ? f(j) : j)));

  const repondre = (n: number, juste: boolean, secondes: number) => {
    const gain = mode === "pirogues" ? (juste ? 1 : 0) : points(juste, secondes);
    jouer(!juste ? "faux" : mode === "pirogues" ? "rame" : joueurs[n].serie >= 2 ? "serie" : "juste");
    vibrer(juste ? 30 : 120);
    changer(n, (j) => ({
      ...j,
      retour: juste,
      gain,
      score: j.score + gain,
      serie: juste ? j.serie + 1 : 0,
      erreurs: juste ? j.erreurs : [...j.erreurs, j.calculs[j.index]],
    }));
    // aux pirogues, une erreur bloque un moment : répondre au hasard ne paie pas
    const pause = juste ? 600 : mode === "pirogues" ? 2000 : 1300;
    attentes.current.push(
      window.setTimeout(() => changer(n, (j) => ({ ...j, retour: undefined, index: j.index + 1, ruse: j.prochaine, prochaine: undefined })), pause),
    );
  };

  const ruser = (n: number) => {
    const ruses = Object.keys(RUSES) as Ruse[];
    const ruse = ruses[Math.floor(Math.random() * ruses.length)];
    jouer("ruse");
    changer(n, (j) => ({ ...j, serie: 0 }));
    changer(1 - n, (j) => ({ ...j, prochaine: ruse }));
  };

  const fini = phase === "jeu" && (mode === "pirogues" ? joueurs.some((j) => j.score >= ARRIVEE) || joueurs.every(fin) : joueurs.every(fin));
  const quitter = () => {
    arreter();
    setPhase("reglages");
  };

  // on laisse voir la dernière réponse avant le classement
  const [termine, setTermine] = useState(false);
  useEffect(() => {
    if (!fini) return setTermine(false);
    const id = window.setTimeout(() => setTermine(true), 900);
    return () => window.clearTimeout(id);
  }, [fini]);

  const moitie = (n: number) => (
    <Moitie joueur={joueurs[n]} profil={profils[n]} mode={mode} rusable={joueurs[1 - n].index < joueurs[1 - n].calculs.length - 1}
      onReponse={(j, s) => !fini && repondre(n, j, s)} onRuse={() => ruser(n)} />
  );

  return (
    <>
      <Cadre>
        {choix}
        <p className="text-sm text-muted-foreground">Posez l'appareil à plat entre vous deux : chacun joue de son côté.</p>
        {mode !== "pirogues" && (
          <Choix titre="Nombre de calculs" valeur={nombre} onChange={setNombre}
            options={[10, 15, 20].map((n) => ({ valeur: n, label: String(n) }))} />
        )}
        <BoutonJouer onClick={() => setPhase("joueurs")} disabled={!tables.length} className="disabled:opacity-50">
          {tables.length ? "Choisir les joueurs" : "Choisis au moins une table"}
        </BoutonJouer>
      </Cadre>

      {phase !== "reglages" && createPortal(
        <div className="fixed inset-0 z-[60] flex h-[100dvh] flex-col bg-background" role="dialog" aria-modal="true" aria-label="Partie à deux">
          {phase === "joueurs" ? (
            <Joueurs onQuitter={quitter} onPrets={(p) => { setProfils(p); distribuer(); }} />
          ) : phase === "compte" ? (
            <Compte onFini={partir} />
          ) : termine ? (
            <Final profils={profils} joueurs={joueurs} unite={mode === "pirogues" ? "cases" : "points"}
              onRevanche={distribuer} onChanger={() => setPhase("joueurs")} onQuitter={quitter} />
          ) : (
            <>
              <div className="flex min-h-0 flex-1 rotate-180 flex-col">{moitie(1)}</div>
              <div className="relative shrink-0">
                {mode === "pirogues" ? (
                  <Riviere profils={profils} scores={joueurs.map((j) => Math.min(ARRIVEE, j.score))} arrivee={ARRIVEE} />
                ) : (
                  // la corde : chacun gagne du terrain avec ses points
                  <div className="flex h-10 overflow-hidden" aria-hidden="true">
                    {[0, 1].map((n) => (
                      <motion.div key={n} initial={false} animate={{ flexGrow: joueurs[n].score + 100 }} style={{ backgroundColor: profils[n].couleur, flexBasis: 0 }} />
                    ))}
                  </div>
                )}
                <div className={cn("flex justify-center gap-3", mode === "pirogues" ? "bg-sky-600 py-1" : "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2")}>
                  <button type="button" aria-label="Quitter la partie" onClick={quitter}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-border bg-card text-foreground shadow-lg">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <BoutonSon className="h-9 w-9" />
                </div>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">{moitie(0)}</div>
            </>
          )}
        </div>,
        document.body,
      )}
    </>
  );
};

export default Duo;
