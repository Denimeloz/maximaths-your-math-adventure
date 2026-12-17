// La Quête : quatre mondes à traverser (une gemme chacun), puis un gardien final qui mêle les quatre.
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
  mondes: Monde[];
  gardien: { nom: string; accroche: string };
}

export const SEUIL_GEMME = 4;

export const QUETES: Partial<Record<Niveau, Quete>> = {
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
