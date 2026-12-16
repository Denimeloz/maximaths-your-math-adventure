// MaxiEnquête : une enquête de maths par saison de deux semaines, un épisode par jour.
// /enquete : les enquêtes en cours ; /enquete/:code : jouer. Pas de compte : un pseudo et un code secret.
// Un mot de passe d'aperçu (?apercu=...) ouvre une saison non publiée, tout débloqué (tests).
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, CircleDashed, Copy, Fingerprint, KeyRound, Loader2, Lock, Medal, Trophy } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTheme from "@/components/PageTheme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Classement from "@/components/enquete/Classement";
import EpisodeJeu, { Paragraphes, dateLongue } from "@/components/enquete/EpisodeJeu";
import Plateau from "@/components/enquete/Plateau";
import {
  ErreurEnquete, PSEUDO_CLE, accuser, garderJoueur, lireClassement, lireEtat, lireJoueur, lireSaisons, nouveauCode,
  oublierJoueur, rejoindre, type Etat, type Identite, type LigneClassement, type SaisonResume,
} from "@/lib/enquete/api";
import { cn } from "@/lib/utils";

export const NOM_CLASSE: Record<string, string> = {
  "6eme": "6e", "5eme": "5e", "4eme": "4e", "3eme": "3e", seconde: "2nde", premiere: "1re", terminale: "Terminale",
};

const dateCourte = (jour: string) =>
  new Date(`${jour}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

const texteStatut = (s: SaisonResume) =>
  s.statut === "avenir" ? `Commence le ${dateCourte(s.debut)}` : s.statut === "en-cours" ? `Jusqu'au ${dateCourte(s.fin)}` : "Saison terminée";

// ---------- la liste des enquêtes ----------

const Liste = () => {
  const [saisons, setSaisons] = useState<SaisonResume[] | null>(null);
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    lireSaisons().then((r) => setSaisons(r.saisons), (e) => setErreur(e.message));
  }, []);

  return (
    <>
      <header className="mb-8">
        <h1 className="flex items-center gap-3 font-display text-3xl font-semibold md:text-4xl">
          <Fingerprint className="h-9 w-9 text-primary" aria-hidden="true" />
          MaxiEnquête
        </h1>
        <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
          Une affaire à résoudre en deux semaines. Chaque jour, un nouvel épisode : des énigmes de maths, un indice, des suspects à écarter.
          Pas besoin de compte : choisis un pseudo et tu apparais dans le classement.
        </p>
      </header>
      {erreur && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}
      {!saisons && !erreur && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Chargement" />}
      {saisons?.length === 0 && <p className="text-muted-foreground">Aucune enquête n'est ouverte pour le moment. Reviens bientôt !</p>}
      <div className="grid gap-5 md:grid-cols-2">
        {saisons?.map((s) => (
          <Link key={s.code} to={`/enquete/${s.code}`} className="card-sticker flex flex-col bg-card p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="mb-2 inline-flex w-fit rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
              {NOM_CLASSE[s.level] ?? s.level}
            </span>
            <h2 className="font-display text-2xl font-semibold">{s.titre}</h2>
            <p className="mt-1 text-muted-foreground">{s.accroche}</p>
            <p className="mt-3 text-sm font-semibold">{texteStatut(s)}</p>
            <p className="text-sm text-muted-foreground">{s.joueurs} enquêteur{s.joueurs > 1 ? "s" : ""}</p>
            {s.haut.length > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
                {s.haut.map((l) => (
                  <span key={l.rang}>{["🥇", "🥈", "🥉"][l.rang - 1]} {l.pseudo} <span className="text-muted-foreground">{l.points} pts</span></span>
                ))}
              </p>
            )}
          </Link>
        ))}
      </div>
    </>
  );
};

// ---------- l'entrée : le pseudo ----------

interface EntreeProps {
  saison: string;
  apercu?: string;
  total: number;
  onEntre: (etat: Etat, code: string, nouveau: boolean) => void;
}

const Entree = ({ saison, apercu, total, onEntre }: EntreeProps) => {
  const [pseudo, setPseudo] = useState(() => {
    try {
      return localStorage.getItem(PSEUDO_CLE) ?? "";
    } catch {
      return "";
    }
  });
  const [code, setCode] = useState("");
  const [retour, setRetour] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  const entrer = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnvoi(true);
    setErreur("");
    const secret = retour ? code : nouveauCode();
    try {
      const etat = await rejoindre({ saison, pseudo, code: secret, apercu });
      try {
        localStorage.setItem(PSEUDO_CLE, etat.joueur.pseudo);
      } catch {
        /* pas grave */
      }
      onEntre(etat, secret, etat.nouveau);
    } catch (err) {
      setErreur(err instanceof ErreurEnquete ? err.message : "Connexion impossible. Réessaie.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <form onSubmit={entrer} className="card-sticker space-y-4 bg-card p-6" aria-labelledby="entree-titre">
      <h2 id="entree-titre" className="font-display text-xl font-semibold">{retour ? "Retrouver mon enquête" : "Entre dans l'enquête"}</h2>
      <div>
        <label htmlFor="pseudo" className="mb-1 block text-sm font-semibold text-muted-foreground">Mon pseudo</label>
        <Input id="pseudo" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={16} autoComplete="off" required className="h-12 text-lg" />
        <p className="mt-1 text-xs text-muted-foreground">3 à 16 caractères. Il sera visible de tous dans le classement : n'écris pas ton nom de famille.</p>
      </div>
      {retour && (
        <div>
          <label htmlFor="code" className="mb-1 block text-sm font-semibold text-muted-foreground">Mon code secret</label>
          <Input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={12} autoComplete="off" required placeholder="ABCD-2345" className="h-12 font-mono text-lg" />
        </div>
      )}
      {erreur && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={envoi || pseudo.trim().length < 3}>
          {envoi && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {retour ? "Retrouver mon enquête" : "Commencer l'enquête"}
        </Button>
        <button type="button" onClick={() => { setRetour(!retour); setErreur(""); }} className="text-sm underline underline-offset-2">
          {retour ? "Je commence une nouvelle enquête" : "J'ai déjà un pseudo et un code secret"}
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        {total > 0 ? `${total} enquêteur${total > 1 ? "s" : ""} déjà en piste. ` : ""}
        Pas de compte : ton avancement est gardé sur cet appareil, et sur le serveur avec ton code secret.
      </p>
    </form>
  );
};

// ---------- le code secret, montré une fois ----------

const CodeSecret = ({ code, onFerme }: { code: string; onFerme: () => void }) => {
  const [copie, setCopie] = useState(false);
  return (
    <div className="card-sticker border-amber-400 bg-amber-50 p-5 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100" role="status">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
        <KeyRound className="h-5 w-5" aria-hidden="true" />
        Note ton code secret
      </h2>
      <p className="mt-1">
        Il te permet de retrouver ton enquête sur un autre appareil. Recopie-le dans ton cahier : ne le donne à personne.
      </p>
      <p className="my-3 font-mono text-3xl font-bold tracking-widest">{code}</p>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => navigator.clipboard?.writeText(code).then(() => setCopie(true), () => undefined)}
        >
          {copie ? <Check className="mr-2 h-4 w-4" aria-hidden="true" /> : <Copy className="mr-2 h-4 w-4" aria-hidden="true" />}
          {copie ? "Copié" : "Copier"}
        </Button>
        <Button onClick={onFerme}>J'ai noté mon code</Button>
      </div>
    </div>
  );
};

// ---------- l'enquête ----------

const Saison = ({ code: codeSaison }: { code: string }) => {
  const [params] = useSearchParams();
  const apercu = params.get("apercu") ?? undefined;
  const [etat, setEtat] = useState<Etat | null>(null);
  const [identite, setIdentite] = useState<Identite | null>(null);
  const [haut, setHaut] = useState<{ total: number; lignes: LigneClassement[]; pointsMax: number } | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [codeAMontrer, setCodeAMontrer] = useState<string | null>(null);
  const [onglet, setOnglet] = useState("episodes");
  const [ouvert, setOuvert] = useState<number | null>(null);
  const [verdictFinal, setVerdictFinal] = useState<boolean | null>(null);

  const recharger = useCallback(async (id: Identite) => {
    try {
      setEtat(await lireEtat(id));
    } catch (e) {
      if (e instanceof ErreurEnquete && e.statut === 401) {
        // le serveur ne connaît plus ce joueur : on repart de l'entrée
        oublierJoueur(id.saison);
        setIdentite(null);
        setEtat(null);
      } else {
        setErreur(e instanceof Error ? e.message : "Erreur");
      }
    }
  }, []);

  // au chargement : le classement général (public), puis le joueur s'il est déjà venu
  useEffect(() => {
    let annule = false;
    (async () => {
      try {
        const c = await lireClassement(codeSaison, apercu);
        if (annule) return;
        setHaut({ total: c.total, lignes: c.classement, pointsMax: c.pointsMax });
        const moi = lireJoueur(codeSaison);
        if (moi) {
          const id = { saison: codeSaison, pseudo: moi.pseudo, code: moi.code, apercu };
          setIdentite(id);
          await recharger(id);
        }
      } catch (e) {
        if (!annule) setErreur(e instanceof Error ? e.message : "Erreur");
      } finally {
        if (!annule) setChargement(false);
      }
    })();
    return () => {
      annule = true;
    };
  }, [codeSaison, apercu, recharger]);

  const entre = (e: Etat, code: string, nouveau: boolean) => {
    garderJoueur(codeSaison, { pseudo: e.joueur.pseudo, code });
    setIdentite({ saison: codeSaison, pseudo: e.joueur.pseudo, code, apercu });
    setEtat(e);
    if (nouveau) setCodeAMontrer(code);
  };

  const episodeEnCours = useMemo(() => {
    if (!etat) return null;
    // l'épisode à jouer : le premier ouvert et non terminé, sinon le dernier ouvert
    return etat.episodes.find((e) => e.ouvert && !e.termine) ?? [...etat.episodes].reverse().find((e) => e.ouvert) ?? null;
  }, [etat]);
  const numero = ouvert ?? episodeEnCours?.numero ?? null;
  const episode = etat?.episodes.find((e) => e.numero === numero) ?? null;

  const accusation = async (suspect: string, arme: string, lieu: string) => {
    if (!identite) return;
    try {
      const r = await accuser(identite, suspect, arme, lieu);
      setEtat(r);
      setVerdictFinal(r.juste);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur");
    }
  };

  const montrerClassement = (v: string) => {
    setOnglet(v);
    if (v === "classement" && identite) void recharger(identite);
  };

  return (
    <>
      <Link to="/enquete" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-2 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Toutes les enquêtes
      </Link>

      {chargement && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Chargement" />}
      {erreur && <p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}

      {!chargement && !etat && haut && (
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h1 className="mb-4 font-display text-3xl font-semibold">MaxiEnquête</h1>
            <Entree saison={codeSaison} apercu={apercu} total={haut.total} onEntre={entre} />
          </div>
          <Classement lignes={haut.lignes} total={haut.total} pointsMax={haut.pointsMax} />
        </div>
      )}

      {etat && identite && (
        <div className="space-y-6">
          <header className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-card/85 p-4 backdrop-blur-sm">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {NOM_CLASSE[etat.saison.level] ?? etat.saison.level} · {etat.saison.statut === "terminee" ? "Saison terminée" : `jusqu'au ${dateCourte(etat.saison.fin)}`}
              </p>
              <h1 className="font-display text-3xl font-semibold">{etat.saison.titre}</h1>
              <p className="text-muted-foreground">{etat.saison.accroche}</p>
            </div>
            <div className="card-sticker flex items-center gap-4 bg-card px-4 py-3" aria-label="Mon score">
              <Medal className="h-8 w-8 text-amber-500" aria-hidden="true" />
              <div>
                <p className="font-semibold">{etat.joueur.pseudo}</p>
                <p className="text-sm text-muted-foreground">
                  {etat.joueur.points} / {etat.saison.pointsMax} pts · note {String(etat.joueur.note).replace(".", ",")} / 20
                  {etat.joueur.rang ? ` · ${etat.joueur.rang}${etat.joueur.rang === 1 ? "er" : "e"} sur ${etat.joueur.joueurs}` : ""}
                </p>
              </div>
            </div>
          </header>

          {etat.saison.apercu && (
            <p role="status" className="rounded-lg bg-amber-100 p-3 text-amber-950">
              Mode test : tous les épisodes sont ouverts et tes résultats ne comptent pas dans le classement.
            </p>
          )}
          {codeAMontrer && <CodeSecret code={codeAMontrer} onFerme={() => setCodeAMontrer(null)} />}

          {verdictFinal !== null && (
            <div role="status" className={cn("card-sticker p-5", verdictFinal ? "border-green-600 bg-green-50 text-green-950" : "border-amber-500 bg-amber-50 text-amber-950")}>
              {verdictFinal ? (
                <>
                  <h2 className="font-display text-2xl font-semibold">Affaire résolue ! 🎉</h2>
                  <p>Tu as trouvé le coupable. Ta note : <strong>{String(etat.joueur.note).replace(".", ",")} / 20</strong>. Regarde le classement !</p>
                </>
              ) : (
                <p>Ce n'est pas la bonne combinaison. Relis tes indices, il te reste {etat.accusation.essaisMax - etat.accusation.essais} essai{etat.accusation.essaisMax - etat.accusation.essais > 1 ? "s" : ""}.</p>
              )}
            </div>
          )}

          <Tabs value={onglet} onValueChange={montrerClassement}>
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger value="episodes">Les épisodes</TabsTrigger>
              <TabsTrigger value="tableau">Tableau d'enquête</TabsTrigger>
              <TabsTrigger value="classement">Classement</TabsTrigger>
            </TabsList>

            <TabsContent value="episodes" className="mt-5 space-y-5">
              <nav aria-label="Épisodes" className="flex flex-wrap gap-2">
                {etat.episodes.map((e) => (
                  <button
                    key={e.numero}
                    type="button"
                    onClick={() => setOuvert(e.numero)}
                    aria-current={e.numero === numero ? "step" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      e.numero === numero ? "border-primary bg-primary/10" : "border-border bg-card",
                      !e.ouvert && "text-muted-foreground",
                    )}
                  >
                    {e.termine ? <Check className="h-4 w-4 text-green-600" aria-hidden="true" /> : e.ouvert ? <CircleDashed className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                    <span>
                      <span className="block text-sm font-semibold">Épisode {e.numero}</span>
                      <span className="block text-xs">{e.ouvert ? e.titre : dateCourte(e.ouvertLe)}</span>
                    </span>
                  </button>
                ))}
              </nav>
              {episode && <EpisodeJeu key={episode.numero} episode={episode} identite={identite} cadre={etat.cadre} onMaj={() => recharger(identite)} />}
            </TabsContent>

            <TabsContent value="tableau" className="mt-5">
              <Plateau cadre={etat.cadre} elimines={etat.elimines} accusation={etat.accusation} onAccuser={accusation} />
              {etat.accusation.coupable && (
                <div className="mt-5 card-sticker bg-card p-5">
                  <h3 className="font-display text-lg font-semibold">La solution de l'affaire</h3>
                  <Paragraphes
                    texte={(["suspects", "armes", "lieux"] as const)
                      .map((k, i) => `${["Le coupable", "Le moyen", "La cachette"][i]} : ${etat.cadre[k].find((c) => c.id === etat.accusation.coupable![["suspect", "arme", "lieu"][i] as "suspect"])?.nom}`)
                      .join("\n\n")}
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="classement" className="mt-5">
              <Classement
                lignes={etat.classement}
                total={etat.joueur.joueurs}
                moi={etat.joueur.test ? undefined : etat.joueur.pseudo}
                rang={etat.joueur.rang}
                points={etat.joueur.points}
                pointsMax={etat.saison.pointsMax}
              />
            </TabsContent>
          </Tabs>

          <details className="text-sm text-muted-foreground">
            <summary className="cursor-pointer">Mon code secret</summary>
            <p className="mt-2">
              Pseudo : <strong>{identite.pseudo}</strong>, code : <strong className="font-mono">{identite.code}</strong>. Pour continuer sur un autre appareil, choisis « J'ai déjà un pseudo et un code secret ».
            </p>
          </details>
          {etat.saison.statut === "avenir" && (
            <p className="text-muted-foreground">L'enquête commence le {dateLongue(etat.saison.debut)}.</p>
          )}
        </div>
      )}
    </>
  );
};

const Enquete = () => {
  const { code } = useParams();
  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-5xl px-4 pb-14 pt-24">{code ? <Saison key={code} code={code} /> : <Liste />}</main>
      <Footer />
    </PageTheme>
  );
};

export default Enquete;
