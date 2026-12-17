// La Quête : la carte des quatre mondes et du gardien, puis la série de questions du monde choisi.
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { lireSuivi, useSuivi } from "@/lib/suivi/suivi";
import { ArrowLeft, Crown, Gem, Lock, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import SerieExercice from "@/components/exercices/SerieExercice";
import { fr, type Chapitre } from "@/lib/exercices/commun";
import {
  chapitreDuMonde, chapitreGardien, etat, garderAvancee, gemmeGagnee, lireAvancee, noter, notionQuete, pointsQuete, restaurerAvancee, type Avancee, type Monde, type Quete,
} from "@/lib/jeux/quete";
import { cn } from "@/lib/utils";

const COULEURS: Record<Monde["gemme"], { carte: string; gemme: string; nom: string }> = {
  rubis: { carte: "from-rose-500 to-red-700", gemme: "text-rose-200", nom: "rubis" },
  saphir: { carte: "from-sky-500 to-indigo-700", gemme: "text-sky-200", nom: "saphir" },
  emeraude: { carte: "from-emerald-500 to-green-800", gemme: "text-emerald-200", nom: "émeraude" },
  topaze: { carte: "from-amber-400 to-orange-600", gemme: "text-amber-100", nom: "topaze" },
};

type Vue = { nom: "carte" } | { nom: "serie"; monde: string | null; chapitre: Chapitre; graine: number };

const nouvelleGraine = () => 1 + Math.floor(Math.random() * 999_999);

const QueteJeu = ({ quete, onQuitter }: { quete: Quete; onQuitter: () => void }) => {
  const [avancee, setAvancee] = useState<Avancee>(() => lireAvancee(quete.niveau));
  const [vue, setVue] = useState<Vue>({ nom: "carte" });
  const { gemmes, gardienOuvert, terminee } = etat(quete, avancee);

  const lancer = (monde: string | null) => {
    const chapitre = monde === null ? chapitreGardien(quete) : chapitreDuMonde(quete.mondes.find((m) => m.chapitre === monde)!);
    setVue({ nom: "serie", monde, chapitre, graine: nouvelleGraine() });
    window.scrollTo({ top: 0 });
  };

  const { user, isAdmin } = useAuth();
  const suivre = useSuivi();

  // Élève connecté : on retrouve les gemmes déjà gagnées sur un autre appareil
  useEffect(() => {
    if (!user || isAdmin) return;
    let courant = true;
    void lireSuivi(user.id, "jeux").then((lignes) => {
      if (!courant || !lignes) return;
      setAvancee((av) => {
        const suite = restaurerAvancee(quete, av, lignes);
        if (suite !== av) garderAvancee(quete.niveau, suite);
        return suite;
      });
    });
    return () => { courant = false; };
  }, [user, isAdmin, quete]);

  const termine = (monde: string | null, score: number) => {
    suivre("jeux", quete.niveau, notionQuete(quete, monde), pointsQuete(score));
    setAvancee((av) => {
      const suite = noter(av, monde, score);
      garderAvancee(quete.niveau, suite);
      return suite;
    });
  };

  if (vue.nom === "serie") {
    const monde = quete.mondes.find((m) => m.chapitre === vue.monde);
    return (
      <div>
        <Button variant="ghost" onClick={() => setVue({ nom: "carte" })} className="mb-4 gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> La carte de la quête
        </Button>
        <p className="mb-3 font-display text-lg text-foreground">
          {monde ? monde.nom : quete.gardien.nom}
          <span className="ml-2 text-sm text-muted-foreground">4 sur 5 pour {monde ? "gagner la gemme" : "vaincre le gardien"}</span>
        </p>
        <SerieExercice
          chapitre={vue.chapitre}
          exerciceId="melange"
          graine={vue.graine}
          onNouvelle={() => lancer(vue.monde)}
          onTermine={(score) => termine(vue.monde, score)}
          onQuitter={() => setVue({ nom: "carte" })}
          libelleQuitter="La carte de la quête"
        />
      </div>
    );
  }

  return (
    <div>
      <Button variant="ghost" onClick={onQuitter} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Espace Game</Button>
      <div className="mb-2 flex items-center gap-3">
        <Gem className="h-8 w-8 text-rainbow-purple" aria-hidden="true" />
        <h1 className="font-display text-3xl text-foreground">{quete.titre}</h1>
      </div>
      <p className="mb-2 max-w-2xl text-muted-foreground">{quete.histoire}</p>
      <p className="mb-6 font-semibold text-foreground" aria-live="polite">
        {terminee ? "Quête terminée : le gardien est vaincu !" : `${gemmes} gemme${gemmes > 1 ? "s" : ""} sur ${quete.mondes.length}`}
      </p>

      <ul className="grid gap-4 sm:grid-cols-2">
        {quete.mondes.map((m) => {
          const meilleur = avancee.mondes[m.chapitre];
          const gagnee = meilleur !== undefined && gemmeGagnee(meilleur);
          const c = COULEURS[m.gemme];
          return (
            <li key={m.chapitre}>
              <button type="button" onClick={() => lancer(m.chapitre)}
                className={cn("group flex h-full w-full flex-col gap-2 rounded-3xl bg-gradient-to-br p-5 text-left text-white shadow-md outline-none transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring", c.carte)}>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-semibold">{m.nom}</span>
                  <Gem className={cn("h-7 w-7 shrink-0", gagnee ? c.gemme : "opacity-30")} aria-label={gagnee ? `${c.nom} gagné` : `${c.nom} à gagner`} />
                </span>
                <span className="text-sm text-white/90">{m.accroche}</span>
                <span className="mt-auto pt-1 text-sm font-semibold">
                  {meilleur === undefined ? "Pas encore traversé" : `Meilleur score : ${fr(meilleur)} / 5`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <button type="button" disabled={!gardienOuvert} onClick={() => lancer(null)}
        className={cn("mt-4 flex w-full flex-col gap-2 rounded-3xl p-5 text-left shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
          gardienOuvert ? "bg-gradient-to-br from-violet-600 to-fuchsia-700 text-white transition-all hover:-translate-y-0.5 hover:shadow-lg" : "cursor-not-allowed bg-muted text-muted-foreground")}>
        <span className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-display text-xl font-semibold">
            {terminee ? <Trophy className="h-6 w-6" aria-hidden="true" /> : gardienOuvert ? <Crown className="h-6 w-6" aria-hidden="true" /> : <Lock className="h-6 w-6" aria-hidden="true" />}
            {quete.gardien.nom}
          </span>
        </span>
        <span className="text-sm">
          {gardienOuvert ? quete.gardien.accroche : `Rapporte les ${quete.mondes.length} gemmes pour ouvrir la porte.`}
        </span>
        {avancee.gardien !== null && <span className="text-sm font-semibold">Meilleur score : {fr(avancee.gardien)} / 5</span>}
      </button>
    </div>
  );
};

export default QueteJeu;
