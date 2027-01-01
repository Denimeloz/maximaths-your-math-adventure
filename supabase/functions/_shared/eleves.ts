// Comptes élèves sans e-mail (28/10/2026) : pseudo choisi parmi trois propositions (01/01/2027) et code de 6 chiffres.
// Le compte Supabase porte une adresse technique <pseudo>@eleves.maximaths.com, jamais utilisée pour écrire :
// la page de connexion la reconstitue à partir du pseudo.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.89.0";

import { premierLibre, propositions } from "./pseudos.ts";

export const DOMAINE_ELEVES = "eleves.maximaths.com";

export const adresseTechnique = (pseudo: string) => `${pseudo}@${DOMAINE_ELEVES}`;

/** Pseudos déjà pris qui commencent par cette base (« ale.kone », « ale.kone2 »…). */
const pseudosPris = async (admin: SupabaseClient, base: string) => {
  const { data } = await admin.from("profiles").select("username").like("username", `${base}%`);
  return new Set((data ?? []).map((p) => p.username as string));
};

/** Premier pseudo libre à partir d'une base : ale.kone, puis ale.kone2, ale.kone3… */
export const pseudoLibreDepuis = async (admin: SupabaseClient, base: string) => premierLibre(base, await pseudosPris(admin, base));

/** Les trois pseudos proposés à l'élève, déjà libres (voir _shared/pseudos.ts). */
export const pseudosProposes = async (admin: SupabaseClient, prenom: string, nom: string) =>
  Promise.all(
    propositions(prenom, nom).map(async (p) => ({ pseudo: await pseudoLibreDepuis(admin, p.base), etiquette: p.etiquette })),
  );

/** Le pseudo que l'élève a choisi (numéro de la proposition) : recalculé ici, jamais lu tel quel dans la demande. */
export const pseudoChoisi = async (admin: SupabaseClient, prenom: string, nom: string, choix: unknown) => {
  const liste = propositions(prenom, nom);
  const i = Number.isInteger(choix) && (choix as number) >= 0 && (choix as number) < liste.length ? (choix as number) : 0;
  return pseudoLibreDepuis(admin, liste[i].base);
};

/** Code de 6 chiffres tiré au hasard (pas de 000000 ni de 123456) */
export const nouveauCode = () => {
  const faibles = new Set(["000000", "111111", "123456", "654321", "121212"]);
  for (;;) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
    const code = String(n).padStart(6, "0");
    if (!faibles.has(code)) return code;
  }
};

/** Prénom ou nom acceptable : lettres, espaces, tirets, apostrophes, 1 à 40 caractères */
export const nomValide = (texte: string) => /^[\p{L}][\p{L}' -]{0,39}$/u.test(texte);
