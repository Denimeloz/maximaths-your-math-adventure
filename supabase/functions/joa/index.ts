// MaxiJOA. Fonction publique (pas de compte) : le tirage et la correction se font ici, avec la clé serveur ; les
// tables ne sont lisibles par personne d'autre que les administrateurs.
// - { action: "fiches" } : les fiches, les épreuves, les niveaux
// - { action: "epreuve", epreuve, niveau, fiches } : 20 questions, sans les réponses
// - { action: "corriger", epreuve, reponses: [{ id, saisies }] } : la note, les réponses et les solutions
// Voir _shared/joa/service.ts pour les règles.
import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import { traiter, type Depot, type Fiche, type Index, type Ligne } from "../_shared/joa/service.ts";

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

const depot: Depot = {
  async fiches() {
    const { data, error } = await supabaseAdmin.from("joa_fiches").select("numero, titre, methode").order("numero");
    if (error) throw new Error(error.message);
    return (data ?? []) as Fiche[];
  },
  async index(fiches, niveaux) {
    const tout: Index[] = [];
    for (let debut = 0; ; debut += PAGE) {
      const { data, error } = await supabaseAdmin
        .from("joa_questions").select("id, fiche, niveau, rang")
        .in("fiche", fiches).in("niveau", niveaux).eq("hidden", false)
        .order("id").range(debut, debut + PAGE - 1);
      if (error) throw new Error(error.message);
      tout.push(...((data ?? []) as Index[]));
      if (!data || data.length < PAGE) return tout;
    }
  },
  async parIds(ids) {
    const { data, error } = await supabaseAdmin
      .from("joa_questions").select("id, fiche, niveau, rang, enonce, oral, champs, solution").in("id", ids);
    if (error) throw new Error(error.message);
    return (data ?? []) as Ligne[];
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const demande = await req.json().catch(() => ({}));
  try {
    const { statut, corps } = await traiter(depot, demande);
    return json(corps, statut);
  } catch (e) {
    console.error("joa", (demande as { action?: string })?.action, (e as Error).message);
    return json({ erreur: "MaxiJOA est indisponible pour le moment. Réessaie dans un instant." }, 500);
  }
});
