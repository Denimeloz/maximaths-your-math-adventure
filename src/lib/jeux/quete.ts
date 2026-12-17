// La Quête : des mondes à traverser (jusqu'à quatre, une gemme chacun), puis un gardien final qui mêle tous les mondes.
// Chaque monde est une série de cinq questions d'un chapitre d'exercices de la classe ; la gemme se gagne à 4 sur 5.
// Module sans React ni alias, pour être testé directement : node --test tests/jeux/
import { genererSerieChapitre, trouverChapitre } from "../exercices/catalogue.ts";
import { NB_QUESTIONS, type Chapitre, type Niveau } from "../exercices/commun.ts";

export interface Monde {
  /** Le chapitre d'exercices dont viennent les questions. */
  chapitre: string;
  nom: string;
  accroche: string;
  gemme: "rubis" | "saphir" | "emeraude" | "topaze";
}

export interface Quete {
  niveau: Niveau;
  titre: string;
  histoire: string;
  /** De deux à quatre mondes : une classe qui n'a que deux chapitres d'exercices a une quête plus courte. */
  mondes: Monde[];
  gardien: { nom: string; accroche: string };
}

export const SEUIL_GEMME = 4;

export const QUETES: Partial<Record<Niveau, Quete>> = {
  "6eme": {
    niveau: "6eme",
    titre: "La Quête des quatre gemmes",
    histoire: "La clé du collège est brisée : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte le gardien de la clé.",
    mondes: [
      { chapitre: "decimaux-6e", nom: "Le jardin des décimaux", accroche: "Chiffres, arrondis et virgule : retrouve le bon rang.", gemme: "emeraude" },
      { chapitre: "fractions-6e", nom: "La pâtisserie des fractions", accroche: "Parts, quantités et fractions égales : partage le gâteau sans te tromper.", gemme: "rubis" },
      { chapitre: "operations-6e", nom: "L'atelier des opérations", accroche: "Priorités, divisions et problèmes : fais tourner les engrenages dans le bon ordre.", gemme: "topaze" },
      { chapitre: "proportionnalite-6e", nom: "Le marché de la proportionnalité", accroche: "Prix, quatrième proportionnelle, pourcentages : marchande malin.", gemme: "saphir" },
    ],
    gardien: { nom: "Le gardien de la clé", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller la clé." },
  },
  "5eme": {
    niveau: "5eme",
    titre: "La Quête des quatre gemmes",
    histoire: "Le globe de l'expédition est brisé : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte la gardienne du globe.",
    mondes: [
      { chapitre: "relatifs-5e", nom: "Le glacier des relatifs", accroche: "Positifs, négatifs, distances : ne perds pas le sens de la marche.", gemme: "saphir" },
      { chapitre: "fractions-5e", nom: "Le canal des fractions", accroche: "Simplifier, comparer, additionner : fais passer chaque barque.", gemme: "emeraude" },
      { chapitre: "litteral-5e", nom: "La bibliothèque des lettres", accroche: "Remplace x, réduis, applique les formules : déchiffre les grimoires.", gemme: "rubis" },
      { chapitre: "geometrie-5e", nom: "Le temple des figures", accroche: "Angles, aires, volumes et symétrie : retrouve les mesures du temple.", gemme: "topaze" },
    ],
    gardien: { nom: "La gardienne du globe", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller le globe." },
  },
  "4eme": {
    niveau: "4eme",
    titre: "La Quête des quatre gemmes",
    histoire: "La boussole du navigateur est brisée : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte le gardien de la boussole.",
    mondes: [
      { chapitre: "relatifs-4e", nom: "L'île des puissances", accroche: "Signes, puissances de 10, écriture scientifique : garde le cap.", gemme: "topaze" },
      { chapitre: "litteral-4e", nom: "Le chantier du calcul littéral", accroche: "Développer, factoriser, réduire : construis les bonnes expressions.", gemme: "rubis" },
      { chapitre: "equations-4e", nom: "La balance des équations", accroche: "Garde la balance en équilibre pour isoler l'inconnue.", gemme: "emeraude" },
      { chapitre: "pythagore-4e", nom: "Le phare du triangle rectangle", accroche: "Calcule les longueurs et reconnais les angles droits pour atteindre le phare.", gemme: "saphir" },
    ],
    gardien: { nom: "Le gardien de la boussole", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller la boussole." },
  },
  "3eme": {
    niveau: "3eme",
    titre: "La Quête des quatre gemmes",
    histoire: "Le trophée de l'Académie est brisé : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte le gardien du trophée.",
    mondes: [
      { chapitre: "pourcentages", nom: "La cité des soldes", accroche: "Remises, hausses et taux : garde la tête froide devant les affiches.", gemme: "rubis" },
      { chapitre: "equations", nom: "La forêt des équations", accroche: "Isole l'inconnue pour retrouver le sentier.", gemme: "emeraude" },
      { chapitre: "fonctions-affines", nom: "Le désert des droites", accroche: "Images, antécédents, coefficients : lis la carte des fonctions affines.", gemme: "topaze" },
      { chapitre: "pythagore", nom: "La montagne du triangle rectangle", accroche: "Trouve les longueurs manquantes pour franchir le col.", gemme: "saphir" },
    ],
    gardien: { nom: "Le gardien du trophée", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller le trophée." },
  },
  seconde: {
    niveau: "seconde",
    titre: "La Quête des quatre gemmes",
    histoire: "Le sceptre du tournoi s'est brisé : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte la gardienne du sceptre.",
    mondes: [
      { chapitre: "fonctions", nom: "L'archipel des fonctions", accroche: "Images, antécédents, variations : saute d'île en île.", gemme: "saphir" },
      { chapitre: "evolutions", nom: "La vallée des évolutions", accroche: "Coefficients multiplicateurs et taux réciproques : remonte le courant.", gemme: "rubis" },
      { chapitre: "equations-inequations", nom: "La forge des équations", accroche: "Équations, produits nuls et inéquations : forge la bonne solution.", gemme: "topaze" },
      { chapitre: "vecteurs", nom: "Le canyon des vecteurs", accroche: "Lis, trace et additionne les vecteurs pour traverser le canyon.", gemme: "emeraude" },
    ],
    gardien: { nom: "La gardienne du sceptre", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller le sceptre." },
  },
  premiere_spe: {
    niveau: "premiere_spe",
    titre: "La Quête des quatre gemmes",
    histoire: "La couronne du concours est brisée : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte le gardien de la couronne.",
    mondes: [
      { chapitre: "second-degre", nom: "Le volcan du second degré", accroche: "Discriminant, racines, sommet : apprivoise la parabole.", gemme: "rubis" },
      { chapitre: "derivation", nom: "La falaise des dérivées", accroche: "Nombre dérivé, tangente, variations : escalade la courbe.", gemme: "saphir" },
      { chapitre: "exponentielle", nom: "La jungle de l'exponentielle", accroche: "Règles de calcul et dérivée : avance sans te perdre dans les puissances.", gemme: "emeraude" },
      { chapitre: "suites", nom: "Le pont des suites", accroche: "Arithmétiques, géométriques, sommes : traverse terme après terme.", gemme: "topaze" },
    ],
    gardien: { nom: "Le gardien de la couronne", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller la couronne." },
  },
  premiere_tc: {
    niveau: "premiere_tc",
    titre: "La Quête des deux gemmes",
    histoire: "Le médaillon du hasard est brisé : ses deux gemmes dorment dans deux mondes. Traverse-les, rapporte les gemmes, puis affronte le gardien du médaillon.",
    mondes: [
      { chapitre: "suites-tc", nom: "La rivière des suites", accroche: "Arithmétiques, géométriques et sommes : suis le courant terme après terme.", gemme: "saphir" },
      { chapitre: "probabilites-tc", nom: "Le casino des probabilités", accroche: "Arbres, probabilités conditionnelles, indépendance : garde la tête froide.", gemme: "rubis" },
    ],
    gardien: { nom: "Le gardien du médaillon", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller le médaillon." },
  },
  premiere_stmg: {
    niveau: "premiere_stmg",
    titre: "La Quête des quatre gemmes",
    histoire: "Le coffre de la banque est brisé : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte le gardien du coffre.",
    mondes: [
      { chapitre: "second-degre-stmg", nom: "La colline du second degré", accroche: "Discriminant, racines et signe : trouve le sommet.", gemme: "topaze" },
      { chapitre: "derivation-stmg", nom: "Le marché des dérivées", accroche: "Nombre dérivé, tangente, variations : lis les courbes de l'offre.", gemme: "saphir" },
      { chapitre: "suites-stmg", nom: "La tour des suites", accroche: "Arithmétiques, géométriques, seuils : monte étage par étage.", gemme: "emeraude" },
      { chapitre: "probabilites-stmg", nom: "Le port des probabilités", accroche: "Arbres, conditionnelles et espérance : prévois la marée.", gemme: "rubis" },
    ],
    gardien: { nom: "Le gardien du coffre", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller le coffre." },
  },
  terminale: {
    niveau: "terminale",
    titre: "La Quête des quatre gemmes",
    histoire: "Le diadème du bac est brisé : ses quatre gemmes dorment dans quatre mondes. Traverse-les, rapporte les gemmes, puis affronte le gardien du diadème.",
    mondes: [
      { chapitre: "suites-limites", nom: "L'horizon des limites", accroche: "Suites géométriques, sommes, seuils : vers où tend le chemin ?", gemme: "saphir" },
      { chapitre: "logarithme", nom: "La grotte du logarithme", accroche: "Valeurs, règles, équations et dérivée : éclaire la grotte.", gemme: "topaze" },
      { chapitre: "exponentielle-terminale", nom: "La cascade de l'exponentielle", accroche: "Dérivée, limites, équations et primitives : suis la chute.", gemme: "emeraude" },
      { chapitre: "integrales", nom: "Le lac des intégrales", accroche: "Primitives, calcul d'intégrales et aires : mesure le lac.", gemme: "rubis" },
    ],
    gardien: { nom: "Le gardien du diadème", accroche: "Une question de chaque monde. Il faut en réussir quatre sur cinq pour recoller le diadème." },
  },
};

export const queteDe = (niveau: string): Quete | undefined => QUETES[niveau as Niveau];

export const gemmeGagnee = (score: number) => score >= SEUIL_GEMME;

/** Ce que l'élève a déjà fait : le meilleur score de chaque monde (sur 5) et du gardien. */
export interface Avancee {
  mondes: Record<string, number>;
  gardien: number | null;
}

export const AVANCEE_VIDE: Avancee = { mondes: {}, gardien: null };

export interface Etat {
  gemmes: number;
  gardienOuvert: boolean;
  terminee: boolean;
}

export function etat(quete: Quete, av: Avancee): Etat {
  const gemmes = quete.mondes.filter((m) => gemmeGagnee(av.mondes[m.chapitre] ?? 0)).length;
  return { gemmes, gardienOuvert: gemmes === quete.mondes.length, terminee: av.gardien !== null && gemmeGagnee(av.gardien) };
}

/** Le meilleur score est gardé ; `monde` absent : c'est le gardien. */
export function noter(av: Avancee, monde: string | null, score: number): Avancee {
  if (monde === null) return { ...av, gardien: Math.max(av.gardien ?? 0, score) };
  return { ...av, mondes: { ...av.mondes, [monde]: Math.max(av.mondes[monde] ?? 0, score) } };
}

const cle = (niveau: string) => `maximaths:jeux:quete:${niveau}`;

export function lireAvancee(niveau: string): Avancee {
  try {
    const t = JSON.parse(window.localStorage.getItem(cle(niveau)) ?? "null");
    if (t && typeof t === "object" && t.mondes && typeof t.mondes === "object") {
      return { mondes: t.mondes, gardien: typeof t.gardien === "number" ? t.gardien : null };
    }
  } catch {
    // rien de lisible : on repart de zéro
  }
  return AVANCEE_VIDE;
}

/** Le nom sous lequel une réussite de la quête est gardée dans le compte de l'élève (affiché tel quel dans son bilan). */
export const notionQuete = (quete: Quete, monde: string | null): string => {
  if (monde === null) return `Quête : ${quete.gardien.nom}`;
  return `Quête : ${quete.mondes.find((m) => m.chapitre === monde)?.nom ?? monde}`;
};

/** Ce qu'une série terminée apporte au compte : 1 si la gemme est gagnée, 0 sinon. */
export const pointsQuete = (score: number): number => (gemmeGagnee(score) ? 1 : 0);

/**
 * Retrouve dans le compte de l'élève les gemmes déjà gagnées (sur un autre appareil, ou après un nettoyage du navigateur).
 * Le compte ne garde que « gagnée ou non » : une gemme retrouvée compte pour le score minimum, et le meilleur score local reste.
 */
export function restaurerAvancee(quete: Quete, av: Avancee, lignes: { niveau: string; notion: string; points: number }[]): Avancee {
  let suite = av;
  const gagnee = (notion: string) => lignes.some((l) => l.niveau === quete.niveau && l.notion === notion && l.points > 0);
  for (const m of quete.mondes) {
    if (gagnee(notionQuete(quete, m.chapitre)) && !gemmeGagnee(suite.mondes[m.chapitre] ?? 0)) suite = noter(suite, m.chapitre, SEUIL_GEMME);
  }
  if (gagnee(notionQuete(quete, null)) && !gemmeGagnee(suite.gardien ?? 0)) suite = noter(suite, null, SEUIL_GEMME);
  return suite;
}

export function garderAvancee(niveau: string, av: Avancee): void {
  try {
    window.localStorage.setItem(cle(niveau), JSON.stringify(av));
  } catch {
    // stockage indisponible (navigation privée) : tant pis
  }
}

/** Le chapitre du monde (vérifié : il existe et a des questions « melange »). */
export function chapitreDuMonde(monde: Monde): Chapitre {
  const c = trouverChapitre(monde.chapitre);
  if (!c) throw new Error(`Chapitre introuvable : ${monde.chapitre}`);
  return c;
}

/** Les cinq questions du gardien : une de chaque monde, puis une de plus tirée dans le premier monde de la série. */
export function questionsGardien(quete: Quete, graine: number, n = NB_QUESTIONS) {
  return Array.from({ length: n }, (_, i) => {
    const c = chapitreDuMonde(quete.mondes[i % quete.mondes.length]);
    return genererSerieChapitre(c, "melange", graine * 31 + i * 7919 + 1, 1)[0];
  });
}

/** Un « chapitre » pour réutiliser l'écran des séries avec les questions du gardien. */
export function chapitreGardien(quete: Quete): Chapitre {
  return {
    id: `gardien-${quete.niveau}`,
    niveau: quete.niveau,
    titre: quete.gardien.nom,
    description: quete.gardien.accroche,
    exercices: [{ id: "melange", titre: quete.gardien.nom, description: quete.gardien.accroche }],
    generateurs: {},
    serie: (_id, graine, n) => questionsGardien(quete, graine, n),
  };
}
