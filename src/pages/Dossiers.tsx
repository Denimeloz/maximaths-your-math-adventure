// Les dossiers d'exercices donnés par le professeur : l'élève voit ceux de sa classe et où il en est.
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarClock, Check, FolderOpen, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import PageTheme from "@/components/PageTheme";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import { useAuth } from "@/contexts/AuthContext";
import { levelLabel } from "@/lib/levels";
import { avancement, dateCourte, dateHeure, enRetard, etatExercice, libelleExercice, lienExercice, lireDossiers, lireSeries, type Dossier, type Serie } from "@/lib/dossiers";
import { cn } from "@/lib/utils";

const Barre = ({ pourcentage }: { pourcentage: number }) => (
  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={pourcentage} aria-valuemin={0} aria-valuemax={100}>
    <div className={cn("h-full rounded-full transition-all", pourcentage === 100 ? "bg-emerald-500" : "bg-primary")} style={{ width: `${pourcentage}%` }} />
  </div>
);

const Limite = ({ dossier, retard }: { dossier: Dossier; retard: boolean }) =>
  dossier.date_limite ? (
    <span className={cn("inline-flex items-center gap-1 text-sm", retard ? "font-semibold text-destructive" : "text-muted-foreground")}>
      <CalendarClock className="h-4 w-4" aria-hidden="true" />
      {retard ? "En retard, à rendre le " : "À faire avant le "}
      {dateCourte(dossier.date_limite)}
    </span>
  ) : null;

const Dossiers = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isLoading: connexion } = useAuth();
  const [dossiers, setDossiers] = useState<Dossier[] | null>(null);
  const [series, setSeries] = useState<Serie[]>([]);
  const [echec, setEchec] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([lireDossiers(), lireSeries(user.id)])
      .then(([d, s]) => {
        // un élève ne voit que le publié ; un administrateur voit aussi les brouillons (la base le décide)
        setDossiers(d);
        setSeries(s);
      })
      .catch((e: Error) => setEchec(e.message));
  }, [user]);

  const dossier = id ? dossiers?.find((d) => d.id === id) : undefined;

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-3xl px-4 pb-14 pt-24">
        <Button variant="ghost" onClick={() => (id ? navigate("/dossiers") : navigate(-1))} className="mb-4 gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {id ? "Mes dossiers" : "Retour"}
        </Button>

        <div className="mb-2 flex items-center gap-3">
          <FolderOpen className="h-8 w-8 text-rainbow-purple" aria-hidden="true" />
          <h1 className="font-display text-3xl text-foreground">{dossier ? dossier.titre : "Mes dossiers"}</h1>
        </div>

        {connexion ? (
          <Loader2 className="mt-8 h-6 w-6 animate-spin text-muted-foreground" aria-label="Chargement" />
        ) : !user ? (
          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="mb-4 text-foreground">Connecte-toi avec ton pseudo et ton code pour voir les dossiers d'exercices de ta classe.</p>
            <Button asChild>
              <Link to="/auth">Me connecter</Link>
            </Button>
          </div>
        ) : echec ? (
          <p className="mt-6 text-destructive">Les dossiers sont indisponibles : {echec}</p>
        ) : !dossiers ? (
          <Loader2 className="mt-8 h-6 w-6 animate-spin text-muted-foreground" aria-label="Chargement" />
        ) : id ? (
          dossier ? (
            <>
              <p className="mb-1 text-muted-foreground">
                {levelLabel(dossier.classe)}
                {!dossier.publie && " · brouillon, invisible pour les élèves"}
              </p>
              {dossier.description && <p className="mb-3 text-foreground">{dossier.description}</p>}
              <div className="mb-5 space-y-2">
                <Limite dossier={dossier} retard={enRetard(dossier, avancement(series, dossier))} />
                <Barre pourcentage={avancement(series, dossier).pourcentage} />
                <p className="text-sm text-muted-foreground">
                  {avancement(series, dossier).faits} exercice{avancement(series, dossier).faits > 1 ? "s" : ""} sur {dossier.exercices.length} fait
                  {avancement(series, dossier).faits > 1 ? "s" : ""}
                </p>
              </div>
              <ul className="space-y-3">
                {dossier.exercices.map((item, i) => {
                  const nom = libelleExercice(item.chapitre_id, item.exercice_id);
                  const etat = etatExercice(series, dossier, item);
                  return (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                      <span
                        className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm", etat.fait ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600")}
                        aria-hidden="true"
                      >
                        {etat.fait ? <Check className="h-5 w-5" /> : i + 1}
                      </span>
                      <span className="min-w-40 flex-1">
                        <span className="block font-semibold text-foreground"><Maths texte={nom.exercice} /></span>
                        <span className="text-sm text-muted-foreground">
                          {nom.niveau} · {nom.chapitre}
                          {etat.fait && etat.dernier && ` · meilleur score ${etat.meilleur} % · fait le ${dateHeure(etat.dernier)}`}
                        </span>
                      </span>
                      <Button asChild variant={etat.fait ? "outline" : "default"} size="sm" className="gap-2">
                        <Link to={lienExercice(dossier, item)}>
                          {etat.fait ? "Refaire" : "Commencer"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </li>
                  );
                })}
              </ul>
              {isAdmin && <p className="mt-6 text-sm text-muted-foreground">Compte administrateur : tes séries ne sont pas enregistrées. Le suivi des élèves est dans l'administration.</p>}
            </>
          ) : (
            <p className="mt-6 text-muted-foreground">Ce dossier n'existe pas, ou il n'est pas destiné à ta classe.</p>
          )
        ) : dossiers.length === 0 ? (
          <p className="mt-6 text-muted-foreground">Aucun dossier pour le moment. Ton professeur t'en proposera ici.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            {dossiers.map((d) => {
              const a = avancement(series, d);
              return (
                <li key={d.id}>
                  <Link
                    to={`/dossiers/${d.id}`}
                    className="block rounded-3xl bg-white p-5 shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display text-xl text-foreground">{d.titre}</span>
                      <span className="text-sm text-muted-foreground">
                        {levelLabel(d.classe)}
                        {!d.publie && " · brouillon"}
                      </span>
                    </span>
                    <span className="mt-2 block">
                      <Limite dossier={d} retard={enRetard(d, a)} />
                    </span>
                    <span className="mt-3 block">
                      <Barre pourcentage={a.pourcentage} />
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {a.faits} / {a.total} exercices faits
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Dossiers;
