// MaxiJOA vu du site : les appels à la fonction `joa` et les meilleurs scores gardés sur l'appareil.
import { supabase } from "@/integrations/supabase/client";
import type { Choix, Epreuve, Fiche, QuestionJeu } from "../../../supabase/functions/_shared/joa/service.ts";

export type { Choix, Epreuve, Fiche, QuestionJeu };

export interface InfoEpreuve {
  code: Epreuve;
  titre: string;
  objet: string;
  temps: number;
  parQuestion: boolean;
  regle: string;
}

export interface Catalogue {
  fiches: Fiche[];
  epreuves: InfoEpreuve[];
  niveaux: Choix[];
  questions: number;
}

export interface EpreuveTiree {
  epreuve: Epreuve;
  niveau: Choix;
  fiches: number[];
  /** Secondes : en tout (arc, perche) ou par question (haies). */
  temps: number;
  parQuestion: boolean;
  questions: QuestionJeu[];
}

export interface Reponse {
  id: string;
  saisies: string[];
}

export interface LigneBilan {
  numero: number;
  id: string;
  fiche: number;
  niveau: string;
  enonce: string;
  saisies: string[];
  juste: boolean;
  attendu: string;
  solution: string;
}

export interface Bilan {
  epreuve: Epreuve;
  score: number;
  sur: number;
  note: number;
  resultats: LigneBilan[];
  methodes: Fiche[];
}

// En développement seulement : un serveur d'essai local à la place de la fonction en ligne.
const ESSAI: string | undefined = import.meta.env.DEV ? import.meta.env.VITE_JOA_URL : undefined;

const INDISPONIBLE = "MaxiJOA est indisponible pour le moment. Vérifie ta connexion et réessaie.";

export class ErreurJoa extends Error {
  constructor(message: string, public statut: number) {
    super(message);
  }
}

async function appeler<T>(demande: Record<string, unknown>): Promise<T> {
  if (ESSAI) {
    const r = await fetch(ESSAI, { method: "POST", body: JSON.stringify(demande) });
    const corps = await r.json();
    if (!r.ok) throw new ErreurJoa(corps.erreur ?? INDISPONIBLE, r.status);
    return corps as T;
  }
  const { data, error } = await supabase.functions.invoke("joa", { body: demande });
  if (error) {
    const reponse = (error as { context?: Response }).context;
    const corps = await reponse?.json?.().catch(() => null);
    throw new ErreurJoa(corps?.erreur ?? INDISPONIBLE, reponse?.status ?? 500);
  }
  return data as T;
}

export const lireCatalogue = () => appeler<Catalogue>({ action: "fiches" });
export const tirerEpreuve = (epreuve: Epreuve, niveau: Choix, fiches: number[]) =>
  appeler<EpreuveTiree>({ action: "epreuve", epreuve, niveau, fiches });
export const corrigerFeuille = (epreuve: Epreuve, reponses: Reponse[]) =>
  appeler<Bilan>({ action: "corriger", epreuve, reponses });

// ---------- sur l'appareil ----------

const CLE = "maximaths:joa:records";

type Records = Record<string, number>;

const cle = (epreuve: Epreuve, niveau: Choix) => `${epreuve}|${niveau}`;

function lireTout(): Records {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) ?? "{}");
    return brut && typeof brut === "object" ? brut : {};
  } catch {
    return {};
  }
}

export const lireRecord = (epreuve: Epreuve, niveau: Choix): number | undefined => lireTout()[cle(epreuve, niveau)];

/** Garde le meilleur score ; renvoie vrai si c'est un nouveau record. */
export function noterRecord(epreuve: Epreuve, niveau: Choix, score: number): boolean {
  const tout = lireTout();
  const ancien = tout[cle(epreuve, niveau)];
  if (ancien !== undefined && ancien >= score) return false;
  try {
    localStorage.setItem(CLE, JSON.stringify({ ...tout, [cle(epreuve, niveau)]: score }));
  } catch {
    /* stockage indisponible : le record ne sera pas gardé */
  }
  return ancien !== undefined;
}

/** Les réglages du dernier jeu, proposés au retour. */
const CLE_REGLAGES = "maximaths:joa:reglages";
export interface Reglages {
  epreuve: Epreuve;
  niveau: Choix;
  fiches: number[];
}
export function lireReglages(): Reglages | null {
  try {
    const r = JSON.parse(localStorage.getItem(CLE_REGLAGES) ?? "null");
    return r && typeof r.epreuve === "string" && typeof r.niveau === "string" && Array.isArray(r.fiches) ? r : null;
  } catch {
    return null;
  }
}
export function garderReglages(r: Reglages) {
  try {
    localStorage.setItem(CLE_REGLAGES, JSON.stringify(r));
  } catch {
    /* rien à faire */
  }
}
