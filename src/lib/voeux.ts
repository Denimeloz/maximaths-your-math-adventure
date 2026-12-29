// Écran de vœux de la nouvelle année : quand l'afficher, sans aucune dépendance (testable à part).
// Période : du 1er au 10 janvier 2027 inclus, heure d'Abidjan (UTC+0, donc les dates UTC suffisent).
// Après le 10 janvier, plus rien ne s'affiche, sans nouvelle mise en ligne.

export const VOEUX_ANNEE = 2027;
export const VOEUX_DEBUT = Date.UTC(VOEUX_ANNEE, 0, 1);
export const VOEUX_FIN = Date.UTC(VOEUX_ANNEE, 0, 11); // exclu : le 10 janvier va jusqu'à minuit
export const VOEUX_CLE_SESSION = `maximaths-voeux-${VOEUX_ANNEE}`;

// Liens directs : on ne retarde jamais quelqu'un qui rejoint un quiz, active un compte ou se connecte.
const PAGES_SANS_VOEUX = ['/admin', '/auth', '/activer', '/rejoindre', '/quiz', '/enquete', '/joa', '/tables', '/profil'];

export const dansLaPeriodeDesVoeux = (maintenant: number) => maintenant >= VOEUX_DEBUT && maintenant < VOEUX_FIN;

export const pageSansVoeux = (chemin: string) => PAGES_SANS_VOEUX.some((p) => chemin === p || chemin.startsWith(`${p}/`));

// `?voeux=1` force l'affichage pour l'aperçu, en tout temps et sur toute page
export const voeuxForces = (recherche: string) => new URLSearchParams(recherche).get('voeux') === '1';

export const voeuxAAfficher = (maintenant: number, chemin: string, recherche: string, dejaVusCetteSession: boolean) => {
  if (voeuxForces(recherche)) return true;
  if (!dansLaPeriodeDesVoeux(maintenant)) return false;
  if (dejaVusCetteSession) return false;
  return !pageSansVoeux(chemin);
};
