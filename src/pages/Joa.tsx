// MaxiJOA : les Jeux Olympiques d'Automatismes, du calcul mental en trois épreuves (tir à l'arc, saut à la perche,
// 110 m haies), trois niveaux (Bronze, Argent, Or) et 20 fiches de calcul. Pas de compte : on joue, on a sa note
// sur 20, et son meilleur score reste sur l'appareil.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Footprints, Loader2, Medal, MoveUp, Play, Target, Timer } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTheme from "@/components/PageTheme";
import { Button } from "@/components/ui/button";
import Bilan from "@/components/joa/Bilan";
import Feuille from "@/components/joa/Feuille";
import Haies from "@/components/joa/Haies";
import {
  corrigerFeuille, ErreurJoa, garderReglages, lireCatalogue, lireRecord, lireReglages, noterRecord, tirerEpreuve,
  type Bilan as BilanType, type Catalogue, type Choix, type Epreuve, type EpreuveTiree, type InfoEpreuve, type Reponse,
} from "@/lib/joa/api";
import { cn } from "@/lib/utils";

const ICONES: Record<Epreuve, typeof Target> = { arc: Target, perche: MoveUp, haies: Footprints };

const NOM_NIVEAU: Record<Choix, string> = { bronze: "Bronze", argent: "Argent", or: "Or", progressif: "Progressif" };
const AIDE_NIVEAU: Record<Choix, string> = {
  bronze: "Les calculs les plus simples de chaque fiche.",
  argent: "Un cran plus difficile.",
  or: "Les calculs de champion.",
  progressif: "7 Bronze, puis 7 Argent, puis 6 Or.",
};
const COULEUR_NIVEAU: Record<Choix, string> = {
  bronze: "text-orange-700", argent: "text-slate-400", or: "text-amber-500", progressif: "text-primary",
};

const duree = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}` : `${s} s`);

type Etape =
  | { nom: "choix" }
  | { nom: "charge" }
  | { nom: "pret"; tiree: EpreuveTiree }
  | { nom: "jeu"; tiree: EpreuveTiree }
  | { nom: "correction"; tiree: EpreuveTiree }
  | { nom: "bilan"; tiree: EpreuveTiree; bilan: BilanType; record: { meilleur?: number; nouveau: boolean } };

// ---------- le choix de l'épreuve ----------

interface Reglage {
  epreuve: Epreuve;
  niveau: Choix;
  fiches: number[];
}

const Choix_ = ({ catalogue, depart, onJouer, erreur }: { catalogue: Catalogue; depart: Reglage; onJouer: (r: Reglage) => void; erreur: string }) => {
  const [epreuve, setEpreuve] = useState<Epreuve>(depart.epreuve);
  const [niveau, setNiveau] = useState<Choix>(depart.niveau);
  const [fiches, setFiches] = useState<number[]>(depart.fiches);
  const numeros = catalogue.fiches.map((f) => f.numero);
  const info = catalogue.epreuves.find((e) => e.code === epreuve)!;
  const record = lireRecord(epreuve, niveau);

  const basculer = (n: number) => setFiches((f) => (f.includes(n) ? f.filter((x) => x !== n) : [...f, n].sort((a, b) => a - b)));
  const preset = (liste: number[]) => setFiches(liste.filter((n) => numeros.includes(n)));

  return (
    <div className="space-y-8">
      <section aria-labelledby="joa-epreuve">
        <h2 id="joa-epreuve" className="mb-3 font-display text-2xl font-semibold">1. Choisis ton épreuve</h2>
        <div className="grid gap-4 md:grid-cols-3" role="radiogroup" aria-labelledby="joa-epreuve">
          {catalogue.epreuves.map((e) => {
            const Icone = ICONES[e.code];
            const actif = e.code === epreuve;
            return (
              <button
                key={e.code}
                type="button"
                role="radio"
                aria-checked={actif}
                onClick={() => setEpreuve(e.code)}
                className={cn("card-sticker flex flex-col gap-2 bg-card p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", actif && "ring-4 ring-primary")}
              >
                <span className="flex items-center gap-2 font-display text-xl font-semibold"><Icone className="h-6 w-6 text-primary" aria-hidden="true" /> {e.titre}</span>
                <span className="text-sm text-muted-foreground">{e.regle}</span>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold"><Timer className="h-4 w-4" aria-hidden="true" /> {e.parQuestion ? `${duree(e.temps)} par question` : `${duree(e.temps)} en tout`}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="joa-niveau">
        <h2 id="joa-niveau" className="mb-3 font-display text-2xl font-semibold">2. Choisis ton niveau</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-labelledby="joa-niveau">
          {catalogue.niveaux.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={n === niveau}
              onClick={() => setNiveau(n)}
              className={cn("card-sticker flex flex-col gap-1 bg-card p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", n === niveau && "ring-4 ring-primary")}
            >
              <span className={cn("flex items-center gap-2 font-display text-lg font-semibold", COULEUR_NIVEAU[n])}><Medal className="h-5 w-5" aria-hidden="true" /> {NOM_NIVEAU[n]}</span>
              <span className="text-sm text-muted-foreground">{AIDE_NIVEAU[n]}</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="joa-fiches">
        <h2 id="joa-fiches" className="mb-1 font-display text-2xl font-semibold">3. Choisis tes fiches</h2>
        <p className="mb-3 text-muted-foreground">Chaque fiche travaille une astuce de calcul. Les 20 questions mélangent les fiches cochées.</p>
        <div className="mb-3 flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => preset(numeros.filter((n) => n <= 10))}>Fiches 1 à 10 (entiers)</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => preset(numeros.filter((n) => n > 10))}>Fiches 11 à 20 (décimaux)</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => preset(numeros)}>Toutes</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setFiches([])}>Aucune</Button>
        </div>
        <ul className="grid gap-2 md:grid-cols-2">
          {catalogue.fiches.map((f) => (
            <li key={f.numero}>
              <label className={cn("flex cursor-pointer items-start gap-3 rounded-xl border-2 bg-card p-3 transition-colors", fiches.includes(f.numero) ? "border-primary bg-primary/5" : "border-border")}>
                <input type="checkbox" className="mt-1 h-4 w-4" checked={fiches.includes(f.numero)} onChange={() => basculer(f.numero)} />
                <span><span className="font-semibold">{f.numero}.</span> {f.titre}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      {erreur && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <Button size="lg" disabled={fiches.length === 0} onClick={() => onJouer({ epreuve, niveau, fiches })}>
          <Play className="mr-2 h-5 w-5" aria-hidden="true" /> {info.titre} : c'est parti
        </Button>
        {fiches.length === 0 && <span className="text-sm text-muted-foreground">Coche au moins une fiche.</span>}
        {record !== undefined && <span className="text-sm text-muted-foreground">Ton record à cette épreuve : {record} / {catalogue.questions}</span>}
      </div>
    </div>
  );
};

// ---------- la page ----------

const Joa = () => {
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [erreur, setErreur] = useState("");
  const [etape, setEtape] = useState<Etape>({ nom: "choix" });
  const [dernier, setDernier] = useState<Reglage | null>(null);

  useEffect(() => {
    lireCatalogue().then(setCatalogue, (e) => setErreur(e.message));
  }, []);

  const depart = useMemo<Reglage>(() => {
    const garde = lireReglages();
    const existantes = new Set(catalogue?.fiches.map((f) => f.numero));
    const fiches = garde?.fiches.filter((n) => existantes.has(n)) ?? [];
    return {
      epreuve: garde?.epreuve ?? "arc",
      niveau: garde?.niveau ?? "bronze",
      fiches: fiches.length ? fiches : [...existantes].filter((n) => n <= 10),
    };
  }, [catalogue]);

  const lancer = useCallback(async (r: Reglage) => {
    setErreur("");
    setEtape({ nom: "charge" });
    setDernier(r);
    garderReglages(r);
    try {
      setEtape({ nom: "pret", tiree: await tirerEpreuve(r.epreuve, r.niveau, r.fiches) });
    } catch (e) {
      setErreur(e instanceof ErreurJoa ? e.message : "MaxiJOA est indisponible pour le moment.");
      setEtape({ nom: "choix" });
    }
  }, []);

  const rendre = useCallback(async (tiree: EpreuveTiree, reponses: Reponse[]) => {
    setEtape({ nom: "correction", tiree });
    try {
      const bilan = await corrigerFeuille(tiree.epreuve, reponses);
      const avant = lireRecord(tiree.epreuve, tiree.niveau);
      const nouveau = noterRecord(tiree.epreuve, tiree.niveau, bilan.score);
      setEtape({ nom: "bilan", tiree, bilan, record: { meilleur: nouveau ? bilan.score : avant, nouveau } });
    } catch (e) {
      setErreur(e instanceof ErreurJoa ? e.message : "La correction a échoué. Réessaie.");
      setEtape({ nom: "choix" });
    }
  }, []);

  const infoDe = (e: Epreuve): InfoEpreuve => catalogue!.epreuves.find((x) => x.code === e)!;
  const titre = etape.nom === "bilan" || etape.nom === "jeu" || etape.nom === "pret" ? infoDe(etape.tiree.epreuve).titre : null;

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-5xl px-4 pb-14 pt-24">
        <header className="mb-8">
          <h1 className="flex items-center gap-3 font-display text-3xl font-semibold md:text-4xl">
            <Medal className="h-9 w-9 text-primary" aria-hidden="true" />
            MaxiJOA{titre && <span className="text-muted-foreground"> · {titre}</span>}
          </h1>
          {etape.nom === "choix" && (
            <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
              Les Jeux Olympiques d'Automatismes : du calcul mental, vite et bien. Trois épreuves, trois niveaux, une note sur 20 et une médaille. Pas de compte : choisis et joue.
            </p>
          )}
        </header>

        {erreur && etape.nom !== "choix" && <p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}
        {!catalogue && !erreur && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Chargement" />}
        {!catalogue && erreur && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}

        {catalogue && etape.nom === "choix" && <Choix_ catalogue={catalogue} depart={dernier ?? depart} onJouer={lancer} erreur={erreur} />}
        {(etape.nom === "charge" || etape.nom === "correction") && (
          <p className="flex items-center gap-3 text-lg text-muted-foreground" role="status">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> {etape.nom === "charge" ? "On prépare ta feuille…" : "On corrige ta feuille…"}
          </p>
        )}

        {catalogue && etape.nom === "pret" && (
          <div className="card-sticker mx-auto max-w-xl bg-card p-6 text-center sm:p-8">
            <h2 className="font-display text-2xl font-semibold">Prêt ?</h2>
            <p className="mt-2 text-muted-foreground">{infoDe(etape.tiree.epreuve).regle}</p>
            <p className="mt-3 font-semibold">{NOM_NIVEAU[etape.tiree.niveau]} · {etape.tiree.questions.length} questions</p>
            <Button size="lg" className="mt-5" onClick={() => setEtape({ nom: "jeu", tiree: etape.tiree })}>
              <Play className="mr-2 h-5 w-5" aria-hidden="true" /> Je démarre le chrono
            </Button>
            <div><Button variant="ghost" className="mt-2" onClick={() => setEtape({ nom: "choix" })}>Changer de choix</Button></div>
          </div>
        )}

        {catalogue && etape.nom === "jeu" && (etape.tiree.parQuestion
          ? <Haies tiree={etape.tiree} info={infoDe(etape.tiree.epreuve)} onRendre={(r) => rendre(etape.tiree, r)} />
          : <Feuille tiree={etape.tiree} info={infoDe(etape.tiree.epreuve)} onRendre={(r) => rendre(etape.tiree, r)} />)}

        {catalogue && etape.nom === "bilan" && (
          <Bilan
            info={infoDe(etape.tiree.epreuve)}
            bilan={etape.bilan}
            record={etape.record}
            onRejouer={() => lancer({ epreuve: etape.tiree.epreuve, niveau: etape.tiree.niveau, fiches: etape.tiree.fiches })}
            onChanger={() => setEtape({ nom: "choix" })}
          />
        )}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Joa;
