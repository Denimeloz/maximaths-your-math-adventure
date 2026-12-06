// Quiz d'automatismes. Fonction publique (les visiteurs jouent sans compte) : la correction se fait ici,
// avec la clé serveur ; la table des questions n'est lisible par personne d'autre que les administrateurs.
// - { action: "infos" } : classes et chapitres qui ont des questions
// - { action: "tirer", level, nombre, themes?, ceinture?, historique? } : des questions, sans leurs réponses
// - { action: "corriger", id, saisies, partie? } : juste ou faux, la solution et « À retenir »
// - { action: "reprendre", ids } : « Refaire mes erreurs »
// - { action: "signaler", id, saisies, message? } : erreur dans une question (anonyme, en nombre limité)
// - { action: "direct-…" } : quiz à plusieurs en direct (voir _shared/quiz/direct.ts)
// Pour un élève connecté (jeton vérifié ici), le quiz et ses réponses sont gardés dans son compte.
import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import { traiter, type Ligne, type Membre, type Resume, type Source } from "../_shared/quiz/service.ts";
import type { Historique } from "../_shared/quiz/tirage.ts";
import { traiterDirect } from "../_shared/quiz/direct.ts";
import { depotSupabase, prevenir } from "./direct-base.ts";

const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (corps: unknown, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { ...CORS, "Content-Type": "application/json" } });

const PAGE = 1000; // limite d'une lecture
const UUID = /^[0-9a-f-]{36}$/i;
// La fonction est publique : ces limites empêchent de remplir la base de signalements
const MAX_OUVERTS_PAR_QUESTION = 10;
const MAX_SIGNALEMENTS_PAR_JOUR = 100;

const source: Source = {
  async resumer() {
    const tout: Resume[] = [];
    for (let debut = 0; ; debut += PAGE) {
      const { data, error } = await supabaseAdmin
        .from("quiz_questions_publiees")
        .select("id, code, level, theme")
        .order("id")
        .range(debut, debut + PAGE - 1);
      if (error) throw new Error(error.message);
      tout.push(...((data ?? []) as Resume[]));
      if (!data || data.length < PAGE) return tout;
    }
  },
  async lire(ids) {
    // un identifiant mal formé ferait échouer la requête
    const valides = ids.filter((id) => UUID.test(id));
    if (!valides.length) return [];
    const { data, error } = await supabaseAdmin
      .from("quiz_questions_publiees")
      .select("id, level, theme, enonce, figure, champs, solution, a_retenir")
      .in("id", valides);
    if (error) throw new Error(error.message);
    return (data ?? []) as Ligne[];
  },
  async essais() {
    const { data, error } = await supabaseAdmin
      .from("quiz_reglages").select("connexion_obligatoire, essais").maybeSingle();
    // en cas d'ennui, le quiz reste libre : on ne bloque jamais par erreur
    if (error) console.error("quiz, réglages", error.message);
    return data?.connexion_obligatoire ? (data.essais as number) : null;
  },
  async signaler(question, saisies, message) {
    const compter = () => supabaseAdmin.from("quiz_signalements").select("id", { count: "exact", head: true });
    const ouverts = await compter().eq("question_id", question).eq("traite", false);
    if (ouverts.error) throw new Error(ouverts.error.message);
    if ((ouverts.count ?? 0) >= MAX_OUVERTS_PAR_QUESTION) return "deja";
    const jour = await compter().gte("created_at", new Date(Date.now() - 86_400_000).toISOString());
    if (jour.error) throw new Error(jour.error.message);
    if ((jour.count ?? 0) >= MAX_SIGNALEMENTS_PAR_JOUR) return "plein";
    const { error } = await supabaseAdmin.from("quiz_signalements").insert({ question_id: question, saisies, message });
    if (error) throw new Error(error.message);
    return "garde";
  },
};

/** Le compte qui appelle, s'il y en a un (jeton vérifié). */
async function compteDe(req: Request): Promise<string | undefined> {
  const jeton = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (jeton.split(".").length !== 3) return undefined; // visiteur : clé publique, pas un jeton de session
  const { data } = await supabaseAdmin.auth.getUser(jeton);
  return data?.user?.id;
}

const directs = depotSupabase(supabaseAdmin);

async function estAdmin(userId: string): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  return !!data;
}

/** De quoi garder les quiz d'un élève connecté. Les administrateurs ne sont pas enregistrés. */
async function membreDe(userId: string): Promise<Membre | undefined> {
  const { data: admin, error } = await supabaseAdmin
    .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (admin || error) return undefined;

  return {
    async historique() {
      const historique: Historique = {};
      for (let debut = 0; ; debut += PAGE) {
        const { data, error } = await supabaseAdmin
          .from("quiz_etat_questions")
          .select("question_id, juste, created_at")
          .eq("user_id", userId)
          .order("question_id")
          .range(debut, debut + PAGE - 1);
        if (error) throw new Error(error.message);
        for (const l of data ?? []) historique[l.question_id] = { juste: l.juste, quand: Date.parse(l.created_at) };
        if (!data || data.length < PAGE) return historique;
      }
    },
    async ouvrir(level, ids, reprise) {
      const { data, error } = await supabaseAdmin
        .from("quiz_parties")
        .insert({ user_id: userId, level, question_ids: ids, reprise })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return data.id as string;
    },
    async noter(partie, question, juste, saisies) {
      if (!UUID.test(partie)) return false;
      const { data: quiz } = await supabaseAdmin
        .from("quiz_parties").select("question_ids").eq("id", partie).eq("user_id", userId).maybeSingle();
      if (!quiz?.question_ids.includes(question.id)) return false;
      const { error } = await supabaseAdmin
        .from("quiz_reponses")
        .insert({ partie_id: partie, question_id: question.id, user_id: userId, theme: question.theme, juste, saisies });
      if (error && error.code !== "23505") throw new Error(error.message); // 23505 : déjà répondue
      return !error;
    },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const demande = await req.json().catch(() => ({}));
  try {
    const compte = await compteDe(req).catch(() => undefined);
    if (String((demande as { action?: unknown })?.action ?? "").startsWith("direct-")) {
      const outils = {
        source,
        depot: directs,
        prevenir: (code: string) => prevenir(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, code),
      };
      // le rôle n'est demandé que pour la création : c'est là qu'il sert
      const admin = !!compte && (demande as { action: string }).action === "direct-creer" && await estAdmin(compte);
      const { statut, corps } = await traiterDirect(outils, demande, { connecte: !!compte, admin });
      return json(corps, statut);
    }
    const membre = compte ? await membreDe(compte).catch(() => undefined) : undefined;
    const { statut, corps } = await traiter(source, demande, membre, !!compte);
    return json(corps, statut);
  } catch (e) {
    console.error("quiz", (demande as { action?: string })?.action, (e as Error).message);
    return json({ erreur: "Le quiz est indisponible pour le moment. Réessaie dans un instant." }, 500);
  }
});
