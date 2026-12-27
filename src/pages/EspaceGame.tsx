// Espace Game : des jeux intégrés au site. Premier jeu : les enquêtes de maths (façon cluedo).
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar, Check, Flame, Gem, Sunrise, Gamepad2, Swords, Grid2x2, Lightbulb, Puzzle, Search, Star, Type, X, Zap } from "lucide-react";
import Header from "@/components/Header";
import PageTheme from "@/components/PageTheme";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import EnigmesJeu from "@/components/jeux/EnigmesJeu";
import ChronoJeu from "@/components/jeux/ChronoJeu";
import MemoryJeu from "@/components/jeux/MemoryJeu";
import MotMystereJeu from "@/components/jeux/MotMystereJeu";
import QueteJeu from "@/components/jeux/QueteJeu";
import SerieExercice from "@/components/exercices/SerieExercice";
import OngletsClasses from "@/components/classes/OngletsClasses";
import { useSuivi } from "@/lib/suivi/suivi";
import { etat as etatQuete, lireAvancee, queteDe } from "@/lib/jeux/quete";
import { chapitreRituel, chapitresDuNiveau } from "@/lib/exercices/catalogue";
import { fr, type Niveau } from "@/lib/exercices/commun";
import { NB_ENIGMES, genererEnigme, genererSerieEnigmes, graineDuJour } from "@/lib/jeux/enigmes";
import {
  NB_INDICES_ENQUETE,
  NIVEAUX_JEU,
  SCENARIOS,
  estJuste,
  genererEnquete,
  niveauJeuDepuis,
  scoreEnquete,
  texteIndice,
  traitDe,
  type Enquete,
  type NiveauJeu,
} from "@/lib/jeux/enquetes";

const nouvelleGraine = () => 1 + Math.floor(Math.random() * 999_999);

// Avant la séparation des parcours de Première, les records étaient rangés sous « premiere » : la spé maths les garde.
const niveauStocke = (niveau: string) => (niveau === "premiere_spe" ? "premiere" : niveau);
const cleStockee = (cle: string) => cle.replace(":premiere_spe:", ":premiere:").replace(/:premiere_spe$/, ":premiere");
const cleScore = (niveau: string, scenario: string) => `maximaths:jeux:enquete:${niveauStocke(niveau)}:${scenario}`;
const meilleurScore = (niveau: string, scenario: string): number | null => {
  try {
    const v = localStorage.getItem(cleScore(niveau, scenario));
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
};
const garderScore = (niveau: string, scenario: string, score: number) => {
  try {
    const avant = meilleurScore(niveau, scenario);
    if (avant === null || score > avant) localStorage.setItem(cleScore(niveau, scenario), String(score));
  } catch {
    /* stockage indisponible : tant pis */
  }
};

// énigmes : meilleur score de la série, et énigme du jour (une par classe et par jour)
const cleSerie = (niveau: string) => `maximaths:jeux:enigmes:${niveau}:serie`;
const cleJour = (niveau: string, jour: number, jeu: "enigmes" | "rituel" = "enigmes") => `maximaths:jeux:${jeu}:${niveau}:jour:${jour}`;
const lire = (cle: string): number | null => {
  try {
    const v = localStorage.getItem(cleStockee(cle));
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
};
const ecrire = (cle: string, v: number, garderLeMeilleur = false) => {
  try {
    const avant = lire(cle);
    if (!garderLeMeilleur || avant === null || v > avant) localStorage.setItem(cleStockee(cle), String(v));
  } catch {
    /* stockage indisponible */
  }
};
const jourPrecedent = (d: Date) => new Date(d.getTime() - 86_400_000);
/** Nombre de jours de suite où l'énigme du jour a été faite (aujourd'hui compris, ou depuis hier). */
const serieDeJours = (niveau: string, jeu: "enigmes" | "rituel" = "enigmes"): number => {
  let d = new Date();
  if (lire(cleJour(niveau, graineDuJour(d), jeu)) === null) d = jourPrecedent(d);
  let n = 0;
  while (lire(cleJour(niveau, graineDuJour(d), jeu)) !== null && n < 400) {
    n++;
    d = jourPrecedent(d);
  }
  return n;
};

const initiales = (nom: string) => nom.replace(/^(M\.|Mme)\s*/, "").slice(0, 2).toUpperCase();

// ---------------------------------------------------------------- une enquête en cours

type Phase = "indices" | "fin";

const EnqueteJeu = ({ enquete, onNouvelle, onQuitter }: { enquete: Enquete; onNouvelle: () => void; onQuitter: () => void }) => {
  const suivre = useSuivi();
  const [obtenus, setObtenus] = useState(0);
  const [saisie, setSaisie] = useState("");
  const [essais, setEssais] = useState(0);
  const [aideVue, setAideVue] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [explication, setExplication] = useState<string | null>(null);
  const [premiersCoups, setPremiersCoups] = useState(0);
  const [aides, setAides] = useState(0);
  const [ratees, setRatees] = useState<number[]>([]);
  // les suspects que l'élève a barrés lui-même : le jeu n'en écarte aucun à sa place
  const [barres, setBarres] = useState<number[]>([]);
  const [choix, setChoix] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("indices");
  const [score, setScore] = useState(0);

  // nouvelle enquête : tout repart de zéro
  useEffect(() => {
    setObtenus(0); setSaisie(""); setEssais(0); setAideVue(false); setMessage(null); setExplication(null);
    setPremiersCoups(0); setAides(0); setRatees([]); setBarres([]); setChoix(null); setPhase("indices"); setScore(0);
  }, [enquete]);

  const enLice = enquete.suspects.filter((_, i) => !barres.includes(i) && !ratees.includes(i)).length;
  const problemeEnCours = obtenus < NB_INDICES_ENQUETE ? enquete.problemes[obtenus] : null;
  const coupable = enquete.suspects[enquete.coupable];

  const verifier = () => {
    if (!problemeEnCours || !saisie.trim()) return;
    const juste = estJuste(saisie, problemeEnCours);
    // noté une fois par problème : trouvé, ou pas trouvé au bout de trois essais
    if (juste ? essais < 3 : essais === 2) {
      suivre("jeux", enquete.niveau, "Problèmes des enquêtes", !juste ? 0 : essais === 0 && !aideVue ? 1 : 0.5);
    }
    if (juste) {
      setExplication(problemeEnCours.explication);
      setMessage({ ok: true, texte: `Indice débloqué : ${texteIndice(enquete, obtenus)}` });
      if (essais === 0 && !aideVue) setPremiersCoups((n) => n + 1);
    } else {
      setEssais((n) => n + 1);
      setMessage({ ok: false, texte: essais >= 1 ? "Pas encore. Tu peux demander un coup de pouce." : "Pas tout à fait, essaie encore." });
    }
  };

  const indiceSuivant = () => {
    setObtenus((n) => n + 1);
    setSaisie(""); setEssais(0); setAideVue(false); setMessage(null); setExplication(null);
  };

  const voirAide = () => {
    if (!aideVue) { setAideVue(true); setAides((n) => n + 1); }
  };

  const barrer = (i: number) => {
    setBarres((b) => (b.includes(i) ? b.filter((x) => x !== i) : [...b, i]));
    if (choix === i) setChoix(null);
  };

  const accuser = () => {
    if (choix === null) return;
    if (choix === enquete.coupable) {
      const s = scoreEnquete(premiersCoups, aides, ratees.length);
      setScore(s);
      garderScore(enquete.niveau, enquete.scenario.id, s);
      setPhase("fin");
    } else {
      setRatees((r) => [...r, choix]);
      setChoix(null);
    }
  };

  const indicesObtenus = Array.from({ length: obtenus }, (_, k) => texteIndice(enquete, k));
  const dernierIndiceValide = explication !== null; // l'indice vient d'être gagné, pas encore « validé »

  return (
    <div>
      <Button variant="ghost" onClick={onQuitter} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Toutes les enquêtes</Button>
      <div className="mb-1 flex items-center gap-3">
        <Search className="h-7 w-7 text-rainbow-purple" aria-hidden="true" />
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">{enquete.scenario.titre}</h1>
      </div>
      <p className="mb-6 max-w-3xl text-muted-foreground">{enquete.scenario.accroche}</p>

      {phase === "fin" ? (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Affaire résolue</p>
          <h2 className="mb-3 font-display text-3xl text-foreground">C'était {coupable.nom} !</h2>
          <p className="mx-auto mb-5 max-w-xl text-muted-foreground">
            {coupable.nom} avait pris {enquete.scenario.objet} dans {enquete.scenario.lieu}. Les trois indices {coupable.nom.startsWith("Mme") ? "la" : "le"} désignaient :
          </p>
          <ul className="mx-auto mb-6 max-w-md space-y-1 text-left">
            {enquete.attributs.map((_, k) => (
              <li key={k} className="flex items-start gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" /> {texteIndice(enquete, k)}</li>
            ))}
          </ul>
          <p className="mb-1 font-display text-5xl text-primary">{score} <span className="text-2xl text-muted-foreground">/ 100</span></p>
          <p className="mb-6 text-sm text-muted-foreground">
            {premiersCoups} indice{premiersCoups > 1 ? "s" : ""} au premier essai sans aide, {ratees.length} mauvaise{ratees.length > 1 ? "s" : ""} accusation{ratees.length > 1 ? "s" : ""}.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={onNouvelle} className="gap-2">Nouvelle enquête <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
            <Button variant="outline" onClick={onQuitter}>Choisir une autre enquête</Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          {/* le problème en cours */}
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6" aria-live="polite">
            {problemeEnCours ? (
              <>
                <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Indice {obtenus + 1} sur {NB_INDICES_ENQUETE}</p>
                <p className="mb-4 text-lg leading-relaxed text-foreground"><Maths texte={problemeEnCours.enonce} /></p>
                {problemeEnCours.precision && <p className="mb-3 text-sm text-muted-foreground">Réponse {problemeEnCours.precision}.</p>}

                {!dernierIndiceValide ? (
                  <>
                    <form className="flex flex-wrap items-center gap-3" onSubmit={(e) => { e.preventDefault(); verifier(); }}>
                      <label htmlFor="reponse-enquete" className="sr-only">Ta réponse</label>
                      <input
                        id="reponse-enquete"
                        value={saisie}
                        onChange={(e) => setSaisie(e.target.value)}
                        inputMode="text"
                        autoComplete="off"
                        enterKeyHint="done"
                        placeholder="Ta réponse"
                        className="h-11 w-40 rounded-xl border border-slate-300 bg-white px-3 text-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <Button type="submit" disabled={!saisie.trim()}>Vérifier</Button>
                      {essais >= 2 && !aideVue && (
                        <Button type="button" variant="outline" onClick={voirAide} className="gap-2"><Lightbulb className="h-4 w-4" aria-hidden="true" /> Coup de pouce</Button>
                      )}
                    </form>
                    {aideVue && (
                      <p className="mt-4 rounded-xl bg-amber-50 p-3 text-amber-900 ring-1 ring-amber-200"><Maths texte={problemeEnCours.indice} /></p>
                    )}
                    {message && !message.ok && <p className="mt-4 flex items-center gap-2 font-medium text-rose-700"><X className="h-5 w-5" aria-hidden="true" /> {message.texte}</p>}
                  </>
                ) : (
                  <div>
                    <p className="mb-3 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 font-medium text-emerald-800 ring-1 ring-emerald-200">
                      <Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /> {message?.texte}
                    </p>
                    <p className="mb-4 text-sm text-muted-foreground"><Maths texte={explication ?? ""} /></p>
                    <Button onClick={indiceSuivant} className="gap-2">{obtenus + 1 < NB_INDICES_ENQUETE ? "Indice suivant" : "Passer à l'accusation"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tous les indices sont là</p>
                <p className="text-lg leading-relaxed text-foreground">Compare chaque suspect avec ton carnet, barre ceux qui ne collent pas, puis accuse le coupable.</p>
              </>
            )}

            <div className="mt-6 border-t border-slate-200 pt-4">
              <p className="mb-2 font-display text-lg text-foreground">Carnet d'enquête</p>
              {indicesObtenus.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun indice pour l'instant. Résous le premier problème.</p>
              ) : (
                <ul className="space-y-1.5">
                  {indicesObtenus.map((t, k) => (
                    <li key={k} className="flex items-start gap-2 text-foreground"><Search className="mt-1 h-4 w-4 shrink-0 text-rainbow-purple" aria-hidden="true" /> {t}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* les suspects */}
          <section aria-label="Suspects">
            <p className="mb-2 flex items-center justify-between font-display text-lg text-foreground">
              <span>Suspects</span>
              <span className="text-sm font-normal text-muted-foreground">{enLice} non barré{enLice > 1 ? "s" : ""}</span>
            </p>
            <p className="mb-3 text-sm text-muted-foreground">À toi de barrer les suspects qui ne collent pas aux indices du carnet.</p>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {enquete.suspects.map((s, i) => {
                const barré = barres.includes(i);
                const raté = ratees.includes(i);
                const hors = barré || raté;
                const choisi = choix === i;
                return (
                  <li key={s.nom} className="flex flex-col gap-1">
                    <button
                      type="button"
                      disabled={hors || dernierIndiceValide}
                      onClick={() => setChoix(choisi ? null : i)}
                      aria-pressed={choisi}
                      className={`flex w-full flex-1 items-center gap-3 rounded-2xl p-3 text-left ring-1 outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring ${
                        hors ? "bg-slate-100 opacity-50 ring-slate-200" : choisi ? "bg-primary/10 ring-2 ring-primary" : "bg-white ring-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-base font-semibold text-white" style={{ backgroundColor: s.couleur }} aria-hidden="true">{initiales(s.nom)}</span>
                      <span className="min-w-0 flex-1">
                        <span className={`block font-semibold ${hors ? "line-through" : ""}`}>{s.nom}</span>
                        <span className="block text-xs leading-snug text-muted-foreground">
                          {enquete.attributs.map((_, k) => traitDe(enquete, s, k)).join(" · ")}
                        </span>
                        {raté && <span className="mt-0.5 block text-xs font-semibold text-rose-700">Innocent</span>}
                        {barré && !raté && <span className="mt-0.5 block text-xs font-semibold text-slate-600">Barré par toi</span>}
                      </span>
                    </button>
                    {!raté && (
                      <button
                        type="button"
                        onClick={() => barrer(i)}
                        aria-label={barré ? `Remettre ${s.nom} dans les suspects` : `Barrer ${s.nom}`}
                        className="self-end rounded-lg px-3 py-1.5 text-sm font-semibold text-muted-foreground ring-1 ring-slate-200 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {barré ? "Remettre" : "Barrer"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button onClick={accuser} disabled={choix === null || dernierIndiceValide} variant="destructive">
                {choix === null ? "Accuser un suspect" : `Accuser ${enquete.suspects[choix].nom}`}
              </Button>
              {ratees.length > 0 && <span className="text-sm text-rose-700">{ratees.length} mauvaise{ratees.length > 1 ? "s" : ""} accusation{ratees.length > 1 ? "s" : ""} (-15 points chacune)</span>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- la page

const EspaceGame = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const classeParam = params.get("classe");
  const niveau: NiveauJeu = niveauJeuDepuis(classeParam) ?? "3eme";
  const scenario = SCENARIOS.find((s) => s.id === params.get("enquete"));
  // le rituel puise dans les exercices interactifs : il n'existe que pour les classes qui en ont
  const aUnRituel = chapitresDuNiveau(niveau as Niveau).length > 0;
  const rituel = params.get("rituel") === "jour" && aUnRituel;
  const quete = params.get("quete") === "1" ? queteDe(niveau) : undefined;
  const jeuRapide = ["chrono", "memory", "mot"].includes(params.get("jeu") ?? "") ? (params.get("jeu") as "chrono" | "memory" | "mot") : null;
  const modeEnigmes = params.get("enigmes") === "jour" ? "jour" : params.get("enigmes") === "serie" ? "serie" : null;
  const graine = Number(params.get("serie")) || 0;

  const enquete = useMemo(() => (scenario && graine ? genererEnquete(niveau, scenario.id, graine) : null), [niveau, scenario, graine]);

  const enigmes = useMemo(() => {
    if (modeEnigmes === "jour") return [genererEnigme(niveau, graineDuJour())];
    if (modeEnigmes === "serie" && graine) return genererSerieEnigmes(niveau, graine);
    return null;
  }, [modeEnigmes, niveau, graine]);

  useEffect(() => {
    if (modeEnigmes === "serie" && !graine) setParams({ classe: niveau, enigmes: "serie", serie: String(nouvelleGraine()) }, { replace: true });
  }, [modeEnigmes, graine, niveau, setParams]);

  useEffect(() => {
    if (jeuRapide && !graine) setParams({ classe: niveau, jeu: jeuRapide, serie: String(nouvelleGraine()) }, { replace: true });
  }, [jeuRapide, graine, niveau, setParams]);

  useEffect(() => {
    if (scenario && !graine) setParams({ classe: niveau, enquete: scenario.id, serie: String(nouvelleGraine()) }, { replace: true });
  }, [scenario, graine, niveau, setParams]);

  // les classes qui ont des preuves pour le duel à deux (banque du serveur)
  const [duelClasses, setDuelClasses] = useState<Record<string, number>>({});
  useEffect(() => {
    (supabase as any).rpc("duel_classes_disponibles").then(({ data }: { data: Record<string, number> | null }) => setDuelClasses(data ?? {}));
  }, []);
  const duelDispo = (duelClasses[niveauStocke(niveau)] ?? 0) > 0;

  const aller = (p: Record<string, string>) => setParams(p);
  const commencer = (id: string) => aller({ classe: niveau, enquete: id, serie: String(nouvelleGraine()) });

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-5xl px-4 pb-14 pt-24">
        {jeuRapide === "chrono" && graine ? (
          <ChronoJeu
            niveau={niveau}
            graine={graine}
            meilleur={lire(`maximaths:jeux:chrono:${niveau}`)}
            onTermine={(score) => ecrire(`maximaths:jeux:chrono:${niveau}`, score, true)}
            onNouvelle={() => aller({ classe: niveau, jeu: "chrono", serie: String(nouvelleGraine()) })}
            onQuitter={() => aller({ classe: niveau })}
          />
        ) : jeuRapide === "mot" && graine ? (
          <MotMystereJeu
            niveau={niveau}
            graine={graine}
            meilleur={lire(`maximaths:jeux:mot:${niveau}`)}
            onTermine={(trouves) => ecrire(`maximaths:jeux:mot:${niveau}`, trouves, true)}
            onNouvelle={() => aller({ classe: niveau, jeu: "mot", serie: String(nouvelleGraine()) })}
            onQuitter={() => aller({ classe: niveau })}
          />
        ) : jeuRapide === "memory" && graine ? (
          <MemoryJeu
            niveau={niveau}
            graine={graine}
            meilleur={lire(`maximaths:jeux:memory:${niveau}`)}
            onTermine={(coups) => {
              const avant = lire(`maximaths:jeux:memory:${niveau}`);
              if (avant === null || coups < avant) ecrire(`maximaths:jeux:memory:${niveau}`, coups);
            }}
            onNouvelle={() => aller({ classe: niveau, jeu: "memory", serie: String(nouvelleGraine()) })}
            onQuitter={() => aller({ classe: niveau })}
          />
        ) : quete ? (
          <QueteJeu key={niveau} quete={quete} onQuitter={() => aller({ classe: niveau })} />
        ) : rituel ? (
          <div>
            <Button variant="ghost" onClick={() => aller({ classe: niveau })} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Espace Game</Button>
            <SerieExercice
              chapitre={chapitreRituel(niveau as Niveau)}
              exerciceId="melange"
              graine={graineDuJour()}
              onTermine={(score) => ecrire(cleJour(niveau, graineDuJour(), "rituel"), score, true)}
              onQuitter={() => aller({ classe: niveau })}
              libelleQuitter="Retour à l'Espace Game"
            />
          </div>
        ) : enigmes ? (
          <EnigmesJeu
            niveau={niveau}
            titre={modeEnigmes === "jour" ? "Énigme du jour" : "Série d'énigmes"}
            enigmes={enigmes}
            onTermine={(score) => (modeEnigmes === "jour" ? ecrire(cleJour(niveau, graineDuJour()), score) : ecrire(cleSerie(niveau), score, true))}
            onNouvelle={modeEnigmes === "serie" ? () => aller({ classe: niveau, enigmes: "serie", serie: String(nouvelleGraine()) }) : undefined}
            onQuitter={() => aller({ classe: niveau })}
          />
        ) : enquete ? (
          <EnqueteJeu
            enquete={enquete}
            onNouvelle={() => commencer(enquete.scenario.id)}
            onQuitter={() => aller({ classe: niveau })}
          />
        ) : (
          <>
            <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour</Button>
            <div className="mb-2 flex items-center gap-3">
              <Gamepad2 className="h-8 w-8 text-rainbow-purple" aria-hidden="true" />
              <h1 className="font-display text-3xl text-foreground">Espace Game</h1>
            </div>
            <OngletsClasses onglets classes={NIVEAUX_JEU} choisie={niveau} onChoisir={(classe) => aller({ classe })} className="mb-5 mt-3" />

            {queteDe(niveau) && (() => {
              const q = queteDe(niveau)!;
              const e = etatQuete(q, lireAvancee(niveau));
              return (
                <button
                  type="button"
                  onClick={() => aller({ classe: niveau, quete: "1" })}
                  className="group mb-6 flex w-full flex-col rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-700 p-5 text-left text-white shadow-md outline-none transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
                >
                  <span className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20"><Gem className="h-6 w-6" aria-hidden="true" /></span>
                    <span className="flex-1">
                      <span className="block font-display text-xl font-semibold">{q.titre}</span>
                      <span className="mt-1 block text-white/90">{q.mondes.length === 4 ? "Quatre" : "Deux"} mondes, une gemme à gagner dans chacun, puis un gardien final. Une série de cinq questions par monde.</span>
                    </span>
                  </span>
                  <span className="mt-4 flex items-center justify-between gap-2 text-sm">
                    <span>{e.terminee ? "Quête terminée !" : `${e.gemmes} gemme${e.gemmes > 1 ? "s" : ""} sur ${q.mondes.length}`}</span>
                    <span className="flex items-center gap-1 font-semibold">{e.gemmes || e.terminee ? "Continuer" : "Partir à l'aventure"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                  </span>
                </button>
              );
            })()}

            {aUnRituel && (() => {
              const jour = graineDuJour();
              const fait = lire(cleJour(niveau, jour, "rituel"));
              const jours = serieDeJours(niveau, "rituel");
              return (
                <button
                  type="button"
                  onClick={() => aller({ classe: niveau, rituel: "jour" })}
                  className="group mb-10 flex w-full flex-col rounded-3xl bg-gradient-to-br from-primary to-rainbow-purple p-5 text-left text-primary-foreground shadow-md outline-none ring-1 ring-primary transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
                >
                  <span className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20"><Sunrise className="h-6 w-6" aria-hidden="true" /></span>
                    <span className="flex-1">
                      <span className="block font-display text-xl font-semibold">Rituel du jour</span>
                      <span className="mt-1 block text-primary-foreground/90">Cinq questions courtes de chapitres différents de ta classe. Le même rituel pour tout le monde aujourd'hui : reviens chaque jour pour allonger ta série.</span>
                    </span>
                  </span>
                  <span className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-3 text-primary-foreground/95">
                      {fait !== null ? <span className="flex items-center gap-1.5"><Check className="h-4 w-4" aria-hidden="true" /> Fait aujourd'hui ({fr(fait)} / 5)</span> : <span>Pas encore fait aujourd'hui</span>}
                      {jours > 0 && <span className="flex items-center gap-1"><Flame className="h-4 w-4" aria-hidden="true" /> {jours} jour{jours > 1 ? "s" : ""} de suite</span>}
                    </span>
                    <span className="flex items-center gap-1 font-semibold">{fait !== null ? "Le refaire" : "Commencer"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                  </span>
                </button>
              );
            })()}

            <h2 className="mb-1 font-display text-xl text-foreground">Énigmes</h2>
            <p className="mb-4 max-w-2xl text-muted-foreground">
              Nombre mystère, suites logiques, balances, carrés magiques : de petits casse-têtes avec trois essais et un coup de pouce.
            </p>
            <div className="mb-10 grid gap-4 sm:grid-cols-2">
              {(() => {
                const jour = graineDuJour();
                const fait = lire(cleJour(niveau, jour));
                const jours = serieDeJours(niveau);
                const meilleure = lire(cleSerie(niveau));
                return (
                  <>
                    <button
                      type="button"
                      onClick={() => aller({ classe: niveau, enigmes: "jour" })}
                      className="group flex flex-col rounded-3xl bg-primary p-5 text-left text-primary-foreground shadow-sm outline-none ring-1 ring-primary transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20"><Calendar className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="block font-display text-lg font-semibold">Énigme du jour</span>
                      <span className="mt-1 block flex-1 text-sm text-primary-foreground/85">La même pour tous les élèves de ta classe aujourd'hui.</span>
                      <span className="mt-4 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-primary-foreground/90">
                          {fait !== null ? <><Check className="h-4 w-4" aria-hidden="true" /> Faite aujourd'hui ({fr(fait)} / 1)</> : "Pas encore faite aujourd'hui"}
                          {jours > 0 && <span className="ml-2 flex items-center gap-1"><Flame className="h-4 w-4" aria-hidden="true" /> {jours} jour{jours > 1 ? "s" : ""}</span>}
                        </span>
                        <span className="flex items-center gap-1 font-semibold">{fait !== null ? "Revoir" : "Jouer"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => aller({ classe: niveau, enigmes: "serie", serie: String(nouvelleGraine()) })}
                      className="group flex flex-col rounded-3xl bg-white p-5 text-left shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Puzzle className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="block font-display text-lg font-semibold text-foreground">Série de {NB_ENIGMES} énigmes</span>
                      <span className="mt-1 block flex-1 text-sm text-muted-foreground">Des types différents à chaque série, de nouveaux nombres à chaque fois.</span>
                      <span className="mt-4 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Star className={`h-4 w-4 ${meilleure !== null ? "fill-amber-400 text-amber-400" : ""}`} aria-hidden="true" />
                          {meilleure !== null ? `Meilleur score : ${fr(meilleure)} / ${NB_ENIGMES}` : "Pas encore essayée"}
                        </span>
                        <span className="flex items-center gap-1 font-semibold">Jouer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                      </span>
                    </button>
                  </>
                );
              })()}
            </div>

            <h2 className="mb-1 font-display text-xl text-foreground">Jeux rapides</h2>
            <p className="mb-4 max-w-2xl text-muted-foreground">Une partie dure une minute ou deux : bats ton record.</p>
            <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(() => {
                const mot = lire(`maximaths:jeux:mot:${niveau}`);
                const chrono = lire(`maximaths:jeux:chrono:${niveau}`);
                const memory = lire(`maximaths:jeux:memory:${niveau}`);
                return (
                  <>
                    <button
                      type="button"
                      onClick={() => aller({ classe: niveau, jeu: "chrono", serie: String(nouvelleGraine()) })}
                      className="group flex flex-col rounded-3xl bg-white p-5 text-left shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600"><Zap className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="block font-display text-lg font-semibold text-foreground">Calcul éclair</span>
                      <span className="mt-1 block flex-1 text-sm text-muted-foreground">60 secondes : le plus de calculs justes possible.</span>
                      <span className="mt-4 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Star className={`h-4 w-4 ${chrono !== null ? "fill-amber-400 text-amber-400" : ""}`} aria-hidden="true" />
                          {chrono !== null ? `Record : ${chrono}` : "Pas encore joué"}
                        </span>
                        <span className="flex items-center gap-1 font-semibold">Jouer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => aller({ classe: niveau, jeu: "memory", serie: String(nouvelleGraine()) })}
                      className="group flex flex-col rounded-3xl bg-white p-5 text-left shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700"><Grid2x2 className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="block font-display text-lg font-semibold text-foreground">Memory des équivalences</span>
                      <span className="mt-1 block flex-1 text-sm text-muted-foreground">Associe les écritures qui valent la même chose.</span>
                      <span className="mt-4 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Star className={`h-4 w-4 ${memory !== null ? "fill-amber-400 text-amber-400" : ""}`} aria-hidden="true" />
                          {memory !== null ? `Record : ${memory} coups` : "Pas encore joué"}
                        </span>
                        <span className="flex items-center gap-1 font-semibold">Jouer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => aller({ classe: niveau, jeu: "mot", serie: String(nouvelleGraine()) })}
                      className="group flex flex-col rounded-3xl bg-white p-5 text-left shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600"><Type className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="block font-display text-lg font-semibold text-foreground">Mot mystère</span>
                      <span className="mt-1 block flex-1 text-sm text-muted-foreground">Retrouve le mot de maths à partir de sa définition, lettre par lettre.</span>
                      <span className="mt-4 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Star className={`h-4 w-4 ${mot !== null ? "fill-amber-400 text-amber-400" : ""}`} aria-hidden="true" />
                          {mot !== null ? `Record : ${mot} / 5 mots` : "Pas encore joué"}
                        </span>
                        <span className="flex items-center gap-1 font-semibold">Jouer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                      </span>
                    </button>
                  </>
                );
              })()}
            </div>

            {duelDispo && (
              <>
                <h2 className="mb-1 font-display text-xl text-foreground">Duel à deux</h2>
                <p className="mb-4 max-w-2xl text-muted-foreground">
                  Chacun sur son appareil, avec un code de partie. Vous cherchez tous les deux l'erreur cachée dans une preuve, ou vous retrouvez les paires du memory chacun son tour.
                </p>
                <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <a
                    href="/jeux/duel-de-preuves/"
                    className="group flex flex-col rounded-3xl bg-white p-5 text-left shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Swords className="h-5 w-5" aria-hidden="true" /></span>
                    <span className="block font-display text-lg font-semibold leading-snug text-foreground">Duel de preuves</span>
                    <span className="mt-1 block flex-1 text-sm text-muted-foreground">Trouvez la ligne fausse avant l'autre. Un point par bonne réponse, et le duel de mémoire en prime.</span>
                    <span className="mt-4 flex items-center justify-end text-sm">
                      <span className="flex items-center gap-1 font-semibold">Jouer à deux <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                    </span>
                  </a>
                </div>
              </>
            )}

            <h2 className="mb-1 font-display text-xl text-foreground">Enquêtes de maths</h2>
            <p className="mb-5 max-w-2xl text-muted-foreground">
              Un objet a disparu et six suspects se présentent. Chaque problème résolu te donne un indice sur le coupable : trois indices, un seul suspect compatible. Les nombres changent à chaque enquête.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SCENARIOS.map((s) => {
                const m = meilleurScore(niveau, s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => commencer(s.id)}
                    className="group flex flex-col rounded-3xl bg-white p-5 text-left shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Search className="h-5 w-5" aria-hidden="true" /></span>
                    <span className="block font-display text-lg font-semibold leading-snug text-foreground">{s.titre}</span>
                    <span className="mt-1 block flex-1 text-sm text-muted-foreground">{s.accroche.split(". ")[0]}.</span>
                    <span className="mt-4 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Star className={`h-4 w-4 ${m !== null ? "fill-amber-400 text-amber-400" : ""}`} aria-hidden="true" />
                        {m !== null ? `Meilleur score : ${m} / 100` : "Pas encore résolue"}
                      </span>
                      <span className="flex items-center gap-1 font-semibold">Enquêter <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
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

export default EspaceGame;
