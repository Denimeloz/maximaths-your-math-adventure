// Mot mystère : retrouver un mot du vocabulaire de maths à partir de sa définition (jeu du pendu).
import { hasard, melanger } from "../exercices/commun.ts";
import type { NiveauJeu } from "./enquetes.ts";
import * as autres from "./contenu-mots.ts";

export interface Mot {
  /** Le mot, avec ses accents, en un seul morceau de lettres. */
  mot: string;
  /** Sa définition, sans jamais le citer. */
  definition: string;
}

export const NB_MOTS = 5;
export const NB_VIES = 6;

/** Sans accents, en majuscules : ce que le joueur tape. */
export const normaliser = (texte: string) => texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();

const troisieme: Mot[] = [
  { mot: "hypoténuse", definition: "Plus grand côté d'un triangle rectangle, celui qui est en face de l'angle droit." },
  { mot: "proportionnalité", definition: "Situation où deux grandeurs sont liées par un coefficient qui ne change pas." },
  { mot: "pourcentage", definition: "Fraction de dénominateur 100, écrite avec le symbole %." },
  { mot: "fonction", definition: "Procédé qui, à chaque nombre de départ, associe un seul nombre d'arrivée." },
  { mot: "antécédent", definition: "Nombre de départ qui donne un résultat précis par une fonction." },
  { mot: "coefficient", definition: "Nombre par lequel on multiplie, comme le 3 dans 3x." },
  { mot: "équation", definition: "Égalité qui contient une inconnue et que l'on cherche à résoudre." },
  { mot: "inconnue", definition: "Lettre qui représente le nombre que l'on cherche dans une équation." },
  { mot: "développer", definition: "Transformer un produit en une somme, par exemple 2(x + 3) en 2x + 6." },
  { mot: "factoriser", definition: "Transformer une somme en un produit, par exemple 2x + 6 en 2(x + 3)." },
  { mot: "médiane", definition: "Valeur qui partage une série ordonnée en deux groupes de même effectif." },
  { mot: "moyenne", definition: "Somme de toutes les valeurs divisée par leur nombre." },
  { mot: "étendue", definition: "Différence entre la plus grande et la plus petite valeur d'une série." },
  { mot: "probabilité", definition: "Nombre entre 0 et 1 qui mesure les chances qu'un événement se produise." },
  { mot: "diviseur", definition: "Nombre entier par lequel on peut partager un autre entier sans reste." },
  { mot: "multiple", definition: "Nombre que l'on trouve dans la table d'un autre entier, comme 21 dans celle de 7." },
  { mot: "puissance", definition: "Écriture abrégée d'un produit de facteurs tous égaux, comme 2 × 2 × 2." },
  { mot: "cosinus", definition: "Dans un triangle rectangle, rapport du côté adjacent à un angle sur l'hypoténuse." },
  { mot: "tangente", definition: "Dans un triangle rectangle, rapport du côté opposé à un angle sur le côté adjacent." },
  { mot: "médiatrice", definition: "Droite perpendiculaire à un segment en son milieu." },
  { mot: "bissectrice", definition: "Demi-droite qui partage un angle en deux angles égaux." },
  { mot: "symétrie", definition: "Transformation qui retourne une figure de l'autre côté d'une droite ou d'un point." },
  { mot: "translation", definition: "Transformation qui fait glisser une figure sans la tourner." },
  { mot: "homothétie", definition: "Transformation qui agrandit ou réduit une figure à partir d'un centre." },
  { mot: "agrandissement", definition: "Transformation où toutes les longueurs sont multipliées par un nombre supérieur à 1." },
  { mot: "périmètre", definition: "Longueur du contour d'une figure." },
  { mot: "cylindre", definition: "Solide qui a deux disques parallèles pour bases et une surface courbe autour." },
  { mot: "pyramide", definition: "Solide dont la base est un polygone et dont les faces latérales sont des triangles." },
  { mot: "sphère", definition: "Surface formée de tous les points situés à la même distance d'un centre." },
  { mot: "vitesse", definition: "Distance parcourue pendant une unité de temps." },
  { mot: "sinus", definition: "Dans un triangle rectangle, rapport du côté opposé à un angle sur l'hypoténuse." },
  { mot: "rotation", definition: "Transformation qui fait tourner une figure autour d'un point, selon un angle donné." },
  { mot: "premier", definition: "Se dit d'un entier supérieur à 1 qui n'a que deux diviseurs : 1 et lui-même." },
  { mot: "irréductible", definition: "Se dit d'une fraction que l'on ne peut plus simplifier." },
  { mot: "décomposition", definition: "Écriture d'un nombre entier sous la forme d'un produit de facteurs premiers." },
  { mot: "volume", definition: "Mesure de la place qu'occupe un solide dans l'espace." },
  { mot: "boule", definition: "Solide formé de tous les points situés à l'intérieur ou à la surface d'une sphère." },
  { mot: "variable", definition: "Case mémoire d'un programme qui porte un nom et contient une valeur." },
  { mot: "boucle", definition: "Instruction d'un programme qui répète plusieurs fois le même bloc d'instructions." },
  { mot: "rayon", definition: "Distance entre le centre d'un cercle et n'importe lequel de ses points." },
  { mot: "adjacent", definition: "Se dit du côté d'un angle aigu qui touche cet angle sans être l'hypoténuse." },
  { mot: "échelle", definition: "Rapport entre une longueur sur un plan et la longueur réelle correspondante." },
  { mot: "pythagore", definition: "Mathématicien grec dont le théorème relie les trois côtés d'un triangle rectangle." },
  { mot: "thalès", definition: "Mathématicien grec dont le théorème compare les longueurs dans des triangles emboîtés." },
  { mot: "réduction", definition: "Transformation où toutes les longueurs sont multipliées par un nombre compris entre 0 et 1." },
];

const seconde: Mot[] = [
  { mot: "vecteur", definition: "Objet qui indique une direction, un sens et une longueur." },
  { mot: "colinéaires", definition: "Se dit de deux vecteurs qui ont la même direction." },
  { mot: "abscisse", definition: "Première coordonnée d'un point, lue sur l'axe horizontal." },
  { mot: "ordonnée", definition: "Deuxième nombre du couple qui repère un point, lu sur l'axe vertical." },
  { mot: "orthonormé", definition: "Se dit d'un repère dont les axes sont perpendiculaires et gradués avec la même unité." },
  { mot: "parabole", definition: "Courbe en forme de U qui représente une fonction du second degré." },
  { mot: "intervalle", definition: "Ensemble de tous les nombres compris entre deux bornes." },
  { mot: "inéquation", definition: "Inégalité qui contient une inconnue et dont on cherche les solutions." },
  { mot: "croissante", definition: "Se dit d'une fonction dont les images augmentent quand x augmente." },
  { mot: "décroissante", definition: "Se dit d'une fonction dont les images diminuent quand x augmente." },
  { mot: "extremum", definition: "Maximum ou minimum d'une fonction." },
  { mot: "maximum", definition: "Plus grande valeur prise par une fonction sur un intervalle." },
  { mot: "minimum", definition: "Plus petite valeur prise par une fonction sur un intervalle." },
  { mot: "pente", definition: "Autre nom du coefficient directeur d'une droite." },
  { mot: "affine", definition: "Se dit d'une fonction de la forme ax + b, représentée par une droite." },
  { mot: "réciproque", definition: "Se dit d'une évolution qui annule exactement une première évolution." },
  { mot: "fréquence", definition: "Effectif d'une valeur divisé par l'effectif total." },
  { mot: "quartile", definition: "Valeur qui partage une série ordonnée en quatre groupes de même effectif." },
  { mot: "échantillon", definition: "Petit groupe choisi dans une population pour l'étudier." },
  { mot: "aléatoire", definition: "Se dit d'une expérience dont le résultat dépend du hasard." },
  { mot: "événement", definition: "Ensemble de résultats possibles d'une expérience aléatoire." },
  { mot: "intersection", definition: "Ensemble des éléments qui appartiennent à deux ensembles à la fois." },
  { mot: "réunion", definition: "Ensemble des éléments qui appartiennent à l'un ou à l'autre de deux ensembles, ou aux deux." },
  { mot: "norme", definition: "Longueur d'un vecteur." },
  { mot: "irrationnel", definition: "Nombre qui ne peut pas s'écrire comme une fraction de deux entiers, comme pi." },
  { mot: "coordonnées", definition: "Couple de nombres qui repère la position d'un point dans un plan." },
  { mot: "médiane", definition: "Valeur qui partage une série ordonnée en deux groupes de même effectif." },
  { mot: "parallélogramme", definition: "Quadrilatère dont les côtés opposés ont deux à deux la même direction." },
  { mot: "hypothèse", definition: "Ce que l'on suppose vrai au départ d'une démonstration." },
  { mot: "rationnel", definition: "Nombre qui peut s'écrire comme quotient de deux entiers, le dénominateur n'étant pas nul." },
  { mot: "réel", definition: "Nombre qui se place sur la droite graduée, qu'il soit rationnel ou non." },
  { mot: "inverse", definition: "Nombre par lequel on multiplie un nombre non nul pour obtenir 1." },
  { mot: "identité", definition: "Égalité vraie quelle que soit la valeur donnée à la lettre qu'elle contient." },
  { mot: "distributivité", definition: "Propriété qui permet de transformer k(a + b) en ka + kb." },
  { mot: "python", definition: "Langage de programmation utilisé au lycée pour écrire des algorithmes." },
  { mot: "condition", definition: "Test qui décide si un bloc d'instructions est exécuté dans un programme." },
  { mot: "affectation", definition: "Instruction qui donne une valeur à une variable dans un programme." },
  { mot: "déterminant", definition: "Nombre xy' − x'y qui est nul quand deux vecteurs sont colinéaires." },
  { mot: "borne", definition: "Nombre qui limite un intervalle à gauche ou à droite." },
  { mot: "distance", definition: "Longueur du plus court chemin entre deux points." },
  { mot: "image", definition: "Résultat obtenu quand on applique une fonction à un nombre." },
  { mot: "décimal", definition: "Nombre qui s'écrit avec un nombre fini de chiffres après la virgule." },
  { mot: "entier", definition: "Nombre sans partie décimale, positif ou négatif." },
];

const premiere: Mot[] = [
  { mot: "dérivée", definition: "Fonction qui donne, en chaque point, la pente de la tangente à la courbe." },
  { mot: "tangente", definition: "Droite qui touche une courbe en un point avec la même direction que la courbe." },
  { mot: "discriminant", definition: "Nombre b² − 4ac qui indique combien de racines a un trinôme." },
  { mot: "trinôme", definition: "Expression du second degré de la forme ax² + bx + c." },
  { mot: "racine", definition: "Valeur de x pour laquelle une fonction s'annule." },
  { mot: "polynôme", definition: "Somme de termes formés d'une puissance entière de x multipliée par un coefficient." },
  { mot: "suite", definition: "Liste de nombres rangés dans un ordre précis, numérotés à partir de zéro ou de un." },
  { mot: "arithmétique", definition: "Se dit d'une suite où l'on passe d'un terme au suivant en ajoutant toujours le même nombre." },
  { mot: "géométrique", definition: "Se dit d'une suite où l'on passe d'un terme au suivant en multipliant toujours par le même nombre." },
  { mot: "raison", definition: "Nombre ajouté ou multiplié à chaque étape d'une suite arithmétique ou géométrique." },
  { mot: "récurrence", definition: "Façon de définir une suite en donnant chaque terme à partir du précédent." },
  { mot: "exponentielle", definition: "Fonction égale à sa propre dérivée et qui vaut 1 en zéro." },
  { mot: "conditionnelle", definition: "Se dit de la probabilité d'un événement sachant qu'un autre est réalisé." },
  { mot: "indépendants", definition: "Se dit de deux événements dont la réalisation de l'un ne change pas la probabilité de l'autre." },
  { mot: "binomiale", definition: "Loi qui compte le nombre de succès dans une répétition d'épreuves identiques et indépendantes." },
  { mot: "espérance", definition: "Valeur moyenne que prend une variable aléatoire sur un grand nombre d'expériences." },
  { mot: "variance", definition: "Moyenne des carrés des écarts à la moyenne, qui mesure la dispersion d'une série." },
  { mot: "trigonométrie", definition: "Partie des mathématiques qui étudie les liens entre angles et longueurs dans les triangles." },
  { mot: "radian", definition: "Unité d'angle pour laquelle un demi-tour vaut pi." },
  { mot: "orthogonaux", definition: "Se dit de deux vecteurs dont le produit scalaire est nul." },
  { mot: "scalaire", definition: "Se dit du produit de deux vecteurs dont le résultat est un nombre." },
  { mot: "algorithme", definition: "Suite d'instructions précises qui permet de résoudre un problème." },
  { mot: "factorielle", definition: "Produit des entiers de 1 jusqu'à n, noté avec un point d'exclamation." },
  { mot: "convexe", definition: "Se dit d'une fonction dont la courbe est située au-dessus de ses tangentes." },
  { mot: "sommet", definition: "Point le plus haut ou le plus bas d'une parabole." },
  { mot: "factoriser", definition: "Transformer une somme en un produit pour simplifier une expression." },
  { mot: "variation", definition: "Tableau ou étude qui indique où une fonction monte et où elle descend." },
  { mot: "bernoulli", definition: "Épreuve aléatoire qui n'a que deux issues possibles : succès ou échec." },
  { mot: "arbre", definition: "Schéma qui représente les issues successives d'une expérience aléatoire avec leurs probabilités." },
  { mot: "affine", definition: "Se dit de la fonction dont la courbe est une droite." },
  { mot: "sinus", definition: "Ordonnée du point du cercle trigonométrique associé à un angle." },
  { mot: "cosinus", definition: "Abscisse du point du cercle trigonométrique associé à un angle." },
  { mot: "cercle", definition: "Ensemble des points situés à égale distance d'un point appelé centre." },
  { mot: "normal", definition: "Se dit d'un vecteur orthogonal à une droite donnée." },
  { mot: "directeur", definition: "Se dit du vecteur qui indique dans quel sens va une droite." },
  { mot: "dérivable", definition: "Se dit d'une fonction qui admet un nombre dérivé en chaque point de son intervalle." },
  { mot: "pascal", definition: "Mathématicien dont le triangle donne les coefficients binomiaux." },
  { mot: "épreuve", definition: "Expérience aléatoire à laquelle on associe une loi de probabilité." },
  { mot: "monotone", definition: "Se dit d'une fonction qui est soit croissante, soit décroissante sur un intervalle." },
  { mot: "périodique", definition: "Se dit d'une fonction dont la courbe se répète à l'identique à intervalles réguliers." },
  { mot: "enroulement", definition: "Procédé qui associe à un réel un point du cercle trigonométrique." },
  { mot: "équiprobabilité", definition: "Situation où toutes les issues ont la même chance de se produire." },
  { mot: "paramètre", definition: "Nombre qui précise une loi, comme n et p pour la loi binomiale." },
];

const lesMots = (...noms: string[]): Mot[] => premiere.filter((m) => noms.includes(m.mot));
/** Les mots de Seconde, en rappel, que le parcours ne possède pas déjà. */
const avecRappels = (mots: Mot[]): Mot[] => [...mots, ...seconde.filter((r) => !mots.some((m) => normaliser(m.mot) === normaliser(r.mot)))];

// Tronc commun et STMG : les mots de leur programme (sans trigonométrie, produit scalaire ni loi binomiale), plus des rappels de Seconde.
const premiereTc: Mot[] = avecRappels(lesMots("suite", "arithmétique", "géométrique", "raison", "récurrence", "conditionnelle", "indépendants", "arbre", "affine", "variation", "algorithme", "factoriser"));
const premiereStmg: Mot[] = avecRappels(lesMots(
  "dérivée", "tangente", "discriminant", "trinôme", "racine", "polynôme", "suite", "arithmétique", "géométrique", "raison", "récurrence",
  "conditionnelle", "indépendants", "espérance", "arbre", "sommet", "factoriser", "variation", "affine", "algorithme",
));

const MOTS: Record<NiveauJeu, Mot[]> = {
  "6eme": autres.sixieme,
  "5eme": autres.cinquieme,
  "4eme": autres.quatrieme,
  "3eme": troisieme,
  seconde,
  premiere_spe: premiere,
  premiere_tc: premiereTc,
  premiere_stmg: premiereStmg,
  terminale: autres.terminale,
};

export const motsDuNiveau = (niveau: NiveauJeu): Mot[] => MOTS[niveau];

/** Cinq mots différents pour une partie. */
export function choisirMots(niveau: NiveauJeu, graine: number, n = NB_MOTS): Mot[] {
  const h = hasard(graine * 2909 + 11);
  const vus = new Set<string>();
  const uniques = MOTS[niveau].filter((m) => {
    const cle = normaliser(m.mot);
    if (vus.has(cle)) return false;
    vus.add(cle);
    return true;
  });
  return melanger(h, uniques).slice(0, n);
}

/** Les lettres du mot : visibles si trouvées, sinon null. Les lettres accentuées apparaissent avec leur accent. */
export function afficher(mot: string, trouvees: ReadonlySet<string>): (string | null)[] {
  return [...mot].map((c) => (trouvees.has(normaliser(c)) ? c.toUpperCase() : null));
}

export const motComplet = (mot: string, trouvees: ReadonlySet<string>) => afficher(mot, trouvees).every((c) => c !== null);

/** Une lettre du mot pas encore trouvée, pour l'indice. */
export function lettreManquante(mot: string, trouvees: ReadonlySet<string>): string | null {
  const manquantes = [...normaliser(mot)].filter((c) => !trouvees.has(c));
  return manquantes.length ? manquantes[0] : null;
}
