// Quiz à plusieurs, en direct : /quiz/direct (créer ou rejoindre) et /quiz/direct/<code> (la partie).
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, QrCode, Users } from "lucide-react";
import Header from "@/components/Header";
import PageTheme from "@/components/PageTheme";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Reglages from "@/components/quiz/Reglages";
import Salle from "@/components/quiz/direct/Salle";
import Jeu from "@/components/quiz/direct/Jeu";
import Final from "@/components/quiz/direct/Final";
import Scanner from "@/components/quiz/direct/Scanner";
import { ChoixAvatar } from "@/components/quiz/direct/Avatar";
import { avatarAuHasard, decouperAvatar } from "../../supabase/functions/_shared/quiz/avatars.ts";
import { useAuth } from "@/contexts/AuthContext";
import { lireInfos, type Niveau } from "@/lib/quiz/api";
import { agirDirect, creerDirect, rejoindreDirect, useDirect, useReste, type EtatDirect } from "@/lib/quiz/direct";
import { levelLabel } from "@/lib/levels";
import { cn } from "@/lib/utils";

const lireCode = (brut: string) => brut.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

const lirePseudoGarde = () => {
  try {
    return localStorage.getItem("quiz-direct:pseudo") ?? "";
  } catch {
    return "";
  }
};
const garderPseudo = (pseudo: string) => {
  try {
    localStorage.setItem("quiz-direct:pseudo", pseudo);
  } catch {
    // stockage refusé : on le retapera
  }
};

/** Le personnage de la dernière fois, gardé sur l'appareil ; au hasard la première fois. */
const useAvatar = () => {
  const [avatar, setAvatar] = useState(() => {
    try {
      const garde = localStorage.getItem("quiz-direct:avatar");
      if (garde && decouperAvatar(garde)) return garde;
    } catch {
      // stockage refusé
    }
    return avatarAuHasard();
  });
  const choisir = (v: string) => {
    setAvatar(v);
    try {
      localStorage.setItem("quiz-direct:avatar", v);
    } catch {
      // stockage refusé : on le rechoisira
    }
  };
  return [avatar, choisir] as const;
};

const Cadre = ({ titre, retour, children }: { titre: string; retour: { vers: string; texte: string }; children: ReactNode }) => (
  <PageTheme>
    <Header />
    <main className="container mx-auto max-w-2xl px-4 pt-24 pb-12">
      <Button asChild variant="ghost" className="mb-4">
        <Link to={retour.vers}><ArrowLeft className="mr-2 h-4 w-4" /> {retour.texte}</Link>
      </Button>
      <div className="mb-6 flex items-center gap-3">
        <Users className="h-8 w-8 shrink-0 text-rainbow-purple" />
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">{titre}</h1>
      </div>
      {children}
    </main>
    <Footer />
  </PageTheme>
);

const Alerte = ({ texte }: { texte: string }) =>
  texte ? <p role="alert" className="mb-4 rounded-xl border-2 border-destructive/40 bg-card p-3 text-destructive">{texte}</p> : null;

const CARTE = "card-sticker space-y-5 border-rainbow-purple/30 bg-card p-5";

const ChampPseudo = ({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) => (
  <div>
    <label htmlFor="pseudo" className="mb-1 block text-sm font-semibold text-muted-foreground">Ton pseudo</label>
    <Input id="pseudo" value={valeur} onChange={(e) => onChange(e.target.value)} maxLength={16} autoComplete="nickname" className="h-12 text-lg" />
  </div>
);

/** Rejoindre avec un code, ou créer sa propre partie. */
const Accueil = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { isAdmin } = useAuth();
  const [code, setCode] = useState("");
  const [niveaux, setNiveaux] = useState<Niveau[] | null>(null);
  const [level, setLevel] = useState(params.get("classe") ?? "3eme");
  const [themes, setThemes] = useState<string[]>([]);
  const [nombre, setNombre] = useState(10);
  const [dureeChoisie, setDuree] = useState<number | null>(null);
  const secondes = dureeChoisie ?? (level.startsWith("premiere") ? 90 : 60);
  const [pseudo, setPseudo] = useState(lirePseudoGarde);
  const [avatar, setAvatar] = useAvatar();
  // le bouton de l'administration arrive avec ?role=anime
  const [anime, setAnime] = useState(params.get("role") === "anime");
  const [scan, setScan] = useState(false);
  const [attente, setAttente] = useState(false);
  const [message, setMessage] = useState("");
  const mode = isAdmin && anime ? "anime" : "joue";
  const niveau = niveaux?.find((n) => n.level === level) ?? niveaux?.[0];

  useEffect(() => {
    lireInfos()
      .then(({ niveaux: n }) => setNiveaux(n))
      .catch((e) => {
        setNiveaux([]);
        setMessage(e.message);
      });
  }, []);

  const rejoindre = (e: FormEvent) => {
    e.preventDefault();
    if (code.length === 6) navigate(`/quiz/direct/${code}`);
  };

  const creer = async () => {
    if (!niveau) return;
    setAttente(true);
    setMessage("");
    try {
      garderPseudo(pseudo.trim());
      const nouveau = await creerDirect({ level: niveau.level, themes, nombre, secondes, pseudo, avatar, mode });
      navigate(`/quiz/direct/${nouveau}`);
    } catch (e) {
      setMessage((e as Error).message);
      setAttente(false);
    }
  };

  return (
    <Cadre titre="MaxiQuiz en direct" retour={isAdmin ? { vers: "/admin", texte: "Administration" } : { vers: "/quiz", texte: "MaxiQuiz seul" }}>
      <form onSubmit={rejoindre} className={cn(CARTE, "mb-6 space-y-3")}>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="code" className="font-display text-lg">J'ai un code</label>
          <Button type="button" variant="outline" size="sm" onClick={() => setScan(true)}>
            <QrCode className="mr-2 h-4 w-4" /> Scanner
          </Button>
        </div>
        <div className="flex gap-2">
          <Input id="code" value={code} onChange={(e) => setCode(lireCode(e.target.value))} placeholder="Code reçu"
            autoCapitalize="characters" autoComplete="off" spellCheck={false} className="h-12 min-w-0 text-lg uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal" />
          <Button type="submit" size="lg" disabled={code.length !== 6}>Rejoindre</Button>
        </div>
      </form>
      <Scanner ouvert={scan} onFermer={() => setScan(false)} onCode={(lu) => { setScan(false); navigate(`/quiz/direct/${lu}`); }} />

      <Alerte texte={message} />

      <section className={CARTE}>
        <h2 className="font-display text-xl">Créer une partie</h2>
        {niveaux === null && <p className="text-muted-foreground">Chargement...</p>}
        {niveau && (
          <>
            <Reglages niveaux={niveaux!} niveau={niveau} themes={themes} nombre={nombre} secondes={secondes}
              onClasse={(l) => { setLevel(l); setThemes([]); }} onThemes={setThemes} onNombre={setNombre} onSecondes={setDuree} />
            {isAdmin && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-muted-foreground">Mon rôle</span>
                <div className="flex gap-1 rounded-full bg-muted p-1">
                  {[[false, "Je joue"], [true, "J'anime"]].map(([valeur, texte]) => (
                    <button key={String(valeur)} type="button" aria-pressed={anime === valeur} onClick={() => setAnime(valeur as boolean)}
                      className={cn("rounded-full px-4 py-1.5 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        anime === valeur ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-card")}>
                      {texte}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {mode === "joue" && (
              <>
                <ChampPseudo valeur={pseudo} onChange={setPseudo} />
                <ChoixAvatar valeur={avatar} onChange={setAvatar} />
              </>
            )}
            <Button size="lg" className="w-full" onClick={creer} disabled={attente || (mode === "joue" && pseudo.trim().length < 2)}>
              {attente ? "Préparation..." : "Créer la partie"}
            </Button>
          </>
        )}
      </section>
    </Cadre>
  );
};

const Decompte = ({ etat, maintenant }: { etat: EtatDirect; maintenant: () => number }) => {
  const reste = useReste(etat.debut, maintenant);
  return (
    <div className="py-8 text-center" aria-live="assertive">
      <p className="text-muted-foreground">{etat.index ? `Question ${etat.index + 1} / ${etat.nombre}` : "C'est parti !"}</p>
      <p className="font-display text-7xl text-rainbow-purple tabular-nums">{Math.max(1, Math.ceil(reste))}</p>
    </div>
  );
};

/** Une partie, du pseudo au podium. */
const Partie = ({ code }: { code: string }) => {
  const { etat, probleme, rafraichir, maintenant } = useDirect(code);
  const { isAdmin } = useAuth();
  const [pseudo, setPseudo] = useState(lirePseudoGarde);
  const [avatar, setAvatar] = useAvatar();
  const [message, setMessage] = useState("");
  const [occupe, setOccupe] = useState(false);

  const faire = async (action: () => Promise<unknown>) => {
    setOccupe(true);
    setMessage("");
    try {
      await action();
      await rafraichir();
    } catch (e) {
      setMessage((e as Error).message);
    }
    setOccupe(false);
  };

  const titre = etat ? `MaxiQuiz en direct · ${levelLabel(etat.level)}` : "MaxiQuiz en direct";

  return (
    <Cadre titre={titre} retour={isAdmin ? { vers: "/admin", texte: "Quitter, retour à l'administration" } : { vers: "/quiz/direct", texte: "Quitter" }}>
      <Alerte texte={message || probleme} />
      <section className={CARTE}>
        {!etat ? (
          <p className="text-muted-foreground">{probleme ? "Partie introuvable." : "Chargement..."}</p>
        ) : !etat.membre ? (
          etat.retire ? (
            <p className="text-center font-semibold">Le créateur de la partie t'a retiré de la salle.</p>
          ) : etat.phase !== "attente" ? (
            <p className="text-center font-semibold">Cette partie a déjà commencé.</p>
          ) : (
            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              garderPseudo(pseudo.trim());
              faire(() => rejoindreDirect(code, pseudo, avatar));
            }}>
              <p className="text-muted-foreground">{etat.inscrits} joueur{etat.inscrits > 1 ? "s" : ""} déjà dans la salle.</p>
              <ChampPseudo valeur={pseudo} onChange={setPseudo} />
              <ChoixAvatar valeur={avatar} onChange={setAvatar} />
              <Button type="submit" size="lg" className="w-full" disabled={occupe || pseudo.trim().length < 2}>Entrer dans la salle</Button>
            </form>
          )
        ) : etat.phase === "attente" ? (
          <Salle etat={etat} occupe={occupe}
            onCommencer={() => faire(() => agirDirect("commencer", code))}
            onRetirer={(joueur) => faire(() => agirDirect("retirer", code, { joueur }))} />
        ) : etat.phase === "decompte" ? (
          <Decompte etat={etat} maintenant={maintenant} />
        ) : etat.phase === "fini" ? (
          <Final etat={etat} />
        ) : (
          <Jeu etat={etat} maintenant={maintenant} rafraichir={rafraichir} />
        )}
      </section>
    </Cadre>
  );
};

const QuizDirect = () => {
  const { code } = useParams();
  return code ? <Partie key={lireCode(code)} code={lireCode(code)} /> : <Accueil />;
};

export default QuizDirect;
