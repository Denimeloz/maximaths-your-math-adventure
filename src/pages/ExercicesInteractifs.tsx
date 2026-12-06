// Exercices interactifs : on s'entraîne chapitre par chapitre, avec correction immédiate, essais multiples et score.
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, MousePointerClick, Shuffle, Star } from "lucide-react";
import Header from "@/components/Header";
import PageTheme from "@/components/PageTheme";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import SerieExercice from "@/components/exercices/SerieExercice";
import { NB_QUESTIONS, fr, type Niveau } from "@/lib/exercices/commun";
import { NIVEAUX, chapitresDuNiveau, niveauDepuis, trouverChapitre } from "@/lib/exercices/catalogue";
import { meilleur } from "@/lib/exercices/scores";
import { useAuth } from "@/contexts/AuthContext";
import { enregistrerSerie } from "@/lib/dossiers";

const nouvelleGraine = () => 1 + Math.floor(Math.random() * 999_999);

const ExercicesInteractifs = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user, isAdmin } = useAuth();
  // lancé depuis un dossier du professeur : la série est comptée dans ce dossier
  const dossierId = params.get("dossier");

  // anciens liens : ?exercice=lire (vecteurs de seconde, avant l'arrivée des autres chapitres)
  const exerciceParam = params.get("exercice");
  const chapitreParam = params.get("chapitre") ?? (exerciceParam ? "vecteurs" : null);
  const chapitreChoisi = trouverChapitre(chapitreParam);
  const classeParam = params.get("classe");
  const niveau: Niveau = niveauDepuis(classeParam) ?? (chapitreChoisi ? chapitreChoisi.niveau : "seconde");
  const chapitres = chapitresDuNiveau(niveau);
  const chapitre = chapitreChoisi && chapitreChoisi.niveau === niveau ? chapitreChoisi : chapitres[0];
  const exercice = chapitre?.exercices.find((e) => e.id === exerciceParam);
  const graine = Number(params.get("serie")) || 0;

  const aller = (p: Record<string, string>) => setParams(p);
  const versLeChapitre = () => (dossierId ? navigate(`/dossiers/${dossierId}`) : aller({ classe: niveau, chapitre: chapitre.id }));
  const commencer = (exerciceId: string) =>
    aller({ classe: niveau, chapitre: chapitre.id, exercice: exerciceId, serie: String(nouvelleGraine()), ...(dossierId ? { dossier: dossierId } : {}) });
  // chaque série terminée d'un élève connecté est gardée : le professeur voit ce qui a été fait (les administrateurs ne comptent pas)
  const serieTerminee = (score: number) => {
    if (!user || isAdmin || !exercice) return;
    enregistrerSerie({ userId: user.id, chapitreId: chapitre.id, exerciceId: exercice.id, graine, score, scoreMax: NB_QUESTIONS, dossierId }).catch(() => undefined);
  };

  // une adresse sans numéro de série (lien partagé) reçoit une série tirée au hasard
  useEffect(() => {
    if (exercice && !graine) setParams({ classe: niveau, chapitre: chapitre.id, exercice: exercice.id, serie: String(nouvelleGraine()), ...(dossierId ? { dossier: dossierId } : {}) }, { replace: true });
  }, [exercice, graine, niveau, chapitre?.id, dossierId, setParams]);

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-4xl px-4 pb-14 pt-24">
        {exercice ? (
          <>
            <Button variant="ghost" onClick={versLeChapitre} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> {dossierId ? "Retour au dossier" : "Tous les exercices"}</Button>
            {graine > 0 && (
              <SerieExercice chapitre={chapitre} exerciceId={exercice.id} graine={graine} onNouvelle={() => commencer(exercice.id)} onQuitter={versLeChapitre} onTermine={serieTerminee} libelleQuitter={dossierId ? "Retour au dossier" : undefined} />
            )}
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour</Button>
            <div className="mb-2 flex items-center gap-3">
              <MousePointerClick className="h-8 w-8 text-rainbow-purple" aria-hidden="true" />
              <h1 className="font-display text-3xl text-foreground">Exercices interactifs</h1>
            </div>
            <p className="mb-6 max-w-2xl text-muted-foreground">
              Chaque série compte {NB_QUESTIONS} questions. Tu as trois essais par question et un indice si tu bloques : plus tu trouves vite, plus tu gagnes de points. Les nombres changent à chaque nouvelle série.
            </p>

            <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Classe">
              {NIVEAUX.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  role="tab"
                  aria-selected={n.id === niveau}
                  onClick={() => aller({ classe: n.id })}
                  className={`rounded-full px-5 py-2 font-display text-base font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                    n.id === niveau ? "bg-primary text-primary-foreground shadow-sm" : "bg-white text-foreground ring-1 ring-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {n.titre}
                </button>
              ))}
            </div>

            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Chapitre</p>
            <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Chapitre">
              {chapitres.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={c.id === chapitre.id}
                  onClick={() => aller({ classe: niveau, chapitre: c.id })}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                    c.id === chapitre.id ? "bg-secondary text-secondary-foreground shadow-sm ring-1 ring-secondary" : "bg-white text-foreground ring-1 ring-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {c.titre}
                </button>
              ))}
            </div>
            <p className="mb-6 text-muted-foreground">{chapitre.description}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              {chapitre.exercices.map((e, i) => {
                const mixte = e.id === "melange";
                const m = meilleur(chapitre.id, e.id);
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
    </PageTheme>
  );
};

export default ExercicesInteractifs;
