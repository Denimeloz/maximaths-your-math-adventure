// Administration : le suivi des élèves connectés dans les exercices et les jeux : qui travaille, ce qui est réussi, ce qu'il faut reprendre en classe.
import { useEffect, useMemo, useState } from "react";
import { BarChart3, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { trouverChapitre } from "@/lib/exercices/catalogue";
import { levelLabel } from "@/lib/levels";
import { lireSuiviDesEleves } from "@/lib/suivi/eleves";
import { inactifDepuis, notionsDeLaClasse, pointsFaiblesEleve, resumeEleve, taux, type EleveSuivi, type LigneSuivi } from "@/lib/suivi/tableau";
import { cn } from "@/lib/utils";

/** « vecteurs/coordonnees » devient « Vecteurs : Coordonnées d'un vecteur » (les titres viennent du catalogue des exercices). */
function libelle(l: Pick<LigneSuivi, "domaine" | "notion">): string {
  if (l.domaine !== "exercices") return l.notion;
  const [chapitreId, exerciceId] = l.notion.split("/");
  const chapitre = trouverChapitre(chapitreId);
  if (!chapitre) return l.notion;
  const exercice = chapitre.exercices.find((e) => e.id === exerciceId);
  return exercice ? `${chapitre.titre} : ${exercice.titre}` : chapitre.titre;
}

const pourcent = (t: number) => `${Math.round(t * 100)} %`;
const couleur = (t: number) => (t >= 0.8 ? "text-emerald-700" : t >= 0.5 ? "text-amber-700" : "text-red-700");
const date = (iso: string) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "jamais");

export const SuiviEleves = () => {
  const [eleves, setEleves] = useState<EleveSuivi[] | null>(null);
  const [echec, setEchec] = useState("");

  useEffect(() => {
    lireSuiviDesEleves().then(setEleves).catch((e) => setEchec(e.message));
  }, []);

  if (echec) return <p className="text-destructive">Suivi indisponible : {echec}</p>;
  if (!eleves) return <p className="text-muted-foreground">Chargement...</p>;
  return <SuiviElevesVue eleves={eleves} />;
};

export const SuiviElevesVue = ({ eleves }: { eleves: EleveSuivi[] }) => {
  const [classe, setClasse] = useState("toutes");
  const [domaine, setDomaine] = useState<"tout" | "exercices" | "jeux">("tout");
  const [recherche, setRecherche] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);

  const classes = useMemo(() => [...new Set(eleves.flatMap((e) => e.classes))].sort(), [eleves]);

  // les élèves de la classe choisie, avec seulement le domaine choisi
  const filtres = useMemo(
    () =>
      eleves
        .filter((e) => classe === "toutes" || e.classes.includes(classe))
        .map((e) => ({ ...e, lignes: e.lignes.filter((l) => domaine === "tout" || l.domaine === domaine) }))
        .filter((e) => e.lignes.length),
    [eleves, classe, domaine],
  );

  const aReprendre = useMemo(() => notionsDeLaClasse(filtres).filter((n) => n.taux < 0.7).slice(0, 8), [filtres]);
  const resumes = useMemo(() => new Map(filtres.map((e) => [e.user_id, resumeEleve(e)])), [filtres]);
  const essais = [...resumes.values()].reduce((s, r) => s + r.vues, 0);
  const tauxClasse = taux(filtres.reduce((s, e) => s + e.lignes.reduce((p, l) => p + l.points, 0), 0), essais);
  const maintenant = new Date();
  const visibles = filtres
    .filter((e) => e.nom.toLowerCase().includes(recherche.trim().toLowerCase()))
    .sort((a, b) => (resumes.get(b.user_id)!.dernier).localeCompare(resumes.get(a.user_id)!.dernier));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-display text-foreground">
          <BarChart3 className="h-6 w-6 text-primary" aria-hidden="true" />
          Suivi des élèves
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Ce que les élèves connectés réussissent dans les exercices interactifs et les jeux. Seuls les élèves avec un compte apparaissent (pas les administrateurs, ni les joueurs sans compte).
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">
          Classe
          <select className="mt-1 block rounded-lg border border-input bg-background px-2 py-1.5" value={classe} onChange={(e) => setClasse(e.target.value)}>
            <option value="toutes">Toutes les classes</option>
            {classes.map((c) => <option key={c} value={c}>{levelLabel(c) || c}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Activité
          <select className="mt-1 block rounded-lg border border-input bg-background px-2 py-1.5" value={domaine} onChange={(e) => setDomaine(e.target.value as typeof domaine)}>
            <option value="tout">Exercices et jeux</option>
            <option value="exercices">Exercices seulement</option>
            <option value="jeux">Jeux seulement</option>
          </select>
        </label>
        <Input placeholder="Chercher un élève" value={recherche} onChange={(e) => setRecherche(e.target.value)} className="max-w-xs" aria-label="Chercher un élève" />
      </div>

      {!filtres.length ? (
        <p className="rounded-xl border-2 border-dashed border-border p-6 text-muted-foreground">Aucun élève connecté n'a encore travaillé ici pour ce choix.</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border-2 border-border bg-card p-4">
              <p className="text-3xl font-bold tabular-nums">{filtres.length}</p>
              <p className="text-sm text-muted-foreground">élève{filtres.length > 1 ? "s" : ""} actif{filtres.length > 1 ? "s" : ""}</p>
            </div>
            <div className="rounded-xl border-2 border-border bg-card p-4">
              <p className="text-3xl font-bold tabular-nums">{essais}</p>
              <p className="text-sm text-muted-foreground">questions travaillées</p>
            </div>
            <div className="rounded-xl border-2 border-border bg-card p-4">
              <p className={cn("text-3xl font-bold tabular-nums", couleur(tauxClasse))}>{pourcent(tauxClasse)}</p>
              <p className="text-sm text-muted-foreground">de réussite de la classe</p>
            </div>
          </div>

          <section className="rounded-xl border-2 border-border bg-card p-4" aria-label="À reprendre en classe">
            <h3 className="font-display text-lg">À reprendre en classe</h3>
            {aReprendre.length ? (
              <ul className="mt-2 divide-y">
                {aReprendre.map((n) => (
                  <li key={`${n.domaine}|${n.niveau}|${n.notion}`} className="flex flex-wrap items-baseline gap-x-3 py-1.5 text-sm">
                    <span className="min-w-0 flex-1 font-semibold">{libelle(n)}</span>
                    <span className="text-xs text-muted-foreground">{n.eleves} élève{n.eleves > 1 ? "s" : ""} · {n.vues} essais</span>
                    <span className={cn("w-14 text-right font-bold tabular-nums", couleur(n.taux))}>{pourcent(n.taux)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">Rien à signaler : aucune notion assez travaillée n'est mal réussie.</p>
            )}
          </section>

          <ul className="space-y-2" aria-label="Les élèves">
            {visibles.map((e) => {
              const r = resumes.get(e.user_id)!;
              const faibles = pointsFaiblesEleve(e);
              const estOuvert = ouvert === e.user_id;
              return (
                <li key={e.user_id} className="rounded-xl border-2 border-border bg-card">
                  <button type="button" aria-expanded={estOuvert} onClick={() => setOuvert(estOuvert ? null : e.user_id)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-3 text-left">
                    <span className="min-w-0 flex-1 font-semibold">{e.nom}<span className="ml-2 text-xs font-normal text-muted-foreground">{e.classes.map((c) => levelLabel(c) || c).join(", ")}</span></span>
                    {inactifDepuis(e, maintenant) && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">inactif</span>}
                    <span className="text-xs text-muted-foreground">{r.vues} essais · dernière activité {date(r.dernier)}</span>
                    <span className={cn("w-14 text-right font-bold tabular-nums", couleur(r.taux))}>{pourcent(r.taux)}</span>
                    <ChevronDown className={cn("h-4 w-4 transition-transform", estOuvert && "rotate-180")} aria-hidden="true" />
                  </button>
                  {estOuvert && (
                    <div className="border-t p-3 text-sm">
                      {faibles.length ? (
                        <>
                          <p className="mb-1 font-semibold">À l'aider sur :</p>
                          <ul className="space-y-1">
                            {faibles.map((l) => (
                              <li key={`${l.domaine}|${l.niveau}|${l.notion}`} className="flex gap-3">
                                <span className="min-w-0 flex-1">{libelle(l)}</span>
                                <span className={cn("font-bold tabular-nums", couleur(taux(l.points, l.vues)))}>{pourcent(taux(l.points, l.vues))} sur {l.vues} essais</span>
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <p className="text-muted-foreground">Aucun point faible repéré pour l'instant.</p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
};
