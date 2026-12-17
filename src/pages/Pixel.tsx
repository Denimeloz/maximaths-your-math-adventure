// MaxiPixel : on colorie une image en calculant. Chaque couleur est un nombre (la légende) ; chaque calcul a pour
// résultat l'une de ces couleurs et colorie un morceau de l'image. Tout se passe dans le navigateur, sans compte.
import { useMemo, useRef, useState } from "react";
import { Palette, Play, Printer, RotateCcw } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTheme from "@/components/PageTheme";
import Maths from "@/components/quiz/Maths";
import FichePapier from "@/components/pixel/FichePapier";
import Grille, { INCONNUE } from "@/components/pixel/Grille";
import { Button } from "@/components/ui/button";
import { COMPETENCES, NOMBRES_DE_CALCULS, lireNombre, preparerPartie, type Niveau, type Partie } from "@/lib/pixel/generateur";
import { MOTIFS, PALETTE } from "@/lib/pixel/motifs";
import { cn } from "@/lib/utils";

interface Reglage { competence: string; niveau: Niveau; nombre: number }
const DEPART: Reglage = { competence: "relatifs", niveau: 1, nombre: 20 };

const Nombre = ({ n }: { n: number }) => <Maths texte={`$${String(n).replace("-", "{-}")}$`} />;

// ---------- le choix ----------

const Choix = ({ depart, erreur, onJouer, onPapier }: { depart: Reglage; erreur: string; onJouer: (r: Reglage) => void; onPapier: (r: Reglage) => void }) => {
  const [r, setR] = useState<Reglage>(depart);
  const competence = COMPETENCES.find((c) => c.id === r.competence)!;
  return (
    <div className="space-y-8">
      <section aria-labelledby="px-comp">
        <h2 id="px-comp" className="mb-3 font-display text-2xl font-semibold">1. Que veux-tu travailler ?</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-labelledby="px-comp">
          {COMPETENCES.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={c.id === r.competence} onClick={() => setR({ ...r, competence: c.id })}
              className={cn("card-sticker flex flex-col gap-1 bg-card p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", c.id === r.competence && "ring-4 ring-primary")}>
              <span className="font-display text-lg font-semibold">{c.nom}</span>
              <span className="text-sm text-muted-foreground">{c.description}</span>
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="px-niv">
        <h2 id="px-niv" className="mb-3 font-display text-2xl font-semibold">2. Quel niveau ?</h2>
        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-labelledby="px-niv">
          {([1, 2, 3] as Niveau[]).map((n) => (
            <button key={n} type="button" role="radio" aria-checked={n === r.niveau} onClick={() => setR({ ...r, niveau: n })}
              className={cn("card-sticker flex flex-col gap-1 bg-card p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", n === r.niveau && "ring-4 ring-primary")}>
              <span className="font-display text-lg font-semibold">Niveau {n}</span>
              <span className="text-sm text-muted-foreground">{competence.niveaux[n - 1]}</span>
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="px-nb">
        <h2 id="px-nb" className="mb-3 font-display text-2xl font-semibold">3. Combien de calculs ?</h2>
        <div className="flex flex-wrap gap-3" role="radiogroup" aria-labelledby="px-nb">
          {NOMBRES_DE_CALCULS.map((n) => (
            <button key={n} type="button" role="radio" aria-checked={n === r.nombre} onClick={() => setR({ ...r, nombre: n })}
              className={cn("card-sticker bg-card px-6 py-3 font-display text-xl font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring", n === r.nombre && "ring-4 ring-primary")}>
              {n}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Plus il y a de calculs, plus l'image est fine. Une image surprise est tirée au sort : tu la découvres à la fin.</p>
      </section>
      {erreur && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-destructive">{erreur}</p>}
      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={() => onJouer(r)}><Play className="mr-2 h-5 w-5" aria-hidden="true" /> On colorie</Button>
        <Button size="lg" variant="outline" onClick={() => onPapier(r)}><Printer className="mr-2 h-5 w-5" aria-hidden="true" /> Une fiche à imprimer</Button>
      </div>
    </div>
  );
};

// ---------- la partie ----------

const Jeu = ({ partie, onFin }: { partie: Partie; onFin: (saisies: Map<number, string>) => void }) => {
  const [saisies, setSaisies] = useState<Map<number, string>>(new Map());
  const [posees, setPosees] = useState<Map<number, string>>(new Map()); // numéro du calcul → lettre posée (ou « ? »)
  const [actif, setActif] = useState<number | null>(null);
  const champs = useRef<(HTMLInputElement | null)[]>([]);

  const parValeur = useMemo(() => new Map(partie.legende.map((l) => [l.valeur, l.couleur])), [partie]);
  const grille = useMemo(() => {
    const m = new Map<string, string>();
    for (const k of partie.calculs) {
      const lettre = posees.get(k.numero);
      if (lettre) for (const [r, c] of k.cases) m.set(`${r},${c}`, lettre);
    }
    return m;
  }, [partie, posees]);

  const poser = (k: Partie["calculs"][number], texte: string) => {
    const v = lireNombre(texte);
    setPosees((p) => {
      const n = new Map(p);
      if (texte.trim() === "") n.delete(k.numero);
      else n.set(k.numero, (v !== null && parValeur.get(v)) || INCONNUE);
      return n;
    });
  };
  const suivant = (i: number) => champs.current[i + 1]?.focus();
  const faits = partie.calculs.filter((k) => posees.has(k.numero)).length;
  const surlignees = actif ? partie.calculs.find((k) => k.numero === actif)?.cases : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Grille motif={partie.motif} posees={grille} surlignees={surlignees} className="aspect-square h-[min(26rem,50vh)] w-auto max-w-full rounded-xl border-2 border-border bg-card" />
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Légende : à chaque couleur son nombre">
          {partie.legende.map((l) => (
            <li key={l.couleur} className="flex items-center gap-2 rounded-lg border-2 border-border bg-card px-2 py-1 font-semibold">
              <span className="inline-block h-5 w-5 rounded border border-foreground/30" style={{ background: PALETTE[l.couleur] }} aria-hidden="true" />
              <Nombre n={l.valeur} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          Calcule, tape le résultat et valide avec Entrée : la couleur du résultat colorie le morceau. {faits} / {partie.calculs.length} faits.
        </p>
        <Button className="mt-3" onClick={() => onFin(saisies)}>{faits === partie.calculs.length ? "Voir l'image" : "Terminer maintenant"}</Button>
      </aside>

      <ol className="grid gap-3 sm:grid-cols-2">
        {partie.calculs.map((k, i) => (
          <li key={k.numero} className={cn("card-sticker flex flex-col gap-2 bg-card p-3", actif === k.numero && "ring-2 ring-primary")}>
            <span className="text-sm font-semibold text-muted-foreground">Calcul {k.numero}</span>
            <span className="text-lg"><Maths texte={`$${k.tex}$`} /></span>
            <label className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{k.invite === "donc x =" ? "x =" : "="}</span>
              <input
                ref={(el) => { champs.current[i] = el; }}
                inputMode="text"
                autoComplete="off"
                aria-label={`Résultat du calcul ${k.numero}`}
                className="w-24 rounded-lg border-2 border-border bg-background px-2 py-1 text-lg outline-none focus-visible:border-primary"
                value={saisies.get(k.numero) ?? ""}
                onFocus={() => setActif(k.numero)}
                onChange={(e) => { setSaisies((s) => new Map(s).set(k.numero, e.target.value)); poser(k, e.target.value); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); suivant(i); } }}
              />
              {posees.has(k.numero) && (
                <span className="inline-block h-6 w-6 rounded border border-foreground/30" aria-label={posees.get(k.numero) === INCONNUE ? "Ce résultat n'est pas dans la légende" : "Couleur posée"}
                  style={{ background: posees.get(k.numero) === INCONNUE ? "#b8bfcc" : PALETTE[posees.get(k.numero)!] }} />
              )}
            </label>
            {posees.get(k.numero) === INCONNUE && <p className="text-xs text-muted-foreground">Ce nombre n'est pas dans la légende : vérifie ton calcul.</p>}
          </li>
        ))}
      </ol>
    </div>
  );
};

// ---------- la fin ----------

const Fin = ({ partie, saisies, onRejouer, onChanger }: { partie: Partie; saisies: Map<number, string>; onRejouer: () => void; onChanger: () => void }) => {
  const justes = partie.calculs.filter((k) => lireNombre(saisies.get(k.numero) ?? "") === k.valeur);
  const faux = partie.calculs.filter((k) => !justes.includes(k));
  const parfait = faux.length === 0;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <aside>
        <Grille motif={partie.motif} posees={new Map()} revele className="w-full max-w-md rounded-xl border-2 border-border bg-card" titre={`Le motif : ${partie.motif.nom}`} />
        <p className="mt-3 font-display text-2xl font-semibold">{partie.motif.nom}</p>
      </aside>
      <div className="space-y-4">
        <h2 className="font-display text-3xl font-semibold">{justes.length} / {partie.calculs.length}</h2>
        <p className="text-lg text-muted-foreground">
          {parfait ? "Aucune erreur : l'image est parfaite !" : `${faux.length} calcul${faux.length > 1 ? "s" : ""} à revoir. L'image ci-contre est la bonne ; la tienne avait des morceaux de travers.`}
        </p>
        {!parfait && (
          <ul className="space-y-2">
            {faux.map((k) => (
              <li key={k.numero} className="rounded-xl border-2 border-border bg-card p-3">
                <span className="text-sm font-semibold text-muted-foreground">Calcul {k.numero} · </span>
                <Maths texte={`$${k.tex} = ${String(k.valeur).replace("-", "{-}")}$`} />
                <span className="ml-2 text-sm text-muted-foreground">(tu avais écrit {(saisies.get(k.numero) ?? "").trim() || "rien"})</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-3">
          <Button size="lg" onClick={onRejouer}><RotateCcw className="mr-2 h-5 w-5" aria-hidden="true" /> Une autre image</Button>
          <Button size="lg" variant="outline" onClick={onChanger}>Changer de choix</Button>
        </div>
      </div>
    </div>
  );
};

// ---------- la page ----------

const Pixel = () => {
  const [reglage, setReglage] = useState<Reglage>(DEPART);
  const [partie, setPartie] = useState<Partie | null>(null);
  const [fin, setFin] = useState<Map<number, string> | null>(null);
  const [erreur, setErreur] = useState("");
  const [papier, setPapier] = useState<{ partie: Partie; corrige: boolean } | null>(null);

  const lancer = (r: Reglage) => {
    setReglage(r);
    setErreur("");
    setFin(null);
    try {
      const motif = MOTIFS[Math.floor(Math.random() * MOTIFS.length)];
      setPartie(preparerPartie(motif.id, r.competence, r.niveau, r.nombre));
    } catch (e) {
      setPartie(null);
      setErreur(e instanceof Error ? e.message : "Impossible de préparer la partie.");
    }
  };

  const preparerPapier = (r: Reglage) => {
    setReglage(r);
    setErreur("");
    try {
      const motif = MOTIFS[Math.floor(Math.random() * MOTIFS.length)];
      setPapier({ partie: preparerPartie(motif.id, r.competence, r.niveau, r.nombre), corrige: false });
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Impossible de préparer la fiche.");
    }
  };

  if (papier) {
    return (
      <PageTheme>
        <div className="print:hidden"><Header /></div>
        <main className="container mx-auto max-w-6xl px-4 pb-14 pt-24 print:max-w-none print:p-0">
          <div className="mb-4 flex flex-wrap gap-3 print:hidden">
            <Button onClick={() => window.print()}><Printer className="mr-2 h-5 w-5" aria-hidden="true" /> Imprimer {papier.corrige ? "le corrigé" : "la fiche"}</Button>
            <Button variant="outline" onClick={() => setPapier({ ...papier, corrige: !papier.corrige })}>{papier.corrige ? "Revoir la fiche élève" : "Voir le corrigé"}</Button>
            <Button variant="outline" onClick={() => preparerPapier(reglage)}>Une autre fiche</Button>
            <Button variant="ghost" onClick={() => setPapier(null)}>Retour</Button>
          </div>
          <FichePapier partie={papier.partie} corrige={papier.corrige} />
        </main>
        <div className="print:hidden"><Footer /></div>
      </PageTheme>
    );
  }

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-6xl px-4 pb-14 pt-24">
        <header className="mb-8">
          <h1 className="flex items-center gap-3 font-display text-3xl font-semibold md:text-4xl">
            <Palette className="h-9 w-9 text-primary" aria-hidden="true" /> MaxiPixel
          </h1>
          {!partie && (
            <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
              Colorie une image en calculant : chaque couleur est un nombre, chaque calcul colorie un morceau. Si tes calculs sont justes, l'image apparaît. Pas de compte : choisis et joue.
            </p>
          )}
        </header>
        {!partie && <Choix depart={reglage} erreur={erreur} onJouer={lancer} onPapier={preparerPapier} />}
        {partie && !fin && <Jeu key={partie.motif.id + partie.calculs[0].tex} partie={partie} onFin={setFin} />}
        {partie && fin && <Fin partie={partie} saisies={fin} onRejouer={() => lancer(reglage)} onChanger={() => { setPartie(null); setFin(null); }} />}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Pixel;
