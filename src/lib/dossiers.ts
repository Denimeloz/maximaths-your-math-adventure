// Dossiers d'exercices (espace professeur) et suivi des séries des élèves.
// La base ne renvoie à chacun que ses lignes : un élève voit les dossiers publiés de sa classe et ses propres séries,
// les administrateurs voient tout.
import { supabase } from "@/integrations/supabase/client";
import { NIVEAUX, trouverChapitre } from "@/lib/exercices/catalogue";

export interface DossierExercice {
  id: string;
  dossier_id: string;
  chapitre_id: string;
  exercice_id: string;
  ordre: number;
}

export interface Dossier {
  id: string;
  titre: string;
  description: string;
  classe: string;
  date_limite: string | null;
  publie: boolean;
  created_at: string;
  exercices: DossierExercice[];
}

export interface Serie {
  id: string;
  user_id: string;
  chapitre_id: string;
  exercice_id: string;
  score: number;
  score_max: number;
  dossier_id: string | null;
  created_at: string;
}

// Tables pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;

async function lire<T>(requete: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await requete;
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

// ---------------------------------------------------------------- catalogue

/** « Suites · Terme d'une suite arithmétique » : le nom d'un exercice du catalogue, ou son identifiant s'il a disparu. */
export function libelleExercice(chapitreId: string, exerciceId: string): { chapitre: string; exercice: string; niveau: string } {
  const c = trouverChapitre(chapitreId);
  const e = c?.exercices.find((x) => x.id === exerciceId);
  return {
    chapitre: c?.titre ?? chapitreId,
    exercice: e?.titre ?? exerciceId,
    niveau: NIVEAUX.find((n) => n.id === c?.niveau)?.titre ?? "",
  };
}

/** Le lien qui lance une série de cet exercice, comptée dans ce dossier. */
export function lienExercice(dossier: Pick<Dossier, "id">, item: Pick<DossierExercice, "chapitre_id" | "exercice_id">): string {
  const c = trouverChapitre(item.chapitre_id);
  const p = new URLSearchParams({ classe: c?.niveau ?? "seconde", chapitre: item.chapitre_id, exercice: item.exercice_id, dossier: dossier.id });
  return `/exercices-interactifs?${p.toString()}`;
}

// ---------------------------------------------------------------- élèves

/** Les dossiers que la base laisse voir (publiés et de la classe de l'élève ; tous pour un administrateur). */
export async function lireDossiers(): Promise<Dossier[]> {
  const dossiers = await lire<Omit<Dossier, "exercices">>(base.from("dossiers").select("*").order("created_at", { ascending: false }));
  if (!dossiers.length) return [];
  const items = await lire<DossierExercice>(
    base.from("dossier_exercices").select("*").in("dossier_id", dossiers.map((d) => d.id)).order("ordre"),
  );
  return dossiers.map((d) => ({ ...d, exercices: items.filter((i) => i.dossier_id === d.id) }));
}

/** Ce que les séries de cet élève disent de chaque exercice du dossier. */
export const lireSeries = (userId: string) =>
  lire<Serie>(base.from("exercice_series").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(2000));

/** Garde une série terminée (appelé une fois, à la fin de la série). */
export async function enregistrerSerie(s: { userId: string; chapitreId: string; exerciceId: string; graine: number; score: number; scoreMax: number; dossierId: string | null }) {
  const { error } = await base.from("exercice_series").insert({
    user_id: s.userId,
    chapitre_id: s.chapitreId,
    exercice_id: s.exerciceId,
    graine: Number.isInteger(s.graine) && s.graine < 2_147_483_647 ? s.graine : null,
    score: s.score,
    score_max: s.scoreMax,
    dossier_id: s.dossierId,
  });
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------- avancement
export { avancement, enRetard, etatExercice, type Avancement, type EtatExercice } from "./dossiersAvancement.ts";
export const dateCourte = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export const dateHeure = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// ---------------------------------------------------------------- enseignant

export interface EleveClasse {
  user_id: string;
  nom: string;
}

/** Les élèves d'une classe : les comptes « élève » dont le profil suit cette classe. */
export async function lireElevesClasse(classe: string): Promise<EleveClasse[]> {
  const profils = await lire<{ user_id: string; first_name: string; last_name: string; account_type: string | null }>(
    base.from("profiles").select("user_id, first_name, last_name, account_type").contains("classes", [classe]).eq("account_type", "eleve"),
  );
  return profils
    .map((p) => ({ user_id: p.user_id, nom: [p.first_name, p.last_name].filter(Boolean).join(" ") || "Sans nom" }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

/** Les séries de plusieurs élèves sur les exercices d'un dossier, depuis sa création. */
export const lireSeriesDossier = (dossier: Dossier, userIds: string[]) =>
  userIds.length && dossier.exercices.length
    ? lire<Serie>(
        base
          .from("exercice_series")
          .select("*")
          .in("user_id", userIds)
          .in("chapitre_id", [...new Set(dossier.exercices.map((i) => i.chapitre_id))])
          .gte("created_at", dossier.created_at)
          .order("created_at", { ascending: false })
          .limit(5000),
      )
    : Promise.resolve([] as Serie[]);

export interface DossierSaisi {
  titre: string;
  description: string;
  classe: string;
  date_limite: string | null;
  publie: boolean;
  exercices: { chapitre_id: string; exercice_id: string }[];
}

export async function creerDossier(d: DossierSaisi, userId: string): Promise<string> {
  const { data, error } = await base
    .from("dossiers")
    .insert({ titre: d.titre.trim(), description: d.description.trim(), classe: d.classe, date_limite: d.date_limite, publie: d.publie, created_by: userId })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  await remplacerExercices(data.id as string, d.exercices);
  return data.id as string;
}

export async function modifierDossier(id: string, d: DossierSaisi): Promise<void> {
  const { error } = await base
    .from("dossiers")
    .update({ titre: d.titre.trim(), description: d.description.trim(), classe: d.classe, date_limite: d.date_limite, publie: d.publie })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await remplacerExercices(id, d.exercices);
}

async function remplacerExercices(dossierId: string, exercices: DossierSaisi["exercices"]) {
  const { error: e1 } = await base.from("dossier_exercices").delete().eq("dossier_id", dossierId);
  if (e1) throw new Error(e1.message);
  if (!exercices.length) return;
  const { error: e2 } = await base
    .from("dossier_exercices")
    .insert(exercices.map((x, i) => ({ dossier_id: dossierId, chapitre_id: x.chapitre_id, exercice_id: x.exercice_id, ordre: i })));
  if (e2) throw new Error(e2.message);
}

export async function supprimerDossier(id: string): Promise<void> {
  const { error } = await base.from("dossiers").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function publierDossier(id: string, publie: boolean): Promise<void> {
  const { error } = await base.from("dossiers").update({ publie }).eq("id", id);
  if (error) throw new Error(error.message);
}
