// MaxiEnquête. Fonction publique (les joueurs n'ont pas de compte : un pseudo et un code secret) : la correction se
// fait ici, avec la clé serveur ; les tables ne sont lisibles par personne d'autre que les administrateurs.
// - { action: "saisons" } : les enquêtes publiées, avec le haut du classement
// - { action: "classement", saison } : le classement général
// - { action: "rejoindre", saison, pseudo, code } : crée le joueur ou le retrouve
// - { action: "etat", saison, pseudo, code } : épisodes ouverts, énigmes, tableau, classement
// - { action: "corriger", saison, pseudo, code, enigme, saisies } : juste ou faux, points, indice
// - { action: "accuser", saison, pseudo, code, suspect, arme, lieu } : l'accusation finale
// Voir _shared/enquete/service.ts pour les règles.
import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import {
  traiter,
  type Accusation, type Depot, type Enigme, type Episode, type Joueur, type Resultat, type Saison, type Score,
} from "../_shared/enquete/service.ts";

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

async function toutLire<T>(requete: (debut: number, fin: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const tout: T[] = [];
  for (let debut = 0; ; debut += PAGE) {
    const { data, error } = await requete(debut, debut + PAGE - 1);
    if (error) throw new Error(error.message);
    tout.push(...(data ?? []));
    if (!data || data.length < PAGE) return tout;
  }
}

const depot: Depot = {
  async saisons() {
    const { data, error } = await supabaseAdmin.from("enquete_saisons").select("*");
    if (error) throw new Error(error.message);
    return (data ?? []) as Saison[];
  },
  async episodes(saison) {
    const { data, error } = await supabaseAdmin.from("enquete_episodes").select("*").eq("saison_id", saison);
    if (error) throw new Error(error.message);
    return (data ?? []) as Episode[];
  },
  async enigmes(saison) {
    const { data, error } = await supabaseAdmin
      .from("enquete_enigmes")
      .select("id, episode_id, code, position, enonce, figure, champs, solution, points, enquete_episodes!inner(saison_id)")
      .eq("enquete_episodes.saison_id", saison)
      .eq("hidden", false);
    if (error) throw new Error(error.message);
    return (data ?? []).map(({ enquete_episodes: _, ...e }) => e) as Enigme[];
  },
  async joueur(saison, cle) {
    const { data, error } = await supabaseAdmin
      .from("enquete_joueurs").select("id, saison_id, pseudo, jeton_hash, test")
      .eq("saison_id", saison).eq("pseudo_cle", cle).maybeSingle();
    if (error) throw new Error(error.message);
    return (data ?? undefined) as Joueur | undefined;
  },
  async creerJoueur(saison, pseudo, cle, jeton, test) {
    const { data, error } = await supabaseAdmin
      .from("enquete_joueurs")
      .insert({ saison_id: saison, pseudo, pseudo_cle: cle, jeton_hash: jeton, test })
      .select("id, saison_id, pseudo, jeton_hash, test")
      .single();
    if (error?.code === "23505") return "pris";
    if (error) throw new Error(error.message);
    return data as Joueur;
  },
  async nombreJoueurs(saison) {
    const { count, error } = await supabaseAdmin
      .from("enquete_joueurs").select("id", { count: "exact", head: true }).eq("saison_id", saison);
    if (error) throw new Error(error.message);
    return count ?? 0;
  },
  async resultats(joueur) {
    const { data, error } = await supabaseAdmin
      .from("enquete_resultats").select("joueur_id, enigme_id, essais, resolue, revelee, points").eq("joueur_id", joueur);
    if (error) throw new Error(error.message);
    return (data ?? []) as Resultat[];
  },
  async noterResultat(r) {
    const { error } = await supabaseAdmin
      .from("enquete_resultats").upsert({ ...r, updated_at: new Date().toISOString() }, { onConflict: "joueur_id,enigme_id" });
    if (error) throw new Error(error.message);
  },
  async accusations(joueur) {
    const { data, error } = await supabaseAdmin
      .from("enquete_accusations").select("joueur_id, essai, suspect, arme, lieu, juste, points").eq("joueur_id", joueur);
    if (error) throw new Error(error.message);
    return (data ?? []) as Accusation[];
  },
  async noterAccusation(a) {
    const { error } = await supabaseAdmin.from("enquete_accusations").insert(a);
    if (error && error.code !== "23505") throw new Error(error.message);
  },
  async scores(saison) {
    const lignes = await toutLire<{ joueur_id: string; pseudo: string; points: number; enigmes: number; dernier: string }>(
      (debut, fin) =>
        supabaseAdmin.from("enquete_scores")
          .select("joueur_id, pseudo, points, enigmes, dernier")
          .eq("saison_id", saison).eq("test", false).order("joueur_id").range(debut, fin),
    );
    return lignes.map((l): Score => ({
      joueur_id: l.joueur_id, pseudo: l.pseudo, points: Number(l.points), enigmes: Number(l.enigmes), dernier: Date.parse(l.dernier),
    }));
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const demande = await req.json().catch(() => ({}));
  try {
    const { statut, corps } = await traiter(depot, demande);
    return json(corps, statut);
  } catch (e) {
    console.error("enquete", (demande as { action?: string })?.action, (e as Error).message);
    return json({ erreur: "L'enquête est indisponible pour le moment. Réessaie dans un instant." }, 500);
  }
});
