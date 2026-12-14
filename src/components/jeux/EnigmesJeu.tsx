// Une série d'énigmes (ou l'énigme du jour) : saisie, 3 essais, coup de pouce, explication, score.
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Lightbulb, Puzzle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import { ETOILE, type Enigme } from "@/lib/jeux/enigmes";
import { NB_ESSAIS, fr, lireReel, mention, points, total } from "@/lib/exercices/commun";
import { useSuivi } from "@/lib/suivi/suivi";

interface Props {
  niveau: string;
  titre: string;
  enigmes: Enigme[];
  /** Appelé une fois la série terminée, avec le score. */
  onTermine?: (score: number) => void;
  onNouvelle?: () => void;
  onQuitter: () => void;
}

const Grille = ({ grille }: { grille: (number | null)[][] }) => (
  <table className="mx-auto my-4 border-separate border-spacing-1.5" aria-label="Carré magique">
    <tbody>
      {grille.map((ligne, i) => (
        <tr key={i}>
          {ligne.map((v, j) => (
            <td
              key={j}
              className={`h-14 w-14 rounded-xl text-center font-display text-xl sm:h-16 sm:w-16 ${
                v === ETOILE ? "bg-amber-100 text-amber-600 ring-2 ring-amber-400" : v === null ? "bg-slate-100 text-slate-400 ring-1 ring-slate-200" : "bg-white text-foreground ring-1 ring-slate-300"
              }`}
            >
              {v === ETOILE ? "★" : v === null ? "?" : v}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const EnigmesJeu = ({ niveau, titre, enigmes, onTermine, onNouvelle, onQuitter }: Props) => {
  const [n, setN] = useState(0);
  const [saisie, setSaisie] = useState("");
  const [essais, setEssais] = useState(0);
  const [aide, setAide] = useState(false);
  const [statut, setStatut] = useState<"cours" | "juste" | "rate">("cours");
  const [message, setMessage] = useState("");
  const [resultats, setResultats] = useState<(number | null)[]>([]);

  useEffect(() => {
    setN(0); setSaisie(""); setEssais(0); setAide(false); setStatut("cours"); setMessage(""); setResultats([]);
  }, [enigmes]);

  const suivre = useSuivi();
  const fini = n >= enigmes.length;
  const score = total(resultats);
  const e = enigmes[n];

  useEffect(() => {
    if (fini && enigmes.length > 0) onTermine?.(score);
    // le score ne change plus une fois la série finie
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fini]);

  const verifier = () => {
    const v = lireReel(saisie);
    if (v === null) { setMessage("Écris un nombre, par exemple 12 ou 3,5."); return; }
    const essai = essais + 1;
    const juste = Math.abs(v - e.reponse) < 1e-9;
    if (juste || essai >= NB_ESSAIS) suivre("jeux", niveau, `Énigme : ${e.titre}`, juste ? points(essai) : 0);
    if (juste) {
      setResultats((r) => [...r, points(essai)]);
      setStatut("juste");
      setMessage(essai === 1 ? "Bravo, du premier coup !" : "Bravo !");
    } else if (essai >= NB_ESSAIS) {
      setResultats((r) => [...r, 0]);
      setEssais(essai);
      setStatut("rate");
      setMessage(`C'était ${e.reponse}.`);
    } else {
      setEssais(essai);
      setMessage(essai === 1 ? "Pas tout à fait, essaie encore." : "Pas encore. Un coup de pouce peut aider.");
    }
  };

  const suivante = () => {
    setN((k) => k + 1);
    setSaisie(""); setEssais(0); setAide(false); setStatut("cours"); setMessage("");
  };

  if (fini) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{titre}</p>
        <p className="mb-1 font-display text-5xl text-primary">{fr(score)} <span className="text-2xl text-muted-foreground">/ {enigmes.length}</span></p>
        <p className="mb-6 text-muted-foreground">{mention(score, enigmes.length)}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {onNouvelle && <Button onClick={onNouvelle} className="gap-2">Nouvelle série <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>}
          <Button variant="outline" onClick={onQuitter}>Retour à l'Espace Game</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Button variant="ghost" onClick={onQuitter} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Espace Game</Button>
      <div className="mb-4 flex items-center gap-3">
        <Puzzle className="h-7 w-7 text-rainbow-purple" aria-hidden="true" />
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">{titre}</h1>
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7" aria-live="polite">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {enigmes.length > 1 ? `Énigme ${n + 1} sur ${enigmes.length}` : "Énigme"} · {e.titre}
        </p>
        <div className={`mb-2 space-y-1 text-lg leading-relaxed text-foreground ${e.type === "balance" ? "text-2xl" : ""}`}>
          {e.enonce.split("\n").map((l, i) => (
            <p key={i}><Maths texte={l} /></p>
          ))}
        </div>
        {e.grille && <Grille grille={e.grille} />}

        {statut === "cours" ? (
          <>
            <form className="mt-4 flex flex-wrap items-center gap-3" onSubmit={(ev) => { ev.preventDefault(); verifier(); }}>
              <label htmlFor="reponse-enigme" className="sr-only">Ta réponse</label>
              <input
                id="reponse-enigme"
                value={saisie}
                onChange={(ev) => setSaisie(ev.target.value)}
                autoComplete="off"
                enterKeyHint="done"
                placeholder="Ta réponse"
                className="h-11 w-40 rounded-xl border border-slate-300 bg-white px-3 text-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button type="submit" disabled={!saisie.trim()}>Vérifier</Button>
              {essais >= 1 && !aide && (
                <Button type="button" variant="outline" onClick={() => setAide(true)} className="gap-2"><Lightbulb className="h-4 w-4" aria-hidden="true" /> Coup de pouce</Button>
              )}
              <span className="text-sm text-muted-foreground">Essai {essais + 1} sur {NB_ESSAIS}</span>
            </form>
            {aide && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-amber-900 ring-1 ring-amber-200"><Maths texte={e.indice} /></p>}
            {message && <p className="mt-4 flex items-center gap-2 font-medium text-rose-700"><X className="h-5 w-5 shrink-0" aria-hidden="true" /> {message}</p>}
          </>
        ) : (
          <div className="mt-4">
            <p className={`mb-3 flex items-center gap-2 rounded-xl p-3 font-medium ring-1 ${statut === "juste" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-rose-50 text-rose-800 ring-rose-200"}`}>
              {statut === "juste" ? <Check className="h-5 w-5 shrink-0" aria-hidden="true" /> : <X className="h-5 w-5 shrink-0" aria-hidden="true" />} {message}
            </p>
            <p className="mb-4 text-muted-foreground"><Maths texte={e.explication} /></p>
            <Button onClick={suivante} className="gap-2">{n + 1 < enigmes.length ? "Énigme suivante" : "Voir mon résultat"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
          </div>
        )}
      </section>
    </div>
  );
};

export default EnigmesJeu;
