// Le planning des lives : ce qui ne dépend ni du réseau ni de l'affichage. Les heures sont celles d'Abidjan (UTC).
// Module sans React ni alias, pour être testé directement : node --test tests/lives/

export interface Live {
  id: string;
  level: string;
  title: string;
  description: string | null;
  starts_at: string;
  duration_minutes: number;
  link: string;
  is_published: boolean;
  /** Le lien de l'enregistrement, ajouté après la séance (colonne absente tant que la migration n'est pas appliquée). */
  replay_link?: string | null;
}

/** Le replay n'est proposé qu'une fois la séance terminée, et seulement si son lien est un https valide. */
export function replayDisponible(live: Pick<Live, "starts_at" | "duration_minutes" | "replay_link">, maintenant: Date): string | null {
  const lien = live.replay_link?.trim();
  if (!lien || statutLive(live, maintenant) !== "termine") return null;
  return lienValide(lien) ? lien : null;
}

export type StatutLive = "a-venir" | "bientot" | "en-cours" | "termine";

/** Le lien s'ouvre un quart d'heure avant le début. */
export const AVANT_MINUTES = 15;

export function statutLive(live: Pick<Live, "starts_at" | "duration_minutes">, maintenant: Date): StatutLive {
  const debut = new Date(live.starts_at).getTime();
  const fin = debut + live.duration_minutes * 60_000;
  const t = maintenant.getTime();
  if (t >= fin) return "termine";
  if (t >= debut) return "en-cours";
  return t >= debut - AVANT_MINUTES * 60_000 ? "bientot" : "a-venir";
}

/** On peut rejoindre : dès un quart d'heure avant et jusqu'à la fin. */
export const rejoignable = (s: StatutLive) => s === "bientot" || s === "en-cours";

/** Seuls les liens en https sont acceptés (jamais javascript: ni http:). */
export function lienValide(url: string): boolean {
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" && u.hostname.includes(".") && !/\s/.test(url.trim()) && url.trim().length <= 500;
  } catch {
    return false;
  }
}

/** À venir ou en cours d'abord (le plus proche en premier), puis les séances passées (la plus récente en premier). */
export function ranger(lives: Live[], maintenant: Date): { prochains: Live[]; passes: Live[] } {
  const par = (a: Live, b: Live) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime();
  const prochains = lives.filter((l) => statutLive(l, maintenant) !== "termine").sort(par);
  const passes = lives.filter((l) => statutLive(l, maintenant) === "termine").sort((a, b) => par(b, a));
  return { prochains, passes };
}

const JOUR = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Abidjan" });
const HEURE = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan", hourCycle: "h23" });

/** « mercredi 23 décembre, 15 h 00 » */
export function dateLongue(iso: string): string {
  const d = new Date(iso);
  return `${JOUR.format(d)}, ${HEURE.format(d).replace(":", " h ")}`;
}

/** « 1 h » ou « 1 h 30 » ou « 45 min » */
export function dureeCourte(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const m = minutes % 60;
  return m ? `${Math.floor(minutes / 60)} h ${String(m).padStart(2, "0")}` : `${minutes / 60} h`;
}

/** Ce que tape le professeur dans un champ date et heure (« 2026-12-23T15:00 », heure d'Abidjan) devient une date. */
export function depuisSaisie(saisie: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(saisie)) return null;
  const d = new Date(`${saisie}:00Z`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** L'inverse, pour remplir le champ en modifiant une séance. */
export const versSaisie = (iso: string): string => new Date(iso).toISOString().slice(0, 16);
