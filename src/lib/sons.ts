// Les sons des jeux et des quiz, fabriqués par le navigateur (Web Audio) : aucun fichier à télécharger.
// Coupables d'un bouton, et le choix est retenu sur l'appareil.
import { useSyncExternalStore } from "react";

const CLE = "maximaths-tables-son";
let actif = typeof window === "undefined" || (() => {
  try {
    return localStorage.getItem(CLE) !== "non";
  } catch {
    return true;
  }
})();
const abonnes = new Set<() => void>();
let contexte: AudioContext | undefined;

export function useSon(): [boolean, () => void] {
  const valeur = useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    () => actif,
    () => true,
  );
  const basculer = () => {
    actif = !actif;
    try {
      localStorage.setItem(CLE, actif ? "oui" : "non");
    } catch {
      // le choix n'est pas retenu
    }
    abonnes.forEach((f) => f());
    if (actif) jouer("juste");
  };
  return [valeur, basculer];
}

/** [fréquence en Hz, début en s, durée en s, forme, volume, fréquence d'arrivée] */
type Note = [number, number, number, OscillatorType?, number?, number?];

const SONS = {
  touche: [[520, 0, 0.05, "triangle", 0.12]],
  pose: [[220, 0, 0.07, "square", 0.08], [440, 0.03, 0.08, "triangle", 0.14]],
  juste: [[660, 0, 0.11, "triangle", 0.25], [990, 0.09, 0.18, "triangle", 0.25]],
  faux: [[200, 0, 0.22, "sawtooth", 0.14, 120]],
  compte: [[440, 0, 0.12, "sine", 0.25]],
  depart: [[880, 0, 0.3, "triangle", 0.3]],
  rame: [[300, 0, 0.16, "sine", 0.18, 620]],
  ruse: [[900, 0, 0.3, "sawtooth", 0.1, 200], [200, 0.22, 0.3, "sawtooth", 0.1, 900]],
  serie: [[660, 0, 0.08, "triangle", 0.22], [880, 0.07, 0.08, "triangle", 0.22], [1320, 0.14, 0.2, "triangle", 0.22]],
  victoire: [
    [523, 0, 0.14, "triangle", 0.3], [659, 0.14, 0.14, "triangle", 0.3], [784, 0.28, 0.14, "triangle", 0.3],
    [1047, 0.42, 0.5, "triangle", 0.3], [784, 0.42, 0.5, "sine", 0.18], [659, 0.42, 0.5, "sine", 0.18],
  ],
  second: [[523, 0, 0.18, "sine", 0.25], [440, 0.18, 0.35, "sine", 0.25]],
} satisfies Record<string, Note[]>;

export type Son = keyof typeof SONS;

export function jouer(son: Son) {
  if (!actif) return;
  try {
    contexte ??= new AudioContext();
    if (contexte.state === "suspended") void contexte.resume();
    const t0 = contexte.currentTime;
    for (const [frequence, debut, duree, forme = "sine", volume = 0.2, arrivee] of SONS[son] as Note[]) {
      const oscillateur = contexte.createOscillator();
      const gain = contexte.createGain();
      oscillateur.type = forme;
      oscillateur.frequency.setValueAtTime(frequence, t0 + debut);
      if (arrivee) oscillateur.frequency.exponentialRampToValueAtTime(arrivee, t0 + debut + duree);
      // montée et descente douces, sans « clic »
      gain.gain.setValueAtTime(0.0001, t0 + debut);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + debut + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + debut + duree);
      oscillateur.connect(gain).connect(contexte.destination);
      oscillateur.start(t0 + debut);
      oscillateur.stop(t0 + debut + duree + 0.02);
    }
  } catch {
    // pas de son sur cet appareil : le jeu continue
  }
}

/** Un petit coup dans la main sur les téléphones qui le permettent. */
export const vibrer = (ms = 60) => {
  if (actif) navigator.vibrate?.(ms);
};
