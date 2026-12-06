import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Eye, EyeOff, FolderOpen, Loader2, Pencil, Plus, RefreshCw, Trash2, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Maths from "@/components/quiz/Maths";
import { useAuth } from "@/contexts/AuthContext";
import { NIVEAUX, chapitresDuNiveau } from "@/lib/exercices/catalogue";
import type { Niveau } from "@/lib/exercices/commun";
import { LEVEL_IDS, levelLabel } from "@/lib/levels";
import {
  avancement,
  creerDossier,
  dateCourte,
  dateHeure,
  enRetard,
  etatExercice,
  libelleExercice,
  lireDossiers,
  lireElevesClasse,
  lireSeriesDossier,
  modifierDossier,
  publierDossier,
  supprimerDossier,
  type Dossier,
  type DossierSaisi,
  type EleveClasse,
  type Serie,
} from "@/lib/dossiers";
import { cn } from "@/lib/utils";

const CLASSES = LEVEL_IDS.filter((id) => id !== "premiere");

/** Le niveau d'exercices qui correspond à une classe (pour ouvrir le sélecteur au bon endroit). */
const niveauDeClasse = (classe: string): Niveau => (NIVEAUX.some((n) => n.id === classe) ? (classe as Niveau) : classe === "terminale" ? "premiere_spe" : "seconde");

// la date limite est saisie en jour : elle tombe le soir de ce jour, heure locale
const versIso = (jour: string) => (jour ? new Date(`${jour}T23:59:00`).toISOString() : null);
const versJour = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("sv-SE") : "");

const vide = (): DossierSaisi => ({ titre: "", description: "", classe: "3eme", date_limite: null, publie: false, exercices: [] });

const couleur = (p: number) => (p >= 75 ? "bg-emerald-100 text-emerald-800" : p >= 50 ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800");

// ---------------------------------------------------------------- formulaire

const Formulaire = ({ initial, onAnnuler, onEnregistre }: { initial: { id: string | null; saisie: DossierSaisi }; onAnnuler: () => void; onEnregistre: () => void }) => {
  const { user } = useAuth();
  const [d, setD] = useState<DossierSaisi>(initial.saisie);
  const [niveau, setNiveau] = useState<Niveau>(niveauDeClasse(initial.saisie.classe));
  const [enCours, setEnCours] = useState(false);
  const chapitres = useMemo(() => chapitresDuNiveau(niveau), [niveau]);
  const choisi = (c: string, e: string) => d.exercices.some((x) => x.chapitre_id === c && x.exercice_id === e);

  const basculer = (c: string, e: string) =>
    setD((s) => ({
      ...s,
      exercices: choisi(c, e) ? s.exercices.filter((x) => !(x.chapitre_id === c && x.exercice_id === e)) : [...s.exercices, { chapitre_id: c, exercice_id: e }],
    }));
  const deplacer = (i: number, sens: -1 | 1) =>
    setD((s) => {
      const l = [...s.exercices];
      const j = i + sens;
      if (j < 0 || j >= l.length) return s;
      [l[i], l[j]] = [l[j], l[i]];
      return { ...s, exercices: l };
    });

  const enregistrer = async () => {
    if (!d.titre.trim()) return toast.error("Donne un titre au dossier.");
    if (!d.exercices.length) return toast.error("Choisis au moins un exercice.");
    if (!user) return;
    setEnCours(true);
    try {
      if (initial.id) await modifierDossier(initial.id, d);
      else await creerDossier(d, user.id);
      toast.success(initial.id ? "Dossier modifié." : d.publie ? "Dossier créé et donné à la classe." : "Dossier créé en brouillon.");
      onEnregistre();
    } catch (e) {
      toast.error(`Enregistrement impossible : ${(e as Error).message}`);
    } finally {
      setEnCours(false);
    }
  };

  return (
    <section className="card-cartoon space-y-5 border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl text-foreground">{initial.id ? "Modifier le dossier" : "Nouveau dossier"}</h3>
        <Button variant="ghost" size="sm" onClick={onAnnuler} className="gap-1">
          <X className="h-4 w-4" /> Annuler
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="dossier-titre">Titre</Label>
          <Input id="dossier-titre" value={d.titre} onChange={(e) => setD({ ...d, titre: e.target.value })} placeholder="Préparation au devoir de niveau" />
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="dossier-description">Consigne pour les élèves (facultatif)</Label>
          <Textarea id="dossier-description" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} rows={2} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dossier-classe">Classe</Label>
          <select
            id="dossier-classe"
            value={d.classe}
            onChange={(e) => {
              setD({ ...d, classe: e.target.value });
              setNiveau(niveauDeClasse(e.target.value));
            }}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {CLASSES.map((id) => (
              <option key={id} value={id}>
                {levelLabel(id)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dossier-limite">À rendre avant le (facultatif)</Label>
          <Input id="dossier-limite" type="date" value={versJour(d.date_limite)} onChange={(e) => setD({ ...d, date_limite: versIso(e.target.value) })} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Exercices du dossier ({d.exercices.length})</Label>
        {d.exercices.length > 0 && (
          <ol className="space-y-1.5">
            {d.exercices.map((x, i) => {
              const n = libelleExercice(x.chapitre_id, x.exercice_id);
              return (
                <li key={`${x.chapitre_id}/${x.exercice_id}`} className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 text-sm">
                  <span className="w-5 font-display text-muted-foreground">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold"><Maths texte={n.exercice} /></span> <span className="text-muted-foreground">· {n.niveau} · {n.chapitre}</span>
                  </span>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => deplacer(i, -1)} disabled={i === 0} aria-label="Monter">
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => deplacer(i, 1)} disabled={i === d.exercices.length - 1} aria-label="Descendre">
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => basculer(x.chapitre_id, x.exercice_id)} aria-label="Retirer">
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              );
            })}
          </ol>
        )}

        <div className="rounded-xl border bg-background p-3">
          <p className="mb-2 text-sm text-muted-foreground">Ajoute des exercices en cochant, classe par classe :</p>
          <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Classe des exercices">
            {NIVEAUX.map((n) => (
              <button
                key={n.id}
                type="button"
                role="tab"
                aria-selected={n.id === niveau}
                onClick={() => setNiveau(n.id)}
                className={cn("rounded-full px-3 py-1 text-sm font-semibold", n.id === niveau ? "bg-primary text-primary-foreground" : "bg-white ring-1 ring-slate-200 hover:bg-slate-50")}
              >
                {n.titre}
              </button>
            ))}
          </div>
          <div className="space-y-3">
            {chapitres.map((c) => (
              <div key={c.id}>
                <p className="mb-1 text-sm font-semibold text-foreground">{c.titre}</p>
                <div className="grid gap-1 sm:grid-cols-2">
                  {c.exercices.map((e) => (
                    <label key={e.id} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1 text-sm hover:bg-muted/50">
                      <input type="checkbox" checked={choisi(c.id, e.id)} onChange={() => basculer(c.id, e.id)} className="mt-1" />
                      <span><Maths texte={e.titre} /></span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-2 text-sm">
        <input type="checkbox" checked={d.publie} onChange={(e) => setD({ ...d, publie: e.target.checked })} className="mt-1" />
        <span>
          <span className="font-semibold">Donner ce dossier à la classe maintenant.</span>{" "}
          <span className="text-muted-foreground">Sinon il reste en brouillon, invisible pour les élèves. Tu pourras le publier plus tard.</span>
        </span>
      </label>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onAnnuler}>
          Annuler
        </Button>
        <Button onClick={enregistrer} disabled={enCours} className="gap-2">
          {enCours && <Loader2 className="h-4 w-4 animate-spin" />} Enregistrer
        </Button>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------- suivi d'un dossier

const Suivi = ({ dossier, onRetour }: { dossier: Dossier; onRetour: () => void }) => {
  const [eleves, setEleves] = useState<EleveClasse[] | null>(null);
  const [series, setSeries] = useState<Serie[]>([]);
  const [echec, setEchec] = useState("");

  const charger = useCallback(() => {
    setEchec("");
    lireElevesClasse(dossier.classe)
      .then(async (e) => {
        setSeries(await lireSeriesDossier(dossier, e.map((x) => x.user_id)));
        setEleves(e);
      })
      .catch((e: Error) => setEchec(e.message));
  }, [dossier]);
  useEffect(charger, [charger]);

  const lignes = useMemo(
    () =>
      (eleves ?? []).map((e) => {
        const siennes = series.filter((s) => s.user_id === e.user_id);
        return { eleve: e, siennes, av: avancement(siennes, dossier) };
      }),
    [eleves, series, dossier],
  );
  const termines = lignes.filter((l) => l.av.total > 0 && l.av.faits === l.av.total).length;
  const moyenne = lignes.length ? Math.round(lignes.reduce((s, l) => s + l.av.pourcentage, 0) / lignes.length) : 0;

  return (
    <section className="card-cartoon space-y-4 border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button variant="ghost" size="sm" onClick={onRetour} className="-ml-3 mb-1 gap-1">
            <ArrowLeft className="h-4 w-4" /> Tous les dossiers
          </Button>
          <h3 className="font-display text-xl text-foreground">{dossier.titre}</h3>
          <p className="text-sm text-muted-foreground">
            {levelLabel(dossier.classe)}
            {dossier.date_limite && ` · à rendre avant le ${dateCourte(dossier.date_limite)}`}
            {!dossier.publie && " · brouillon (invisible pour les élèves)"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={charger} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Actualiser
        </Button>
      </div>

      {echec ? (
        <p className="text-destructive">Suivi indisponible : {echec}</p>
      ) : !eleves ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : eleves.length === 0 ? (
        <p className="text-muted-foreground">
          Aucun compte élève dans cette classe pour le moment. Crée un lien ou un QR code d'inscription pour {levelLabel(dossier.classe)} (rubrique Inscriptions), les élèves apparaîtront ici dès qu'ils auront un compte.
        </p>
      ) : (
        <>
          <p className="text-sm text-foreground">
            <Users className="mr-1 inline h-4 w-4" aria-hidden="true" />
            {eleves.length} élève{eleves.length > 1 ? "s" : ""} · {termines} ont tout fait · avancement moyen {moyenne} %
          </p>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-max border-collapse text-sm">
              <thead>
                <tr className="bg-muted/50 text-left">
                  <th className="sticky left-0 bg-muted px-3 py-2 font-semibold">Élève</th>
                  {dossier.exercices.map((i) => {
                    const n = libelleExercice(i.chapitre_id, i.exercice_id);
                    return (
                      <th key={i.id} className="max-w-36 px-2 py-2 align-bottom font-semibold">
                        <span className="block text-xs text-muted-foreground">{n.chapitre}</span>
                        <span className="block leading-tight"><Maths texte={n.exercice} /></span>
                      </th>
                    );
                  })}
                  <th className="px-3 py-2 font-semibold">Avancement</th>
                  <th className="px-3 py-2 font-semibold">Dernière activité</th>
                </tr>
              </thead>
              <tbody>
                {lignes.map(({ eleve, siennes, av }) => (
                  <tr key={eleve.user_id} className="border-t">
                    <td className="sticky left-0 bg-card px-3 py-2 font-semibold">{eleve.nom}</td>
                    {dossier.exercices.map((i) => {
                      const e = etatExercice(siennes, dossier, i);
                      return (
                        <td key={i.id} className="px-2 py-2 text-center">
                          {e.fait ? (
                            <span className={cn("inline-block min-w-12 rounded-md px-2 py-1 font-semibold tabular-nums", couleur(e.meilleur ?? 0))} title={`${e.series} série${e.series > 1 ? "s" : ""}, la dernière le ${e.dernier ? dateHeure(e.dernier) : ""}`}>
                              {e.meilleur} %
                            </span>
                          ) : (
                            <span className="text-muted-foreground">·</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-3 py-2">
                      <span className={cn("font-semibold tabular-nums", enRetard(dossier, av) && "text-destructive")}>
                        {av.pourcentage} %
                      </span>{" "}
                      <span className="text-xs text-muted-foreground">
                        ({av.faits}/{av.total}){enRetard(dossier, av) && " en retard"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{av.dernier ? dateHeure(av.dernier) : "Jamais"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">Chaque case montre le meilleur score de l'élève sur l'exercice depuis la création du dossier. Le point (·) veut dire « pas encore fait ».</p>
        </>
      )}
    </section>
  );
};

// ---------------------------------------------------------------- liste

type Vue = { page: "liste" } | { page: "formulaire"; id: string | null; saisie: DossierSaisi } | { page: "suivi"; id: string };

export const DossiersManager = () => {
  const [dossiers, setDossiers] = useState<Dossier[] | null>(null);
  const [echec, setEchec] = useState("");
  const [vue, setVue] = useState<Vue>({ page: "liste" });

  const charger = useCallback(() => {
    lireDossiers().then(setDossiers).catch((e: Error) => setEchec(e.message));
  }, []);
  useEffect(charger, [charger]);

  if (echec) return <p className="text-destructive">Dossiers indisponibles : {echec}</p>;
  if (!dossiers) return <p className="text-muted-foreground">Chargement...</p>;

  if (vue.page === "formulaire") {
    return (
      <Formulaire
        initial={{ id: vue.id, saisie: vue.saisie }}
        onAnnuler={() => setVue({ page: "liste" })}
        onEnregistre={() => {
          charger();
          setVue({ page: "liste" });
        }}
      />
    );
  }
  if (vue.page === "suivi") {
    const d = dossiers.find((x) => x.id === vue.id);
    if (d) return <Suivi dossier={d} onRetour={() => setVue({ page: "liste" })} />;
  }

  const basculerPublication = async (d: Dossier) => {
    try {
      await publierDossier(d.id, !d.publie);
      toast.success(d.publie ? "Dossier retiré : les élèves ne le voient plus." : "Dossier donné à la classe.");
      charger();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const supprimer = async (d: Dossier) => {
    if (!window.confirm(`Supprimer le dossier « ${d.titre} » ? Les séries déjà faites par les élèves sont gardées, mais le dossier disparaît pour tous.`)) return;
    try {
      await supprimerDossier(d.id);
      toast.success("Dossier supprimé.");
      charger();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <section className="card-cartoon space-y-4 border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
            <FolderOpen className="h-6 w-6 text-rainbow-purple" /> Dossiers d'exercices
          </h2>
          <p className="text-sm text-muted-foreground">
            Compose un dossier d'exercices interactifs, donne-le à une classe avec une date limite, puis suis l'avancement de chaque élève. Seuls les élèves connectés avec leur compte sont suivis.
          </p>
        </div>
        <Button className="gap-2" onClick={() => setVue({ page: "formulaire", id: null, saisie: vide() })}>
          <Plus className="h-4 w-4" /> Nouveau dossier
        </Button>
      </div>

      {dossiers.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun dossier pour l'instant.</p>
      ) : (
        <ul className="space-y-2">
          {dossiers.map((d) => {
            const retard = !!d.date_limite && new Date(d.date_limite) < new Date();
            return (
              <li key={d.id} className="flex flex-col gap-3 rounded-xl border p-3 md:flex-row md:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display">{d.titre}</span>
                    <span className="rounded-full bg-rainbow-blue/10 px-2 py-0.5 text-xs font-semibold text-rainbow-blue">{levelLabel(d.classe)}</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", d.publie ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600")}>
                      {d.publie ? "Donné à la classe" : "Brouillon"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {d.exercices.length} exercice{d.exercices.length > 1 ? "s" : ""}
                    {d.date_limite && ` · ${retard ? "échéance passée le" : "à rendre avant le"} ${dateCourte(d.date_limite)}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => setVue({ page: "suivi", id: d.id })}>
                    <Users className="h-4 w-4" /> Suivi
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1"
                    onClick={() =>
                      setVue({
                        page: "formulaire",
                        id: d.id,
                        saisie: { titre: d.titre, description: d.description, classe: d.classe, date_limite: d.date_limite, publie: d.publie, exercices: d.exercices.map((x) => ({ chapitre_id: x.chapitre_id, exercice_id: x.exercice_id })) },
                      })
                    }
                  >
                    <Pencil className="h-4 w-4" /> Modifier
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => basculerPublication(d)}>
                    {d.publie ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {d.publie ? "Retirer" : "Donner"}
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1 text-destructive" onClick={() => supprimer(d)}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Supprimer</span>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
