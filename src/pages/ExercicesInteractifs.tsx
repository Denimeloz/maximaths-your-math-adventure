// Exercices interactifs : on s'entraîne sur les vecteurs de seconde, avec correction immédiate, essais multiples et score.
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, MousePointerClick, Shuffle, Star } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import SerieExercice from "@/components/exercices/SerieExercice";
import { EXERCICES, NB_QUESTIONS, fr } from "@/lib/exercices/vecteurs";
import { meilleur } from "@/lib/exercices/scores";

const nouvelleGraine = () => 1 + Math.floor(Math.random() * 999_999);

const ExercicesInteractifs = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const id = params.get("exercice");
  const exercice = EXERCICES.find((e) => e.id === id);
  const graine = Number(params.get("serie")) || 0;
  const meilleurs: Record<string, number | null> = Object.fromEntries(EXERCICES.map((e) => [e.id, meilleur(e.id)]));

  const commencer = (exerciceId: string) => setParams({ exercice: exerciceId, serie: String(nouvelleGraine()) });

  // une adresse sans numéro de série (lien partagé) reçoit une série tirée au hasard
  useEffect(() => {
    if (exercice && !graine) setParams({ exercice: exercice.id, serie: String(nouvelleGraine()) }, { replace: true });
  }, [exercice, graine, setParams]);

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 pb-14 pt-24">
        {exercice ? (
          <>
            <Button variant="ghost" onClick={() => setParams({})} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Tous les exercices</Button>
            {graine > 0 && (
              <SerieExercice
                exerciceId={exercice.id}
                graine={graine}
                onNouvelle={() => commencer(exercice.id)}
                onQuitter={() => setParams({})}
              />
            )}
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour</Button>
            <div className="mb-2 flex items-center gap-3">
              <MousePointerClick className="h-8 w-8 text-rainbow-purple" aria-hidden="true" />
              <h1 className="font-display text-3xl text-foreground">Exercices interactifs</h1>
            </div>
            <p className="mb-1 text-lg font-semibold text-foreground">Seconde : les vecteurs</p>
            <p className="mb-7 max-w-2xl text-muted-foreground">
              Chaque série compte {NB_QUESTIONS} questions. Tu as trois essais par question et un indice si tu bloques : plus tu trouves vite, plus tu gagnes de points. Les nombres changent à chaque nouvelle série.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              {EXERCICES.map((e, i) => {
                const mixte = e.id === "melange";
                const m = meilleurs[e.id];
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => commencer(e.id)}
                    className={`group flex flex-col rounded-3xl p-5 text-left shadow-sm outline-none ring-1 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring ${
                      mixte ? "bg-primary text-primary-foreground ring-primary sm:col-span-2" : "bg-white text-foreground ring-slate-200"
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-semibold ${mixte ? "bg-white/20" : "bg-primary/10 text-primary"}`}>
                        {mixte ? <Shuffle className="h-5 w-5" aria-hidden="true" /> : i + 1}
                      </span>
                      <span className="flex-1">
                        <span className="block font-display text-lg font-semibold leading-snug"><Maths texte={e.titre} /></span>
                        <span className={`mt-1 block text-sm ${mixte ? "text-primary-foreground/85" : "text-muted-foreground"}`}>{e.description}</span>
                      </span>
                    </span>
                    <span className="mt-4 flex items-center justify-between text-sm">
                      <span className={`flex items-center gap-1.5 ${mixte ? "text-primary-foreground/90" : "text-muted-foreground"}`}>
                        <Star className={`h-4 w-4 ${m !== null ? "fill-amber-400 text-amber-400" : ""}`} aria-hidden="true" />
                        {m !== null ? `Meilleur score : ${fr(m)} / ${NB_QUESTIONS}` : "Pas encore essayé"}
                      </span>
                      <span className="flex items-center gap-1 font-semibold">Commencer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ExercicesInteractifs;
