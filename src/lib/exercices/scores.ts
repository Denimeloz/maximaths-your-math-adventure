// Le meilleur score de chaque exercice, gardé sur l'appareil (aucun compte nécessaire).
// Les vecteurs de seconde gardent leur ancienne clé pour que les scores déjà enregistrés restent visibles.
const cle = (chapitre: string, id: string) => (chapitre === "vecteurs" ? `maximaths:exercices:vecteurs-2nde:${id}` : `maximaths:exercices:${chapitre}:${id}`);

export function meilleur(chapitre: string, id: string): number | null {
  try {
    const v = window.localStorage.getItem(cle(chapitre, id));
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}

export function enregistrerMeilleur(chapitre: string, id: string, score: number): void {
  try {
    const avant = meilleur(chapitre, id);
    if (avant === null || score > avant) window.localStorage.setItem(cle(chapitre, id), String(score));
  } catch {
    // stockage indisponible (navigation privée) : on ignore
  }
}
