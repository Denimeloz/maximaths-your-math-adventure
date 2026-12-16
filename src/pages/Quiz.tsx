import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, CheckCircle2, ListChecks, Play, Users, XCircle } from "lucide-react";
import Header from "@/components/Header";
import PageTheme from "@/components/PageTheme";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import Maths from "@/components/quiz/Maths";
import Question from "@/components/quiz/Question";
import Resultats from "@/components/quiz/Resultats";
import Signaler from "@/components/quiz/Signaler";
import Masquer from "@/components/quiz/Masquer";
import Reglages, { SECONDES_PAR_QUESTION, type Temps } from "@/components/quiz/Reglages";
import { Anneau, Progression, Scene, Score, Serie } from "@/components/quiz/Scene";
import { BoutonJouer, BoutonSon, RELIEF } from "@/components/tables/Commun";
import { confettis, FinDePartie } from "@/components/tables/Fete";
import { useAuth } from "@/contexts/AuthContext";
import {
  corrigerReponse,
  lireInfos,
  reprendreQuestions,
  tirerQuestions,
  type Correction,
  type Niveau,
  type QuestionPublique,
} from "@/lib/quiz/api";
import { lireEssais, lireHistorique, noterEssai, noterPassage } from "@/lib/quiz/historique";
import { lireChapitres, type Chapitre } from "@/lib/quiz/notes";
import { bilan } from "@/lib/quiz/maitrise";
import { lienDemandeCompte, lienDemandeCompteMail } from "@/lib/eleves";
import { levelLabel, quizLevels } from "@/lib/levels";
import { jouer, vibrer } from "@/lib/sons";
import { cn } from "@/lib/utils";

// En 1re, les calculs sont longs : pas de chrono d'office
const tempsParDefaut = (level: string): Temps => (level.startsWith("premiere") ? "aucun" : "question");
interface Resultat {
  question: QuestionPublique;
  juste: boolean;
  enregistree: boolean;
}

/** Les bonnes réponses qui se suivent à la fin de la liste. */
const enSerie = (resultats: Resultat[]) => resultats.length - 1 - resultats.map((r) => r.juste).lastIndexOf(false);

const Quiz = () => {
  const navigate = useNavigate();
  const { user, profile, isAdmin, isLoading } = useAuth();
  // classe demandée par la page d'où l'on vient (/quiz?classe=seconde)
  const [params] = useSearchParams();
  const classeVoulue = params.get("classe");
  const choisie = useRef(false);
  const [partie, setPartie] = useState<string>();
  const [reprise, setReprise] = useState(false);
  // null : quiz libre ; sinon nombre de quiz d'essai d'un visiteur (interrupteur de l'administration)
  const [limite, setLimite] = useState<number | null>(null);
  const [faits, setFaits] = useState(lireEssais);
  const [niveaux, setNiveaux] = useState<Niveau[] | null>(null);
  const [level, setLevel] = useState(classeVoulue ?? "3eme");
  const [themes, setThemes] = useState<string[]>([]);
  const [nombre, setNombre] = useState(10);
  // null : pas de choix à la main, le temps suit la classe
  const [tempsChoisi, setTemps] = useState<Temps | null>(null);
  const temps = tempsChoisi ?? tempsParDefaut(level);

  const [questions, setQuestions] = useState<QuestionPublique[]>([]);
  const [index, setIndex] = useState(0);
  const [saisies, setSaisies] = useState<string[]>([]);
  const [correction, setCorrection] = useState<Correction | null>(null);
  const [resultats, setResultats] = useState<Resultat[]>([]);
  const [fini, setFini] = useState(false);
  const [restant, setRestant] = useState(SECONDES_PAR_QUESTION);
  const [attente, setAttente] = useState(false);
  const [message, setMessage] = useState("");
  const envoi = useRef(false);
  const suivantRef = useRef<HTMLButtonElement>(null);

  const question = questions[index];
  const enJeu = !fini && !!question;

  // Élève connecté : ses chapitres déjà travaillés, relus au retour sur les réglages
  const [chapitres, setChapitres] = useState<Chapitre[]>([]);
  const surReglages = !questions.length;
  const idEleve = user && !isAdmin ? user.id : undefined;
  useEffect(() => {
    if (!idEleve || !surReglages) return;
    let actuel = true;
    lireChapitres(idEleve)
      .then((c) => actuel && setChapitres(c))
      .catch(() => undefined); // sans le bilan, les raccourcis ne paraissent pas
    return () => {
      actuel = false;
    };
  }, [idEleve, surReglages]);

  const raccourcis = useMemo(() => {
    if (!idEleve || !chapitres.length) return undefined;
    const b = bilan(chapitres, niveaux ?? [], [level]).find((x) => x.level === level);
    if (!b) return undefined;
    // tout est nouveau : « Tous les chapitres » suffit
    const dejaVu = b.faibles.length + b.moyens.length + b.forts.length + b.peu.length > 0;
    return { faibles: b.faibles.map((c) => c.theme), nonVus: dejaVu ? b.nonVus : [] };
  }, [idEleve, chapitres, niveaux, level]);

  // /quiz?revoir=faibles (ou nouveau), depuis le profil : les chapitres sont cochés une fois
  const revoir = params.get("revoir");
  const coche = useRef(false);
  useEffect(() => {
    if (coche.current || !revoir || !raccourcis || level !== classeVoulue) return;
    coche.current = true;
    const voulus = revoir === "faibles" ? raccourcis.faibles : raccourcis.nonVus;
    if (voulus.length) setThemes(voulus);
  }, [revoir, raccourcis, level, classeVoulue]);

  useEffect(() => {
    lireInfos()
      .then(({ niveaux: n, essais }) => {
        setLimite(essais ?? null);
        setNiveaux(n);
      })
      .catch((e) => {
        setNiveaux([]);
        setMessage(e.message);
      });
  }, []);

  // Classe de départ : celle demandée, sinon celle de l'élève, sinon la 3e. Un choix à la main reste.
  useEffect(() => {
    if (!niveaux?.length || choisie.current) return;
    const dispo = (id?: string | null) => !!id && niveaux.some((n) => n.level === id);
    const depart = [classeVoulue, profile?.classes?.[0], profile?.level, "3eme"].flatMap(quizLevels).find(dispo) ?? niveaux[0].level;
    setLevel(depart);
  }, [niveaux, profile, classeVoulue]);

  const lancer = (liste: QuestionPublique[], quiz?: string, deReprise = false) => {
    setPartie(quiz);
    setReprise(deReprise);
    setQuestions(liste);
    setIndex(0);
    setSaisies([]);
    setCorrection(null);
    setResultats([]);
    setFini(false);
    setRestant(temps === "total" ? liste.length * SECONDES_PAR_QUESTION : SECONDES_PAR_QUESTION);
    window.scrollTo({ top: 0 });
    jouer("depart");
  };

  const commencer = async () => {
    setAttente(true);
    setMessage("");
    try {
      const tirage = await tirerQuestions(level, nombre, themes, lireHistorique(), faits);
      if (tirage.questions.length) {
        if (restants !== null) {
          noterEssai();
          setFaits((n) => n + 1);
        }
        lancer(tirage.questions, tirage.partie);
      }
    } catch (e) {
      setMessage((e as Error).message);
    }
    setAttente(false);
  };

  const refaire = async (liste: QuestionPublique[]) => {
    setAttente(true);
    // sans réponse du serveur, on refait quand même les questions, sans les garder
    const quiz = await reprendreQuestions(liste.map((q) => q.id)).catch(() => undefined);
    setAttente(false);
    lancer(liste, quiz, true);
  };

  const valider = useCallback(async () => {
    if (!question || correction || envoi.current) return;
    envoi.current = true;
    setAttente(true);
    setMessage("");
    try {
      const reponse = await corrigerReponse(question.id, question.champs.map((_, i) => saisies[i] ?? ""), partie);
      setCorrection(reponse);
      setResultats((r) => [...r, { question, juste: reponse.juste, enregistree: !!reponse.enregistree }]);
      noterPassage(question.id, reponse.juste);
      jouer(reponse.juste ? "juste" : "faux");
      vibrer(reponse.juste ? 40 : 160);
    } catch (e) {
      setMessage((e as Error).message);
      // plus de temps et pas de réseau : une minute de plus pour réessayer
      setRestant((r) => (r <= 0 ? SECONDES_PAR_QUESTION : r));
    }
    envoi.current = false;
    setAttente(false);
  }, [question, correction, saisies, partie]);

  const suivant = () => {
    if (index + 1 >= questions.length) return setFini(true);
    setIndex(index + 1);
    setSaisies([]);
    setCorrection(null);
    setMessage("");
    if (temps === "question") setRestant(SECONDES_PAR_QUESTION);
    window.scrollTo({ top: 0 });
  };

  // Le chrono s'arrête pendant la lecture de la correction
  const tourne = enJeu && temps !== "aucun" && !correction && !attente;
  useEffect(() => {
    if (!tourne) return;
    let avant = Date.now();
    const id = window.setInterval(() => {
      const maintenant = Date.now();
      const ecoule = (maintenant - avant) / 1000;
      avant = maintenant;
      setRestant((r) => r - ecoule);
    }, 250);
    return () => window.clearInterval(id);
  }, [tourne]);

  useEffect(() => {
    if (!tourne || restant > 0) return;
    if (temps === "question") valider();
    else setFini(true);
  }, [restant, tourne, temps, valider]);

  const serie = enSerie(resultats);
  // une bonne réponse se fête, un peu plus fort quand elles se suivent
  useEffect(() => {
    if (!correction?.juste) return;
    confettis(0.5, 0.75, serie >= 3 ? 90 : 35);
    if (serie < 3) return;
    const id = window.setTimeout(() => jouer("serie"), 250);
    return () => window.clearTimeout(id);
  }, [correction, serie]);

  // les cinq dernières secondes s'entendent
  const seconde = Math.ceil(restant);
  useEffect(() => {
    if (tourne && seconde <= 5 && seconde > 0) jouer("compte");
  }, [tourne, seconde]);

  useEffect(() => {
    if (correction) suivantRef.current?.focus({ preventScroll: true });
  }, [correction]);

  const niveau = niveaux?.find((n) => n.level === level);
  // un ou deux petits chapitres peuvent avoir moins de questions que demandé
  const disponibles = Math.min(
    nombre,
    niveau?.themes.filter((t) => !themes.length || themes.includes(t.theme)).reduce((n, t) => n + t.nombre, 0) ?? 0,
  );
  const restants = limite === null || user ? null : Math.max(0, limite - faits);
  const bloque = restants === 0;
  const justes = resultats.filter((r) => r.juste).length;
  const parTheme = questions.reduce<Record<string, { justes: number; total: number }>>((acc, q) => {
    const t = (acc[q.theme] ??= { justes: 0, total: 0 });
    t.total++;
    if (resultats.some((r) => r.question.id === q.id && r.juste)) t.justes++;
    return acc;
  }, {});
  const gardee = !!partie && resultats.length > 0 && resultats.every((r) => r.enregistree);
  const eleve = !!user && !isAdmin;
  const aRefaire = questions.filter((q) => !resultats.some((r) => r.question.id === q.id && r.juste));
  const pourcentage = questions.length ? Math.round((100 * justes) / questions.length) : 0;
  const etoiles = pourcentage >= 90 ? 3 : pourcentage >= 70 ? 2 : pourcentage >= 40 ? 1 : 0;

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-2xl px-4 pt-24 pb-12">
        <Button variant="ghost" onClick={() => (questions.length ? setQuestions([]) : navigate("/automatismes"))} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> {questions.length ? "Quitter le MaxiQuiz" : "Automatismes"}
        </Button>
        {/* les réglages : l'entrée de la scène */}
        {!questions.length && (
          <Scene className="mb-5 px-5 py-6 text-center">
            <BoutonSon className="absolute right-3 top-3 border-white/30 bg-white/10 text-white" />
            <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 220, damping: 13 }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 text-indigo-950 shadow-lg">
              <ListChecks className="h-9 w-9" aria-hidden="true" />
            </motion.span>
            <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">MaxiQuiz</h1>
            <p className="mt-1 text-indigo-100">Réponds juste, enchaîne les bonnes réponses, décroche les trois étoiles.</p>
            <Link to={`/quiz/direct?classe=${level}`}
              className={cn(RELIEF, "mt-4 inline-flex items-center gap-2.5 rounded-2xl border-white/40 bg-white/10 px-4 py-3 text-left")}>
              <Users className="h-6 w-6 shrink-0 text-amber-300" aria-hidden="true" />
              <span>
                <span className="block font-display font-semibold">Jouer à plusieurs, en direct</span>
                <span className="block text-sm text-indigo-100">Crée une partie ou rejoins-la avec un code.</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
          </Scene>
        )}

        {message && (
          <p role="alert" className="mb-4 rounded-xl border-2 border-destructive/40 bg-card p-3 text-destructive">
            {message}
          </p>
        )}

        {!questions.length && (
          <section className="card-sticker space-y-6 border-rainbow-purple/30 bg-card p-5">
            {niveaux === null && <p className="text-muted-foreground">Chargement...</p>}
            {niveaux?.length === 0 && !message && <p className="text-muted-foreground">Aucune question pour le moment.</p>}
            {niveau && (
              <>
                <Reglages
                  niveaux={niveaux}
                  niveau={niveau}
                  themes={themes}
                  nombre={nombre}
                  temps={temps}
                  onClasse={(l) => { choisie.current = true; setLevel(l); setThemes([]); }}
                  onThemes={setThemes}
                  onNombre={setNombre}
                  onTemps={setTemps}
                  raccourcis={raccourcis}
                />
                {bloque && !isLoading ? (
                  <div className="space-y-3 rounded-xl border-2 border-border bg-muted/40 p-4 text-center">
                    <p className="font-semibold">
                      {!limite
                        ? "Le quiz demande un compte."
                        : limite === 1
                          ? "Tu as fait ton quiz d'essai."
                          : `Tu as fait tes ${limite} quiz d'essai.`}{" "}
                      Connecte-toi pour continuer.
                    </p>
                    <Button asChild size="lg" className="w-full">
                      <Link to="/auth">Se connecter</Link>
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      Pas encore de compte ? Demande-le{" "}
                      <a href={lienDemandeCompte()} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">
                        sur WhatsApp
                      </a>{" "}
                      ou{" "}
                      <a href={lienDemandeCompteMail()} className="font-semibold text-primary underline underline-offset-4">
                        par e-mail
                      </a>
                      .
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-center text-sm text-muted-foreground" aria-live="polite">
                      {levelLabel(level)} · {themes.length ? `${themes.length} chapitre${themes.length > 1 ? "s" : ""}` : "tous les chapitres"} ·{" "}
                      {disponibles} question{disponibles > 1 ? "s" : ""}
                    </p>
                    <BoutonJouer onClick={commencer} disabled={attente || isLoading}>
                      <Play className="mr-2 h-5 w-5 fill-current" aria-hidden="true" />
                      {attente ? "Préparation..." : "Commencer"}
                    </BoutonJouer>
                  </div>
                )}
                {!isLoading && restants !== null && restants > 0 && (
                  <p className="text-center text-sm font-semibold text-muted-foreground">
                    Il te reste {restants} quiz d'essai.
                  </p>
                )}
                {!isLoading && !user && !bloque && (
                  <p className="text-center text-sm text-muted-foreground">
                    <Link to="/auth" className="font-semibold text-primary underline underline-offset-4">Connecte-toi</Link> pour
                    garder tes notes.
                  </p>
                )}
                {isAdmin && (
                  <p className="text-center text-sm text-muted-foreground">
                    Compte administrateur : tes quiz ne sont pas enregistrés.
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {!questions.length && eleve && (
          <section className="card-sticker mt-6 space-y-3 border-rainbow-purple/30 bg-card p-5">
            <h2 className="font-display text-xl">Mes notes</h2>
            <Resultats userId={user.id} classes={profile?.classes ?? undefined} entrainer vide="Ton premier quiz apparaîtra ici." />
          </section>
        )}

        {enJeu && (
          <Scene className="space-y-4 p-3 sm:p-5">
            <div className="flex items-center gap-3 px-1">
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-xl font-bold text-white">
                  <span className="sr-only sm:not-sr-only">Question </span>
                  {index + 1} <span className="text-indigo-200">/ {questions.length}</span>
                </h1>
                <p className="truncate text-sm text-indigo-100">{levelLabel(level)} · {question.theme}</p>
              </div>
              <Serie n={serie} />
              <BoutonSon className="border-white/30 bg-white/10 text-white" />
              {temps !== "aucun" && (
                <Anneau restant={restant} total={temps === "total" ? questions.length * SECONDES_PAR_QUESTION : SECONDES_PAR_QUESTION} />
              )}
            </div>
            <Progression etats={questions.map((q) => resultats.find((r) => r.question.id === q.id)?.juste)} courante={index} />

            <motion.section key={question.id} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="space-y-5 rounded-3xl bg-card p-4 text-foreground shadow-xl sm:p-5">
              <Question
                question={question}
                saisies={saisies}
                verrouille={!!correction}
                onSaisies={setSaisies}
                onValider={valider}
              />

              {!correction && (
                <BoutonJouer onClick={valider} disabled={attente}>
                  {attente ? "Correction..." : "Valider"}
                </BoutonJouer>
              )}

              {correction && (
                <div className="space-y-3" aria-live="polite">
                  <motion.p initial={{ scale: 0.5, opacity: 0 }} animate={correction.juste ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, x: [0, -10, 10, -6, 6, 0] }}
                    className={cn("flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-display text-2xl font-bold text-white",
                      correction.juste ? "bg-gradient-to-b from-green-500 to-green-600" : "bg-gradient-to-b from-rose-500 to-rose-600")}>
                    {correction.juste ? <CheckCircle2 className="h-7 w-7" aria-hidden="true" /> : <XCircle className="h-7 w-7" aria-hidden="true" />}
                    {correction.juste ? "Bravo !" : "Pas encore"}
                  </motion.p>
                  {correction.champs.map(
                    (c, i) => c.message && <p key={i} className="text-sm text-muted-foreground">{c.message}</p>,
                  )}
                  <p>
                    <span className="font-semibold">Bonne réponse : </span>
                    <Maths texte={correction.solution} />
                  </p>
                  {correction.aRetenir && (
                    <p className="rounded-xl border-l-4 border-amber-400 bg-muted/60 p-3">
                      <span className="font-semibold">À retenir : </span>
                      <Maths texte={correction.aRetenir} />
                    </p>
                  )}
                  <Signaler key={question.id} questionId={question.id} saisies={question.champs.map((_, i) => saisies[i] ?? "")} />
                  {isAdmin && <Masquer key={`masquer-${question.id}`} questionId={question.id} />}
                  <Button ref={suivantRef} size="lg" className="w-full" onClick={suivant}>
                    {index + 1 < questions.length ? "Question suivante" : "Voir ma note"}
                    <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </motion.section>
          </Scene>
        )}

        {fini && questions.length > 0 && (
          <Scene className="space-y-4 p-3 sm:p-5">
            <div className="flex items-center justify-between px-1">
              <h1 className="font-display text-xl font-bold text-white">MaxiQuiz terminé · {levelLabel(level)}</h1>
              <BoutonSon className="border-white/30 bg-white/10 text-white" />
            </div>
            <Score pourcentage={pourcentage} />
            <section className="space-y-5 rounded-3xl bg-card p-5 text-center text-foreground shadow-xl">
              <FinDePartie etoiles={etoiles} titre={etoiles === 3 ? "Magnifique !" : etoiles === 2 ? "Très bien !" : etoiles === 1 ? "C'est un début" : "On recommence ?"}>
                <p className="text-muted-foreground">
                  {justes} bonne{justes > 1 ? "s" : ""} réponse{justes > 1 ? "s" : ""} sur {questions.length}
                </p>
              </FinDePartie>
              {eleve && !reprise && (
                <p className="text-sm text-muted-foreground">
                  {gardee ? "Note enregistrée dans ton compte." : "Cette note n'a pas pu être enregistrée en entier."}
                </p>
              )}
              <div className="text-left">
                <h2 className="mb-2 font-display">Mes chapitres</h2>
                <ul className="space-y-3">
                  {Object.entries(parTheme).map(([theme, t], i) => (
                    <li key={theme}>
                      <p className="flex justify-between gap-3 text-sm">
                        <span>{theme}</span>
                        <span className="font-semibold tabular-nums">{t.justes} / {t.total}</span>
                      </p>
                      <span className="mt-1 block h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                        <motion.span className={cn("block h-full rounded-full", t.justes === t.total ? "bg-emerald-500" : t.justes * 2 >= t.total ? "bg-amber-400" : "bg-rose-500")}
                          initial={{ width: 0 }} animate={{ width: `${Math.max(4, (100 * t.justes) / t.total)}%` }} transition={{ delay: 0.4 + i * 0.12, duration: 0.6 }} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                {aRefaire.length > 0 && (
                  <Button variant="outline" size="lg" className="flex-1" onClick={() => refaire(aRefaire)} disabled={attente}>
                    Refaire mes erreurs
                  </Button>
                )}
                <Button size="lg" className="flex-1" onClick={() => setQuestions([])}>Nouveau MaxiQuiz</Button>
              </div>
            </section>
          </Scene>
        )}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Quiz;
