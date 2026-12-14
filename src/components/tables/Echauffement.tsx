// L'échauffement : des calculs un par un, directs ou à trous, avec ou sans temps limite.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tirer, type Fait, type Progres, type Reponse } from "@/lib/tables/moteur";
import { cn } from "@/lib/utils";
import { Cadre, Choix, Pave } from "./Commun";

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
    if (juste) attente.current = window.setTimeout(suivant, 600);
    else setErreurs((e) => [...e, q]);
  }, [q, resultat, valeur, garder, suivant]);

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
        <Button size="lg" className="w-full" onClick={commencer} disabled={!tables.length}>
          {tables.length ? "Commencer" : "Choisis au moins une table"}
        </Button>
      </Cadre>
    );
  }

  if (fini) {
    const justes = questions.length - erreurs.length;
    return (
      <Cadre className="text-center">
        <p className="font-display text-6xl text-rainbow-purple">{justes} / {questions.length}</p>
        <p className="text-muted-foreground">{erreurs.length ? "Les calculs à revoir :" : "Sans faute, bravo !"}</p>
        {erreurs.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-2">
            {erreurs.map((e, i) => (
              <li key={i} className="rounded-full bg-muted px-3 py-1 font-semibold tabular-nums">{e.a} × {e.b} = {e.a * e.b}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          {erreurs.length > 0 && (
            <Button variant="outline" size="lg" className="flex-1" onClick={() => lancer(erreurs)}>Refaire mes erreurs</Button>
          )}
          <Button size="lg" className="flex-1" onClick={() => setQuestions([])}>Nouvelle partie</Button>
        </div>
      </Cadre>
    );
  }

  return (
    <Cadre>
      <p className="text-sm font-semibold text-muted-foreground">Calcul {index + 1} / {questions.length}</p>
      {delai > 0 && (
        <div className="h-2 overflow-hidden rounded-full bg-muted" role="timer" aria-label={`${Math.max(0, Math.ceil(restant))} secondes`}>
          <div className={cn("h-full", restant <= 3 ? "bg-destructive" : "bg-primary")} style={{ width: `${Math.max(0, (100 * restant) / delai)}%` }} />
        </div>
      )}
      <Calcul q={q} valeur={valeur} resultat={resultat} />
      <div aria-live="polite" className="min-h-14 text-center">
        {resultat === true && (
          <p className="flex items-center justify-center gap-2 font-display text-xl text-green-700"><CheckCircle2 className="h-6 w-6" /> Bravo !</p>
        )}
        {resultat === false && (
          <p className="flex items-center justify-center gap-2 font-display text-xl text-destructive">
            <XCircle className="h-6 w-6" /> {q.a} × {q.b} = {q.a * q.b}
          </p>
        )}
      </div>
      {resultat === false ? (
        <Button size="lg" className="w-full" onClick={suivant} autoFocus>Continuer</Button>
      ) : (
        <Pave valeur={valeur} onValeur={setValeur} onValider={valider} desactive={resultat !== undefined} clavier />
      )}
    </Cadre>
  );
};

export default Echauffement;
