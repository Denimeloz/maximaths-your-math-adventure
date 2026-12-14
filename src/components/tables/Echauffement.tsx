// L'échauffement : des calculs un par un, directs ou à trous, avec ou sans temps limite.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Flame, XCircle } from "lucide-react";
import { etoiles, tirer, type Fait, type Progres, type Reponse } from "@/lib/tables/moteur";
import { jouer, vibrer } from "@/lib/tables/sons";
import { cn } from "@/lib/utils";
import { BoutonJouer, Cadre, Choix, Pave, RELIEF } from "./Commun";
import { FinDePartie, confettis } from "./Fete";

interface Props {
  tables: number[];
  progres: Progres;
  garder: (r: Reponse[]) => void;
  /** Le choix des tables, affiché avec les réglages. */
  choix: ReactNode;
}

type Forme = "direct" | "trous" | "mixte";
interface Question extends Fait {
  trou: boolean;
}

const Calcul = ({ q, valeur, resultat }: { q: Question; valeur: string; resultat?: boolean }) => {
  const case_ = (
    <span className={cn("inline-block min-w-16 rounded-xl border-b-4 px-2 text-center",
      resultat === undefined ? "border-primary text-primary" : resultat ? "border-green-600 text-green-700" : "border-destructive text-destructive")}>
      {valeur || "?"}
    </span>
  );
  return (
    <p className="flex items-center justify-center gap-3 font-display text-4xl font-bold tabular-nums text-foreground sm:text-5xl">
      {q.a} × {q.trou ? case_ : q.b} = {q.trou ? q.a * q.b : case_}
    </p>
  );
};

const Echauffement = ({ tables, progres, garder, choix }: Props) => {
  const [nombre, setNombre] = useState(10);
  const [delai, setDelai] = useState(10);
  const [forme, setForme] = useState<Forme>("mixte");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [valeur, setValeur] = useState("");
  const [resultat, setResultat] = useState<boolean>();
  const [erreurs, setErreurs] = useState<Question[]>([]);
  const [restant, setRestant] = useState(0);
  const [serie, setSerie] = useState(0);
  const attente = useRef<number>();
  const q = questions[index];
  const fini = questions.length > 0 && index >= questions.length;

  useEffect(() => () => window.clearTimeout(attente.current), []);

  const lancer = (liste: Question[]) => {
    window.clearTimeout(attente.current);
    setQuestions(liste);
    setIndex(0);
    setErreurs([]);
    setValeur("");
    setResultat(undefined);
    setRestant(delai);
    setSerie(0);
    window.scrollTo({ top: 0 });
  };

  const commencer = () =>
    lancer(tirer(tables, nombre, progres).map((f, i) => ({ ...f, trou: forme === "trous" || (forme === "mixte" && i % 3 === 2) })));

  const suivant = useCallback(() => {
    setIndex((i) => i + 1);
    setValeur("");
    setResultat(undefined);
    setRestant(delai);
  }, [delai]);

  const valider = useCallback(() => {
    if (!q || resultat !== undefined) return;
    const juste = valeur !== "" && Number(valeur) === (q.trou ? q.b : q.a * q.b);
    setResultat(juste);
    garder([{ a: q.a, b: q.b, juste }]);
    // une bonne réponse enchaîne seule ; une erreur laisse le temps de lire la correction
    if (juste) {
      const suite = serie + 1;
      setSerie(suite);
      // tous les cinq sans faute, un petit feu de joie
      if (suite % 5 === 0) confettis(0.5, 0.45, 50);
      jouer(suite % 5 === 0 ? "serie" : "juste");
      vibrer(30);
      attente.current = window.setTimeout(suivant, 700);
    } else {
      setSerie(0);
      jouer("faux");
      vibrer(150);
      setErreurs((e) => [...e, q]);
    }
  }, [q, resultat, valeur, serie, garder, suivant]);

  const tourne = !!q && resultat === undefined && delai > 0;
  useEffect(() => {
    if (!tourne) return;
    const id = window.setInterval(() => setRestant((r) => r - 0.1), 100);
    return () => window.clearInterval(id);
  }, [tourne]);

  useEffect(() => {
    if (tourne && restant <= 0) valider();
  }, [tourne, restant, valider]);

  if (!questions.length) {
    return (
      <Cadre>
        {choix}
        <Choix titre="Nombre de calculs" valeur={nombre} onChange={setNombre}
          options={[10, 20, 30].map((n) => ({ valeur: n, label: String(n) }))} />
        <Choix titre="Temps par calcul" valeur={delai} onChange={setDelai}
          options={[{ valeur: 5, label: "5 s" }, { valeur: 10, label: "10 s" }, { valeur: 20, label: "20 s" }, { valeur: 0, label: "Sans chrono" }]} />
        <Choix<Forme> titre="Forme des calculs" valeur={forme} onChange={setForme}
          options={[{ valeur: "direct", label: "6 × 7 = ?" }, { valeur: "trous", label: "6 × ? = 42" }, { valeur: "mixte", label: "Les deux" }]} />
        <BoutonJouer onClick={commencer} disabled={!tables.length} className="disabled:opacity-50">
          {tables.length ? "Commencer" : "Choisis au moins une table"}
        </BoutonJouer>
      </Cadre>
    );
  }

  if (fini) {
    const justes = questions.length - erreurs.length;
    return (
      <Cadre className="text-center">
        <FinDePartie etoiles={etoiles(justes, questions.length)} titre={`${justes} / ${questions.length}`}>
          <p className="text-muted-foreground">{erreurs.length ? "Les calculs à revoir :" : "Sans faute, bravo !"}</p>
        </FinDePartie>
        {erreurs.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-2">
            {erreurs.map((e, i) => (
              <li key={i} className="rounded-full bg-muted px-3 py-1 font-semibold tabular-nums">{e.a} × {e.b} = {e.a * e.b}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          {erreurs.length > 0 && (
            <button type="button" onClick={() => lancer(erreurs)}
              className={cn(RELIEF, "w-full rounded-2xl border-amber-600 bg-amber-300 px-4 py-3.5 font-display text-lg font-bold text-amber-950")}>
              Refaire mes erreurs
            </button>
          )}
          <BoutonJouer onClick={() => setQuestions([])}>Nouvelle partie</BoutonJouer>
        </div>
      </Cadre>
    );
  }

  return (
    <Cadre>
      <div className="flex items-center justify-between gap-3 text-sm font-bold text-muted-foreground">
        <span>Calcul {index + 1} / {questions.length}</span>
        {serie >= 2 && (
          <motion.span key={serie} initial={{ scale: 1.6 }} animate={{ scale: 1 }}
            className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-3 py-0.5 text-white">
            <Flame className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden="true" /> {serie} d'affilée
          </motion.span>
        )}
      </div>
      {delai > 0 && (
        <div className="h-3 overflow-hidden rounded-full bg-muted" role="timer" aria-label={`${Math.max(0, Math.ceil(restant))} secondes`}>
          <div className={cn("h-full rounded-full", restant <= 3 ? "bg-red-500" : "bg-gradient-to-r from-green-500 to-lime-400")}
            style={{ width: `${Math.max(0, (100 * restant) / delai)}%` }} />
        </div>
      )}
      <motion.div key={index} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
        <motion.div animate={resultat === false ? { x: [-12, 12, -8, 8, 0] } : resultat ? { scale: [1, 1.12, 1] } : {}}>
          <Calcul q={q} valeur={valeur} resultat={resultat} />
        </motion.div>
      </motion.div>
      <div aria-live="polite" className="min-h-14 text-center">
        {resultat === true && (
          <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center justify-center gap-2 font-display text-2xl text-green-600">
            <CheckCircle2 className="h-7 w-7" /> Bravo !
          </motion.p>
        )}
        {resultat === false && (
          <p className="flex items-center justify-center gap-2 font-display text-xl text-destructive">
            <XCircle className="h-6 w-6" /> {q.a} × {q.b} = {q.a * q.b}
          </p>
        )}
      </div>
      {resultat === false ? (
        <BoutonJouer onClick={suivant} autoFocus>Continuer</BoutonJouer>
      ) : (
        <Pave valeur={valeur} onValeur={setValeur} onValider={valider} desactive={resultat !== undefined} clavier />
      )}
    </Cadre>
  );
};

export default Echauffement;
