// Côté appareil du quiz en direct : les demandes, le jeton gardé ici, et le suivi de la partie.
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { appeler, EN_ESSAI } from "@/lib/quiz/api";
import type { QuestionPublique } from "@/lib/quiz/api";

export type Phase = "attente" | "decompte" | "question" | "resultat" | "fini";

export interface JoueurVu {
  pseudo: string;
  avatar: string;
  moi: boolean;
  /** Donné au créateur seulement, pour retirer un joueur. */
  id?: string;
  score?: number;
  rang?: number;
}

export interface EtatDirect {
  code: string;
  level: string;
  mode: "joue" | "anime";
  phase: Phase;
  nombre: number;
  secondes: number;
  serveur: number;
  index: number;
  debut: number;
  fin: number;
  suite: number;
  inscrits: number;
  membre: boolean;
  retire?: boolean;
  createur?: boolean;
  moi?: {
    pseudo: string;
    aRepondu: boolean;
    score?: number;
    rang?: number;
    serie?: number;
    dernier?: { juste: boolean; points: number } | null;
  };
  joueurs?: JoueurVu[];
  repondu?: number;
  question?: QuestionPublique;
  correction?: { solution: string; aRetenir: string };
}

const cle = (code: string) => `quiz-direct:${code}`;

export const lireJeton = (code: string) => {
  try {
    return localStorage.getItem(cle(code)) ?? "";
  } catch {
    return "";
  }
};

const garderJeton = (code: string, jeton: string) => {
  try {
    localStorage.setItem(cle(code), jeton);
  } catch {
    // stockage refusé : la partie tient tant que la page reste ouverte
  }
};

export async function creerDirect(reglages: {
  level: string;
  themes: string[];
  nombre: number;
  secondes: number;
  pseudo: string;
  avatar: string;
  mode: "joue" | "anime";
}) {
  const r = await appeler<{ code: string; jeton: string }>({ action: "direct-creer", ...reglages });
  garderJeton(r.code, r.jeton);
  return r.code;
}

export async function rejoindreDirect(code: string, pseudo: string, avatar: string) {
  const r = await appeler<{ code: string; jeton: string }>({ action: "direct-rejoindre", code, pseudo, avatar });
  garderJeton(r.code, r.jeton);
  return r.jeton;
}

export const agirDirect = (action: "commencer" | "repondre" | "suivante" | "retirer", code: string, plus: Record<string, unknown> = {}) =>
  appeler({ action: `direct-${action}`, code, jeton: lireJeton(code), ...plus });

const RYTHME_MS = 4_000;

/**
 * L'état de la partie, redemandé au signal du serveur, aux changements d'heure prévus et, à défaut,
 * toutes les quelques secondes. `maintenant()` donne l'heure du serveur.
 */
export function useDirect(code: string) {
  const [etat, setEtat] = useState<EtatDirect | null>(null);
  const [probleme, setProbleme] = useState("");
  const decalage = useRef(0);
  const ordre = useRef(0);

  const rafraichir = useCallback(async () => {
    const numero = ++ordre.current;
    try {
      const recu = await appeler<EtatDirect>({ action: "direct-etat", code, jeton: lireJeton(code) });
      if (numero !== ordre.current) return; // une demande plus récente est partie entre-temps
      decalage.current = recu.serveur - Date.now();
      setEtat(recu);
      setProbleme("");
    } catch (e) {
      if (numero === ordre.current) setProbleme((e as Error).message);
    }
  }, [code]);

  useEffect(() => {
    setEtat(null);
    rafraichir();
    const id = window.setInterval(() => {
      if (!document.hidden) rafraichir();
    }, RYTHME_MS);
    document.addEventListener("visibilitychange", rafraichir);
    const canal = EN_ESSAI
      ? null
      : supabase.channel(`quiz-direct:${code}`).on("broadcast", { event: "maj" }, () => rafraichir()).subscribe();
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", rafraichir);
      if (canal) supabase.removeChannel(canal);
    };
  }, [code, rafraichir]);

  // rendez-vous aux heures connues : début, fin du temps, question suivante
  useEffect(() => {
    if (!etat || etat.phase === "fini" || etat.phase === "attente") return;
    const heure = Date.now() + decalage.current;
    const prochaine = [etat.debut, etat.fin, etat.suite].filter((t) => t > heure).sort((a, b) => a - b)[0];
    if (!prochaine) return;
    const id = window.setTimeout(rafraichir, prochaine - heure + 300);
    return () => window.clearTimeout(id);
  }, [etat, rafraichir]);

  const maintenant = useCallback(() => Date.now() + decalage.current, []);
  return { etat, probleme, rafraichir, maintenant };
}

/** Secondes restantes jusqu'à `jusqua` (heure du serveur), mises à jour chaque quart de seconde. */
export function useReste(jusqua: number, maintenant: () => number) {
  const [reste, setReste] = useState(() => Math.max(0, (jusqua - maintenant()) / 1000));
  useEffect(() => {
    const lire = () => setReste(Math.max(0, (jusqua - maintenant()) / 1000));
    lire();
    const id = window.setInterval(lire, 250);
    return () => window.clearInterval(id);
  }, [jusqua, maintenant]);
  return reste;
}
