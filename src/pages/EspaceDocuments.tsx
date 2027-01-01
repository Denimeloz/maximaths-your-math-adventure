// « Documents et dossiers » (01/01/2027) : les dossiers d'exercices du professeur et l'accès aux cours de la classe.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CalendarClock, ClipboardList, FileText, FolderOpen, Loader2 } from "lucide-react";
import EspaceLayout from "@/components/espace/EspaceLayout";
import { useAuth } from "@/contexts/AuthContext";
import { avancement, dateCourte, enRetard, lireDossiers, lireSeries, type Dossier, type Serie } from "@/lib/dossiers";
import { isLevelId, levelLabel } from "@/lib/levels";
import { estNatif } from "@/lib/natif";
import { cn } from "@/lib/utils";

const EspaceDocuments = () => {
  const { user, profile, isAdmin } = useAuth();
  const [dossiers, setDossiers] = useState<Dossier[] | null>(null);
  const [series, setSeries] = useState<Serie[]>([]);
  const [echec, setEchec] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([lireDossiers(), lireSeries(user.id)])
      .then(([d, s]) => {
        setDossiers(d);
        setSeries(s);
      })
      .catch((e: Error) => setEchec(e.message));
  }, [user]);

  const classes = (profile?.classes ?? []).filter(isLevelId);

  return (
    <EspaceLayout>
      <header>
        <h1 className="font-display text-3xl text-foreground">Documents et dossiers</h1>
        <p className="mt-1 font-body text-muted-foreground">Les dossiers d’exercices de ton professeur, et les cours de ta classe.</p>
      </header>

      <section className="card-cartoon space-y-3 border-border bg-card p-5">
        <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
          <FolderOpen className="h-5 w-5 text-rainbow-purple" aria-hidden="true" /> Mes dossiers
        </h2>
        {echec ? (
          <p className="text-destructive">Les dossiers sont indisponibles : {echec}</p>
        ) : !dossiers ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-label="Chargement" />
        ) : dossiers.length === 0 ? (
          <p className="font-body text-muted-foreground">Aucun dossier pour le moment. Ton professeur t’en proposera ici.</p>
        ) : (
          <ul className="space-y-3">
            {dossiers.map((d) => {
              const a = avancement(series, d);
              const retard = enRetard(d, a);
              return (
                <li key={d.id}>
                  <Link to={`/dossiers/${d.id}`} className="block rounded-2xl border border-border p-4 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display text-lg text-foreground">{d.titre}</span>
                      <span className="text-sm text-muted-foreground">{levelLabel(d.classe)}{!d.publie && " · brouillon"}</span>
                    </span>
                    {d.date_limite && (
                      <span className={cn("mt-1 inline-flex items-center gap-1 text-sm", retard ? "font-semibold text-destructive" : "text-muted-foreground")}>
                        <CalendarClock className="h-4 w-4" aria-hidden="true" /> {retard ? "En retard, à rendre le " : "À faire avant le "}{dateCourte(d.date_limite)}
                      </span>
                    )}
                    <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={a.pourcentage} aria-valuemin={0} aria-valuemax={100}>
                      <span className={cn("block h-full rounded-full", a.pourcentage === 100 ? "bg-emerald-500" : "bg-primary")} style={{ width: `${a.pourcentage}%` }} />
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{a.faits} / {a.total} exercices faits</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {isAdmin && <p className="text-sm text-muted-foreground">Compte administrateur : tu vois aussi les brouillons.</p>}
      </section>

      <section className="card-cartoon space-y-3 border-border bg-card p-5">
        <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
          <BookOpen className="h-5 w-5 text-rainbow-blue" aria-hidden="true" /> Les cours de ma classe
        </h2>
        {classes.length ? (
          <ul className="space-y-2">
            {classes.map((c) => (
              <li key={c} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border p-3">
                <span className="font-display text-foreground">{levelLabel(c)}</span>
                <span className="flex flex-wrap gap-3 text-sm font-semibold">
                  <Link to={`/niveau/${c}/cours`} className="inline-flex items-center gap-1 text-primary">Cours <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                  <Link to={`/niveau/${c}/exercices-entrainement`} className="inline-flex items-center gap-1 text-primary"><ClipboardList className="h-3.5 w-3.5" aria-hidden="true" /> Exercices</Link>
                  <Link to={`/niveau/${c}/devoirs`} className="inline-flex items-center gap-1 text-primary">Devoirs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-body text-muted-foreground">Ta classe n’est pas encore renseignée. Écris-nous depuis ton profil pour qu’on la mette à jour.</p>
        )}
      </section>

      {estNatif() && (
        <section className="card-cartoon space-y-3 border-border bg-card p-5">
          <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
            <FileText className="h-5 w-5 text-rainbow-green" aria-hidden="true" /> Sur ce téléphone
          </h2>
          <p className="font-body text-muted-foreground">Les documents que tu as ouverts restent disponibles sans connexion.</p>
          <Link to="/mes-documents" className="inline-flex items-center gap-1 font-semibold text-primary">Mes documents hors connexion <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>
      )}
    </EspaceLayout>
  );
};

export default EspaceDocuments;
