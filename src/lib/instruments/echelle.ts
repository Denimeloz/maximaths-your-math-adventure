// L'échelle réelle : combien de pixels de l'écran mesure 1 cm, réglé une fois avec une carte bancaire (ou une règle sur le tableau).
// Module sans React ni alias, pour être testé directement : node --test tests/instruments/

/** Une carte bancaire (norme ISO 7810) : 85,60 mm sur 53,98 mm. */
export const CARTE = { largeur: 8.56, hauteur: 5.398 };

export const MIN_PX_PAR_CM = 15;
export const MAX_PX_PAR_CM = 120;
/** La valeur d'un écran « standard » : 96 pixels par pouce, soit environ 37,8 pixels par centimètre. */
export const PX_PAR_CM_DEFAUT = 96 / 2.54;

export const bornerEchelle = (v: number) => (Number.isFinite(v) ? Math.min(MAX_PX_PAR_CM, Math.max(MIN_PX_PAR_CM, v)) : PX_PAR_CM_DEFAUT);

/** La largeur que doit avoir la feuille (en pixels) pour que ses centimètres soient de vrais centimètres. */
export const largeurReelle = (largeurFeuilleCm: number, pxParCm: number) => largeurFeuilleCm * bornerEchelle(pxParCm);

const CLE = "maximaths:instruments:echelle";

/** L'échelle réglée sur cet appareil, ou null si elle n'a jamais été réglée. */
export function lireEchelle(): number | null {
  try {
    const t = window.localStorage.getItem(CLE);
    if (t === null) return null;
    const v = Number(t);
    return Number.isFinite(v) && v >= MIN_PX_PAR_CM && v <= MAX_PX_PAR_CM ? v : null;
  } catch {
    return null;
  }
}

export function garderEchelle(v: number): void {
  try {
    window.localStorage.setItem(CLE, String(bornerEchelle(v)));
  } catch {
    // stockage indisponible (navigation privée) : tant pis
  }
}
