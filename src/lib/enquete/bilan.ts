// Le bilan d'une saison d'enquête pour l'administrateur : qui joue, quelles énigmes coincent, qui est en tête.
// Logique pure (sans base de données) : les tests la vérifient seule. Les joueurs de test sont toujours écartés.

export interface JoueurBilan {
  id: string;
  pseudo: string;
  test: boolean;
}

export interface EnigmeBilan {
  id: string;
  code: string;
  /** Numéro de l'épisode, puis position dans l'épisode. */
  episode: number;
  position: number;
}

export interface ResultatBilan {
  joueur_id: string;
  enigme_id: string;
  essais: number;
  resolue: boolean;
  revelee: boolean;
  points: number;
}

export interface AccusationBilan {
  joueur_id: string;
  juste: boolean;
  points: number;
}

export interface StatEnigme {
  id: string;
  code: string;
  episode: number;
  position: number;
  /** Joueurs qui ont au moins tenté l'énigme. */
  joueurs: number;
  resolues: number;
  revelees: number;
  /** Part des joueurs qui l'ont résolue, de 0 à 1 (0 si personne n'a essayé). */
  reussite: number;
  /** Essais moyens parmi les joueurs qui l'ont tentée. */
  essaisMoyens: number;
}

/** Une ligne par énigme, dans l'ordre de l'enquête. Seuls les vrais joueurs comptent. */
export function statsEnigmes(joueurs: JoueurBilan[], enigmes: EnigmeBilan[], resultats: ResultatBilan[]): StatEnigme[] {
  const vrais = new Set(joueurs.filter((j) => !j.test).map((j) => j.id));
  return [...enigmes]
    .sort((a, b) => a.episode - b.episode || a.position - b.position)
    .map((e) => {
      const lignes = resultats.filter((r) => r.enigme_id === e.id && vrais.has(r.joueur_id));
      const resolues = lignes.filter((r) => r.resolue).length;
      const essais = lignes.reduce((s, r) => s + r.essais, 0);
      return {
        id: e.id,
        code: e.code,
        episode: e.episode,
        position: e.position,
        joueurs: lignes.length,
        resolues,
        revelees: lignes.filter((r) => r.revelee).length,
        reussite: lignes.length ? resolues / lignes.length : 0,
        essaisMoyens: lignes.length ? essais / lignes.length : 0,
      };
    });
}

export interface LigneTete {
  pseudo: string;
  points: number;
  enigmes: number;
}

/** Les meilleurs vrais joueurs : points des énigmes et des accusations, énigmes terminées (résolues ou révélées). */
export function enTete(joueurs: JoueurBilan[], resultats: ResultatBilan[], accusations: AccusationBilan[], nombre = 10): LigneTete[] {
  const lignes = joueurs
    .filter((j) => !j.test)
    .map((j) => {
      const mes = resultats.filter((r) => r.joueur_id === j.id && (r.resolue || r.revelee));
      const points = mes.reduce((s, r) => s + r.points, 0) + accusations.filter((a) => a.joueur_id === j.id).reduce((s, a) => s + a.points, 0);
      return { pseudo: j.pseudo, points, enigmes: mes.length };
    });
  return lignes.sort((a, b) => b.points - a.points || b.enigmes - a.enigmes || a.pseudo.localeCompare(b.pseudo, "fr")).slice(0, nombre);
}

export interface Resume {
  joueurs: number;
  joueursTest: number;
  /** Vrais joueurs qui ont travaillé au moins une énigme. */
  actifs: number;
  accusations: number;
  accusationsJustes: number;
}

export function resume(joueurs: JoueurBilan[], resultats: ResultatBilan[], accusations: AccusationBilan[]): Resume {
  const vrais = new Set(joueurs.filter((j) => !j.test).map((j) => j.id));
  const actifs = new Set(resultats.filter((r) => vrais.has(r.joueur_id)).map((r) => r.joueur_id));
  const accus = accusations.filter((a) => vrais.has(a.joueur_id));
  return {
    joueurs: vrais.size,
    joueursTest: joueurs.length - vrais.size,
    actifs: actifs.size,
    accusations: accus.length,
    accusationsJustes: accus.filter((a) => a.juste).length,
  };
}

/** Une saison est-elle ouverte aux joueurs aujourd'hui ? (dates AAAA-MM-JJ, heure d'Abidjan = UTC) */
export function statutSaison(s: { publiee: boolean; debut: string; fin: string }, maintenant = new Date()): "brouillon" | "a-venir" | "en-cours" | "terminee" {
  if (!s.publiee) return "brouillon";
  const jour = maintenant.toISOString().slice(0, 10);
  if (jour < s.debut) return "a-venir";
  if (jour > s.fin) return "terminee";
  return "en-cours";
}
