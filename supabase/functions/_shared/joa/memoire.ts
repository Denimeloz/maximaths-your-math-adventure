// Un dépôt MaxiJOA gardé en mémoire : pour les tests et le serveur d'essai local (jamais en ligne).
import type { Depot, Fiche, Ligne } from "./service.ts";

export function depotEnMemoire(donnees: { fiches: Fiche[]; questions: Ligne[] }): Depot {
  return {
    fiches: async () => donnees.fiches,
    index: async (fiches, niveaux) =>
      donnees.questions
        .filter((q) => fiches.includes(q.fiche) && niveaux.includes(q.niveau))
        .map(({ id, fiche, niveau, rang }) => ({ id, fiche, niveau, rang })),
    parIds: async (ids) => donnees.questions.filter((q) => ids.includes(q.id)),
  };
}
