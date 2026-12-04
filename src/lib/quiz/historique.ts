// Les questions déjà posées, gardées sur l'appareil (pour un visiteur ; un élève connecté a aussi son compte). Sans stockage
// (navigation privée par exemple), le quiz marche quand même, il ne se souvient simplement de rien.
import type { Historique } from "./api";

const CLE = "maximaths-quiz-v1";

export function lireHistorique(): Historique {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) ?? "{}");
    return brut && typeof brut === "object" ? brut : {};
  } catch {
    return {};
  }
}

// Quiz d'essai déjà faits par un visiteur, comptés seulement quand la connexion est obligatoire
const CLE_ESSAIS = "maximaths-quiz-essais";

export function lireEssais(): number {
  try {
    return Number(localStorage.getItem(CLE_ESSAIS)) || 0;
  } catch {
    return 0;
  }
}

export function noterEssai() {
  try {
    localStorage.setItem(CLE_ESSAIS, String(lireEssais() + 1));
  } catch {
    // stockage plein ou refusé
  }
}

export function noterPassage(id: string, juste: boolean) {
  try {
    localStorage.setItem(CLE, JSON.stringify({ ...lireHistorique(), [id]: { juste, quand: Date.now() } }));
  } catch {
    // stockage plein ou refusé
  }
}
