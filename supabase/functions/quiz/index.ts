// Quiz d'automatismes. Fonction publique (les visiteurs jouent sans compte) : la correction se fait ici,
// avec la clé serveur ; la table des questions n'est lisible par personne d'autre que les administrateurs.
// - { action: "infos" } : classes et chapitres qui ont des questions
// - { action: "tirer", level, nombre, themes?, historique? } : des questions, sans leurs réponses
// - { action: "corriger", id, saisies } : juste ou faux, la solution et « À retenir »
import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import { traiter, type Ligne, type Resume, type Source } from "../_shared/quiz/service.ts";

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

const source: Source = {
  async resumer() {
    const tout: Resume[] = [];
    for (let debut = 0; ; debut += PAGE) {
      const { data, error } = await supabaseAdmin
        .from("quiz_questions_publiees")
        .select("id, level, theme")
        .order("id")
        .range(debut, debut + PAGE - 1);
      if (error) throw new Error(error.message);
      tout.push(...((data ?? []) as Resume[]));
      if (!data || data.length < PAGE) return tout;
    }
  },
  async lire(ids) {
    // un identifiant mal formé ferait échouer la requête
    const valides = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    if (!valides.length) return [];
    const { data, error } = await supabaseAdmin
      .from("quiz_questions_publiees")
      .select("id, level, theme, enonce, figure, champs, solution, a_retenir")
      .in("id", valides);
    if (error) throw new Error(error.message);
    return (data ?? []) as Ligne[];
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const demande = await req.json().catch(() => ({}));
  try {
    const { statut, corps } = await traiter(source, demande);
    return json(corps, statut);
  } catch (e) {
    console.error("quiz", (demande as { action?: string })?.action, (e as Error).message);
    return json({ erreur: "Le quiz est indisponible pour le moment. Réessaie dans un instant." }, 500);
  }
});
