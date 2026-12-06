// Les ceintures de calcul mental : une progression par couleurs, de la blanche à la noire.
// Les ceintures validées sont gardées sur l'appareil (comme l'historique du quiz) ; sans stockage, le mode marche
// quand même, il ne se souvient simplement de rien.

export const CEINTURES = ["blanche", "jaune", "orange", "verte", "bleue", "marron", "noire"] as const;
export type Ceinture = (typeof CEINTURES)[number];

/** Pour valider une ceinture : au moins ce nombre de questions, avec au moins ce taux de bonnes réponses. */
export const MIN_QUESTIONS_CEINTURE = 10;
export const TAUX_CEINTURE = 0.9;

export const nomCeinture = (c: string) => `Ceinture ${c}`;

/** La couleur de la pastille de chaque ceinture. */
export const PASTILLE: Record<string, string> = {
  blanche: "bg-white border-2 border-border",
  jaune: "bg-yellow-300",
  orange: "bg-orange-400",
  verte: "bg-green-500",
  bleue: "bg-blue-500",
  marron: "bg-amber-800",
  noire: "bg-neutral-900",
};

const CLE = "maximaths-ceintures-v1";

type Validees = Record<string, Record<string, number>>;

export function lireCeintures(): Validees {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) ?? "{}");
    return brut && typeof brut === "object" ? brut : {};
  } catch {
    return {};
  }
}

/** Vrai si ce quiz suffit à valider la ceinture. */
export const valide = (justes: number, total: number) =>
  total >= MIN_QUESTIONS_CEINTURE && justes / total >= TAUX_CEINTURE;

export function validerCeinture(level: string, ceinture: string) {
  try {
    const toutes = lireCeintures();
    localStorage.setItem(CLE, JSON.stringify({ ...toutes, [level]: { ...toutes[level], [ceinture]: Date.now() } }));
  } catch {
    // stockage plein ou refusé
  }
}
