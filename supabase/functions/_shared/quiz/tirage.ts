// Choix des questions d'un quiz. Sans dépendance, testé avec Node.
// Ordre de priorité : les questions jamais posées, les ratées reviennent vite (3 au plus sur 10),
// les réussies reviennent rarement (seulement quand il n'y a plus rien d'autre, les plus anciennes d'abord).

export interface Passage {
  juste: boolean;
  /** Date de la dernière réponse, en millisecondes. */
  quand: number;
}

export type Historique = Record<string, Passage>;

/** Mélange (Fisher-Yates), sans modifier la liste reçue. */
export function melanger<T>(liste: T[], hasard: () => number = Math.random): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

export function tirer(
  ids: string[],
  historique: Historique,
  nombre: number,
  hasard: () => number = Math.random,
): string[] {
  const jamais = melanger(ids.filter((id) => !historique[id]), hasard);
  const anciennesDAbord = (a: string, b: string) => historique[a].quand - historique[b].quand;
  const ratees = ids.filter((id) => historique[id] && !historique[id].juste).sort(anciennesDAbord);
  const reussies = ids.filter((id) => historique[id]?.juste).sort(anciennesDAbord);

  const quota = Math.floor(nombre * 0.3); // 3 sur 10, 1 sur 5
  const choisies = ratees.slice(0, quota);
  for (const reserve of [jamais, ratees.slice(quota), reussies]) {
    choisies.push(...reserve.slice(0, Math.max(0, nombre - choisies.length)));
  }
  return melanger(choisies.slice(0, nombre), hasard);
}
