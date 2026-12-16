// Un dépôt MaxiEnquête gardé en mémoire : pour les tests et le serveur d'essai local (jamais en ligne).
import type { Accusation, Depot, Enigme, Episode, Joueur, Resultat, Saison, Score } from "./service.ts";

export interface Donnees {
  saisons: Saison[];
  episodes: Episode[];
  enigmes: Enigme[];
}

export function depotEnMemoire(donnees: Donnees, maintenant: () => number = Date.now): Depot & { joueurs: Joueur[] } {
  const joueurs: Joueur[] = [];
  const resultats: Resultat[] = [];
  const accusations: Accusation[] = [];
  const dates = new Map<string, number>();
  let n = 0;
  const marquer = (joueur: string) => dates.set(joueur, maintenant() + n++);

  return {
    joueurs,
    saisons: async () => donnees.saisons,
    episodes: async (saison) => donnees.episodes.filter((e) => e.saison_id === saison),
    enigmes: async (saison) => {
      const episodes = new Set(donnees.episodes.filter((e) => e.saison_id === saison).map((e) => e.id));
      return donnees.enigmes.filter((e) => episodes.has(e.episode_id));
    },
    joueur: async (saison, cle) => joueurs.find((j) => j.saison_id === saison && (j as Joueur & { cle?: string }).cle === cle),
    creerJoueur: async (saison, pseudo, cle, jeton, test) => {
      if (joueurs.some((j) => j.saison_id === saison && (j as Joueur & { cle?: string }).cle === cle)) return "pris";
      const j = { id: `j${joueurs.length + 1}`, saison_id: saison, pseudo, jeton_hash: jeton, test, cle } as Joueur;
      joueurs.push(j);
      marquer(j.id);
      return j;
    },
    nombreJoueurs: async (saison) => joueurs.filter((j) => j.saison_id === saison).length,
    resultats: async (joueur) => resultats.filter((r) => r.joueur_id === joueur),
    noterResultat: async (r) => {
      const i = resultats.findIndex((x) => x.joueur_id === r.joueur_id && x.enigme_id === r.enigme_id);
      if (i >= 0) resultats[i] = r;
      else resultats.push(r);
      marquer(r.joueur_id);
    },
    accusations: async (joueur) => accusations.filter((a) => a.joueur_id === joueur),
    noterAccusation: async (a) => {
      accusations.push(a);
      marquer(a.joueur_id);
    },
    scores: async (saison): Promise<Score[]> =>
      joueurs
        .filter((j) => j.saison_id === saison && !j.test)
        .map((j) => {
          const mes = resultats.filter((r) => r.joueur_id === j.id && (r.resolue || r.revelee));
          return {
            joueur_id: j.id,
            pseudo: j.pseudo,
            points: mes.reduce((t, r) => t + r.points, 0) + accusations.filter((a) => a.joueur_id === j.id).reduce((t, a) => t + a.points, 0),
            enigmes: mes.length,
            dernier: dates.get(j.id) ?? 0,
          };
        }),
  };
}
