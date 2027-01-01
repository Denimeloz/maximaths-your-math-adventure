// Les propositions de pseudo (01/01/2027) : à l'inscription, l'élève choisit entre trois pseudos plutôt que de
// recevoir un pseudo trop long (« marieclaireange.kouassiyaoadjoua »). Module sans dépendance : il sert à la
// fonction inscription-classe et aux tests (tests/eleves/pseudos.test.ts).

/** « Aïcha N'Guessan » → « aichanguessan » : minuscules, sans accent, lettres et chiffres seulement. */
export const compact = (texte: string) =>
  texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

/** Le premier prénom seulement : « Marie Claire Ange » → « marie », « Jean-Marc » → « jeanmarc ». */
export const premierPrenom = (prenom: string) => compact(prenom.trim().split(/\s+/)[0] ?? "");

/** Le nom en entier, sans espace : « De Souza » → « desouza ». */
export const nomCompact = (nom: string) => compact(nom);

export interface Proposition {
  /** Le pseudo sans numéro : « ale.kouassi ». */
  base: string;
  /** Comment l'élève le reconnaît à l'écran. */
  etiquette: "Complet" | "Court" | "Très court";
}

/**
 * Jusqu'à trois pseudos différents, toujours dans le même ordre (prénom puis nom) pour qu'on s'en souvienne :
 * le prénom en entier, ses 3 premières lettres, son initiale. Les noms trop longs sont coupés (12 lettres).
 * Si le prénom est très court, deux formes se ressemblent : on les remplace par des formes au nom raccourci.
 */
export function propositions(prenom: string, nom: string): Proposition[] {
  const p = premierPrenom(prenom);
  const n = nomCompact(nom);
  if (!p && !n) return [{ base: "eleve", etiquette: "Complet" }];
  if (!p || !n) return [{ base: p || n, etiquette: "Complet" }];

  const formes = [
    `${p.slice(0, 12)}.${n.slice(0, 12)}`,
    `${p.slice(0, 3)}.${n.slice(0, 12)}`,
    `${p.slice(0, 1)}.${n.slice(0, 12)}`,
    `${p.slice(0, 2)}.${n.slice(0, 12)}`,
    `${p.slice(0, 12)}.${n.slice(0, 8)}`,
    `${p.slice(0, 3)}.${n.slice(0, 8)}`,
    `${p.slice(0, 1)}.${n.slice(0, 8)}`,
    `${p.slice(0, 3)}.${n.slice(0, 5)}`,
  ];
  // du plus complet au plus court
  const choisies = [...new Set(formes)].slice(0, 3).sort((a, b) => b.length - a.length);
  return choisies.map((base, i) => ({
    base,
    etiquette: choisies.length === 1 || i === 0 ? "Complet" : i === choisies.length - 1 ? "Très court" : "Court",
  }));
}

/** Premier pseudo libre à partir d'une base : « ale.kouassi », puis « ale.kouassi2 », « ale.kouassi3 »… */
export function premierLibre(base: string, pris: Set<string>): string {
  if (!pris.has(base)) return base;
  for (let n = 2; ; n++) if (!pris.has(`${base}${n}`)) return `${base}${n}`;
}
