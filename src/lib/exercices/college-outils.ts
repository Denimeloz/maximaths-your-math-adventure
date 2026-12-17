// Outils communs aux exercices de 6e, 5e et 4e : repérage sur quadrillage, contextes de problèmes, petits calculs exacts.
import { entre, parmi, type Hasard, type Question } from "./commun.ts";

/** Un entier divisé par 10^d, sans bruit de calcul flottant. */
export const decimal = (m: number, d: number) => Math.round((m / 10 ** d) * 1e9) / 1e9;

/** Arrondi exact d'un nombre de millièmes à 10^-p près (p entre 0 et 2), au plus proche, la moitié vers le haut. */
export const arrondiMilliemes = (m: number, p: number) => Math.round(m / 10 ** (3 - p)) / 10 ** p;

/** Une personne au hasard, pour les énoncés. */
export const PRENOMS = ["Léa", "Tom", "Awa", "Yann", "Inès", "Kofi", "Nina", "Samuel", "Clara", "Moussa", "Adèle", "Jules", "Fatou", "Hugo", "Mariam", "Louis"];

/** Les nombres du repérage : des entiers, positifs en 6e, relatifs ensuite. */
export interface Fenetre {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

const nomPoint = (h: Hasard) => parmi(h, ["A", "B", "C", "D", "E", "F", "M", "N", "P", "R", "S", "T"]);

const coordonnees = (x: number, y: number) => `(${x < 0 ? `-${Math.abs(x)}` : x}\\,;\\,${y < 0 ? `-${Math.abs(y)}` : y})`;

/** « Quelles sont les coordonnées du point ? » : un point dessiné dans un repère. */
export function questionLire(h: Hasard, f: Fenetre, type: string): Question {
  const nom = nomPoint(h);
  const x = entre(h, f.xmin, f.xmax);
  const y = entre(h, f.ymin, f.ymax);
  // jamais sur un axe : c'est trop facile à confondre
  if (x === 0 && y === 0) return questionLire(h, f, type);
  return {
    type,
    enonce: `Lis les coordonnées du point $${nom}$ : d'abord l'abscisse, puis l'ordonnée.`,
    consigne: "Écris l'abscisse puis l'ordonnée. Utilise le bouton ± pour un nombre négatif.",
    figure: { xmin: f.xmin - 1, xmax: f.xmax + 1, ymin: f.ymin - 1, ymax: f.ymax + 1, repere: true, points: [{ nom, x, y }], vecteurs: [] },
    champs: [`abscisse de ${nom}`, `ordonnée de ${nom}`],
    reponse: { genre: "coords", x, y },
    indice: "L'abscisse se lit sur l'axe horizontal, l'ordonnée sur l'axe vertical : avance d'abord horizontalement, puis verticalement.",
    explication: `Le point $${nom}$ est à ${x} sur l'axe horizontal et à ${y} sur l'axe vertical : $${nom}${coordonnees(x, y)}$.`,
  };
}

/** « Place le point » : on clique sur le quadrillage. */
export function questionPlacer(h: Hasard, f: Fenetre, type: string): Question {
  const nom = nomPoint(h);
  const x = entre(h, f.xmin, f.xmax);
  const y = entre(h, f.ymin, f.ymax);
  if (x === 0 && y === 0) return questionPlacer(h, f, type);
  return {
    type,
    enonce: `Place le point $${nom}${coordonnees(x, y)}$. Clique sur le quadrillage, ou écris les coordonnées.`,
    consigne: "Clique sur le nœud du quadrillage voulu (le point se colle au nœud le plus proche), puis teste.",
    figure: {
      xmin: f.xmin - 1,
      xmax: f.xmax + 1,
      ymin: f.ymin - 1,
      ymax: f.ymax + 1,
      repere: true,
      points: [],
      vecteurs: [],
      clic: { depart: { x: 0, y: 0 }, nom },
      escalier: { de: { x: 0, y: 0 }, vers: { x, y } },
    },
    champs: [`abscisse de ${nom}`, `ordonnée de ${nom}`],
    reponse: { genre: "point", x, y },
    indice: "Pars de l'origine : avance de l'abscisse sur l'axe horizontal (vers la gauche si elle est négative), puis de l'ordonnée vers le haut (vers le bas si elle est négative).",
    explication: `Le point $${nom}${coordonnees(x, y)}$ est à ${x} sur l'axe horizontal et à ${y} sur l'axe vertical.`,
  };
}

/** Une durée en minutes écrite « 1 h 50 min ». */
export const duree = (min: number) => `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;

/** Une heure (en minutes depuis minuit) écrite « 14 h 35 ». */
export const heure = (min: number) => `${Math.floor(min / 60) % 24} h ${String(min % 60).padStart(2, "0")}`;
