// Le meilleur score de chaque exercice, gardé sur l'appareil (aucun compte nécessaire).
const cle = (id: string) => `maximaths:exercices:vecteurs-2nde:${id}`;

export function meilleur(id: string): number | null {
  try {
    const v = window.localStorage.getItem(cle(id));
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}

export function enregistrerMeilleur(id: string, score: number): void {
  try {
    const avant = meilleur(id);
    if (avant === null || score > avant) window.localStorage.setItem(cle(id), String(score));
  } catch {
    // stockage indisponible (navigation privée) : on ignore
  }
}
