// Une série de cinq questions interactives : trois essais par question, un indice, un score.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, CircleX, Lightbulb, PlusCircle, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Maths from "@/components/quiz/Maths";
import Quadrillage from "@/components/exercices/Quadrillage";
import SchemaExercice from "@/components/exercices/SchemaExercice";
import { BoutonSon } from "@/components/tables/Commun";
import { confettis, FinDePartie } from "@/components/tables/Fete";
import { jouer, vibrer } from "@/lib/sons";
import { NB_ESSAIS, corriger, fr, lireNombre, mention, points, total, type Chapitre, type Pt } from "@/lib/exercices/commun";
import { genererSerieChapitre } from "@/lib/exercices/catalogue";
import { enregistrerMeilleur } from "@/lib/exercices/scores";
import { useSuivi } from "@/lib/suivi/suivi";

interface Props {
  chapitre: Chapitre;
  exerciceId: string;
  graine: number;
  /** Absent : pas de bouton « Nouvelle série » (le rituel du jour est le même toute la journée). */
  onNouvelle?: () => void;
  onQuitter: () => void;
  /** Appelé une fois la dernière question terminée, avec le score. */
  onTermine?: (score: number) => void;
  libelleQuitter?: string;
}

type Retour = { genre: "juste" | "erreur" | "perdu"; texte: string } | null;

const SerieExercice = ({ chapitre, exerciceId, graine, onNouvelle, onQuitter, onTermine, libelleQuitter = "Tous les exercices" }: Props) => {
  const questions = useMemo(() => genererSerieChapitre(chapitre, exerciceId, graine), [chapitre, exerciceId, graine]);
  const exercice = chapitre.exercices.find((e) => e.id === exerciceId)!;
  const [index, setIndex] = useState(0);
  const [essai, setEssai] = useState(1);
  const [champs, setChamps] = useState<[string, string]>(["", ""]);
  const [choix, setChoix] = useState<number | null>(null);
  const [retour, setRetour] = useState<Retour>(null);
  const [indice, setIndice] = useState(false);
  const [resultats, setResultats] = useState<(number | null)[]>(() => questions.map(() => null));
  const [fini, setFini] = useState(false);
  const premier = useRef<HTMLInputElement>(null);
  const suivre = useSuivi();

  // nouvelle série : on repart de zéro
  useEffect(() => {
    setIndex(0);
    setEssai(1);
    setChamps(["", ""]);
    setChoix(null);
    setRetour(null);
    setIndice(false);
    setResultats(questions.map(() => null));
    setFini(false);
  }, [questions]);

  const q = questions[index];
  const terminee = retour?.genre === "juste" || retour?.genre === "perdu";
  const score = total(resultats);
  const x = lireNombre(champs[0]);
  const y = lireNombre(champs[1]);
  const pointSaisi: Pt | null = x !== null && y !== null && Number.isInteger(x) && Number.isInteger(y) ? { x, y } : null;

  useEffect(() => {
    if (!terminee && q?.reponse.genre !== "choix") premier.current?.focus({ preventScroll: true });
  }, [index, terminee, q]);

  const tester = () => {
    if (terminee) return;
    const verdict = corriger(q, q.reponse.genre === "choix" ? { choix } : { champs });
    // la question est finie : trouvée, ou ratée après tous les essais
    if (verdict.juste || essai >= NB_ESSAIS) {
      suivre("exercices", chapitre.niveau, q.origine ?? `${chapitre.id}/${exerciceId}`, verdict.juste ? points(essai) : 0);
    }
    jouer(verdict.juste ? "juste" : "faux");
    vibrer(verdict.juste ? 40 : 160);
    if (verdict.juste) {
      confettis(0.5, 0.75, essai === 1 ? 70 : 35);
      const gagnes = points(essai);
      setResultats((r) => r.map((v, i) => (i === index ? gagnes : v)));
      setRetour({ genre: "juste", texte: essai === 1 ? "Bravo, du premier coup !" : "Bravo, tu l’as trouvé." });
      return;
    }
    if (essai >= NB_ESSAIS) {
      setResultats((r) => r.map((v, i) => (i === index ? 0 : v)));
      setRetour({ genre: "perdu", texte: verdict.message ?? "" });
      return;
    }
    setEssai(essai + 1);
    setRetour({ genre: "erreur", texte: verdict.message ?? "Ce n’est pas la bonne réponse." });
    if (essai + 1 >= NB_ESSAIS) setIndice(true); // dernier essai : l'indice s'affiche tout seul
  };

  const suivante = () => {
    if (index + 1 >= questions.length) {
      enregistrerMeilleur(chapitre.id, exerciceId, score);
      onTermine?.(score);
      setFini(true);
      return;
    }
    setIndex(index + 1);
    setEssai(1);
    setChamps(["", ""]);
    setChoix(null);
    setRetour(null);
    setIndice(false);
  };

  const signe = (i: 0 | 1) => {
    if (terminee) return;
    const v = champs[i].trim();
    const suite = v.startsWith("-") || v.startsWith("−") ? v.slice(1) : `-${v}`;
    setChamps((c) => (i === 0 ? [suite, c[1]] : [c[0], suite]));
  };

  // ------------------------------------------------------------ écran final
  if (fini) {
    const max = questions.length;
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 md:p-8">
          <FinDePartie etoiles={score >= 0.9 * max ? 3 : score >= 0.7 * max ? 2 : score >= 0.4 * max ? 1 : 0} titre={`${fr(score)} / ${max}`}>
            <p className="text-lg text-muted-foreground">{mention(score, max)}</p>
          </FinDePartie>
          <ul className="mx-auto mt-6 max-w-md space-y-2 text-left">
            {questions.map((qu, i) => {
              const p = resultats[i] ?? 0;
              return (
                <li key={i} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white ${p === 1 ? "bg-emerald-500" : p > 0 ? "bg-amber-500" : "bg-rose-500"}`}>
                    {p > 0 ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <span className="flex-1 text-foreground">Question {i + 1}</span>
                  <span className="font-semibold text-foreground">{fr(p)} pt</span>
                  <span className="sr-only">{qu.type}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            {onNouvelle && <Button size="lg" onClick={onNouvelle} className="gap-2"><PlusCircle className="h-5 w-5" aria-hidden="true" /> Nouvelle série</Button>}
            <Button size="lg" variant="outline" onClick={() => { setIndex(0); setEssai(1); setChamps(["", ""]); setChoix(null); setRetour(null); setIndice(false); setResultats(questions.map(() => null)); setFini(false); }} className="gap-2">
              <RotateCcw className="h-5 w-5" aria-hidden="true" /> Refaire cette série
            </Button>
            <Button size="lg" variant="ghost" onClick={onQuitter}>{libelleQuitter}</Button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ une question
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-foreground md:text-2xl"><Maths texte={exercice.titre} /></h2>
        <div className="flex shrink-0 items-center gap-2">
          <p className="rounded-full bg-secondary/80 px-4 py-1.5 text-sm font-semibold text-secondary-foreground" aria-live="polite">Score : {fr(score)} / {questions.length}</p>
          <BoutonSon />
        </div>
      </div>

      <ol className="flex gap-2" aria-label="Avancement">
        {questions.map((_, i) => {
          const p = resultats[i];
          const couleur = p === null ? (i === index ? "bg-primary" : "bg-slate-200") : p === 1 ? "bg-emerald-500" : p > 0 ? "bg-amber-500" : "bg-rose-500";
          return <li key={i} className={`h-2.5 flex-1 rounded-full transition-colors ${couleur}`} aria-current={i === index ? "step" : undefined} />;
        })}
      </ol>

      <form
        className="space-y-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          tester();
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Question {index + 1} sur {questions.length}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground" aria-label={terminee ? "Question terminée" : `${NB_ESSAIS - essai + 1} essais restants`}>
            {Array.from({ length: NB_ESSAIS }, (_, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full ${!terminee && i < NB_ESSAIS - essai + 1 ? "bg-primary" : "bg-slate-300"}`} />
            ))}
            <span className="ml-1">{terminee ? "Terminé" : essai >= NB_ESSAIS ? "Dernier essai" : `Il reste ${NB_ESSAIS - essai + 1} essais`}</span>
          </p>
        </div>

        <p className="text-lg leading-relaxed text-foreground"><Maths texte={q.enonce} /></p>

        {q.code && (
          <pre className="overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-sm leading-relaxed text-slate-100"><code>{q.code}</code></pre>
        )}

        {q.schema && <SchemaExercice schema={q.schema} />}

        {q.figure && (
          <Quadrillage
            figure={q.figure}
            point={q.figure.clic ? pointSaisi : null}
            escalier={indice || terminee}
            solution={retour?.genre === "perdu" && q.reponse.genre === "point" ? { x: q.reponse.x, y: q.reponse.y } : null}
            verrouille={terminee}
            onChoisir={(p) => {
              setChamps([String(p.x), String(p.y)]);
              setRetour(null);
            }}
          />
        )}

        <p className="text-sm italic text-muted-foreground"><Maths texte={q.consigne} /></p>

        {q.reponse.genre === "choix" ? (
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Réponses possibles">
            {q.options!.map((o, i) => {
              const bonne = terminee && q.reponse.genre === "choix" && q.reponse.bonne === i;
              const choisie = choix === i;
              return (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={choisie}
                  disabled={terminee}
                  onClick={() => { setChoix(i); setRetour(null); }}
                  className={`rounded-2xl border-2 px-4 py-3 text-left text-base font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                    bonne ? "border-emerald-500 bg-emerald-50 text-emerald-900" : choisie ? "border-primary bg-primary/10 text-foreground" : "border-slate-200 bg-white text-foreground hover:border-primary/50"
                  }`}
                >
                  <Maths texte={o} />
                </button>
              );
            })}
          </div>
        ) : (
          <div className={`grid gap-3 ${q.champs && q.champs.length === 1 ? "sm:max-w-sm" : "sm:grid-cols-2"}`}>
            {(([0, 1] as const).filter((i) => i < (q.champs?.length ?? 2))).map((i) => (
              <div key={i}>
                <label htmlFor={`champ-${i}`} className="mb-1 block text-sm font-semibold text-muted-foreground">{q.champs![i]}</label>
                <div className="flex items-center gap-2">
                  <Input
                    id={`champ-${i}`}
                    ref={i === 0 ? premier : undefined}
                    value={champs[i]}
                    onChange={(e) => {
                      const v = e.target.value;
                      setChamps((c) => (i === 0 ? [v, c[1]] : [c[0], v]));
                      setRetour(null);
                    }}
                    readOnly={terminee}
                    inputMode={/fraction/.test(q.consigne) ? "text" : "decimal"}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={12}
                    className="h-12 text-lg"
                  />
                  <button type="button" onClick={() => signe(i)} disabled={terminee} aria-label="Changer le signe"
                    className="h-12 w-12 shrink-0 rounded-xl border-2 border-slate-200 bg-white text-lg font-semibold text-foreground outline-none transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
                    ±
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {indice && !terminee && (
          <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-950 ring-1 ring-amber-200">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <p><Maths texte={q.indice} /></p>
          </div>
        )}

        {retour && (
          <div
            role="status"
            className={`flex gap-3 rounded-2xl p-4 text-sm ring-1 ${retour.genre === "juste" ? "bg-emerald-50 text-emerald-950 ring-emerald-200" : retour.genre === "perdu" ? "bg-rose-50 text-rose-950 ring-rose-200" : "bg-orange-50 text-orange-950 ring-orange-200"}`}
          >
            {retour.genre === "juste" ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" /> : <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />}
            <div className="space-y-1">
              <p className="font-semibold">
                {retour.genre === "juste" ? `${retour.texte} +${fr(points(essai))} point${points(essai) > 1 ? "s" : ""}` : retour.genre === "perdu" ? "Ce sera pour la prochaine fois. Voici la correction." : `${retour.texte} ${essai >= NB_ESSAIS ? "C’est ton dernier essai." : `Il te reste ${NB_ESSAIS - essai + 1} essais.`}`}
              </p>
              {terminee && <p><Maths texte={q.explication} /></p>}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {!terminee ? (
            <>
              <Button type="submit" size="lg" disabled={q.reponse.genre === "choix" ? choix === null : false} className="gap-2"><Check className="h-5 w-5" aria-hidden="true" /> Tester ma réponse</Button>
              {!indice && <Button type="button" variant="ghost" onClick={() => setIndice(true)} className="gap-2"><Lightbulb className="h-5 w-5" aria-hidden="true" /> Un indice</Button>}
            </>
          ) : (
            <Button type="button" size="lg" onClick={suivante} className="gap-2" autoFocus>
              {index + 1 >= questions.length ? "Voir mon score" : "Question suivante"} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          )}
          <Button type="button" variant="ghost" onClick={onQuitter} className="ml-auto text-muted-foreground">Quitter</Button>
        </div>
      </form>
    </div>
  );
};

export default SerieExercice;
