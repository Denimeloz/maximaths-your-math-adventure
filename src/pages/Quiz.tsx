import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ListChecks, Users, XCircle } from "lucide-react";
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
import { lireCeintures, nomCeinture, valide, validerCeinture } from "@/lib/quiz/ceintures";
import { lienDemandeCompte, lienDemandeCompteMail } from "@/lib/eleves";
import { levelLabel, quizLevels } from "@/lib/levels";
import { cn } from "@/lib/utils";

// En 1re, les calculs sont longs : pas de chrono d'office
const tempsParDefaut = (level: string): Temps => (level.startsWith("premiere") ? "aucun" : "question");
interface Resultat {
  question: QuestionPublique;
  juste: boolean;
  enregistree: boolean;
}

const duree = (secondes: number) => {
  const s = Math.max(0, Math.ceil(secondes));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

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
  // mode « ceintures » : la ceinture de calcul mental choisie, ou null pour choisir par chapitres
  const [ceinture, setCeinture] = useState<string | null>(null);
  // la ceinture du quiz en cours (le choix peut changer pendant la partie : on garde celle du départ)
  const [ceintureEnCours, setCeintureEnCours] = useState<string | null>(null);
  const [validees, setValidees] = useState(lireCeintures);
  const [nouvelle, setNouvelle] = useState(false);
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
  };

  const commencer = async () => {
    setAttente(true);
    setMessage("");
    try {
      const tirage = await tirerQuestions(level, nombre, themes, lireHistorique(), faits, ceinture);
      if (tirage.questions.length) {
        if (restants !== null) {
          noterEssai();
          setFaits((n) => n + 1);
        }
        setCeintureEnCours(ceinture);
        setNouvelle(false);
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

  useEffect(() => {
    if (correction) suivantRef.current?.focus({ preventScroll: true });
  }, [correction]);

  const niveau = niveaux?.find((n) => n.level === level);
  // un ou deux petits chapitres peuvent avoir moins de questions que demandé
  const disponibles = Math.min(
    nombre,
    ceinture
      ? niveau?.ceintures?.find((c) => c.ceinture === ceinture)?.nombre ?? 0
      : niveau?.themes.filter((t) => !themes.length || themes.includes(t.theme)).reduce((n, t) => n + t.nombre, 0) ?? 0,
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
  // une ceinture est validée quand le quiz est fini, assez long et réussi à 90 %
  const ceintureValidee = fini && !reprise && !!ceintureEnCours && valide(justes, questions.length);
  useEffect(() => {
    if (!ceintureValidee || !ceintureEnCours) return;
    validerCeinture(level, ceintureEnCours);
    setValidees(lireCeintures());
    setNouvelle(true);
  }, [ceintureValidee, ceintureEnCours, level]);
  const gardee = !!partie && resultats.length > 0 && resultats.every((r) => r.enregistree);
  const eleve = !!user && !isAdmin;
  const aRefaire = questions.filter((q) => !resultats.some((r) => r.question.id === q.id && r.juste));

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-2xl px-4 pt-24 pb-12">
        <Button variant="ghost" onClick={() => (questions.length ? setQuestions([]) : navigate("/automatismes"))} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> {questions.length ? "Quitter le quiz" : "Automatismes"}
        </Button>
        <div className="mb-6 flex items-center gap-3">
          <ListChecks className="h-8 w-8 shrink-0 text-rainbow-purple" />
          <h1 className="font-display text-2xl text-foreground sm:text-3xl">
            Quiz {questions.length ? `· ${levelLabel(level)}` : "d'automatismes"}
          </h1>
        </div>

        {message && (
          <p role="alert" className="mb-4 rounded-xl border-2 border-destructive/40 bg-card p-3 text-destructive">
            {message}
          </p>
        )}

        {!questions.length && (
          <Link to={`/quiz/direct?classe=${level}`}
            className="mb-4 flex items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <Users className="h-6 w-6 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block font-display font-semibold">Jouer à plusieurs, en direct</span>
              <span className="block text-sm text-primary-foreground/80">Crée une partie ou rejoins-la avec un code.</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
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
                  ceinture={ceinture}
                  validees={validees[level]}
                  onCeinture={setCeinture}
                  onClasse={(l) => { choisie.current = true; setLevel(l); setThemes([]); setCeinture(null); }}
                  onThemes={setThemes}
                  onNombre={setNombre}
                  onTemps={setTemps}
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
                      {levelLabel(level)} · {ceinture ? `calcul mental, ${nomCeinture(ceinture).toLowerCase()}` : themes.length ? `${themes.length} chapitre${themes.length > 1 ? "s" : ""}` : "tous les chapitres"} ·{" "}
                      {disponibles} question{disponibles > 1 ? "s" : ""}
                    </p>
                    <Button size="lg" className="w-full" onClick={commencer} disabled={attente || isLoading}>
                      {attente ? "Préparation..." : "Commencer"}
                    </Button>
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
            <Resultats userId={user.id} vide="Ton premier quiz apparaîtra ici." />
          </section>
        )}

        {enJeu && (
          <section className="card-sticker space-y-5 border-rainbow-purple/30 bg-card p-5">
            <div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">
              <span>Question {index + 1} / {questions.length} · {question.theme}</span>
              {temps !== "aucun" && !correction && (
                <span className={cn("inline-flex items-center gap-1 tabular-nums", restant <= 10 && "text-destructive")} role="timer">
                  <Clock className="h-4 w-4" /> {duree(restant)}
                </span>
              )}
            </div>
            <Question
              key={question.id}
              question={question}
              saisies={saisies}
              verrouille={!!correction}
              onSaisies={setSaisies}
              onValider={valider}
            />

            {!correction && (
              <Button size="lg" className="w-full" onClick={valider} disabled={attente}>
                {attente ? "Correction..." : "Valider"}
              </Button>
            )}

            {correction && (
              <div className="space-y-3" aria-live="polite">
                <p className={cn("flex items-center gap-2 font-display text-2xl", correction.juste ? "text-rainbow-green" : "text-destructive")}>
                  {correction.juste ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                  {correction.juste ? "Bravo !" : "Pas encore"}
                </p>
                {correction.champs.map(
                  (c, i) => c.message && <p key={i} className="text-sm text-muted-foreground">{c.message}</p>,
                )}
                <p>
                  <span className="font-semibold">Bonne réponse : </span>
                  <Maths texte={correction.solution} />
                </p>
                {correction.aRetenir && (
                  <p className="rounded-xl bg-muted/60 p-3">
                    <span className="font-semibold">À retenir : </span>
                    <Maths texte={correction.aRetenir} />
                  </p>
                )}
                <Signaler key={question.id} questionId={question.id} saisies={question.champs.map((_, i) => saisies[i] ?? "")} />
                {isAdmin && <Masquer key={`masquer-${question.id}`} questionId={question.id} />}
                <Button ref={suivantRef} size="lg" className="w-full" onClick={suivant}>
                  {index + 1 < questions.length ? "Question suivante" : "Voir ma note"}
                </Button>
              </div>
            )}
          </section>
        )}

        {fini && questions.length > 0 && (
          <section className="card-sticker space-y-5 border-rainbow-purple/30 bg-card p-5 text-center">
            <p className="font-display text-6xl text-rainbow-purple">{Math.round((100 * justes) / questions.length)} %</p>
            <p className="text-muted-foreground">
              {justes} bonne{justes > 1 ? "s" : ""} réponse{justes > 1 ? "s" : ""} sur {questions.length}
            </p>
            {eleve && !reprise && (
              <p className="text-sm text-muted-foreground">
                {gardee ? "Note enregistrée dans ton compte." : "Cette note n'a pas pu être enregistrée en entier."}
              </p>
            )}
            {ceintureEnCours && !reprise && (
              <p className={cn("rounded-xl p-3 font-semibold", nouvelle ? "bg-rainbow-green/15 text-rainbow-green" : "bg-muted/60 text-muted-foreground")}>
                {nouvelle
                  ? `${nomCeinture(ceintureEnCours)} validée !`
                  : questions.length < 10
                    ? `Pour valider la ${nomCeinture(ceintureEnCours).toLowerCase()}, fais un quiz d’au moins 10 questions.`
                    : `Pour valider la ${nomCeinture(ceintureEnCours).toLowerCase()} : 90 % de bonnes réponses. Encore un essai ?`}
              </p>
            )}
            <div className="text-left">
              <h2 className="mb-2 font-display">Mes chapitres</h2>
              <ul className="space-y-1">
                {Object.entries(parTheme).map(([theme, t]) => (
                  <li key={theme} className="flex justify-between border-b border-border py-1">
                    <span>{theme}</span>
                    <span className="font-semibold tabular-nums">{t.justes} / {t.total}</span>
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
              <Button size="lg" className="flex-1" onClick={() => setQuestions([])}>Nouveau quiz</Button>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Quiz;
