// MaxiEnquête vu du serveur : ce qu'on peut demander, et ce qu'on renvoie. Indépendant de Supabase, pour être
// testé avec Node. Règles :
// - le joueur n'a pas de compte : un pseudo et un code secret gardé sur son appareil ;
// - un épisode s'ouvre un jour précis ; un épisode fermé n'envoie ni son récit ni ses énigmes ;
// - les réponses attendues, la solution et l'indice ne partent qu'après la réponse juste (ou la solution révélée
//   au bout de 3 essais) ; le coupable ne part qu'après une accusation juste ou la fin de la saison.
import { corrigerQuestion, type Champ } from "../quiz/correction.ts";
import { sansReponses, type QuestionPublique } from "../quiz/service.ts";

export type { Champ, QuestionPublique };

export interface Carte {
  id: string;
  nom: string;
  detail: string;
}
export interface Cadre {
  suspects: Carte[];
  armes: Carte[];
  lieux: Carte[];
  /** Les titres des trois colonnes du tableau, quand « les armes » ne convient pas (un vol : « les moyens »). */
  libelles?: { suspects: string; armes: string; lieux: string };
}
export interface Trio {
  suspect: string;
  arme: string;
  lieu: string;
}
export interface Elimine {
  suspects?: string[];
  armes?: string[];
  lieux?: string[];
}

export interface Saison {
  id: string;
  code: string;
  level: string;
  titre: string;
  accroche: string;
  /** AAAA-MM-JJ */
  debut: string;
  fin: string;
  tout_debloque: boolean;
  publiee: boolean;
  code_apercu: string | null;
  cadre: Cadre;
  coupable: Trio;
}
export interface Episode {
  id: string;
  saison_id: string;
  numero: number;
  jour: number;
  titre: string;
  recit: string;
  indice: string;
  elimine: Elimine;
}
export interface Enigme {
  id: string;
  episode_id: string;
  code: string;
  position: number;
  enonce: string;
  figure: string | null;
  champs: Champ[];
  solution: string;
  points: number;
}
export interface Joueur {
  id: string;
  saison_id: string;
  pseudo: string;
  jeton_hash: string;
  test: boolean;
}
export interface Resultat {
  joueur_id: string;
  enigme_id: string;
  essais: number;
  resolue: boolean;
  revelee: boolean;
  points: number;
}
export interface Accusation extends Trio {
  joueur_id: string;
  essai: number;
  juste: boolean;
  points: number;
}
export interface Score {
  joueur_id: string;
  pseudo: string;
  points: number;
  enigmes: number;
  /** Date du dernier résultat, en millisecondes : à points égaux, le premier arrivé passe devant. */
  dernier: number;
}

/** D'où viennent les saisons et où sont gardés les joueurs. */
export interface Depot {
  saisons(): Promise<Saison[]>;
  episodes(saison: string): Promise<Episode[]>;
  /** Les énigmes de toute la saison (non masquées). */
  enigmes(saison: string): Promise<Enigme[]>;
  joueur(saison: string, pseudoCle: string): Promise<Joueur | undefined>;
  /** Crée le joueur, ou renvoie « pris » si le pseudo l'est déjà (course entre deux demandes). */
  creerJoueur(saison: string, pseudo: string, pseudoCle: string, jetonHash: string, test: boolean): Promise<Joueur | "pris">;
  nombreJoueurs(saison: string): Promise<number>;
  resultats(joueur: string): Promise<Resultat[]>;
  noterResultat(r: Resultat): Promise<void>;
  accusations(joueur: string): Promise<Accusation[]>;
  noterAccusation(a: Accusation): Promise<void>;
  /** Les joueurs de la saison avec leurs points, sans les joueurs de test. */
  scores(saison: string): Promise<Score[]>;
}

export interface Reponse {
  statut: number;
  corps: unknown;
}

export const ESSAIS_PAR_ENIGME = 3;
/** Part des points gardée selon l'essai de la bonne réponse : 1er, 2e, 3e. */
export const PART_DES_POINTS = [1, 0.6, 0.3];
export const POINTS_ACCUSATION = [30, 15];
export const MAX_JOUEURS_PAR_SAISON = 5000;
const MAX_SAISIE = 120;
const TOP = 10;

const erreur = (message: string, statut = 400): Reponse => ({ statut, corps: { erreur: message } });
const ok = (corps: unknown): Reponse => ({ statut: 200, corps });

// ---------- pseudo et code secret ----------

const INTERDITS = [
  "merde", "putain", "pute", "salope", "connard", "connasse", "enculer", "encule", "batard", "nique", "ntm", "fdp",
  "bite", "couille", "cul", "sexe", "porno", "nazi", "hitler", "fuck", "shit", "bitch", "dick", "pd",
];

/** Le pseudo comparé : minuscules, sans accents, sans espaces ni ponctuation. */
export function pseudoCle(pseudo: string): string {
  return pseudo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Un pseudo valable (3 à 16 caractères, lettres, chiffres, espace, point, tiret, tiret bas), ou la raison du refus. */
export function verifierPseudo(brut: unknown): { pseudo: string } | { erreur: string } {
  const pseudo = String(brut ?? "").trim().replace(/\s+/g, " ");
  if (pseudo.length < 3 || pseudo.length > 16) return { erreur: "Ton pseudo doit faire entre 3 et 16 caractères." };
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(pseudo)) {
    return { erreur: "Ton pseudo ne peut contenir que des lettres, des chiffres, des espaces, des points et des tirets." };
  }
  const cle = pseudoCle(pseudo);
  if (cle.length < 3) return { erreur: "Ton pseudo doit contenir au moins 3 lettres ou chiffres." };
  if (INTERDITS.some((m) => (m.length <= 3 ? cle === m : cle.includes(m)))) {
    return { erreur: "Ce pseudo n'est pas permis. Choisis-en un autre." };
  }
  return { pseudo };
}

async function empreinte(texte: string): Promise<string> {
  const octets = new TextEncoder().encode(`maxienquete:${texte}`);
  const hache = new Uint8Array(await crypto.subtle.digest("SHA-256", octets));
  return [...hache].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Le code secret : 8 caractères lisibles, écrits avec ou sans tiret. */
export function lireCodeSecret(brut: unknown): string | undefined {
  const code = String(brut ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z0-9]{8,32}$/.test(code) ? code : undefined;
}

// ---------- dates ----------

const jourDe = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const ajouterJours = (jour: string, n: number) => jourDe(Date.parse(`${jour}T00:00:00Z`) + n * 86_400_000);

export type Statut = "avenir" | "en-cours" | "terminee";

export function statutDe(s: Pick<Saison, "debut" | "fin">, maintenant: number): Statut {
  const aujourdhui = jourDe(maintenant);
  if (aujourdhui < s.debut) return "avenir";
  return aujourdhui > s.fin ? "terminee" : "en-cours";
}

export function ouvertLe(s: Pick<Saison, "debut">, e: Pick<Episode, "jour">): string {
  return ajouterJours(s.debut, e.jour);
}

// ---------- points ----------

export const pointsPour = (points: number, essai: number) => Math.round(points * (PART_DES_POINTS[essai - 1] ?? 0));

export function noteSur20(points: number, max: number): number {
  return max > 0 ? Math.round((points / max) * 200) / 10 : 0;
}

function classer(scores: Score[]): Score[] {
  return [...scores].sort((a, b) => b.points - a.points || a.dernier - b.dernier || a.pseudo.localeCompare(b.pseudo));
}

// ---------- ce que voit un joueur ----------

interface Contexte {
  depot: Depot;
  maintenant: () => number;
}

interface Chargement {
  saison: Saison;
  apercu: boolean;
  episodes: Episode[];
  enigmes: Enigme[];
}

/** La saison demandée, si elle est visible (publiée, ou ouverte par son mot de passe d'aperçu). */
async function charger(ctx: Contexte, d: Record<string, unknown>): Promise<Chargement | Reponse> {
  const code = String(d.saison ?? "");
  const saison = (await ctx.depot.saisons()).find((s) => s.code === code);
  const apercu = !!saison?.code_apercu && String(d.apercu ?? "") === saison.code_apercu;
  if (!saison || (!saison.publiee && !apercu)) return erreur("Cette enquête n'existe pas.", 404);
  const [episodes, enigmes] = await Promise.all([ctx.depot.episodes(saison.id), ctx.depot.enigmes(saison.id)]);
  return { saison, apercu, episodes: [...episodes].sort((a, b) => a.numero - b.numero), enigmes };
}

const estReponse = (x: Chargement | Reponse): x is Reponse => "statut" in x;

function debloque(c: Chargement, e: Episode, maintenant: number): boolean {
  if (c.apercu || c.saison.tout_debloque) return true;
  return jourDe(maintenant) >= ouvertLe(c.saison, e);
}

function pointsMax(c: Chargement): number {
  return c.enigmes.reduce((t, e) => t + e.points, 0) + POINTS_ACCUSATION[0];
}

/** Retrouve le joueur : le pseudo et le code secret doivent aller ensemble. */
async function identifier(ctx: Contexte, c: Chargement, d: Record<string, unknown>): Promise<Joueur | Reponse> {
  const code = lireCodeSecret(d.code);
  const verifie = verifierPseudo(d.pseudo);
  if (!code || "erreur" in verifie) return erreur("Reconnecte-toi avec ton pseudo et ton code secret.", 401);
  const joueur = await ctx.depot.joueur(c.saison.id, pseudoCle(verifie.pseudo));
  if (!joueur || joueur.jeton_hash !== (await empreinte(code))) {
    return erreur("Reconnecte-toi avec ton pseudo et ton code secret.", 401);
  }
  return joueur;
}

const estJoueur = (x: Joueur | Reponse): x is Joueur => "jeton_hash" in x;

function episodeTermine(enigmes: Enigme[], episode: Episode, faits: Map<string, Resultat>): boolean {
  const siennes = enigmes.filter((e) => e.episode_id === episode.id);
  return siennes.length > 0 && siennes.every((e) => faits.get(e.id)?.resolue || faits.get(e.id)?.revelee);
}

function fusionner(dans: Required<Elimine>, ajout: Elimine) {
  for (const k of ["suspects", "armes", "lieux"] as const) {
    for (const id of ajout[k] ?? []) if (!dans[k].includes(id)) dans[k].push(id);
  }
}

function classement(scores: Score[], joueur?: Joueur) {
  const rangs = classer(scores);
  const rang = joueur ? rangs.findIndex((s) => s.joueur_id === joueur.id) + 1 : 0;
  return {
    total: rangs.length,
    haut: rangs.slice(0, TOP).map((s, i) => ({ rang: i + 1, pseudo: s.pseudo, points: s.points, enigmes: s.enigmes })),
    rang: rang || undefined,
    moi: joueur?.test ? undefined : joueur ? rangs.find((s) => s.joueur_id === joueur.id) : undefined,
  };
}

async function etat(ctx: Contexte, c: Chargement, joueur: Joueur) {
  const maintenant = ctx.maintenant();
  const [resultats, accusations, scores] = await Promise.all([
    ctx.depot.resultats(joueur.id),
    ctx.depot.accusations(joueur.id),
    ctx.depot.scores(c.saison.id),
  ]);
  const faits = new Map(resultats.map((r) => [r.enigme_id, r]));
  const statut = statutDe(c.saison, maintenant);
  const termine = statut === "terminee";
  const elimines: Required<Elimine> = { suspects: [], armes: [], lieux: [] };

  const episodes = c.episodes.map((e) => {
    const ouvert = debloque(c, e, maintenant);
    const fini = ouvert && episodeTermine(c.enigmes, e, faits);
    if (fini) fusionner(elimines, e.elimine);
    const base = { numero: e.numero, titre: e.titre, jour: e.jour, ouvertLe: ouvertLe(c.saison, e), ouvert, termine: fini };
    if (!ouvert) return base;
    return {
      ...base,
      recit: e.recit,
      indice: fini ? e.indice : undefined,
      elimine: fini ? e.elimine : undefined,
      enigmes: c.enigmes
        .filter((q) => q.episode_id === e.id)
        .sort((a, b) => a.position - b.position)
        .map((q) => {
          const r = faits.get(q.id);
          const fin = !!(r?.resolue || r?.revelee);
          return {
            ...sansReponses({ ...q, level: c.saison.level, theme: e.titre, a_retenir: "" }),
            points: q.points,
            statut: r?.resolue ? "juste" : r?.revelee ? "revelee" : "a-faire",
            essais: r?.essais ?? 0,
            gagnes: r?.points ?? 0,
            solution: fin ? q.solution : undefined,
          };
        }),
    };
  });

  const points = scores.find((s) => s.joueur_id === joueur.id)?.points
    ?? resultats.reduce((t, r) => t + r.points, 0) + accusations.reduce((t, a) => t + a.points, 0);
  const tousFinis = c.episodes.length > 0 && c.episodes.every((e) => debloque(c, e, maintenant) && episodeTermine(c.enigmes, e, faits));
  const juste = accusations.find((a) => a.juste);
  const dernierEssai = accusations.length;
  const classe = classement(scores, joueur);

  return {
    saison: {
      code: c.saison.code, level: c.saison.level, titre: c.saison.titre, accroche: c.saison.accroche,
      debut: c.saison.debut, fin: c.saison.fin, statut, apercu: c.apercu, pointsMax: pointsMax(c),
    },
    cadre: c.saison.cadre,
    joueur: { pseudo: joueur.pseudo, points, note: noteSur20(points, pointsMax(c)), rang: joueur.test ? undefined : classe.rang, joueurs: classe.total, test: joueur.test },
    episodes,
    elimines,
    accusation: {
      possible: tousFinis && !juste && dernierEssai < POINTS_ACCUSATION.length && !termine,
      essais: dernierEssai,
      essaisMax: POINTS_ACCUSATION.length,
      juste: !!juste,
      points: accusations.reduce((t, a) => t + a.points, 0),
      // la solution : après une accusation juste ou la fin de la saison
      coupable: juste || termine ? c.saison.coupable : undefined,
    },
    classement: classe.haut,
  };
}

// ---------- les actions ----------

export async function traiter(depot: Depot, demande: unknown, maintenant: () => number = Date.now): Promise<Reponse> {
  const d = (demande ?? {}) as Record<string, unknown>;
  const ctx: Contexte = { depot, maintenant };

  // Les enquêtes publiées, avec leur classement (visible avant même de jouer)
  if (d.action === "saisons") {
    const toutes = (await depot.saisons()).filter((s) => s.publiee);
    const saisons = await Promise.all(toutes.map(async (s) => {
      const scores = classer(await depot.scores(s.id));
      return {
        code: s.code, level: s.level, titre: s.titre, accroche: s.accroche, debut: s.debut, fin: s.fin,
        statut: statutDe(s, maintenant()),
        joueurs: scores.length,
        haut: scores.slice(0, 3).map((x, i) => ({ rang: i + 1, pseudo: x.pseudo, points: x.points })),
      };
    }));
    return ok({ saisons });
  }

  const c = await charger(ctx, d);
  if (estReponse(c)) return c;

  // Le classement d'une saison, avant même d'avoir un pseudo
  if (d.action === "classement") {
    const scores = await depot.scores(c.saison.id);
    const classe = classement(scores);
    return ok({ total: classe.total, classement: classe.haut, statut: statutDe(c.saison, maintenant()), pointsMax: pointsMax(c) });
  }

  // Entrer dans l'enquête : crée le pseudo, ou retrouve le joueur (même pseudo, même code secret)
  if (d.action === "rejoindre") {
    const verifie = verifierPseudo(d.pseudo);
    if ("erreur" in verifie) return erreur(verifie.erreur);
    const code = lireCodeSecret(d.code);
    if (!code) return erreur("Code secret illisible. Recharge la page et réessaie.");
    const cle = pseudoCle(verifie.pseudo);
    const hache = await empreinte(code);
    const existant = await depot.joueur(c.saison.id, cle);
    if (existant) {
      if (existant.jeton_hash !== hache) {
        return erreur("Ce pseudo est déjà pris. Choisis-en un autre, ou entre ton code secret si c'est toi.", 409);
      }
      return ok({ pseudo: existant.pseudo, nouveau: false, ...(await etat(ctx, c, existant)) });
    }
    if (statutDe(c.saison, maintenant()) === "terminee" && !c.apercu) return erreur("Cette saison est terminée.", 403);
    if (!c.apercu && (await depot.nombreJoueurs(c.saison.id)) >= MAX_JOUEURS_PAR_SAISON) {
      return erreur("Cette saison est complète.", 403);
    }
    const cree = await depot.creerJoueur(c.saison.id, verifie.pseudo, cle, hache, c.apercu || c.saison.tout_debloque);
    if (cree === "pris") return erreur("Ce pseudo est déjà pris. Choisis-en un autre.", 409);
    return ok({ pseudo: cree.pseudo, nouveau: true, ...(await etat(ctx, c, cree)) });
  }

  const joueur = await identifier(ctx, c, d);
  if (!estJoueur(joueur)) return joueur;

  if (d.action === "etat") return ok(await etat(ctx, c, joueur));

  if (d.action === "corriger") {
    if (statutDe(c.saison, maintenant()) === "terminee" && !c.apercu) return erreur("Cette saison est terminée.", 403);
    const enigme = c.enigmes.find((e) => e.id === d.enigme);
    const episode = enigme && c.episodes.find((e) => e.id === enigme.episode_id);
    if (!enigme || !episode) return erreur("Énigme inconnue.", 404);
    if (!debloque(c, episode, maintenant())) return erreur("Cet épisode n'est pas encore ouvert.", 403);
    if (!Array.isArray(d.saisies) || d.saisies.length > 10) return erreur("Réponse illisible.");
    const saisies = d.saisies.map((s) => String(s ?? "").slice(0, MAX_SAISIE));

    const avant = (await depot.resultats(joueur.id)).find((r) => r.enigme_id === enigme.id);
    if (avant?.resolue || avant?.revelee) return erreur("Tu as déjà terminé cette énigme.", 409);

    const verdict = corrigerQuestion(enigme.champs, saisies);
    // une saisie illisible n'est pas un essai : on prévient sans compter
    const illisible = !verdict.juste
      && (saisies.every((s) => !s.trim()) || verdict.champs.some((x) => x.message && /arrive pas à lire/i.test(x.message)));
    const essais = (avant?.essais ?? 0) + (illisible ? 0 : 1);
    const resolue = verdict.juste;
    const revelee = !resolue && essais >= ESSAIS_PAR_ENIGME;
    const gagnes = resolue ? pointsPour(enigme.points, essais) : 0;
    if (!illisible) {
      await depot.noterResultat({ joueur_id: joueur.id, enigme_id: enigme.id, essais, resolue, revelee, points: gagnes });
    }

    const apres = new Map((await depot.resultats(joueur.id)).map((r) => [r.enigme_id, r]));
    const fini = episodeTermine(c.enigmes, episode, apres);
    return ok({
      juste: resolue,
      champs: verdict.champs,
      essais,
      restants: Math.max(0, ESSAIS_PAR_ENIGME - essais),
      revelee,
      gagnes,
      solution: resolue || revelee ? enigme.solution : undefined,
      episodeTermine: fini,
      indice: fini ? episode.indice : undefined,
      elimine: fini ? episode.elimine : undefined,
    });
  }

  // L'accusation : le coupable, l'arme et le lieu, une fois tous les épisodes terminés
  if (d.action === "accuser") {
    const e = await etat(ctx, c, joueur);
    if (!e.accusation.possible) return erreur("Termine d'abord toutes les énigmes de tous les épisodes.", 403);
    const choix = d as { suspect?: unknown; arme?: unknown; lieu?: unknown };
    const suspect = c.saison.cadre.suspects.find((x) => x.id === choix.suspect)?.id;
    const arme = c.saison.cadre.armes.find((x) => x.id === choix.arme)?.id;
    const lieu = c.saison.cadre.lieux.find((x) => x.id === choix.lieu)?.id;
    if (!suspect || !arme || !lieu) return erreur("Choisis un suspect, une arme et un lieu.");
    const juste = suspect === c.saison.coupable.suspect && arme === c.saison.coupable.arme && lieu === c.saison.coupable.lieu;
    const essai = e.accusation.essais + 1;
    await depot.noterAccusation({ joueur_id: joueur.id, essai, suspect, arme, lieu, juste, points: juste ? POINTS_ACCUSATION[essai - 1] : 0 });
    return ok({ juste, ...(await etat(ctx, c, joueur)) });
  }

  return erreur("Action inconnue");
}
