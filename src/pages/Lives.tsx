// Les lives : les séances en direct annoncées par le professeur, classe par classe. Le lien s'ouvre un quart d'heure avant.
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarClock, ExternalLink, Loader2, PlayCircle, Video } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTheme from "@/components/PageTheme";
import OngletsClasses from "@/components/classes/OngletsClasses";
import { Button } from "@/components/ui/button";
import { livesDeLaClasse } from "@/lib/lives/api";
import { AVANT_MINUTES, dateLongue, dureeCourte, ranger, rejoignable, replayDisponible, statutLive, type Live } from "@/lib/lives/lives";
import { NIVEAUX_JEU, niveauJeuDepuis, type NiveauJeu } from "@/lib/jeux/enquetes";
import { cn } from "@/lib/utils";

const Carte = ({ live, maintenant }: { live: Live; maintenant: Date }) => {
  const statut = statutLive(live, maintenant);
  const replay = replayDisponible(live, maintenant);
  return (
    <li className={cn("card-sticker flex flex-col gap-2 bg-card p-5", statut === "en-cours" && "ring-4 ring-primary", statut === "termine" && "opacity-70")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-semibold">{live.title}</h3>
        {statut === "en-cours" && <span className="rounded-full bg-red-600 px-3 py-0.5 text-sm font-bold text-white">En direct</span>}
        {statut === "bientot" && <span className="rounded-full bg-amber-500 px-3 py-0.5 text-sm font-bold text-white">Bientôt</span>}
      </div>
      <p className="flex items-center gap-2 text-muted-foreground">
        <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" /> {dateLongue(live.starts_at)} (heure d'Abidjan) · {dureeCourte(live.duration_minutes)}
      </p>
      {live.description && <p>{live.description}</p>}
      {rejoignable(statut) ? (
        <Button asChild size="lg" className="mt-2 w-fit gap-2">
          <a href={live.link} target="_blank" rel="noopener noreferrer"><Video className="h-5 w-5" aria-hidden="true" /> Rejoindre le live <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
        </Button>
      ) : statut === "a-venir" ? (
        <p className="text-sm text-muted-foreground">Le lien s'ouvre {AVANT_MINUTES} minutes avant le début.</p>
      ) : replay ? (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground">Ce live est terminé.</p>
          <Button asChild size="lg" variant="outline" className="w-fit gap-2">
            <a href={replay} target="_blank" rel="noopener noreferrer"><PlayCircle className="h-5 w-5" aria-hidden="true" /> Revoir le live <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Ce live est terminé.</p>
      )}
    </li>
  );
};

const Lives = () => {
  const [params, setParams] = useSearchParams();
  const niveau: NiveauJeu = niveauJeuDepuis(params.get("classe")) ?? "3eme";
  const [lives, setLives] = useState<Live[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [maintenant, setMaintenant] = useState(() => new Date());

  useEffect(() => {
    let courant = true;
    setLives(null);
    setErreur("");
    livesDeLaClasse(niveau).then((l) => courant && setLives(l), (e: Error) => courant && setErreur(e.message));
    return () => { courant = false; };
  }, [niveau]);

  // l'état des séances (bientôt, en direct) se met à jour sans recharger la page
  useEffect(() => {
    const id = window.setInterval(() => setMaintenant(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const { prochains, passes } = useMemo(() => ranger(lives ?? [], maintenant), [lives, maintenant]);

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-4xl px-4 pb-14 pt-24">
        <header className="mb-6">
          <h1 className="flex items-center gap-3 font-display text-3xl font-semibold md:text-4xl">
            <Video className="h-9 w-9 text-primary" aria-hidden="true" /> MaxiLive
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
            Des séances en direct avec ton professeur : méthodes, exercices corrigés, questions. Choisis ta classe et rejoins le live à l'heure.
          </p>
        </header>

        <OngletsClasses onglets classes={NIVEAUX_JEU} choisie={niveau} onChoisir={(classe) => setParams({ classe })} className="mb-6" />

        {erreur && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}
        {!lives && !erreur && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Chargement" />}

        {lives && (
          <>
            <h2 className="mb-3 font-display text-2xl font-semibold">À venir</h2>
            {prochains.length ? (
              <ul className="space-y-4">{prochains.map((l) => <Carte key={l.id} live={l} maintenant={maintenant} />)}</ul>
            ) : (
              <p className="rounded-2xl border-2 border-dashed border-border p-6 text-muted-foreground">Aucun live prévu pour cette classe pour le moment. Reviens bientôt !</p>
            )}
            {passes.length > 0 && (
              <>
                <h2 className="mb-3 mt-10 font-display text-2xl font-semibold">Déjà passés</h2>
                <ul className="space-y-4">{passes.slice(0, 5).map((l) => <Carte key={l.id} live={l} maintenant={maintenant} />)}</ul>
              </>
            )}
          </>
        )}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Lives;
