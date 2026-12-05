// Les personnages du quiz en direct : un animal et un accessoire, notés « animal.accessoire ».
// La liste est la même pour le serveur (qui refuse tout autre texte) et pour l'écran.

export const ANIMAUX = [
  { id: "lion", nom: "Lion" },
  { id: "hibou", nom: "Hibou" },
  { id: "panda", nom: "Panda" },
  { id: "renard", nom: "Renard" },
  { id: "chat", nom: "Chat" },
  { id: "elephant", nom: "Éléphant" },
  { id: "grenouille", nom: "Grenouille" },
  { id: "singe", nom: "Singe" },
  { id: "tigre", nom: "Tigre" },
  { id: "lapin", nom: "Lapin" },
  { id: "koala", nom: "Koala" },
  { id: "pingouin", nom: "Pingouin" },
] as const;

export const ACCESSOIRES = [
  { id: "rien", nom: "Rien" },
  { id: "infini", nom: "Lunettes infini" },
  { id: "pi", nom: "Toque π" },
  { id: "couronne", nom: "Couronne" },
  { id: "casquette", nom: "Casquette" },
  { id: "noeud", nom: "Nœud papillon" },
] as const;

export type Animal = (typeof ANIMAUX)[number]["id"];
export type Accessoire = (typeof ACCESSOIRES)[number]["id"];

export function decouperAvatar(valeur: unknown): { animal: Animal; accessoire: Accessoire } | null {
  const [a, b, ...reste] = String(valeur ?? "").split(".");
  const animal = ANIMAUX.find((x) => x.id === a)?.id;
  const accessoire = ACCESSOIRES.find((x) => x.id === b)?.id;
  return animal && accessoire && !reste.length ? { animal, accessoire } : null;
}

export const avatarAuHasard = (): string => `${ANIMAUX[Math.floor(Math.random() * ANIMAUX.length)].id}.rien`;

/** L'avatar demandé s'il existe, sinon un animal au hasard. */
export const lireAvatar = (brut: unknown): string => (decouperAvatar(brut) ? String(brut) : avatarAuHasard());
