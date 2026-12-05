// Les parties en direct dans la base (clé serveur).
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.89.0";
import type { Depot, Joueur, Partie } from "../_shared/quiz/direct.ts";

const DEJA = "23505"; // doublon refusé par la base

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Ligne = Record<string, any>;

const partie = (l: Ligne): Partie => ({
  id: l.id, code: l.code, level: l.level, questions: l.question_ids, secondes: l.secondes, mode: l.mode,
  createur: l.createur, index: l.numero, debut: Number(l.debut), fin: Number(l.fin), fini: l.fini, cree: Number(l.cree),
});

const joueur = (l: Ligne): Joueur => ({
  id: l.id, partie: l.direct_id, pseudo: l.pseudo, avatar: l.avatar, jeton: l.jeton, retire: l.retire, score: l.score,
  serie: l.serie, serieIndex: l.serie_index,
});

const colonnes = (vers: Record<string, unknown>, noms: Record<string, string>) =>
  Object.fromEntries(Object.entries(vers).map(([k, v]) => [noms[k] ?? k, v]));

export function depotSupabase(db: SupabaseClient): Depot {
  const verifier = (error: { message: string } | null) => {
    if (error) throw new Error(error.message);
  };
  return {
    async creer(p) {
      const { data, error } = await db.from("quiz_directs").insert({
        code: p.code, level: p.level, question_ids: p.questions, secondes: p.secondes, mode: p.mode,
        createur: p.createur, numero: p.index, debut: p.debut, fin: p.fin, fini: p.fini, cree: p.cree,
      }).select("*").single();
      if (error?.code === DEJA) return null;
      verifier(error);
      return partie(data as Ligne);
    },
    async parCode(code) {
      const { data, error } = await db.from("quiz_directs").select("*").eq("code", code).maybeSingle();
      verifier(error);
      return data ? partie(data) : null;
    },
    async avancer(id, depuis, vers) {
      const { data, error } = await db.from("quiz_directs")
        .update(colonnes(vers, { index: "numero" }))
        .eq("id", id).eq("numero", depuis.index).eq("debut", depuis.debut).eq("fini", false)
        .select("id");
      verifier(error);
      return !!data?.length;
    },
    async joueurs(id) {
      const { data, error } = await db.from("quiz_direct_joueurs").select("*").eq("direct_id", id).order("created_at");
      verifier(error);
      return (data ?? []).map(joueur);
    },
    async ajouter(j) {
      const { data, error } = await db.from("quiz_direct_joueurs").insert({
        direct_id: j.partie, pseudo: j.pseudo, avatar: j.avatar, jeton: j.jeton, retire: j.retire, score: j.score,
        serie: j.serie, serie_index: j.serieIndex,
      }).select("*").single();
      if (error?.code === DEJA) return null;
      verifier(error);
      return joueur(data as Ligne);
    },
    async modifier(id, vers) {
      const { error } = await db.from("quiz_direct_joueurs").update(colonnes(vers, { serieIndex: "serie_index" })).eq("id", id);
      verifier(error);
    },
    async repondre(id, r) {
      const { error } = await db.from("quiz_direct_reponses")
        .insert({ direct_id: id, joueur_id: r.joueur, numero: r.index, juste: r.juste, points: r.points });
      if (error?.code === DEJA) return false;
      verifier(error);
      return true;
    },
    async reponses(id, index) {
      const { data, error } = await db.from("quiz_direct_reponses")
        .select("joueur_id, numero, juste, points").eq("direct_id", id).eq("numero", index);
      verifier(error);
      return (data ?? []).map((l: Ligne) => ({ joueur: l.joueur_id, index: l.numero, juste: l.juste, points: l.points }));
    },
    async compter(depuis) {
      const { count, error } = await db.from("quiz_directs").select("id", { count: "exact", head: true }).gte("cree", depuis);
      verifier(error);
      return count ?? 0;
    },
    async menage(avant) {
      const { error } = await db.from("quiz_directs").delete().lt("cree", avant);
      verifier(error);
    },
  };
}

/** Un signal sans contenu : les appareils redemandent ensuite l'état à la fonction. */
export async function prevenir(url: string, cle: string, code: string): Promise<void> {
  try {
    await fetch(`${url}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: { apikey: cle, Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ topic: `quiz-direct:${code}`, event: "maj", payload: {} }] }),
    });
  } catch (e) {
    // sans signal, les appareils se mettent à jour seuls, un peu plus tard
    console.error("quiz en direct, signal", (e as Error).message);
  }
}
