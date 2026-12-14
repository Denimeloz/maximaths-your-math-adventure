// Mot mystère : un mot de maths à retrouver lettre par lettre à partir de sa définition (jeu du pendu).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, Lightbulb, Trophy, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NB_MOTS, NB_VIES, afficher, choisirMots, lettreManquante, motComplet, normaliser } from "@/lib/jeux/mots";
import type { NiveauJeu } from "@/lib/jeux/enquetes";
import { useSuivi } from "@/lib/suivi/suivi";

interface Props {
  niveau: NiveauJeu;
  graine: number;
  meilleur: number | null;
  onTermine: (trouves: number) => void;
  onNouvelle: () => void;
  onQuitter: () => void;
}

const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const MotMystereJeu = ({ niveau, graine, meilleur, onTermine, onNouvelle, onQuitter }: Props) => {
  const mots = useMemo(() => choisirMots(niveau, graine), [niveau, graine]);
  const [n, setN] = useState(0);
  const [essayees, setEssayees] = useState<Set<string>>(new Set());
  const [vies, setVies] = useState(NB_VIES);
  const [reussis, setReussis] = useState(0);
  const [finiMot, setFiniMot] = useState<"jeu" | "gagne" | "perdu">("jeu");
  const [partieFinie, setPartieFinie] = useState(false);
  const recordAvant = useRef(meilleur);
  const suivre = useSuivi();

  useEffect(() => {
    recordAvant.current = meilleur;
    setN(0); setEssayees(new Set()); setVies(NB_VIES); setReussis(0); setFiniMot("jeu"); setPartieFinie(false);
    // le record d'avant la partie est gardé tel quel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mots]);

  const courant = mots[n];
  const trouvees = useMemo(() => new Set([...essayees].filter((l) => normaliser(courant?.mot ?? "").includes(l))), [essayees, courant]);

  const jouer = useCallback(
    (lettre: string) => {
      if (finiMot !== "jeu" || essayees.has(lettre)) return;
      const suivantes = new Set(essayees).add(lettre);
      setEssayees(suivantes);
      if (normaliser(courant.mot).includes(lettre)) {
        const bonnes = new Set([...suivantes].filter((l) => normaliser(courant.mot).includes(l)));
        if (motComplet(courant.mot, bonnes)) {
          setFiniMot("gagne");
          setReussis((r) => r + 1);
        }
      } else {
        const reste = vies - 1;
        setVies(reste);
        if (reste <= 0) setFiniMot("perdu");
      }
    },
    [courant, essayees, finiMot, vies],
  );

  // le clavier de l'ordinateur marche aussi
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const l = normaliser(e.key);
      if (/^[A-Z]$/.test(l)) jouer(l);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [jouer]);

  const indice = () => {
    const l = lettreManquante(courant.mot, trouvees);
    if (!l || vies <= 1) return;
    setVies((v) => v - 1);
    setEssayees((e) => new Set(e).add(l));
    const bonnes = new Set([...trouvees, l]);
    if (motComplet(courant.mot, bonnes)) {
      setFiniMot("gagne");
      setReussis((r) => r + 1);
    }
  };

  const suivant = () => {
    if (n + 1 >= mots.length) {
      setPartieFinie(true);
      onTermine(reussis);
      suivre("jeux", niveau, "Vocabulaire des maths (mot mystère)", reussis / mots.length);
      return;
    }
    setN(n + 1); setEssayees(new Set()); setVies(NB_VIES); setFiniMot("jeu");
  };

  if (partieFinie) {
    const avant = recordAvant.current;
    const record = avant === null || reussis > avant;
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
        <Trophy className="mx-auto h-12 w-12 text-amber-500" aria-hidden="true" />
        <p className="mt-3 font-display text-5xl text-primary">{reussis} <span className="text-2xl text-muted-foreground">/ {mots.length} mots</span></p>
        <p className="mt-2 text-muted-foreground">{record ? "Nouveau record !" : `Ton record : ${avant} / ${NB_MOTS}`}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={onNouvelle}>Nouvelle partie</Button>
          <Button size="lg" variant="ghost" onClick={onQuitter}>Retour à l'Espace Game</Button>
        </div>
      </div>
    );
  }

  const cases = afficher(courant.mot, finiMot === "perdu" ? new Set(normaliser(courant.mot).split("")) : trouvees);

  return (
    <div>
      <Button variant="ghost" onClick={onQuitter} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Espace Game</Button>
      <div className="mb-4 flex items-center gap-3">
        <Type className="h-7 w-7 text-rainbow-purple" aria-hidden="true" />
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">Mot mystère</h1>
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7" aria-live="polite">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Mot {n + 1} sur {mots.length}</p>
          <p className="flex items-center gap-0.5" aria-label={`${vies} vie${vies > 1 ? "s" : ""} sur ${NB_VIES}`}>
            {Array.from({ length: NB_VIES }, (_, i) => (
              <Heart key={i} className={`h-5 w-5 ${i < vies ? "fill-rose-500 text-rose-500" : "text-slate-300"}`} aria-hidden="true" />
            ))}
          </p>
        </div>
        <p className="mb-5 text-lg leading-relaxed text-foreground">{courant.definition}</p>

        <div className="mb-5 flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label={`Mot de ${cases.length} lettres`}>
          {cases.map((c, i) => (
            <span
              key={i}
              className={`flex h-10 w-8 items-center justify-center rounded-lg border-b-4 font-display text-xl sm:h-12 sm:w-10 sm:text-2xl ${
                c === null ? "border-slate-300 bg-slate-50" : finiMot === "perdu" && !trouvees.has(normaliser(c)) ? "border-rose-300 bg-rose-50 text-rose-700" : "border-primary bg-primary/5 text-foreground"
              }`}
            >
              {c ?? ""}
            </span>
          ))}
        </div>

        {finiMot === "jeu" ? (
          <>
            <div className="mx-auto grid max-w-xl grid-cols-7 gap-1.5 sm:grid-cols-9">
              {LETTRES.map((l) => {
                const jouee = essayees.has(l);
                const bonne = jouee && normaliser(courant.mot).includes(l);
                return (
                  <button
                    key={l}
                    type="button"
                    disabled={jouee}
                    onClick={() => jouer(l)}
                    aria-label={`Lettre ${l}`}
                    className={`h-10 rounded-lg font-display text-base outline-none ring-1 transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                      jouee ? (bonne ? "bg-emerald-100 text-emerald-800 ring-emerald-300" : "bg-slate-100 text-slate-400 line-through ring-slate-200") : "bg-white text-foreground ring-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex justify-center">
              <Button type="button" variant="outline" size="sm" onClick={indice} disabled={vies <= 1} className="gap-2">
                <Lightbulb className="h-4 w-4" aria-hidden="true" /> Révéler une lettre (-1 vie)
              </Button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <p className={`mb-4 text-lg font-semibold ${finiMot === "gagne" ? "text-emerald-700" : "text-rose-700"}`}>
              {finiMot === "gagne" ? "Bravo, tu l'as trouvé !" : `Plus de vies. Le mot était : ${courant.mot}.`}
            </p>
            <Button onClick={suivant} className="gap-2">{n + 1 < mots.length ? "Mot suivant" : "Voir mon résultat"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
          </div>
        )}
      </section>
    </div>
  );
};

export default MotMystereJeu;
