// Parties gardées en mémoire : pour les tests et le serveur d'essai du PC, jamais en ligne.
import type { Depot, Joueur, Partie, ReponseJoueur } from "./direct.ts";

export function depotEnMemoire(): Depot {
  const parties: Partie[] = [];
  const joueurs: Joueur[] = [];
  const reponses: (ReponseJoueur & { partie: string })[] = [];
  let numero = 0;
  const copie = <T>(x: T): T => structuredClone(x);

  return {
    async creer(p) {
      if (parties.some((x) => x.code === p.code)) return null;
      const partie = { ...p, id: `p${++numero}` };
      parties.push(partie);
      return copie(partie);
    },
    async parCode(code) {
      return copie(parties.find((p) => p.code === code) ?? null);
    },
    async avancer(id, depuis, vers) {
      const p = parties.find((x) => x.id === id);
      if (!p || p.index !== depuis.index || p.debut !== depuis.debut || p.fini) return false;
      Object.assign(p, vers);
      return true;
    },
    async joueurs(partie) {
      return copie(joueurs.filter((j) => j.partie === partie));
    },
    async ajouter(j) {
      const cle = j.pseudo.toLowerCase();
      if (joueurs.some((x) => x.partie === j.partie && x.pseudo.toLowerCase() === cle)) return null;
      const joueur = { ...j, id: `j${++numero}` };
      joueurs.push(joueur);
      return copie(joueur);
    },
    async modifier(id, vers) {
      Object.assign(joueurs.find((j) => j.id === id) ?? {}, vers);
    },
    async repondre(partie, r) {
      if (reponses.some((x) => x.joueur === r.joueur && x.index === r.index)) return false;
      reponses.push({ ...r, partie });
      return true;
    },
    async reponses(partie, index) {
      return reponses.filter((r) => r.partie === partie && r.index === index).map(({ partie: _, ...r }) => r);
    },
    async compter(depuis) {
      return parties.filter((p) => p.cree >= depuis).length;
    },
    async menage(avant) {
      for (let i = parties.length - 1; i >= 0; i--) if (parties[i].cree < avant) parties.splice(i, 1);
    },
  };
}
