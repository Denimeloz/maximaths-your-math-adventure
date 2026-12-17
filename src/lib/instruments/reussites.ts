// Les défis de construction réussis, gardés sur l'appareil (le compte de l'élève, s'il est connecté, les garde aussi).
const CLE = "maximaths:instruments:defis";

export type Reussites = Record<string, number>;

export function lireReussites(): Reussites {
  try {
    const t = JSON.parse(window.localStorage.getItem(CLE) ?? "null");
    if (t && typeof t === "object" && !Array.isArray(t)) {
      return Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === "number" && Number.isFinite(v) && v > 0)) as Reussites;
    }
  } catch {
    // rien de lisible : on repart de zéro
  }
  return {};
}

/** Ajoute une réussite pour ce type de défi et renvoie le nouveau bilan. */
export function noterReussite(type: string): Reussites {
  const suite = { ...lireReussites(), [type]: (lireReussites()[type] ?? 0) + 1 };
  try {
    window.localStorage.setItem(CLE, JSON.stringify(suite));
  } catch {
    // stockage indisponible (navigation privée) : tant pis
  }
  return suite;
}

export const totalReussites = (r: Reussites) => Object.values(r).reduce((s, n) => s + n, 0);
