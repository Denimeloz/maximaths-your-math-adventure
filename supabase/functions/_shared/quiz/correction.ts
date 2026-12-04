// Correction automatique des réponses du quiz. Sans dépendance : utilisé par la fonction serveur (Deno)
// et testé avec Node (`node --test tests/quiz/`). Les réponses attendues restent côté serveur.

export type TypeChamp =
  | "nombre"
  | "decimal"
  | "irreductible"
  | "expression"
  | "developpee"
  | "factorisee"
  | "texte"
  | "parmi"
  | "scientifique"
  | "puissance"
  | "radical"
  | "fraction"
  | "ensemble"
  | "inequation";

export interface Champ {
  type: TypeChamp;
  attendu: string | string[];
  etiquette?: string;
  unite?: string;
}

export interface Verdict {
  juste: boolean;
  /** Conseil quand la valeur est bonne mais pas la forme demandée, ou quand la saisie est illisible. */
  message?: string;
}

export type Noeud =
  | { t: "n"; v: number; src: string }
  | { t: "var"; nom: string }
  | { t: "neg"; a: Noeud }
  | { t: "rac"; a: Noeud }
  | { t: "pct"; a: Noeud }
  | { t: "op"; op: "+" | "-" | "*" | "/" | "^"; a: Noeud; b: Noeud };

const EXPOSANTS: Record<string, string> = { "²": "^2", "³": "^3" };

function nettoyer(saisie: string): string {
  return saisie
    .replace(/[−–—]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(/[÷:]/g, "/")
    .replace(/[²³]/g, (c) => EXPOSANTS[c])
    .replace(/(\d)\s+(?=\d{3}(?!\d))/g, "$1") // 4 200
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\s+/g, "");
}

/** Retire l'unité écrite après la réponse (« 10 cm »), et le « x = », « AB = » ou « f(x) = » écrit devant. */
export function depouiller(saisie: string, unite?: string): string {
  let s = saisie.trim();
  s = s.replace(/^([A-Za-z]{1,2}|[A-Za-z]['’′]?\([^()=]{1,4}\))\s*=\s*/, "");
  if (unite) {
    const u = unite.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    s = s.replace(new RegExp(`\\s*${u}\\s*$`, "i"), "");
  }
  return nettoyer(s);
}

export function analyser(texte: string): Noeud {
  const s = nettoyer(texte);
  let i = 0;
  const erreur = () => new Error("illisible");

  function somme(): Noeud {
    let n = produit();
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i++] as "+" | "-";
      n = { t: "op", op, a: n, b: produit() };
    }
    return n;
  }
  function produit(): Noeud {
    let n = signe();
    for (;;) {
      if (s[i] === "*" || s[i] === "/") {
        const op = s[i++] as "*" | "/";
        n = { t: "op", op, a: n, b: signe() };
      } else if (i < s.length && /[a-zA-Zπ(√]/.test(s[i])) {
        n = { t: "op", op: "*", a: n, b: puissance() }; // 2x, x(x+4), (x+1)(x-2)
      } else return n;
    }
  }
  function signe(): Noeud {
    if (s[i] === "-") {
      i++;
      return { t: "neg", a: signe() };
    }
    if (s[i] === "+") {
      i++;
      return signe();
    }
    return puissance();
  }
  function puissance(): Noeud {
    const base = atome();
    if (s[i] === "^") {
      i++;
      return { t: "op", op: "^", a: base, b: signe() };
    }
    return base;
  }
  function atome(): Noeud {
    let n: Noeud;
    const nombre = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (nombre) {
      i += nombre[0].length;
      n = { t: "n", v: Number(nombre[0]), src: nombre[0] };
    } else if (s[i] === "(") {
      i++;
      n = somme();
      if (s[i++] !== ")") throw erreur();
    } else if (s.startsWith("sqrt", i)) {
      i += 4;
      n = { t: "rac", a: atome() };
    } else if (s[i] === "√") {
      i++;
      n = { t: "rac", a: atome() };
    } else if (i < s.length && /[a-zA-Zπ]/.test(s[i])) {
      n = { t: "var", nom: s[i++] };
    } else throw erreur();
    if (s[i] === "%") {
      i++;
      n = { t: "pct", a: n };
    }
    return n;
  }

  if (!s) throw erreur();
  const arbre = somme();
  if (i !== s.length) throw erreur();
  return arbre;
}

function variables(n: Noeud, vu = new Set<string>()): Set<string> {
  if (n.t === "var") vu.add(n.nom);
  else if (n.t === "neg" || n.t === "rac" || n.t === "pct") variables(n.a, vu);
  else if (n.t === "op") {
    variables(n.a, vu);
    variables(n.b, vu);
  }
  return vu;
}

function evaluer(n: Noeud, val: Record<string, number>): number {
  switch (n.t) {
    case "n":
      return n.v;
    case "var":
      return val[n.nom];
    case "neg":
      return -evaluer(n.a, val);
    case "rac":
      return Math.sqrt(evaluer(n.a, val));
    case "pct":
      return evaluer(n.a, val) / 100;
    case "op": {
      const a = evaluer(n.a, val);
      const b = evaluer(n.b, val);
      if (n.op === "+") return a + b;
      if (n.op === "-") return a - b;
      if (n.op === "*") return a * b;
      if (n.op === "/") return a / b;
      return a ** b;
    }
  }
}

const POINTS = [-3.7, -2.1, -0.6, 0.4, 1.3, 2.9, 5.2];

function proches(a: number, b: number): boolean {
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

function equivalentes(a: Noeud, b: Noeud): boolean {
  const noms = [...variables(b)];
  if ([...variables(a)].some((v) => !noms.includes(v))) return false;
  if (!noms.length) return proches(evaluer(a, {}), evaluer(b, {}));
  return POINTS.every((p, k) => {
    const val = Object.fromEntries(noms.map((nom, j) => [nom, p + j * 0.77 + k * 0.01]));
    return proches(evaluer(a, val), evaluer(b, val));
  });
}

// ---------------------------------------------------------------- formes demandées

function termes(n: Noeud, sortie: Noeud[] = []): Noeud[] {
  if (n.t === "op" && (n.op === "+" || n.op === "-")) {
    termes(n.a, sortie);
    termes(n.b, sortie);
  } else if (n.t === "neg") termes(n.a, sortie);
  else sortie.push(n);
  return sortie;
}

/** √r déjà simplifiée au maximum (r entier sans facteur carré) : renvoie r, sinon null. */
function radicande(n: Noeud): number | null {
  if (n.t !== "rac" || n.a.t !== "n" || !Number.isInteger(n.a.v) || n.a.v < 2) return null;
  for (let k = 2; k * k <= n.a.v; k++) if (n.a.v % (k * k) === 0) return null;
  return n.a.v;
}

/** Degrés d'un monôme (« 6x² » → {x: 2}), ou null si ce n'en est pas un. */
function monome(n: Noeud, degres: Record<string, number> = {}, nombres = { n: 0 }): Record<string, number> | null {
  if (n.t === "n") {
    nombres.n++;
    return nombres.n > 1 ? null : degres; // « 2×3x » n'est pas réduit
  }
  if (n.t === "var") {
    if (degres[n.nom]) return null; // « x×x » doit s'écrire x²
    degres[n.nom] = 1;
    return degres;
  }
  if (n.t === "neg") return monome(n.a, degres, nombres);
  if (n.t === "rac") {
    if (radicande(n) === null || Object.keys(degres).some((k) => k.startsWith("√"))) return null;
    degres[`√${radicande(n)}`] = 1;
    return degres;
  }
  if (n.t === "op" && n.op === "*") return monome(n.a, degres, nombres) && monome(n.b, degres, nombres);
  if (n.t === "op" && n.op === "^" && n.a.t === "var" && n.b.t === "n" && !degres[n.a.nom]) {
    degres[n.a.nom] = n.b.v;
    return degres;
  }
  if (n.t === "op" && n.op === "/" && n.b.t === "n") return monome(n.a, degres, nombres);
  return null;
}

function estDeveloppee(n: Noeud): boolean {
  const vus = new Set<string>();
  return termes(n).every((terme) => {
    const d = monome(terme);
    if (!d) return false;
    const cle = Object.keys(d).sort().map((k) => `${k}^${d[k]}`).join(" ");
    if (vus.has(cle)) return false; // deux termes semblables
    vus.add(cle);
    return true;
  });
}

function facteurs(n: Noeud, sortie: Noeud[] = []): Noeud[] {
  if (n.t === "op" && n.op === "*") {
    facteurs(n.a, sortie);
    facteurs(n.b, sortie);
  } else if (n.t === "neg") facteurs(n.a, sortie);
  else if (n.t === "op" && n.op === "^" && n.b.t === "n") sortie.push(n.a);
  else sortie.push(n);
  return sortie;
}

const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : Math.abs(a));

/** Une parenthèse dont tous les termes ont encore un facteur commun (« 4x − 10 », « x² + 4x »). */
function resteAFactoriser(somme: Noeud): boolean {
  const liste = termes(somme);
  let commun = 0;
  let variableCommune: string[] | null = null;
  for (const terme of liste) {
    const degres = monome(terme);
    if (!degres) return false;
    const coef = facteurs(terme).find((f) => f.t === "n") as { v: number } | undefined;
    const c = coef ? coef.v : 1;
    if (!Number.isInteger(c)) return false;
    commun = pgcd(commun, c);
    const noms = Object.keys(degres);
    variableCommune = variableCommune === null ? noms : variableCommune.filter((v) => noms.includes(v));
  }
  return commun > 1 || (variableCommune?.length ?? 0) > 0;
}

function formeFactorisee(n: Noeud): "ok" | "pas-un-produit" | "incomplete" {
  const liste = facteurs(n);
  const estSomme = (f: Noeud) => f.t === "op" && (f.op === "+" || f.op === "-");
  const puissanceSeule = n.t === "op" && n.op === "^";
  if ((liste.length < 2 && !puissanceSeule) || !liste.some(estSomme)) return "pas-un-produit";
  return liste.some((f) => estSomme(f) && resteAFactoriser(f)) ? "incomplete" : "ok";
}

function estIrreductible(n: Noeud): boolean {
  const entier = (m: Noeud): number | null => {
    if (m.t === "neg") {
      const v = entier(m.a);
      return v === null ? null : -v;
    }
    return m.t === "n" && Number.isInteger(m.v) ? m.v : null;
  };
  if (n.t === "neg") return estIrreductible(n.a);
  if (n.t === "op" && n.op === "/") {
    const a = entier(n.a);
    const b = entier(n.b);
    return a !== null && b !== null && Math.abs(b) > 1 && pgcd(a, b) === 1;
  }
  return entier(n) !== null;
}

/**
 * Une valeur terminée, et non le calcul de la question recopié (« 3+4×5 », « 81÷(−9) »).
 * Quand on attend un entier, seule l'écriture d'un nombre compte ; sinon fraction et racine aussi.
 */
function estValeur(n: Noeud, entierAttendu: boolean): boolean {
  const simple = (m: Noeud): boolean =>
    m.t === "n" || ((m.t === "neg" || m.t === "pct") && simple(m.a));
  const racine = (m: Noeud): boolean =>
    (m.t === "rac" && simple(m.a)) ||
    (m.t === "neg" && racine(m.a)) ||
    (m.t === "op" && m.op === "*" && simple(m.a) && racine(m.b)) ||
    (m.t === "op" && m.op === "/" && racine(m.a) && simple(m.b));
  if (simple(n)) return true;
  if (entierAttendu) return false;
  if (n.t === "neg") return estValeur(n.a, false);
  return racine(n) || (n.t === "op" && n.op === "/" && simple(n.a) && simple(n.b));
}

const sansSigne = (n: Noeud): Noeud => (n.t === "neg" ? sansSigne(n.a) : n);

const estEntierEcrit = (n: Noeud): boolean => {
  const m = sansSigne(n);
  return m.t === "n" && Number.isInteger(m.v);
};

/** a × 10ⁿ avec 1 ≤ a < 10. */
function estScientifique(n: Noeud): boolean {
  const m = sansSigne(n);
  if (m.t !== "op" || m.op !== "*") return false;
  const { a, b } = m;
  return a.t === "n" && a.v >= 1 && a.v < 10 && b.t === "op" && b.op === "^" && b.a.t === "n" && b.a.v === 10 &&
    estEntierEcrit(b.b);
}

const estPuissanceDe = (n: Noeud, base: number): boolean =>
  n.t === "op" && n.op === "^" && n.a.t === "n" && n.a.v === base && estEntierEcrit(n.b);

/** a√r, avec le radicande demandé. */
function estRadical(n: Noeud, r: number): boolean {
  const m = sansSigne(n);
  const racine = (x: Noeud) => radicande(sansSigne(x)) === r;
  if (racine(m)) return true;
  if (m.t !== "op" || m.op !== "*") return false;
  return (estEntierEcrit(m.a) && racine(m.b)) || (estEntierEcrit(m.b) && racine(m.a));
}

const contientDivision = (n: Noeud): boolean => {
  if (n.t === "op") return n.op === "/" || contientDivision(n.a) || contientDivision(n.b);
  return n.t === "neg" || n.t === "rac" || n.t === "pct" ? contientDivision(n.a) : false;
};

/** Une seule barre de fraction ; si on attend un nombre au numérateur, c'est un nombre qu'on écrit. */
function estUneFraction(donne: Noeud, attendu: Noeud): boolean {
  const d = sansSigne(donne);
  const a = sansSigne(attendu);
  if (d.t !== "op" || d.op !== "/" || contientDivision(d.a) || contientDivision(d.b)) return false;
  return !(a.t === "op" && a.op === "/" && estEntierEcrit(a.a)) || estEntierEcrit(d.a);
}

const ILLISIBLE = "Je n’arrive pas à lire cette réponse. Utilise le clavier de maths.";

/** Plusieurs solutions, dans n'importe quel ordre : « -2 ; 5 », « x = -2 ou x = 5 ». */
function corrigerEnsemble(attendu: string[], saisie: string): Verdict {
  const morceaux = saisie
    .replace(/^\s*S\s*=/i, "")
    .replace(/[{}]/g, "")
    .split(/;|ou|et/i)
    .filter((m) => m.trim());
  let donnes: Noeud[];
  try {
    donnes = morceaux.map((m) => analyser(depouiller(m)));
  } catch {
    return { juste: false, message: "Sépare les solutions par un point-virgule (;)." };
  }
  if (donnes.length !== attendu.length) {
    return { juste: false, message: "Donne toutes les solutions, séparées par un point-virgule (;)." };
  }
  const restants = attendu.map((a) => analyser(a));
  for (const donne of donnes) {
    const k = restants.findIndex((a) => equivalentes(donne, a));
    if (k < 0) return { juste: false };
    if (!estValeur(donne, Number.isInteger(evaluer(restants[k], {})))) {
      return { juste: false, message: "Termine le calcul." };
    }
    restants.splice(k, 1);
  }
  return { juste: true };
}

const INVERSE: Record<string, string> = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };

/** « x > 3 », « 3 < x », « x ≤ 2 ». */
function corrigerInequation(attendu: string, saisie: string): Verdict {
  const lire = (texte: string) => {
    const t = texte.replace(/≤|⩽|=</g, "<=").replace(/≥|⩾|=>/g, ">=").replace(/\s+/g, "");
    const m = /^([^<>=]+)(<=|>=|<|>)([^<>=]+)$/.exec(t);
    if (!m) return null;
    if (m[1] === "x") return { signe: m[2], valeur: m[3] };
    return m[3] === "x" ? { signe: INVERSE[m[2]], valeur: m[1] } : null;
  };
  const donne = lire(saisie);
  const voulu = lire(attendu);
  if (!donne) return { juste: false, message: "Réponds par une inéquation sur x, avec le signe <, >, ≤ ou ≥." };
  try {
    const valeur = analyser(donne.valeur);
    const bonne = analyser(voulu.valeur);
    if (donne.signe !== voulu.signe || !equivalentes(valeur, bonne)) return { juste: false };
    return estValeur(valeur, Number.isInteger(evaluer(bonne, {})))
      ? { juste: true }
      : { juste: false, message: "Termine le calcul." };
  } catch {
    return { juste: false, message: ILLISIBLE };
  }
}

/** Un produit tapé avec la lettre x (« a x a x a ») : le x du milieu est un signe « fois ». */
function produitAvecX(texte: string): string {
  const t = texte.trim();
  if (!/^[a-z0-9](\s*[x*]\s*[a-z0-9])+$/.test(t)) return texte;
  return t.replace(/\s*[x*]\s*(?=[a-z0-9])/g, "*").replace(/\s+/g, "");
}

function normaliserTexte(texte: string): string {
  const base = texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[×·⋅]/g, "*")
    .replace(/[’']/g, "'")
    .replace(/^\s*(l'|un |une |le |la |son |c'est )+/, "")
    .replace(/[.!\s]+$/, "");
  return produitAvecX(base).replace(/[\s.!]+/g, "");
}

// ---------------------------------------------------------------- correction

export function corrigerChamp(champ: Champ, saisie: string): Verdict {
  if (!saisie || !saisie.trim()) return { juste: false };

  if (champ.type === "texte") {
    const acceptes = Array.isArray(champ.attendu) ? champ.attendu : [champ.attendu];
    return { juste: acceptes.some((a) => normaliserTexte(a) === normaliserTexte(saisie)) };
  }

  if (champ.type === "ensemble") return corrigerEnsemble(champ.attendu as string[], saisie);
  if (champ.type === "inequation") return corrigerInequation(champ.attendu as string, saisie);

  let donne: Noeud;
  let texte = depouiller(saisie, champ.unite);
  // « 4,5 x 10^3 » tapé avec la lettre x
  if (champ.type === "scientifique") texte = texte.replace(/(\d)[xX](?=10)/g, "$1*");
  try {
    donne = analyser(texte);
  } catch {
    return { juste: false, message: ILLISIBLE };
  }

  if (champ.type === "parmi") {
    const liste = champ.attendu as string[];
    return { juste: variables(donne).size === 0 && liste.some((a) => proches(evaluer(donne, {}), Number(a))) };
  }

  const attendu = analyser(champ.attendu as string);
  if (!equivalentes(donne, attendu)) return { juste: false };

  switch (champ.type) {
    case "nombre":
      return estValeur(donne, Number.isInteger(evaluer(attendu, {})))
        ? { juste: true }
        : { juste: false, message: "Termine le calcul." };
    case "decimal":
      return /^-?\d+(\.\d+)?$/.test(texte)
        ? { juste: true }
        : { juste: false, message: "On demande l’écriture décimale (avec une virgule)." };
    case "irreductible":
      return estIrreductible(donne) ? { juste: true } : { juste: false, message: "Simplifie la fraction." };
    case "developpee":
      return estDeveloppee(donne)
        ? { juste: true }
        : { juste: false, message: variables(attendu).has("π") ? "Termine le calcul." : "Développe et réduis complètement." };
    case "scientifique":
      return estScientifique(donne)
        ? { juste: true }
        : { juste: false, message: "On demande l’écriture scientifique : a × 10ⁿ, avec a entre 1 et 10." };
    case "puissance": {
      const base = (attendu as { a: { v: number } }).a.v;
      return estPuissanceDe(donne, base)
        ? { juste: true }
        : { juste: false, message: `Écris la réponse comme une puissance de ${base}.` };
    }
    case "radical": {
      const m = sansSigne(attendu) as { b: { a: { v: number } } };
      const r = m.b.a.v;
      return estRadical(donne, r) ? { juste: true } : { juste: false, message: `Écris la réponse sous la forme a√${r}.` };
    }
    case "fraction":
      return estUneFraction(donne, attendu)
        ? { juste: true }
        : { juste: false, message: "Écris une seule fraction, simplifiée." };
    case "factorisee": {
      const forme = formeFactorisee(donne);
      if (forme === "ok") return { juste: true };
      return {
        juste: false,
        message: forme === "incomplete" ? "Tu peux encore factoriser." : "On demande un produit (forme factorisée).",
      };
    }
    default:
      return { juste: true };
  }
}

/** Corrige une question à plusieurs champs : juste seulement si tous les champs le sont. */
export function corrigerQuestion(champs: Champ[], saisies: string[]): { juste: boolean; champs: Verdict[] } {
  const verdicts = champs.map((c, i) => corrigerChamp(c, saisies[i] ?? ""));
  return { juste: verdicts.every((v) => v.juste), champs: verdicts };
}
