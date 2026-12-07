// Corriger une question du quiz (côté administration) : mise en forme des réponses et vérifications avant
// d'enregistrer. Sans dépendance à la base, pour être testé avec Node.
import { corrigerChamp, type Champ, type TypeChamp } from "../../../supabase/functions/_shared/quiz/correction.ts";

export type { Champ, TypeChamp };

export interface Contenu {
  enonce: string;
  figure: string | null;
  champs: Champ[];
  solution: string;
  a_retenir: string;
}

export const TYPES_CHAMP: { id: TypeChamp; nom: string }[] = [
  { id: "nombre", nom: "Nombre (calcul terminé)" },
  { id: "decimal", nom: "Écriture décimale" },
  { id: "irreductible", nom: "Fraction irréductible" },
  { id: "fraction", nom: "Une seule fraction" },
  { id: "expression", nom: "Expression (toute forme égale)" },
  { id: "developpee", nom: "Forme développée et réduite" },
  { id: "factorisee", nom: "Forme factorisée" },
  { id: "scientifique", nom: "Écriture scientifique" },
  { id: "puissance", nom: "Puissance" },
  { id: "radical", nom: "Forme a√b" },
  { id: "ensemble", nom: "Plusieurs solutions" },
  { id: "inequation", nom: "Inéquation" },
  { id: "parmi", nom: "Une valeur parmi plusieurs" },
  { id: "texte", nom: "Texte exact" },
];

/** Les réponses acceptées sont-elles une liste pour ce type ? */
const estListe = (type: TypeChamp) => type === "ensemble" || type === "parmi";

/** Le séparateur de la case « réponse attendue » : « ; » pour les solutions, « | » pour les variantes d'un texte. */
export const separateur = (type: TypeChamp): string => (type === "texte" ? "|" : ";");

export const attenduEnTexte = (champ: Champ): string =>
  Array.isArray(champ.attendu) ? champ.attendu.join(` ${separateur(champ.type)} `) : champ.attendu;

/** `enListe` : la réponse était déjà rangée en liste, on garde cette forme. */
export function texteEnAttendu(type: TypeChamp, texte: string, enListe = false): string | string[] {
  if (estListe(type)) return texte.split(";").map((m) => m.trim()).filter(Boolean);
  if (type === "texte" && (enListe || texte.includes("|"))) return texte.split("|").map((m) => m.trim()).filter(Boolean);
  return texte.trim();
}

/** La réponse attendue, tapée comme le ferait un élève : le correcteur doit l'accepter. */
function saisieModele(champ: Champ): string {
  if (!Array.isArray(champ.attendu)) return champ.attendu;
  return champ.type === "ensemble" ? champ.attendu.join(" ; ") : champ.attendu[0] ?? "";
}

function accepteSaPropreReponse(champ: Champ): boolean {
  try {
    return corrigerChamp(champ, saisieModele(champ)).juste;
  } catch {
    return false;
  }
}

const dollarsImpairs = (texte: string) => (texte.replace(/\\\$/g, "").split("$").length - 1) % 2 !== 0;

/** Ce qui empêche d'enregistrer. Une liste vide : la question peut être enregistrée. */
export function verifierContenu(c: Contenu): string[] {
  const erreurs: string[] = [];
  if (!c.enonce.trim()) erreurs.push("L'énoncé est vide.");
  if (!c.solution.trim()) erreurs.push("La solution affichée est vide.");
  if (!c.champs.length) erreurs.push("La question n'a aucune réponse attendue.");
  for (const [nom, texte] of [["l'énoncé", c.enonce], ["la solution", c.solution], ["« À retenir »", c.a_retenir]]) {
    if (dollarsImpairs(texte)) erreurs.push(`Il manque un signe $ dans ${nom} : chaque formule s'écrit entre deux $.`);
  }
  c.champs.forEach((champ, i) => {
    const numero = c.champs.length > 1 ? ` n° ${i + 1}` : "";
    const vide = Array.isArray(champ.attendu) ? !champ.attendu.length : !champ.attendu.trim();
    if (vide) erreurs.push(`La réponse attendue${numero} est vide.`);
    else if (!accepteSaPropreReponse(champ)) {
      erreurs.push(
        `La réponse attendue${numero} (${attenduEnTexte(champ)}) serait comptée fausse : vérifie son écriture ou le type de réponse.`,
      );
    }
  });
  return erreurs;
}

/** Une réponse d'élève essayée sur le champ en cours de modification. */
export function essayer(champ: Champ, saisie: string): { juste: boolean; message?: string } | null {
  if (!saisie.trim()) return null;
  try {
    return corrigerChamp(champ, saisie);
  } catch {
    return { juste: false, message: "La réponse attendue n'est pas lisible : corrige-la d'abord." };
  }
}

/**
 * Les questions de Première existent en plusieurs exemplaires (spé maths, tronc commun, STMG) :
 * les codes des autres exemplaires possibles d'une question.
 */
export function codesLies(code: string): string[] {
  if (!code.startsWith("1re-")) return [];
  const reste = code.replace(/^1re-(tc-|stmg-)?/, "");
  return [`1re-${reste}`, `1re-tc-${reste}`, `1re-stmg-${reste}`].filter((c) => c !== code);
}

/** Deux questions disent-elles exactement la même chose ? */
export const memeContenu = (a: Contenu, b: Contenu): boolean =>
  a.enonce === b.enonce &&
  a.solution === b.solution &&
  a.figure === b.figure &&
  a.a_retenir === b.a_retenir &&
  a.champs.length === b.champs.length &&
  a.champs.every(
    (c, i) =>
      c.type === b.champs[i].type &&
      attenduEnTexte(c) === attenduEnTexte(b.champs[i]) &&
      (c.etiquette ?? "") === (b.champs[i].etiquette ?? "") &&
      (c.unite ?? "") === (b.champs[i].unite ?? ""),
  );

/** Les formules que les boutons de l'éditeur écrivent à la place du professeur. */
export const FORMULES = [
  { id: "fraction", nom: "Fraction", apercu: "$\\dfrac{a}{b}$" },
  { id: "carre", nom: "Carré", apercu: "$x^2$" },
  { id: "racine", nom: "Racine", apercu: "$\\sqrt{x}$" },
  { id: "fois", nom: "Multiplier", apercu: "$\\times$" },
  { id: "vecteur", nom: "Vecteur", apercu: "$\\overrightarrow{AB}$" },
] as const;
export type Formule = (typeof FORMULES)[number]["id"];

/**
 * Écrit une formule à l'endroit du curseur. Le texte sélectionné est repris dans la formule ; hors d'une formule,
 * les deux signes $ sont ajoutés. Renvoie le nouveau texte et ce qu'il faut sélectionner pour continuer à taper.
 */
export function insererFormule(texte: string, debut: number, fin: number, formule: Formule) {
  const choisi = texte.slice(debut, fin).trim();
  let code: string;
  let repere: [number, number] | null = null; // la partie à remplacer, comptée dans `code`
  if (formule === "fraction") {
    const haut = choisi || "a";
    code = `\\dfrac{${haut}}{b}`;
    repere = choisi ? [code.length - 2, code.length - 1] : [7, 7 + haut.length];
  } else if (formule === "carre") {
    const base = choisi || "x";
    code = /^([A-Za-z]|\d+)$/.test(base) ? `${base}^2` : `(${base})^2`;
    if (!choisi) repere = [0, 1];
  } else if (formule === "racine") {
    code = `\\sqrt{${choisi || "x"}}`;
    if (!choisi) repere = [6, 7];
  } else if (formule === "vecteur") {
    code = `\\overrightarrow{${choisi || "AB"}}`;
    if (!choisi) repere = [16, 18];
  } else {
    code = `${choisi ? `${choisi} ` : ""}\\times `;
  }

  const dansUneFormule = (texte.slice(0, debut).replace(/\\\$/g, "").split("$").length - 1) % 2 === 1;
  const ajoute = dansUneFormule ? code : `$${code.trimEnd()}$`;
  const decalage = dansUneFormule ? 0 : 1;
  const position = repere
    ? { debut: debut + decalage + repere[0], fin: debut + decalage + repere[1] }
    : { debut: debut + ajoute.length, fin: debut + ajoute.length };
  return { texte: texte.slice(0, debut) + ajoute + texte.slice(fin), ...position };
}
