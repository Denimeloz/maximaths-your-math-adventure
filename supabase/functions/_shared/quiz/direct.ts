// Quiz en direct (à plusieurs) vu du serveur. Indépendant de Supabase, pour être testé avec Node.
// Personne ne pilote l'horloge : l'état avance d'après les heures enregistrées, à chaque demande reçue.
// Règle : ni la solution, ni les points des autres ne partent tant que la question est ouverte.
import { corrigerQuestion } from "./correction.ts";
import { sansReponses, NOMBRES_DE_QUESTIONS, type QuestionPublique, type Reponse, type Source } from "./service.ts";
import { tirer } from "./tirage.ts";
import { lireAvatar } from "./avatars.ts";

export const DUREES = [30, 60, 90]; // secondes par question
export const MAX_JOUEURS = 40;
export const MAX_PARTIES_PAR_JOUR = 150;
export const DECOMPTE_MS = 4_000; // avant la première question
export const TRANSITION_MS = 2_000; // avant les suivantes
export const PAUSE_MS = 15_000; // lecture de la correction quand le créateur joue
export const PAUSE_ANIMEE_MS = 5 * 60_000; // l'animateur décide ; au-delà, la partie reprend seule
export const VIE_MS = 3 * 3600_000;
const TOLERANCE_MS = 2_000; // réponse partie à temps, arrivée un peu tard
const ECART_RESEAU_MS = 3_000; // temps mesuré par le téléphone, accepté jusqu'à cet écart
// sans 0/O, 1/I/L : le code se dicte sans erreur
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export type Mode = "joue" | "anime";
export type Phase = "attente" | "decompte" | "question" | "resultat" | "fini";

export interface Partie {
  id: string;
  code: string;
  level: string;
  questions: string[];
  secondes: number;
  mode: Mode;
  /** Empreinte du jeton du créateur. */
  createur: string;
  index: number;
  /** Début et fin de la question en cours (ms) ; 0 tant que la partie n'a pas commencé. */
  debut: number;
  fin: number;
  fini: boolean;
  cree: number;
}

export interface Joueur {
  id: string;
  partie: string;
  pseudo: string;
  /** « animal.accessoire », voir avatars.ts. */
  avatar: string;
  /** Empreinte du jeton de son appareil. */
  jeton: string;
  retire: boolean;
  score: number;
  serie: number;
  /** Dernière question réussie : la série ne tient que d'une question à la suivante. */
  serieIndex: number;
}

export interface ReponseJoueur {
  joueur: string;
  index: number;
  juste: boolean;
  points: number;
}

export interface Depot {
  /** null : ce code est déjà pris. */
  creer(partie: Omit<Partie, "id">): Promise<Partie | null>;
  parCode(code: string): Promise<Partie | null>;
  /** Ne modifie que si la partie en est toujours là : deux demandes simultanées n'avancent qu'une fois. */
  avancer(id: string, depuis: { index: number; debut: number }, vers: Partial<Partie>): Promise<boolean>;
  joueurs(partie: string): Promise<Joueur[]>;
  /** null : ce pseudo est déjà pris dans la partie. */
  ajouter(joueur: Omit<Joueur, "id">): Promise<Joueur | null>;
  modifier(joueur: string, vers: Partial<Joueur>): Promise<void>;
  /** Faux : il avait déjà répondu à cette question. */
  repondre(partie: string, reponse: ReponseJoueur): Promise<boolean>;
  reponses(partie: string, index: number): Promise<ReponseJoueur[]>;
  /** Combien de parties créées depuis cette date. */
  compter(depuis: number): Promise<number>;
  /** Supprime les parties plus vieilles que cette date. */
  menage(avant: number): Promise<void>;
}

export interface Qui {
  connecte: boolean;
  admin: boolean;
}

export interface Outils {
  source: Source;
  depot: Depot;
  /** Prévient les appareils de la partie qu'il y a du nouveau. */
  prevenir(code: string): Promise<void>;
  maintenant?: () => number;
}

/** 1000 points si la réponse est immédiate, 500 à la dernière seconde, plus 100 par réussite d'affilée. */
export function points(juste: boolean, tempsMs: number, dureeMs: number, serie: number): number {
  if (!juste) return 0;
  const part = Math.min(1, Math.max(0, tempsMs / dureeMs));
  return Math.round(1000 * (1 - part / 2)) + Math.min(500, 100 * Math.max(0, serie - 1));
}

const INTERDITS = /(con(ne|nard|nasse)?s?$|pute|merde|encul|salope|salaud|batard|bâtard|nique|fdp|ntm|porn|sexe|bite|couill|nazi|hitler|pd$|pede|pédé|negro|nègre|fuck|shit|bitch)/i;

/** Le pseudo nettoyé, ou null s'il n'est pas acceptable. */
export function lirePseudo(brut: unknown): string | null {
  const pseudo = String(brut ?? "").replace(/\s+/g, " ").trim();
  if (pseudo.length < 2 || pseudo.length > 16) return null;
  if (!/^[\p{L}\p{N} ._'-]+$/u.test(pseudo)) return null;
  const plat = pseudo.normalize("NFD").replace(/[^a-zA-Z]/g, "");
  return INTERDITS.test(pseudo) || INTERDITS.test(plat) ? null : pseudo;
}

async function empreinte(texte: string): Promise<string> {
  const octets = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte));
  return [...new Uint8Array(octets)].map((o) => o.toString(16).padStart(2, "0")).join("");
}

const hasard = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const nouveauJeton = () => [...hasard(24)].map((o) => o.toString(16).padStart(2, "0")).join("");
const nouveauCode = () => [...hasard(6)].map((o) => ALPHABET[o % ALPHABET.length]).join("");
export const lireCode = (brut: unknown) => String(brut ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

const erreur = (message: string, statut = 400): Reponse => ({ statut, corps: { erreur: message } });
const ok = (corps: unknown): Reponse => ({ statut: 200, corps });

export function phaseDe(partie: Partie, maintenant: number): Phase {
  if (partie.fini) return "fini";
  if (!partie.debut) return "attente";
  if (maintenant < partie.debut) return "decompte";
  return maintenant < partie.fin ? "question" : "resultat";
}

const question = (index: number, debut: number, secondes: number): Partial<Partie> => ({
  index,
  debut,
  fin: debut + secondes * 1000,
});

/** Question suivante, ou fin de partie. */
function suite(partie: Partie, maintenant: number): Partial<Partie> {
  const index = partie.index + 1;
  return index >= partie.questions.length
    ? { fini: true }
    : question(index, maintenant + TRANSITION_MS, partie.secondes);
}

/** La partie à jour : une correction lue assez longtemps laisse la place à la suite. */
async function aJour(outils: Outils, code: string, maintenant: number): Promise<Partie | null> {
  const partie = await outils.depot.parCode(code);
  if (!partie || maintenant - partie.cree > VIE_MS) return null;
  const pause = partie.mode === "anime" ? PAUSE_ANIMEE_MS : PAUSE_MS;
  if (phaseDe(partie, maintenant) !== "resultat" || maintenant < partie.fin + pause) return partie;
  await outils.depot.avancer(partie.id, partie, suite(partie, maintenant));
  return await outils.depot.parCode(code);
}

function classement(joueurs: Joueur[]) {
  const tries = joueurs.filter((j) => !j.retire).sort((a, b) => b.score - a.score || a.pseudo.localeCompare(b.pseudo));
  // à égalité de score, même rang
  return tries.map((j) => ({ ...j, rang: 1 + tries.findIndex((k) => k.score === j.score) }));
}

async function etat(outils: Outils, partie: Partie, jeton: string, maintenant: number): Promise<Reponse> {
  const phase = phaseDe(partie, maintenant);
  const joueurs = await outils.depot.joueurs(partie.id);
  const trace = jeton ? await empreinte(jeton) : "";
  const createur = !!trace && trace === partie.createur;
  const moi = trace ? joueurs.find((j) => j.jeton === trace) : undefined;

  const base = {
    code: partie.code,
    level: partie.level,
    mode: partie.mode,
    phase,
    nombre: partie.questions.length,
    secondes: partie.secondes,
    serveur: maintenant,
    index: partie.index,
    debut: partie.debut,
    fin: partie.fin,
    suite: phase === "resultat" && partie.mode === "joue" ? partie.fin + PAUSE_MS : 0,
    inscrits: joueurs.filter((j) => !j.retire).length,
  };
  // sans jeton de la partie, on ne voit ni les joueurs ni les questions
  if (!createur && (!moi || moi.retire)) return ok({ ...base, membre: false, retire: !!moi?.retire });

  const rangs = classement(joueurs);
  const reponses = partie.debut && !partie.fini ? await outils.depot.reponses(partie.id, partie.index) : [];
  const actifs = new Set(rangs.map((j) => j.id));
  const mienne = moi ? reponses.find((r) => r.joueur === moi.id) : undefined;
  // pendant la question, les scores ne partent pas : ils diraient qui a réussi
  const scores = phase === "resultat" || phase === "fini";

  let enonce: QuestionPublique | undefined;
  let correction: { solution: string; aRetenir: string } | undefined;
  if (phase === "question" || phase === "resultat") {
    const [ligne] = await outils.source.lire([partie.questions[partie.index]]);
    if (ligne) {
      enonce = sansReponses(ligne);
      if (phase === "resultat") correction = { solution: ligne.solution, aRetenir: ligne.a_retenir };
    }
  }

  return ok({
    ...base,
    membre: true,
    createur,
    moi: moi && {
      pseudo: moi.pseudo,
      avatar: moi.avatar,
      aRepondu: !!mienne,
      ...(scores && {
        score: moi.score,
        rang: rangs.find((j) => j.id === moi.id)?.rang,
        dernier: mienne ? { juste: mienne.juste, points: mienne.points } : null,
        serie: moi.serieIndex === partie.index ? moi.serie : 0,
      }),
    },
    joueurs: rangs.map((j) => ({
      pseudo: j.pseudo,
      avatar: j.avatar,
      moi: j.id === moi?.id,
      ...(createur && { id: j.id }),
      ...(scores && { score: j.score, rang: j.rang }),
    })),
    repondu: reponses.filter((r) => actifs.has(r.joueur)).length,
    question: enonce,
    correction,
  });
}

/** Les demandes `direct-…`. */
export async function traiterDirect(outils: Outils, demande: unknown, qui: Qui): Promise<Reponse> {
  const d = (demande ?? {}) as Record<string, unknown>;
  const maintenant = (outils.maintenant ?? Date.now)();
  const { depot, source } = outils;
  const jeton = typeof d.jeton === "string" ? d.jeton.slice(0, 100) : "";

  if (d.action === "direct-creer") {
    // seul un administrateur peut animer sans jouer
    const mode: Mode = qui.admin && d.mode === "anime" ? "anime" : "joue";
    const pseudo = mode === "joue" ? lirePseudo(d.pseudo) : null;
    if (mode === "joue" && !pseudo) return erreur("Choisis un autre pseudo (2 à 16 lettres ou chiffres).");
    const nombre = Number(d.nombre);
    if (!NOMBRES_DE_QUESTIONS.includes(nombre)) return erreur("Choisis 5, 10, 15 ou 20 questions.");
    const secondes = Number(d.secondes);
    if (!DUREES.includes(secondes)) return erreur("Durée inconnue.");
    if (!qui.connecte && (await source.essais()) !== null) return erreur("Connecte-toi pour créer une partie.", 403);

    await depot.menage(maintenant - 86_400_000);
    if ((await depot.compter(maintenant - 86_400_000)) >= MAX_PARTIES_PAR_JOUR) {
      return erreur("Trop de parties pour le moment. Réessaie demain.", 429);
    }
    const themes = Array.isArray(d.themes) ? d.themes.filter((t): t is string => typeof t === "string") : [];
    const possibles = (await source.resumer()).filter(
      (q) => q.level === d.level && (!themes.length || themes.includes(q.theme)),
    );
    if (!possibles.length) return erreur("Aucune question disponible pour ce choix.", 404);
    const questions = tirer(possibles.map((q) => q.id), {}, nombre);

    const secret = nouveauJeton();
    const trace = await empreinte(secret);
    let partie: Partie | null = null;
    for (let essai = 0; essai < 5 && !partie; essai++) {
      partie = await depot.creer({
        code: nouveauCode(), level: String(d.level), questions, secondes, mode, createur: trace,
        index: 0, debut: 0, fin: 0, fini: false, cree: maintenant,
      });
    }
    if (!partie) return erreur("Impossible de créer la partie. Réessaie.", 503);
    if (pseudo) {
      await depot.ajouter({ partie: partie.id, pseudo, avatar: lireAvatar(d.avatar), jeton: trace, retire: false, score: 0, serie: 0, serieIndex: -1 });
    }
    return ok({ code: partie.code, jeton: secret });
  }

  const code = lireCode(d.code);
  const partie = code.length === 6 ? await aJour(outils, code, maintenant) : null;
  if (!partie) return erreur("Cette partie n’existe pas ou elle est terminée depuis longtemps.", 404);
  const phase = phaseDe(partie, maintenant);

  if (d.action === "direct-etat") return await etat(outils, partie, jeton, maintenant);

  if (d.action === "direct-rejoindre") {
    if (phase !== "attente") return erreur("La partie a déjà commencé.", 409);
    const pseudo = lirePseudo(d.pseudo);
    if (!pseudo) return erreur("Choisis un autre pseudo (2 à 16 lettres ou chiffres).");
    const joueurs = await depot.joueurs(partie.id);
    if (joueurs.filter((j) => !j.retire).length >= MAX_JOUEURS) return erreur("La partie est complète.", 409);
    const secret = nouveauJeton();
    const ajoute = await depot.ajouter({
      partie: partie.id, pseudo, avatar: lireAvatar(d.avatar), jeton: await empreinte(secret), retire: false, score: 0, serie: 0, serieIndex: -1,
    });
    if (!ajoute) return erreur("Ce pseudo est déjà pris dans la partie.", 409);
    await outils.prevenir(partie.code);
    return ok({ code: partie.code, jeton: secret });
  }

  if (!jeton) return erreur("Tu ne fais pas partie de ce quiz.", 403);
  const trace = await empreinte(jeton);
  const createur = trace === partie.createur;

  if (d.action === "direct-repondre") {
    const joueurs = await depot.joueurs(partie.id);
    const moi = joueurs.find((j) => j.jeton === trace && !j.retire);
    if (!moi) return erreur("Tu ne fais pas partie de ce quiz.", 403);
    if (Number(d.index) !== partie.index || !partie.debut || partie.fini || maintenant < partie.debut
      || maintenant > partie.fin + TOLERANCE_MS) return erreur("Trop tard pour cette question.", 409);
    if (!Array.isArray(d.saisies) || d.saisies.length > 10) return erreur("Réponse illisible.");
    const [ligne] = await source.lire([partie.questions[partie.index]]);
    if (!ligne) return erreur("Cette question n’est plus disponible.", 404);
    const { juste } = corrigerQuestion(ligne.champs, d.saisies.map((s) => String(s ?? "").slice(0, 120)));

    // le temps du téléphone corrige la lenteur du réseau, sans pouvoir tricher de plus de quelques secondes
    const vu = maintenant - partie.debut;
    const dit = Number(d.tempsMs);
    const temps = Number.isFinite(dit) ? Math.min(vu, Math.max(vu - ECART_RESEAU_MS, dit)) : vu;
    const serie = juste ? (moi.serieIndex === partie.index - 1 ? moi.serie : 0) + 1 : 0;
    const gagnes = points(juste, temps, partie.secondes * 1000, serie);

    if (!(await depot.repondre(partie.id, { joueur: moi.id, index: partie.index, juste, points: gagnes }))) {
      return ok({ recu: true });
    }
    await depot.modifier(moi.id, { score: moi.score + gagnes, serie, serieIndex: juste ? partie.index : moi.serieIndex });

    // tout le monde a répondu : inutile d'attendre la fin du temps
    const reponses = new Set((await depot.reponses(partie.id, partie.index)).map((r) => r.joueur));
    if (joueurs.every((j) => j.retire || reponses.has(j.id)) && maintenant < partie.fin) {
      await depot.avancer(partie.id, partie, { fin: maintenant });
    }
    await outils.prevenir(partie.code);
    return ok({ recu: true });
  }

  if (!createur) return erreur("Seul le créateur de la partie peut faire cela.", 403);

  if (d.action === "direct-commencer") {
    if (phase !== "attente") return ok({});
    const nombre = (await depot.joueurs(partie.id)).filter((j) => !j.retire).length;
    const minimum = partie.mode === "anime" ? 1 : 2;
    if (nombre < minimum) return erreur("Attends qu’au moins un autre joueur arrive.", 409);
    await depot.avancer(partie.id, partie, question(0, maintenant + DECOMPTE_MS, partie.secondes));
    await outils.prevenir(partie.code);
    return ok({});
  }

  if (d.action === "direct-suivante") {
    // `index` : un double clic ne saute pas une question
    if (phase === "resultat" && Number(d.index) === partie.index) {
      await depot.avancer(partie.id, partie, suite(partie, maintenant));
      await outils.prevenir(partie.code);
    }
    return ok({});
  }

  if (d.action === "direct-retirer") {
    const joueur = (await depot.joueurs(partie.id)).find((j) => j.id === d.joueur);
    if (!joueur || joueur.jeton === partie.createur) return erreur("Joueur inconnu.", 404);
    await depot.modifier(joueur.id, { retire: true });
    await outils.prevenir(partie.code);
    return ok({});
  }

  return erreur("Action inconnue");
}
