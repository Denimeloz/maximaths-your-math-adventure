import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown, Search } from "lucide-react";
import QuizEditeur from "@/components/admin/QuizEditeur";
import QuizQuestions from "@/components/admin/QuizQuestions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lireBanque } from "@/lib/quiz/banque";
import type { Decompte } from "@/lib/quiz/banque-calcul";
import { levelLabel } from "@/lib/levels";
import { cn } from "@/lib/utils";

const nombre = (n: number) => n.toLocaleString("fr-FR");

const Chiffres = ({ d }: { d: Decompte }) => (
  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
    <span className="font-semibold">{nombre(d.posables)} posables</span>
    {d.enAttente > 0 && <span className="text-muted-foreground">{nombre(d.enAttente)} en attente (série non publiée)</span>}
    {d.masquees > 0 && <span className="text-destructive">{nombre(d.masquees)} masquées</span>}
  </span>
);

/** Administration : les questions du quiz, comptées par classe et par chapitre, à parcourir et à corriger. */
export const QuizBanque = () => {
  const [banque, setBanque] = useState<Awaited<ReturnType<typeof lireBanque>> | null>(null);
  const [echec, setEchec] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [chapitre, setChapitre] = useState<string | null>(null);
  const [mots, setMots] = useState("");
  const [recherche, setRecherche] = useState("");
  // lien direct vers une question : /admin/quiz-banque?question=<identifiant>
  const [params, setParams] = useSearchParams();
  const visee = params.get("question");

  useEffect(() => {
    lireBanque().then(setBanque).catch((e) => setEchec(e.message));
  }, []);

  if (echec) return <p className="text-destructive">Banque de questions indisponible : {echec}</p>;
  if (!banque) return <p className="text-muted-foreground">Chargement des questions...</p>;

  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-display text-foreground">Banque de questions du MaxiQuiz</h2>
      {visee && <QuizEditeur questionId={visee} onFermer={() => setParams({}, { replace: true })} />}
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); setRecherche(mots.trim()); }}>
        <label htmlFor="chercher-question" className="sr-only">Chercher une question</label>
        <Input id="chercher-question" value={mots} onChange={(e) => setMots(e.target.value)} placeholder="Chercher une question : des mots de l'énoncé ou son code" className="max-w-md" />
        <Button type="submit" className="gap-1.5"><Search className="h-4 w-4" /> Chercher</Button>
        {recherche && <Button type="button" variant="ghost" onClick={() => { setMots(""); setRecherche(""); }}>Effacer</Button>}
      </form>
      {recherche && <QuizQuestions recherche={recherche} />}
      <p className="text-sm text-muted-foreground">
        « Posables » : les questions que les élèves peuvent recevoir (non masquées, série publiée ou question hors série). Les élèves ne voient pas ces nombres.
      </p>
      <div className="rounded-xl border-2 border-border bg-card p-4">
        <p className="font-display text-lg">Total : {nombre(banque.total.total)} questions</p>
        <Chiffres d={banque.total} />
      </div>
      <ul className="space-y-2">
        {banque.classes.map((c) => (
          <li key={c.level} className="rounded-xl border-2 border-border bg-card">
            <button
              type="button"
              aria-expanded={ouvert === c.level}
              onClick={() => setOuvert(ouvert === c.level ? null : c.level)}
              className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-3 text-left"
            >
              <span className="min-w-32 flex-1 font-semibold">{levelLabel(c.level)}</span>
              <span className="text-sm tabular-nums">{nombre(c.total)} au total</span>
              <Chiffres d={c} />
              <ChevronDown className={cn("h-4 w-4 transition-transform", ouvert === c.level && "rotate-180")} />
            </button>
            {ouvert === c.level && (
              <ul className="divide-y divide-border border-t border-border">
                {c.themes.map((t) => (
                  <li key={t.theme} className="px-3 py-2">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="min-w-48 flex-1 text-sm">{t.theme}</span>
                      <span className="text-sm tabular-nums">{nombre(t.total)}</span>
                      <Chiffres d={t} />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-expanded={chapitre === `${c.level}|${t.theme}`}
                        onClick={() => setChapitre(chapitre === `${c.level}|${t.theme}` ? null : `${c.level}|${t.theme}`)}
                      >
                        {chapitre === `${c.level}|${t.theme}` ? "Fermer" : "Voir les questions"}
                      </Button>
                    </div>
                    {chapitre === `${c.level}|${t.theme}` && (
                      <div className="mt-2"><QuizQuestions level={c.level} theme={t.theme} /></div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
