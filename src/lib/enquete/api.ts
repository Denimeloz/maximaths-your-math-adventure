// MaxiEnquête vue du site : les appels à la fonction `enquete` et le pseudo gardé sur l'appareil.
import { supabase } from "@/integrations/supabase/client";
import type { Cadre, Carte, Elimine, QuestionPublique } from "../../../supabase/functions/_shared/enquete/service.ts";

export type { Cadre, Carte, Elimine, QuestionPublique };

export type Statut = "avenir" | "en-cours" | "terminee";

export interface LigneClassement {
  rang: number;
  pseudo: string;
  points: number;
  enigmes?: number;
}

export interface SaisonResume {
  code: string;
  level: string;
  titre: string;
  accroche: string;
  debut: string;
  fin: string;
  statut: Statut;
  joueurs: number;
  haut: LigneClassement[];
}

export interface EnigmeJeu extends QuestionPublique {
  points: number;
  statut: "a-faire" | "juste" | "revelee";
  essais: number;
  gagnes: number;
  /** Seulement quand l'énigme est terminée. */
  solution?: string;
}

export interface EpisodeJeu {
  numero: number;
  titre: string;
  jour: number;
  ouvertLe: string;
  ouvert: boolean;
  termine: boolean;
  recit?: string;
  indice?: string;
  /** Les pistes écartées par l'indice, une fois l'épisode terminé. */
  elimine?: Elimine;
  enigmes?: EnigmeJeu[];
}

export interface Etat {
  saison: {
    code: string; level: string; titre: string; accroche: string; debut: string; fin: string;
    statut: Statut; apercu: boolean; pointsMax: number;
  };
  cadre: Cadre;
  joueur: { pseudo: string; points: number; note: number; rang?: number; joueurs: number; test: boolean };
  episodes: EpisodeJeu[];
  elimines: Required<Elimine>;
  accusation: {
    possible: boolean; essais: number; essaisMax: number; juste: boolean; points: number;
    coupable?: { suspect: string; arme: string; lieu: string };
  };
  classement: LigneClassement[];
}

export interface Verdict {
  juste: boolean;
  champs: { juste: boolean; message?: string }[];
  essais: number;
  restants: number;
  revelee: boolean;
  gagnes: number;
  solution?: string;
  episodeTermine: boolean;
  indice?: string;
  elimine?: Elimine;
}

// En développement seulement : un serveur d'essai local à la place de la fonction en ligne.
const ESSAI: string | undefined = import.meta.env.DEV ? import.meta.env.VITE_ENQUETE_URL : undefined;

const INDISPONIBLE = "L'enquête est indisponible pour le moment. Vérifie ta connexion et réessaie.";

export class ErreurEnquete extends Error {
  constructor(message: string, public statut: number) {
    super(message);
  }
}

async function appeler<T>(demande: Record<string, unknown>): Promise<T> {
  if (ESSAI) {
    const r = await fetch(ESSAI, { method: "POST", body: JSON.stringify(demande) });
    const corps = await r.json();
    if (!r.ok) throw new ErreurEnquete(corps.erreur ?? INDISPONIBLE, r.status);
    return corps as T;
  }
  const { data, error } = await supabase.functions.invoke("enquete", { body: demande });
  if (error) {
    const reponse = (error as { context?: Response }).context;
    const corps = await reponse?.json?.().catch(() => null);
    throw new ErreurEnquete(corps?.erreur ?? INDISPONIBLE, reponse?.status ?? 500);
  }
  return data as T;
}

/** Ce qui identifie le joueur auprès du serveur. */
export interface Identite {
  saison: string;
  pseudo: string;
  code: string;
  /** Mot de passe d'aperçu : ouvre une saison non publiée (tests). */
  apercu?: string;
}

export const lireSaisons = () => appeler<{ saisons: SaisonResume[] }>({ action: "saisons" });

export const lireClassement = (saison: string, apercu?: string) =>
  appeler<{ total: number; classement: LigneClassement[]; statut: Statut; pointsMax: number }>({
    action: "classement", saison, apercu,
  });

export const rejoindre = (i: Identite) => appeler<Etat & { nouveau: boolean }>({ action: "rejoindre", ...i });
export const lireEtat = (i: Identite) => appeler<Etat>({ action: "etat", ...i });
export const corriger = (i: Identite, enigme: string, saisies: string[]) =>
  appeler<Verdict>({ action: "corriger", ...i, enigme, saisies });
export const accuser = (i: Identite, suspect: string, arme: string, lieu: string) =>
  appeler<Etat & { juste: boolean }>({ action: "accuser", ...i, suspect, arme, lieu });

// ---------- sur l'appareil ----------

const CLE = "maximaths:enquete:joueur";

/** Pas de 0, O, 1, I, L : on peut recopier le code sans se tromper. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function nouveauCode(): string {
  const octets = crypto.getRandomValues(new Uint8Array(8));
  const lettres = [...octets].map((b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${lettres.slice(0, 4)}-${lettres.slice(4)}`;
}

export interface JoueurLocal {
  pseudo: string;
  code: string;
}

/** Un pseudo et un code par saison : le joueur peut garder un pseudo différent d'une enquête à l'autre. */
export function lireJoueur(saison: string): JoueurLocal | null {
  try {
    const tout = JSON.parse(localStorage.getItem(CLE) ?? "{}");
    const j = tout[saison];
    return j && typeof j.pseudo === "string" && typeof j.code === "string" ? j : null;
  } catch {
    return null;
  }
}

export function garderJoueur(saison: string, joueur: JoueurLocal) {
  try {
    const tout = JSON.parse(localStorage.getItem(CLE) ?? "{}");
    localStorage.setItem(CLE, JSON.stringify({ ...tout, [saison]: joueur }));
  } catch {
    /* stockage indisponible : le joueur devra se reconnecter avec son code */
  }
}

export function oublierJoueur(saison: string) {
  try {
    const tout = JSON.parse(localStorage.getItem(CLE) ?? "{}");
    delete tout[saison];
    localStorage.setItem(CLE, JSON.stringify(tout));
  } catch {
    /* rien à faire */
  }
}

/** Le dernier pseudo utilisé, proposé pour la saison suivante. */
export const PSEUDO_CLE = "maximaths:enquete:dernier-pseudo";
