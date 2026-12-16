// Ce qu'on dit de chaque classe : son accroche, ce qu'on y travaille (programmes français) et ses couleurs.
import type { LevelId } from "./levels.ts";

export interface FicheClasse {
  /** La fin de « Mathématiques en ... » */
  nom: string;
  accroche: string;
  description: string;
  notions: string[];
  /** Le dégradé de la classe, en couleurs directes (dessins et bannières). */
  de: string;
  a: string;
}

const premiere: FicheClasse = {
  nom: "première",
  accroche: "Choisir son parcours et préparer le bac",
  description: "Spécialité maths, tronc commun ou STMG : chaque parcours a ses cours, ses exercices et ses MaxiQuiz.",
  notions: ["Dérivation", "Suites", "Probabilités", "Évolutions"],
  de: "#7c3aed",
  a: "#4c1d95",
};

export const CLASSES: Record<LevelId, FicheClasse> = {
  "6eme": {
    nom: "sixième",
    accroche: "Bien démarrer le collège",
    description:
      "On consolide le calcul et on découvre la géométrie avec ses instruments. L'objectif : des bases solides et le goût de chercher.",
    notions: ["Nombres décimaux", "Fractions", "Proportionnalité", "Géométrie", "Aires et volumes"],
    de: "#0ea5e9",
    a: "#1e40af",
  },
  "5eme": {
    nom: "cinquième",
    accroche: "Entrer dans les nombres relatifs",
    description:
      "Les nombres passent sous zéro, les lettres arrivent dans les calculs et l'on commence à démontrer en géométrie.",
    notions: ["Nombres relatifs", "Calcul littéral", "Triangles", "Parallélogrammes", "Statistiques"],
    de: "#10b981",
    a: "#065f46",
  },
  "4eme": {
    nom: "quatrième",
    accroche: "Raisonner et démontrer",
    description:
      "Théorème de Pythagore, puissances et équations : on apprend à justifier chaque étape et à rédiger proprement.",
    notions: ["Pythagore", "Puissances", "Équations", "Fractions", "Probabilités"],
    de: "#f59e0b",
    a: "#9a3412",
  },
  "3eme": {
    nom: "troisième",
    accroche: "Réussir le brevet",
    description:
      "Une année pour tout relier : fonctions, géométrie et probabilités, avec un entraînement régulier au DNB.",
    notions: ["Fonctions", "Thalès", "Trigonométrie", "Arithmétique", "Prépa DNB"],
    de: "#f43f5e",
    a: "#9f1239",
  },
  seconde: {
    nom: "seconde",
    accroche: "Poser les fondations du lycée",
    description:
      "Calcul, vecteurs et fonctions : la rigueur s'installe et l'on programme ses premières idées en Python.",
    notions: ["Vecteurs", "Fonctions", "Droites et systèmes", "Statistiques", "Python"],
    de: "#ec4899",
    a: "#831843",
  },
  premiere,
  premiere_spe: {
    nom: "première, spécialité maths",
    accroche: "Aller loin dans l'analyse",
    description:
      "La dérivation, les suites et l'exponentielle ouvrent l'analyse ; le produit scalaire et les probabilités conditionnelles complètent l'année.",
    notions: ["Second degré", "Dérivation", "Suites", "Exponentielle", "Produit scalaire"],
    de: "#8b5cf6",
    a: "#4c1d95",
  },
  premiere_tc: {
    nom: "première, tronc commun",
    accroche: "Des maths pour comprendre le monde",
    description:
      "Pourcentages, évolutions, fonctions et données : de quoi lire l'information chiffrée et préparer l'épreuve anticipée.",
    notions: ["Proportions", "Évolutions", "Fonctions", "Statistiques", "Probabilités"],
    de: "#6366f1",
    a: "#312e81",
  },
  premiere_stmg: {
    nom: "première STMG",
    accroche: "Des maths au service de la gestion",
    description:
      "Taux d'évolution, suites et statistiques à deux variables, sur des situations d'économie et de gestion.",
    notions: ["Évolutions", "Suites", "Dérivation", "Statistiques", "Probabilités"],
    de: "#a855f7",
    a: "#581c87",
  },
  terminale: {
    nom: "terminale",
    accroche: "Viser le bac et l'après",
    description:
      "Limites, logarithme et intégrales : l'analyse prend toute son ampleur, avec la géométrie dans l'espace et les probabilités.",
    notions: ["Limites", "Logarithme", "Intégrales", "Espace", "Loi binomiale"],
    de: "#475569",
    a: "#0f172a",
  },
};

export const ficheClasse = (level: string): FicheClasse | undefined =>
  (CLASSES as Record<string, FicheClasse>)[level];
