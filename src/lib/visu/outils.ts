// MaxiVisu : ce qui ne dépend ni du navigateur ni du réseau (code de séance, découpage des photos, affichage).
// Module sans React ni alias, pour être testé directement : node --test tests/visu/

/** Sans 0, O, 1, I, L, 5, S : un code lu sur un tableau ne se confond pas. */
export const ALPHABET_CODE = "234679ABCDEFGHJKMNPQRTUVWXYZ";
export const LONGUEUR_CODE = 6;

export function nouveauCode(hasard: () => number = Math.random): string {
  return Array.from({ length: LONGUEUR_CODE }, () => ALPHABET_CODE[Math.floor(hasard() * ALPHABET_CODE.length)]).join("");
}

/** Le code saisi ou lu dans un lien : majuscules, sans espaces ; null s'il n'est pas valide. */
export function lireCode(texte: string | null | undefined): string | null {
  const t = (texte ?? "").toUpperCase().replace(/\s/g, "");
  return t.length === LONGUEUR_CODE && [...t].every((c) => ALPHABET_CODE.includes(c)) ? t : null;
}

/** Les morceaux d'un fichier à envoyer un par un : le canal de données n'aime pas les gros messages. */
export function decouper(octets: Uint8Array, taille = 16_000): Uint8Array[] {
  const morceaux: Uint8Array[] = [];
  for (let debut = 0; debut < octets.length; debut += taille) morceaux.push(octets.subarray(debut, debut + taille));
  return morceaux;
}

export function assembler(morceaux: Uint8Array[]): Uint8Array {
  const total = morceaux.reduce((s, m) => s + m.length, 0);
  const tout = new Uint8Array(total);
  let place = 0;
  for (const m of morceaux) {
    tout.set(m, place);
    place += m.length;
  }
  return tout;
}

/** Ce que le professeur règle sur l'image. */
export interface Reglages {
  zoom: number;
  /** Quarts de tour dans le sens des aiguilles d'une montre : 0, 1, 2 ou 3. */
  quarts: number;
  miroir: boolean;
  noirEtBlanc: boolean;
}

export const REGLAGES_DEPART: Reglages = { zoom: 1, quarts: 0, miroir: false, noirEtBlanc: false };

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;

export const zoomer = (r: Reglages, pas: number): Reglages => ({
  ...r,
  zoom: Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((r.zoom + pas) * 100) / 100)),
});

export const tourner = (r: Reglages): Reglages => ({ ...r, quarts: (r.quarts + 1) % 4 });

/** Le style de l'image : miroir, rotation, zoom, et noir et blanc contrasté pour lire un cahier. */
export function styleImage(r: Reglages): { transform: string; filter: string } {
  return {
    transform: `rotate(${r.quarts * 90}deg) scale(${r.miroir ? -r.zoom : r.zoom}, ${r.zoom})`,
    filter: r.noirEtBlanc ? "grayscale(1) contrast(1.4)" : "none",
  };
}

/** Réduit une image à `max` pixels sur le grand côté, sans jamais l'agrandir. */
export function tailleReduite(largeur: number, hauteur: number, max = 1600): { largeur: number; hauteur: number } {
  const echelle = Math.min(1, max / Math.max(largeur, hauteur));
  return { largeur: Math.round(largeur * echelle), hauteur: Math.round(hauteur * echelle) };
}
