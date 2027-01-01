// Le tableau de bord de l'espace élève (01/01/2027) : ce qu'il faut savoir en un coup d'œil en arrivant,
// et de quoi reprendre le travail là où on l'avait laissé.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight, CalendarClock, Check, Flame, FolderOpen, Gamepad2, Grid3x3, Loader2, PenLine, PlayCircle, Settings, ShieldCheck, Sparkles, Target, Video, X, Zap,
  type LucideIcon,
} from "lucide-react";
import EspaceLayout from "@/components/espace/EspaceLayout";
import Maths from "@/components/quiz/Maths";
import { lireNotions } from "@/components/suivi/BilanGlobal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { avancement, dateCourte, enRetard, libelleExercice, lienExercice, lireDossiers, lireSeries, type Dossier, type Serie } from "@/lib/dossiers";
import { estCompteEleve, identifiantAffiche } from "@/lib/eleves";
import { encouragement, rythme, salutation } from "@/lib/espace";
import { identiteGoogle } from "@/lib/google";
import { niveauJeuDepuis } from "@/lib/jeux/enquetes";
import { levelLabel } from "@/lib/levels";
import { livesDeLaClasse } from "@/lib/lives/api";
import { dateLongue, ranger, rejoignable, statutLive, type Live } from "@/lib/lives/lives";
import { estNatif } from "@/lib/natif";
import { lireNotes, type Note } from "@/lib/quiz/notes";
import type { Notion } from "@/lib/suivi/bilan";
import { cn } from "@/lib/utils";

interface Donnees {
  series: Serie[];
  notes: Note[];
  notions: Notion[];
  dossiers: Dossier[];
  live: Live | null;
}

const Bloc = ({ titre, icone: Icone, couleur, lien, children, className }: {
  titre: string;
  icone: LucideIcon;
  couleur: string;
  lien?: { vers: string; texte: string };
  children: ReactNode;
  className?: string;
}) => (
  <section className={cn("card-cartoon space-y-3 border-border bg-card p-5", className)}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
        <Icone className={cn("h-5 w-5", couleur)} aria-hidden="true" /> {titre}
      </h2>
      {lien && (
        <Link to={lien.vers} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
          {lien.texte} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
    {children}
  </section>
);

const ACCES: { vers: string; titre: string; detail: string; icone: LucideIcon; couleur: string }[] = [
  { vers: "/quiz", titre: "MaxiQuiz", detail: "Teste-toi", icone: Target, couleur: "bg-sky-100 text-sky-700" },
  { vers: "/exercices-interactifs", titre: "Exercices", detail: "Entraîne-toi", icone: PenLine, couleur: "bg-violet-100 text-violet-700" },
  { vers: "/tables", titre: "MaxiTables", detail: "Les tables en jouant", icone: Grid3x3, couleur: "bg-amber-100 text-amber-800" },
  { vers: "/espace-game", titre: "Espace Game", detail: "Des jeux de maths", icone: Gamepad2, couleur: "bg-pink-100 text-pink-700" },
  { vers: "/automatismes", titre: "Automatismes", detail: "Calcule vite", icone: Zap, couleur: "bg-emerald-100 text-emerald-700" },
  { vers: "/lives", titre: "MaxiLive", detail: "Les séances en direct", icone: Video, couleur: "bg-red-100 text-red-700" },
];

const Espace = () => {
  const { user, profile, isAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [donnees, setDonnees] = useState<Donnees | null>(null);
  const [maintenant] = useState(() => new Date());

  const classe = profile?.classes?.[0];

  useEffect(() => {
    if (!user || isAdmin) return;
    let actuel = true;
    const niveau = niveauJeuDepuis(classe ?? null);
    // une source illisible n'empêche pas les autres de s'afficher
    Promise.all([
      lireSeries(user.id).catch(() => [] as Serie[]),
      lireNotes(user.id, 60).catch(() => [] as Note[]),
      lireNotions(user.id, true).catch(() => [] as Notion[]),
      lireDossiers().catch(() => [] as Dossier[]),
      niveau ? livesDeLaClasse(niveau).catch(() => [] as Live[]) : Promise.resolve([] as Live[]),
    ]).then(([series, notes, notions, dossiers, lives]) => {
      if (!actuel) return;
      setDonnees({ series, notes, notions, dossiers, live: ranger(lives, new Date()).prochains[0] ?? null });
    });
    return () => {
      actuel = false;
    };
  }, [user, isAdmin, classe]);

  const rythmeEleve = useMemo(
    () => (donnees ? rythme([...donnees.series.map((s) => s.created_at), ...donnees.notes.map((n) => n.created_at)], maintenant) : null),
    [donnees, maintenant],
  );

  const prenom = profile?.first_name?.split(/\s+/)[0] || (user ? identifiantAffiche(user.email) : "");
  const eleve = estCompteEleve(user?.email);
  const nouveau = params.has("nouveau");
  const reste = donnees?.dossiers.filter((d) => d.publie && avancement(donnees.series, d).pourcentage < 100) ?? [];
  const aFaire = [...reste].sort((a, b) => (a.date_limite ?? "9999").localeCompare(b.date_limite ?? "9999")).slice(0, 3);
  const faibles = donnees?.notions.filter((n) => n.statut === "faible").slice(0, 3) ?? [];
  const forts = donnees?.notions.filter((n) => n.statut === "fort").length ?? 0;
  const derniere = donnees?.series[0];
  const dernierNom = derniere ? libelleExercice(derniere.chapitre_id, derniere.exercice_id) : null;
  const lienReprise = derniere ? lienExercice({ id: derniere.dossier_id ?? "" }, derniere).replace(/&dossier=$/, "") : "";
  const statutDuLive = donnees?.live ? statutLive(donnees.live, maintenant) : null;
  const aTravailleAujourdhui = !!rythmeEleve?.semaine[6].actif;

  return (
    <EspaceLayout>
      {nouveau && (
        <div className="relative rounded-2xl border-2 border-rainbow-orange bg-rainbow-orange/10 p-4 pr-10">
          <p className="font-display text-lg">Bienvenue sur MAXIMATHS, {prenom} !</p>
          <p className="text-sm font-body">
            Ton compte est prêt{classe ? ` et rangé dans ta classe de ${levelLabel(classe)}` : ""}. Ton pseudo : <strong>{identifiantAffiche(user?.email)}</strong>.
            Ajoute ta photo dans <Link to="/profil" className="font-semibold text-primary underline underline-offset-4">ton profil</Link> et commence par un quiz pour que ton tableau de bord se remplisse.
          </p>
          <button type="button" onClick={() => setParams({}, { replace: true })} className="absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-rainbow-orange/20" aria-label="Fermer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Bandeau d'accueil */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071a3d] via-[#0B2E6A] to-[#123f8f] p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#F5B400]/15 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="min-w-0">
            <p className="font-body text-sm text-white/70">
              {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
              {classe ? ` · ${levelLabel(classe)}` : ""}
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl">
              {salutation(maintenant.getHours())}, <span className="text-[#F5B400]">{prenom}</span> !
            </h1>
            {!isAdmin && rythmeEleve && <p className="mt-2 max-w-md font-body text-white/85">{encouragement(rythmeEleve.serie, aTravailleAujourdhui)}</p>}
            {isAdmin && <p className="mt-2 max-w-md font-body text-white/85">Compte administrateur : le suivi des élèves est dans l’administration.</p>}
          </div>
          {!isAdmin && rythmeEleve && (
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="flex items-center gap-2 font-display text-2xl">
                <Flame className={cn("h-7 w-7", rythmeEleve.serie > 0 ? "text-[#F5B400]" : "text-white/40")} aria-hidden="true" />
                {rythmeEleve.serie} <span className="text-sm font-body text-white/70">jour{rythmeEleve.serie > 1 ? "s" : ""} d’affilée</span>
              </p>
              <ol className="mt-2 flex gap-1.5" aria-label="Les 7 derniers jours">
                {rythmeEleve.semaine.map((j) => (
                  <li key={j.cle} className="flex flex-col items-center gap-1 text-[10px] text-white/60">
                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full",
                        j.actif ? "bg-[#F5B400] text-[#0B2E6A]" : "bg-white/15",
                        j.aujourdhui && "ring-2 ring-white/70",
                      )}
                      title={j.actif ? "Tu as travaillé ce jour-là" : "Pas de travail ce jour-là"}
                    >
                      {j.actif && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    {j.lettre}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {isAdmin && (
        <Bloc titre="Administration" icone={Settings} couleur="text-rainbow-orange">
          <Button asChild className="gap-2"><Link to="/admin">Ouvrir l’administration <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
        </Bloc>
      )}

      {!isAdmin && !donnees && (
        <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Je prépare ton tableau de bord…</p>
      )}

      {!isAdmin && donnees && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Reprendre */}
            <Bloc titre="Reprendre" icone={PlayCircle} couleur="text-rainbow-blue">
              {derniere && dernierNom ? (
                <>
                  <p className="text-sm text-muted-foreground">Ta dernière série, le {dateCourte(derniere.created_at)} :</p>
                  <p className="font-semibold text-foreground"><Maths texte={dernierNom.exercice} /></p>
                  <p className="text-sm text-muted-foreground">{dernierNom.niveau} · {dernierNom.chapitre} · score {derniere.score}/{derniere.score_max}</p>
                  <Button asChild className="gap-2"><Link to={lienReprise}>Continuer <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
                </>
              ) : (
                <>
                  <p className="font-body text-foreground">Tu n’as pas encore fait d’exercice. Le plus simple pour démarrer : un MaxiQuiz, il dit tout de suite où tu en es.</p>
                  <Button asChild className="gap-2"><Link to="/quiz">Commencer un quiz <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
                </>
              )}
            </Bloc>

            {/* Points faibles */}
            <Bloc titre="À travailler en priorité" icone={Zap} couleur="text-destructive" lien={{ vers: "/espace/resultats", texte: "Tout voir" }}>
              {faibles.length ? (
                <ul className="space-y-2">
                  {faibles.map((n) => (
                    <li key={n.cle} className="flex items-center justify-between gap-3 rounded-2xl border border-border p-2.5">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold"><Maths texte={n.titre} /></span>
                        <span className="block truncate text-xs text-muted-foreground">{n.source} · {n.taux} %</span>
                      </span>
                      <Link to={n.lien} className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary">M’entraîner <ArrowRight className="h-3 w-3" aria-hidden="true" /></Link>
                    </li>
                  ))}
                </ul>
              ) : donnees.notions.length ? (
                <p className="font-body text-foreground">Rien de fragile pour l’instant : {forts > 0 ? `${forts} notion${forts > 1 ? "s" : ""} bien maîtrisée${forts > 1 ? "s" : ""}. ` : ""}Continue comme ça !</p>
              ) : (
                <p className="font-body text-muted-foreground">Fais un quiz, un exercice ou un jeu : tes points à travailler apparaîtront ici.</p>
              )}
            </Bloc>
          </div>

          {/* Dossiers du professeur */}
          <Bloc titre="Les dossiers de mon professeur" icone={FolderOpen} couleur="text-rainbow-purple" lien={{ vers: "/espace/documents", texte: "Tous mes dossiers" }}>
            {aFaire.length ? (
              <ul className="space-y-2">
                {aFaire.map((d) => {
                  const a = avancement(donnees.series, d);
                  const retard = enRetard(d, a);
                  return (
                    <li key={d.id}>
                      <Link to={`/dossiers/${d.id}`} className="block rounded-2xl border border-border p-3 transition-colors hover:bg-muted">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-semibold text-foreground">{d.titre}</span>
                          {d.date_limite && (
                            <span className={cn("inline-flex items-center gap-1 text-xs", retard ? "font-semibold text-destructive" : "text-muted-foreground")}>
                              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> {retard ? "En retard, à rendre le " : "À faire avant le "}{dateCourte(d.date_limite)}
                            </span>
                          )}
                        </span>
                        <span className="mt-2 block h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={a.pourcentage} aria-valuemin={0} aria-valuemax={100}>
                          <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(3, a.pourcentage)}%` }} />
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">{a.faits} / {a.total} exercices faits</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : donnees.dossiers.some((d) => d.publie) ? (
              <p className="flex items-center gap-2 font-body text-foreground"><Sparkles className="h-4 w-4 text-rainbow-orange" aria-hidden="true" /> Tous tes dossiers sont terminés. Bravo !</p>
            ) : (
              <p className="font-body text-muted-foreground">Aucun dossier pour le moment. Ton professeur t’en proposera ici.</p>
            )}
          </Bloc>

          {/* Prochain live */}
          {donnees.live && (
            <Bloc titre="Prochain MaxiLive" icone={Video} couleur="text-red-600" lien={{ vers: "/lives", texte: "Le planning" }}>
              <p className="font-semibold text-foreground">{donnees.live.title}</p>
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarClock className="h-4 w-4" aria-hidden="true" /> {dateLongue(donnees.live.starts_at)} (heure d’Abidjan)</p>
              {statutDuLive && rejoignable(statutDuLive) ? (
                <Button asChild className="gap-2"><a href={donnees.live.link} target="_blank" rel="noopener noreferrer"><Video className="h-4 w-4" aria-hidden="true" /> Rejoindre le live</a></Button>
              ) : (
                <p className="text-sm text-muted-foreground">Le lien s’ouvre 15 minutes avant le début.</p>
              )}
            </Bloc>
          )}

          {/* Protéger son compte */}
          {eleve && !estNatif() && !identiteGoogle(user) && (
            <Bloc titre="Protège ton compte" icone={ShieldCheck} couleur="text-emerald-600">
              <p className="font-body text-foreground">Relie ton propre compte Google : si tu oublies ton code, tu te connectes en un geste et tu en choisis un nouveau.</p>
              <Button asChild variant="outline"><Link to="/profil#google">Relier mon compte Google</Link></Button>
            </Bloc>
          )}
        </>
      )}

      {/* Accès rapides */}
      <section aria-label="S’entraîner et jouer" className="space-y-3">
        <h2 className="font-display text-lg text-foreground">S’entraîner et jouer</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ACCES.map((a) => (
            <li key={a.vers}>
              <Link to={a.vers} className="card-cartoon flex h-full items-center gap-3 border-border bg-card p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", a.couleur)}><a.icone className="h-6 w-6" aria-hidden="true" /></span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-foreground">{a.titre}</span>
                  <span className="block truncate text-xs text-muted-foreground">{a.detail}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

    </EspaceLayout>
  );
};

export default Espace;
