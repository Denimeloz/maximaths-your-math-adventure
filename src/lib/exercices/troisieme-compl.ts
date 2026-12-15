// 3ème : arithmétique, calculs, calcul littéral, trigonométrie, grandeurs, transformations, algorithmique.
import { affine, arrondi, dec, entre, frac, melanger, nb, parmi, pgcd, polynome, questionNombre, questionPaire, signe, vrai, type Hasard, type Question, type Pt } from "./commun.ts";
import { arrondiNet, choixFormules, monterChapitre, nonNul, ouiNon } from "./outils.ts";
import { dessinRectangle, NOMS_TRIANGLES } from "./troisieme.ts";
import { fractions, puissances, scientifique } from "./seconde-nombres.ts";

// ================================================================ Arithmétique

function divisible(h: Hasard): Question {
  const d = parmi(h, [2, 3, 4, 5, 9]);
  const oui = vrai(h);
  let n = d * entre(h, 30, 400);
  if (!oui) n += entre(h, 1, d - 1);
  const somme = String(n).split("").reduce((s, c) => s + Number(c), 0);
  const raison: Record<number, string> = {
    2: `Son chiffre des unités est ${n % 10}.`,
    3: `La somme de ses chiffres vaut ${somme}.`,
    4: `Le nombre formé par ses deux derniers chiffres est ${n % 100}.`,
    5: `Son chiffre des unités est ${n % 10}.`,
    9: `La somme de ses chiffres vaut ${somme}.`,
  };
  return ouiNon(h, {
    type: "ar3-divisible",
    enonce: `Le nombre $${n}$ est-il divisible par $${d}$ ?`,
    oui,
    indice: "Utilise un critère de divisibilité, ou effectue la division : le reste doit être nul.",
    explication: `${raison[d]} ${n} ${oui ? "est" : "n’est pas"} divisible par ${d}.`,
  });
}

const estPremier = (n: number) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((d) => n % d !== 0);
const PREMIERS = Array.from({ length: 90 }, (_, i) => i + 11).filter(estPremier);
const PIEGES = [15, 21, 27, 33, 35, 39, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95, 99];

function premier(h: Hasard): Question {
  const bon = parmi(h, PREMIERS);
  const fausses = melanger(h, PIEGES).slice(0, 3);
  return choixFormules(h, {
    type: "ar3-premier",
    enonce: "Lequel de ces nombres est un nombre premier ?",
    bonne: String(bon),
    fausses: fausses.map(String),
    indice: "Un nombre premier n’a que deux diviseurs : 1 et lui-même. Teste 2, 3, 5 et 7.",
    explication: `${bon} est premier. Les autres se décomposent : ${fausses.map((n) => `${n} = ${[3, 5, 7].find((d) => n % d === 0)} × ${n / [3, 5, 7].find((d) => n % d === 0)!}`).join(", ")}.`,
  });
}

function decomposition(h: Hasard): Question {
  const a = entre(h, 1, 4);
  const b = entre(h, 1, 3);
  const c = entre(h, 0, 1);
  const n = 2 ** a * 3 ** b * 5 ** c;
  return questionPaire({
    type: "ar3-decomposition",
    enonce: `On décompose : $${n}=2^{a}\\times 3^{b}${c ? "\\times 5" : ""}$. Donne $a$ et $b$.`,
    a,
    b,
    champs: ["a", "b"],
    indice: "Divise par 2 autant de fois que possible, puis par 3.",
    explication: `$${n}=2^{${a}}\\times 3^{${b}}${c ? "\\times 5" : ""}$.`,
  });
}

function irreductible(h: Hasard): Question {
  const num = entre(h, 2, 13);
  let den = entre(h, 3, 17);
  while (pgcd(num, den) !== 1 || den === num) den++;
  const k = parmi(h, [4, 6, 9, 12, 14, 15, 18, 21]);
  return questionPaire({
    type: "ar3-irreductible",
    enonce: `Écris $\\dfrac{${num * k}}{${den * k}}$ sous forme irréductible. Donne le numérateur et le dénominateur.`,
    a: num,
    b: den,
    champs: ["numérateur", "dénominateur"],
    indice: "Divise le numérateur et le dénominateur par leur plus grand diviseur commun (ou simplifie en plusieurs fois).",
    explication: `On divise par ${k} : $\\dfrac{${num}}{${den}}$.`,
  });
}

function partage(h: Hasard): Question {
  const lots = parmi(h, [6, 7, 8, 9, 12, 14, 15, 16, 18, 21, 24]);
  const x = entre(h, 2, 7);
  let y = entre(h, 3, 11);
  while (pgcd(x, y) !== 1 || y === x) y++;
  const [objets, groupe] = parmi(h, [["roses et {} tulipes", "bouquets"], ["stylos et {} cahiers", "lots"], ["beignets et {} jus", "plateaux"], ["billes rouges et {} billes bleues", "sachets"]] as const);
  return questionNombre({
    type: "ar3-partage",
    enonce: `On dispose de ${lots * x} ${objets.replace("{}", String(lots * y))}. On veut faire le plus grand nombre possible de ${groupe} identiques en utilisant tout. Combien de ${groupe} peut-on faire ?`,
    v: lots,
    indice: "Le nombre de groupes doit diviser les deux quantités : cherche leur plus grand diviseur commun.",
    explication: `Le plus grand diviseur commun de ${lots * x} et ${lots * y} est ${lots} : ${lots} ${groupe}, avec ${x} et ${y} objets dans chacun.`,
  });
}

export const arithmetique3 = monterChapitre("3eme", "arithmetique-3e", "Arithmétique", "Diviseurs, nombres premiers, décomposition et fractions irréductibles.", [
  ["divisible", "Critères de divisibilité", "Divisible par 2, 3, 4, 5 ou 9 ?", divisible],
  ["premier", "Nombres premiers", "Repérer le nombre premier", premier],
  ["decomposition", "Décomposition", "Écrire en facteurs premiers", decomposition],
  ["irreductible", "Fraction irréductible", "Simplifier une fraction au maximum", irreductible],
  ["partage", "Problème de partage", "Faire des lots identiques", partage],
]);

// ================================================================ Calculs numériques

function priorites(h: Hasard): Question {
  const a = entre(h, -9, 12);
  const b = nonNul(h, -6, 8);
  const c = nonNul(h, -6, 8);
  const forme = entre(h, 0, 2);
  const p = (v: number) => (v < 0 ? `(${nb(v)})` : String(v));
  const ecrit = [`${nb(a)}+${p(b)}\\times ${p(c)}`, `(${nb(a)}+${p(b)})\\times ${p(c)}`, `${p(b)}\\times ${p(c)}-${p(a)}`][forme];
  const v = [a + b * c, (a + b) * c, b * c - a][forme];
  return questionNombre({
    type: "cn3-priorites",
    enonce: `Calcule $${ecrit}$.`,
    v,
    indice: "Les parenthèses d’abord, puis les multiplications, enfin les additions et soustractions.",
    explication: `$${ecrit}=${nb(v)}$.`,
  });
}

function encadrerRacine(h: Hasard): Question {
  let n = entre(h, 5, 180);
  while (Number.isInteger(Math.sqrt(n))) n++;
  const a = Math.floor(Math.sqrt(n));
  return questionPaire({
    type: "cn3-racine",
    enonce: `Encadre $\\sqrt{${n}}$ entre deux entiers consécutifs.`,
    a,
    b: a + 1,
    champs: ["entier avant", "entier après"],
    indice: "Trouve les deux carrés parfaits qui entourent ce nombre.",
    explication: `$${a * a}<${n}<${(a + 1) ** 2}$, donc $${a}<\\sqrt{${n}}<${a + 1}$.`,
  });
}

export const calculs3 = monterChapitre("3eme", "calculs-3e", "Calculs : fractions, puissances, racines", "Priorités, fractions, puissances, notation scientifique, racines carrées.", [
  ["priorites", "Priorités", "Calculer avec des nombres relatifs", priorites],
  ["fractions", "Fractions", "Additionner, soustraire, multiplier", fractions],
  ["puissances", "Puissances", "Trouver l’exposant", puissances],
  ["scientifique", "Notation scientifique", "Écrire a × 10ⁿ", scientifique],
  ["racine", "Racines carrées", "Encadrer entre deux entiers", encadrerRacine],
]);

// ================================================================ Calcul littéral

function evaluer(h: Hasard): Question {
  const a = nonNul(h, -4, 5);
  const b = nonNul(h, -6, 6);
  const c = entre(h, -8, 8);
  const x = nonNul(h, -4, 5);
  return questionNombre({
    type: "cl3-evaluer",
    enonce: `Calcule $${polynome([a, b, c])}$ pour $x=${nb(x)}$.`,
    v: a * x * x + b * x + c,
    indice: "Remplace chaque x par le nombre, entre parenthèses, puis respecte les priorités.",
    explication: `On obtient ${a * x * x + b * x + c} (attention : x² se calcule avant de multiplier).`,
  });
}

function distribuer(h: Hasard): Question {
  const k = nonNul(h, -7, 8);
  const a = entre(h, 2, 7);
  const b = nonNul(h, -9, 9);
  return questionPaire({
    type: "cl3-distribuer",
    enonce: `Développe $${nb(k)}(${affine(a, b)})$. Tu obtiens $px+q$ : donne $p$ et $q$.`,
    a: k * a,
    b: k * b,
    champs: ["p", "q"],
    indice: "Multiplie chacun des deux termes de la parenthèse par le nombre placé devant.",
    explication: `On obtient $${affine(k * a, k * b)}$.`,
  });
}

function doubleDistributivite(h: Hasard): Question {
  const b = nonNul(h, -8, 8);
  const d = nonNul(h, -8, 8);
  return questionPaire({
    type: "cl3-double",
    enonce: `Développe $(${affine(1, b)})(${affine(1, d)})$. Tu obtiens $x^2+px+q$ : donne $p$ et $q$.`,
    a: b + d,
    b: b * d,
    champs: ["p", "q"],
    indice: "Quatre produits à écrire, puis on regroupe les termes en x.",
    explication: `On obtient $${polynome([1, b + d, b * d])}$.`,
  });
}

function factoriser3(h: Hasard): Question {
  const a = entre(h, 2, 9);
  const k = entre(h, 2, 6);
  const forme = entre(h, 0, 2);
  const ecrit = [polynome([1, 0, -a * a]), `${k}x+${k * a}`, polynome([1, -a, 0])][forme];
  const bonne = [`(x-${a})(x+${a})`, `${k}(x+${a})`, `x(x-${a})`][forme];
  const fausses = [[`(x-${a})^2`, `(x+${a})^2`, `x(x-${a * a})`], [`${k}(x+${k * a})`, `x(${k}+${a})`, `${k + a}x`], [`x(x+${a})`, `(x-${a})^2`, `x(1-${a})`]][forme];
  return choixFormules(h, {
    type: "cl3-factoriser",
    enonce: `Quelle est la forme factorisée de $${ecrit}$ ?`,
    bonne,
    fausses,
    indice: "Cherche un facteur commun ; sinon pense à a² − b² = (a − b)(a + b).",
    explication: `$${ecrit}=${bonne}$.`,
  });
}

function programmeCalcul(h: Hasard): Question {
  const a = entre(h, 2, 9);
  const k = entre(h, 2, 6);
  const c = entre(h, 1, 12);
  const x = nonNul(h, -6, 12);
  const resultat = (x + a) * k - c;
  const inverse = vrai(h);
  const texte = `choisir un nombre, lui ajouter ${a}, multiplier le résultat par ${k}, puis soustraire ${c}`;
  return questionNombre({
    type: "cl3-programme",
    enonce: inverse
      ? `Programme de calcul : ${texte}. On obtient $${nb(resultat)}$. Quel nombre a-t-on choisi ?`
      : `Programme de calcul : ${texte}. Quel est le résultat si on choisit $${nb(x)}$ ?`,
    v: inverse ? x : resultat,
    indice: inverse ? "Remonte le programme à l’envers, avec les opérations contraires." : "Fais les étapes dans l’ordre, une par une.",
    explication: inverse ? `On remonte : (${resultat} + ${c}) ÷ ${k} − ${a} = ${x}.` : `(${x} + ${a}) × ${k} − ${c} = ${resultat}.`,
  });
}

export const litteral3 = monterChapitre("3eme", "calcul-litteral-3e", "Calcul littéral", "Développer, factoriser, programmes de calcul.", [
  ["evaluer", "Remplacer x", "Calculer une expression", evaluer],
  ["distribuer", "Développer", "Distribuer un facteur", distribuer],
  ["double", "Double distributivité", "Développer un produit de deux parenthèses", doubleDistributivite],
  ["factoriser", "Factoriser", "Facteur commun et a² − b²", factoriser3],
  ["programme", "Programmes de calcul", "Dans les deux sens", programmeCalcul],
]);

// ================================================================ Trigonométrie

const rad = (d: number) => (d * Math.PI) / 180;

/** Un côté et un angle aigu donnés : on cherche un autre côté. Le triangle est rectangle au premier sommet. */
function trigoCote(h: Hasard): Question {
  const [A, B, C] = parmi(h, NOMS_TRIANGLES);
  const cas = entre(h, 0, 3);
  let angle = 0;
  let l = 0;
  let v = 0;
  do {
    angle = entre(h, 22, 68);
    l = entre(h, 4, 15);
    v = [l * Math.cos(rad(angle)), l * Math.sin(rad(angle)), l * Math.tan(rad(angle)), l / Math.cos(rad(angle))][cas];
  } while (!arrondiNet(v, 1));
  const AB = `${A}${B}`;
  const AC = `${A}${C}`;
  const BC = `${B}${C}`;
  const [connu, cherche, formule] = [
    [BC, AB, `${AB}=${BC}\\times\\cos(${angle}^\\circ)`],
    [BC, AC, `${AC}=${BC}\\times\\sin(${angle}^\\circ)`],
    [AB, AC, `${AC}=${AB}\\times\\tan(${angle}^\\circ)`],
    [AB, BC, `${BC}=\\dfrac{${AB}}{\\cos(${angle}^\\circ)}`],
  ][cas];
  const base = 10;
  const haut = base * Math.tan(rad(angle));
  const label = (nom: string) => (nom === connu ? `${l} cm` : nom === cherche ? "?" : undefined);
  return questionNombre({
    type: "tr-cote",
    enonce: `Le triangle $${A}${B}${C}$ est rectangle en $${A}$, avec $\\widehat{${A}${B}${C}}=${angle}^\\circ$ et $${connu}=${l}$ cm. Calcule $${cherche}$, arrondi au dixième.`,
    v: arrondi(v, 1),
    unite: "cm",
    schema: dessinRectangle([A, B, C], base, haut, { ab: label(AB), ac: label(AC), bc: label(BC) }),
    consigne: "Réponds en cm, arrondi au dixième (calculatrice en degrés).",
    indice: `Repère, par rapport à l’angle en ${B}, le côté connu et le côté cherché (adjacent, opposé ou hypoténuse), puis choisis cos, sin ou tan.`,
    explication: `$${formule}\\approx${dec(arrondi(v, 1))}$ cm.`,
  });
}

function trigoAngle(h: Hasard): Question {
  const [A, B, C] = parmi(h, NOMS_TRIANGLES);
  const cas = entre(h, 0, 2);
  let l = 0;
  let L = 0;
  let v = 0;
  do {
    l = entre(h, 3, 12);
    L = l + entre(h, 1, 6);
    v = [Math.acos(l / L), Math.asin(l / L), Math.atan(l / L)][cas] * (180 / Math.PI);
  } while (!arrondiNet(v, 0));
  const AB = `${A}${B}`;
  const AC = `${A}${C}`;
  const BC = `${B}${C}`;
  const [n1, n2, fonction] = [[AB, BC, "\\cos"], [AC, BC, "\\sin"], [AC, AB, "\\tan"]][cas];
  const label = (nom: string) => (nom === n1 ? `${l} cm` : nom === n2 ? `${L} cm` : undefined);
  return questionNombre({
    type: "tr-angle",
    enonce: `Le triangle $${A}${B}${C}$ est rectangle en $${A}$, avec $${n1}=${l}$ cm et $${n2}=${L}$ cm. Calcule la mesure de l’angle $\\widehat{${A}${B}${C}}$, arrondie au degré.`,
    v: Math.round(v),
    unite: "degrés",
    schema: dessinRectangle([A, B, C], 10, [10 * Math.tan(rad(v))][0], { ab: label(AB), ac: label(AC), bc: label(BC) }),
    consigne: "Réponds en degrés, arrondi à l’unité.",
    indice: "Choisis le rapport qui utilise les deux longueurs connues, puis la touche inverse de la calculatrice.",
    explication: `$${fonction}(\\widehat{${A}${B}${C}})=\\dfrac{${n1}}{${n2}}=\\dfrac{${l}}{${L}}$, donc l’angle vaut environ ${Math.round(v)}°.`,
  });
}

function trigoFormule(h: Hasard): Question {
  const [A, B, C] = parmi(h, NOMS_TRIANGLES);
  const enB = vrai(h);
  const S = enB ? B : C;
  const adj = enB ? `${A}${B}` : `${A}${C}`;
  const opp = enB ? `${A}${C}` : `${A}${B}`;
  const hyp = `${B}${C}`;
  const f = parmi(h, ["cos", "sin", "tan"] as const);
  const q = (a: string, b: string) => `\\dfrac{${a}}{${b}}`;
  const bonne = f === "cos" ? q(adj, hyp) : f === "sin" ? q(opp, hyp) : q(opp, adj);
  return choixFormules(h, {
    type: "tr-formule",
    enonce: `Le triangle $${A}${B}${C}$ est rectangle en $${A}$. À quoi est égal $\\${f}(\\widehat{${S}})$ ?`,
    bonne,
    fausses: [q(adj, hyp), q(opp, hyp), q(opp, adj), q(adj, opp), q(hyp, adj)],
    indice: "Cos : adjacent sur hypoténuse. Sin : opposé sur hypoténuse. Tan : opposé sur adjacent.",
    explication: `Par rapport à l’angle en ${S}, le côté adjacent est ${adj} et le côté opposé ${opp} : $\\${f}(\\widehat{${S}})=${bonne}$.`,
  });
}

export const trigonometrie = monterChapitre("3eme", "trigonometrie-3e", "Trigonométrie", "Cosinus, sinus et tangente dans le triangle rectangle.", [
  ["formule", "La bonne formule", "Choisir cos, sin ou tan", trigoFormule],
  ["cote", "Calculer un côté", "Avec un angle et une longueur", trigoCote],
  ["angle", "Calculer un angle", "Avec deux longueurs", trigoAngle],
]);

// ================================================================ Grandeurs, aires et volumes

function aire(h: Hasard): Question {
  const a = entre(h, 3, 14);
  const b = entre(h, 3, 12);
  const forme = entre(h, 0, 3);
  let r = entre(h, 2, 9);
  while (!arrondiNet(Math.PI * r * r, 0)) r++;
  const enonce = [
    `Quelle est l’aire d’un rectangle de longueur $${a + b}$ cm et de largeur $${b}$ cm ?`,
    `Quelle est l’aire d’un triangle de base $${2 * a}$ cm et de hauteur $${b}$ cm ?`,
    `Un parallélogramme a une base de $${a}$ cm et une hauteur de $${b}$ cm. Quelle est son aire ?`,
    `Quelle est l’aire d’un disque de rayon $${r}$ cm, arrondie au cm² ?`,
  ][forme];
  const v = [(a + b) * b, a * b, a * b, Math.round(Math.PI * r * r)][forme];
  return questionNombre({
    type: "gr-aire",
    enonce,
    v,
    unite: "cm²",
    indice: ["Longueur × largeur.", "(base × hauteur) ÷ 2.", "base × hauteur.", "π × rayon × rayon."][forme],
    explication: `L’aire vaut ${v} cm².`,
  });
}

function volume(h: Hasard): Question {
  const forme = entre(h, 0, 4);
  let r = 0;
  let k = 0;
  let v = 0;
  do {
    r = entre(h, 2, 8);
    k = entre(h, 3, 12);
    v = [r * (r + 2) * k, Math.PI * r * r * k, (Math.PI * r * r * k) / 3, (4 / 3) * Math.PI * r ** 3, (r * r * k) / 3][forme];
  } while (!arrondiNet(v, 0));
  const enonce = [
    `Volume d’un pavé droit de dimensions $${r}$ cm, $${r + 2}$ cm et $${k}$ cm ?`,
    `Volume d’un cylindre de rayon $${r}$ cm et de hauteur $${k}$ cm, arrondi au cm³ ?`,
    `Volume d’un cône de rayon $${r}$ cm et de hauteur $${k}$ cm, arrondi au cm³ ?`,
    `Volume d’une boule de rayon $${r}$ cm, arrondi au cm³ ?`,
    `Volume d’une pyramide de base carrée de côté $${r}$ cm et de hauteur $${k}$ cm, arrondi au cm³ ?`,
  ][forme];
  return questionNombre({
    type: "gr-volume",
    enonce,
    v: Math.round(v),
    unite: "cm³",
    indice: ["Longueur × largeur × hauteur.", "π × r² × hauteur.", "(π × r² × hauteur) ÷ 3.", "4 × π × r³ ÷ 3.", "(aire de la base × hauteur) ÷ 3."][forme],
    explication: `Le volume vaut environ ${Math.round(v)} cm³.`,
  });
}

function conversions(h: Hasard): Question {
  const n = entre(h, 2, 60);
  const forme = entre(h, 0, 4);
  const cas: [string, number, string, string][] = [
    [`Convertis $${dec(n / 10)}$ m³ en litres.`, n * 100, "L", "1 m³ = 1 000 L."],
    [`Convertis $${n * 250}$ cm³ en litres.`, (n * 250) / 1000, "L", "1 L = 1 000 cm³."],
    [`Convertis $${n * 9}$ km/h en m/s.`, n * 2.5, "m/s", "On divise les km/h par 3,6."],
    [`Convertis $${n}$ m/s en km/h.`, n * 3.6, "km/h", "On multiplie les m/s par 3,6."],
    [`Convertis $${dec(n / 4)}$ h en minutes.`, n * 15, "min", "1 h = 60 min : on multiplie par 60."],
  ];
  const [enonce, v, unite, indice] = cas[forme];
  return questionNombre({ type: "gr-conversion", enonce, v: arrondi(v, 3), unite, indice, explication: `${indice} On trouve ${dec(arrondi(v, 3))} ${unite}.` });
}

function agrandissement(h: Hasard): Question {
  const k = parmi(h, [2, 3, 4, 5]);
  const v = entre(h, 3, 20);
  const forme = entre(h, 0, 2);
  const [quoi, unite] = [["une longueur", "cm"], ["une aire", "cm²"], ["un volume", "cm³"]][forme];
  const exp = forme + 1;
  return questionNombre({
    type: "gr-agrandissement",
    enonce: `On agrandit une figure avec le rapport $${k}$. Que devient ${quoi} de $${v}$ ${unite} ?`,
    v: v * k ** exp,
    unite,
    indice: "Les longueurs sont multipliées par k, les aires par k², les volumes par k³.",
    explication: `$${v}\\times ${k}${exp > 1 ? `^{${exp}}` : ""}=${v * k ** exp}$ ${unite}.`,
  });
}

function vitesse(h: Hasard): Question {
  let v = 0;
  let minutes = 0;
  do {
    v = parmi(h, [12, 18, 30, 45, 60, 72, 80, 90]);
    minutes = parmi(h, [20, 30, 40, 50, 90, 100, 150]);
  } while ((v * minutes) % 6 !== 0); // la distance a au plus une décimale
  const d = (v * minutes) / 60;
  const cherche = entre(h, 0, 2);
  if (cherche === 0) return questionNombre({ type: "gr-vitesse", enonce: `Un véhicule roule à $${v}$ km/h pendant $${minutes}$ minutes. Quelle distance parcourt-il ?`, v: d, unite: "km", indice: "Écris la durée en heures, puis distance = vitesse × temps.", explication: `$${v}\\times\\dfrac{${minutes}}{60}=${dec(d)}$ km.` });
  if (cherche === 1) return questionNombre({ type: "gr-vitesse", enonce: `On parcourt $${dec(d)}$ km en $${minutes}$ minutes. Quelle est la vitesse moyenne en km/h ?`, v, unite: "km/h", indice: "Vitesse = distance ÷ durée en heures.", explication: `$${dec(d)}\\div\\dfrac{${minutes}}{60}=${v}$ km/h.` });
  return questionNombre({ type: "gr-vitesse", enonce: `À $${v}$ km/h, combien de minutes faut-il pour parcourir $${dec(d)}$ km ?`, v: minutes, unite: "min", indice: "Durée en heures = distance ÷ vitesse, puis multiplie par 60.", explication: `$${dec(d)}\\div ${v}\\times 60=${minutes}$ min.` });
}

export const grandeurs = monterChapitre("3eme", "grandeurs-3e", "Grandeurs, aires et volumes", "Aires, volumes, conversions, vitesses, agrandissements.", [
  ["aire", "Aires", "Rectangle, triangle, parallélogramme, disque", aire],
  ["volume", "Volumes", "Pavé, cylindre, cône, boule, pyramide", volume],
  ["conversion", "Conversions", "Volumes, vitesses, durées", conversions],
  ["agrandissement", "Agrandissement", "Effet sur longueurs, aires, volumes", agrandissement],
  ["vitesse", "Vitesse moyenne", "Distance, durée, vitesse", vitesse],
]);

// ================================================================ Transformations

function placer(p: { type: string; enonce: string; points: { nom: string; x: number; y: number }[]; depart: Pt; image: Pt; nom: string; indice: string; explication: string }): Question {
  return {
    type: p.type,
    enonce: p.enonce,
    consigne: "Clique sur le nœud du quadrillage voulu (ou écris les coordonnées), puis teste.",
    figure: { xmin: -6, xmax: 6, ymin: -5, ymax: 5, repere: true, points: p.points, vecteurs: [], clic: { depart: p.depart, nom: p.nom } },
    champs: ["abscisse", "ordonnée"],
    reponse: { genre: "point", x: p.image.x, y: p.image.y },
    indice: p.indice,
    explication: p.explication,
  };
}

const coord = (p: Pt) => `(${nb(p.x)}\\,;${nb(p.y)})`;
const dansLaGrille = (p: Pt) => Math.abs(p.x) <= 6 && Math.abs(p.y) <= 5;
const pointM = (h: Hasard, mx = 5, my = 4): Pt => ({ x: nonNul(h, -mx, mx), y: nonNul(h, -my, my) });

function symetrieAxiale(h: Hasard): Question {
  const M = pointM(h);
  const axeX = vrai(h);
  const image = axeX ? { x: M.x, y: -M.y } : { x: -M.x, y: M.y };
  const axe = axeX ? "des abscisses" : "des ordonnées";
  return placer({
    type: "tf-axiale",
    enonce: `Place le point $M'$, symétrique de $M${coord(M)}$ par rapport à l’axe ${axe}.`,
    points: [{ nom: "M", ...M }],
    depart: M,
    image,
    nom: "M'",
    indice: "L’axe est la médiatrice du segment [MM′] : même distance de l’autre côté, perpendiculairement.",
    explication: `$M'${coord(image)}$.`,
  });
}

function symetrieCentrale(h: Hasard): Question {
  for (;;) {
    const I = { x: entre(h, -2, 2), y: entre(h, -2, 2) };
    const M = pointM(h);
    const image = { x: 2 * I.x - M.x, y: 2 * I.y - M.y };
    if (!dansLaGrille(image) || (M.x === I.x && M.y === I.y)) continue;
    return placer({
      type: "tf-centrale",
      enonce: `Place le point $M'$, symétrique de $M${coord(M)}$ par rapport au point $I${coord(I)}$.`,
      points: [{ nom: "M", ...M }, { nom: "I", ...I }],
      depart: M,
      image,
      nom: "M'",
      indice: "I doit être le milieu de [MM′] : refais à partir de I le même déplacement que de M à I.",
      explication: `$M'${coord(image)}$.`,
    });
  }
}

function translation(h: Hasard): Question {
  for (;;) {
    const A = { x: entre(h, -5, 2), y: entre(h, -4, 2) };
    const d = { x: nonNul(h, -4, 4), y: nonNul(h, -3, 3) };
    const B = { x: A.x + d.x, y: A.y + d.y };
    const M = pointM(h);
    const image = { x: M.x + d.x, y: M.y + d.y };
    const pris = [A, B].some((p) => (p.x === M.x && p.y === M.y) || (p.x === image.x && p.y === image.y));
    if (!dansLaGrille(B) || !dansLaGrille(image) || pris) continue;
    return placer({
      type: "tf-translation",
      enonce: `Place le point $M'$, image de $M${coord(M)}$ par la translation qui transforme $A${coord(A)}$ en $B${coord(B)}$.`,
      points: [{ nom: "A", ...A }, { nom: "B", ...B }, { nom: "M", ...M }],
      depart: M,
      image,
      nom: "M'",
      indice: "Lis le déplacement de A vers B (carreaux horizontaux puis verticaux) et applique-le à M.",
      explication: `Le déplacement est de ${d.x} horizontalement et ${d.y} verticalement : $M'${coord(image)}$.`,
    });
  }
}

function rotation(h: Hasard): Question {
  const M = pointM(h, 4, 4);
  const sens = entre(h, 0, 2);
  const image = [{ x: -M.y, y: M.x }, { x: M.y, y: -M.x }, { x: -M.x, y: -M.y }][sens];
  const quoi = ["de $90^\\circ$ dans le sens inverse des aiguilles d’une montre", "de $90^\\circ$ dans le sens des aiguilles d’une montre", "de $180^\\circ$"][sens];
  return placer({
    type: "tf-rotation",
    enonce: `Place le point $M'$, image de $M${coord(M)}$ par la rotation de centre $O$ ${quoi}.`,
    points: [{ nom: "O", x: 0, y: 0 }, { nom: "M", ...M }],
    depart: M,
    image,
    nom: "M'",
    indice: "M′ est à la même distance de O que M ; fais tourner le segment [OM] de l’angle demandé.",
    explication: `$M'${coord(image)}$.`,
  });
}

function homothetie(h: Hasard): Question {
  const k = parmi(h, [2, 3, -1, -2]);
  const m = Math.abs(k);
  const M = { x: nonNul(h, -Math.floor(6 / m), Math.floor(6 / m)), y: nonNul(h, -Math.floor(5 / m), Math.floor(5 / m)) };
  const image = { x: k * M.x, y: k * M.y };
  return placer({
    type: "tf-homothetie",
    enonce: `Place le point $M'$, image de $M${coord(M)}$ par l’homothétie de centre $O$ et de rapport $${nb(k)}$.`,
    points: [{ nom: "O", x: 0, y: 0 }, { nom: "M", ...M }],
    depart: { x: 0, y: 0 },
    image,
    nom: "M'",
    indice: "O, M et M′ sont alignés ; la distance OM est multipliée par le rapport (sans son signe). Un rapport négatif passe de l’autre côté de O.",
    explication: `$M'${coord(image)}$.`,
  });
}

export const transformations = monterChapitre("3eme", "transformations-3e", "Transformations", "Symétries, translation, rotation, homothétie : place l’image.", [
  ["axiale", "Symétrie axiale", "Symétrique par rapport à un axe", symetrieAxiale],
  ["centrale", "Symétrie centrale", "Symétrique par rapport à un point", symetrieCentrale],
  ["translation", "Translation", "Glisser un point", translation],
  ["rotation", "Rotation", "Tourner autour de O", rotation],
  ["homothetie", "Homothétie", "Agrandir, réduire, retourner", homothetie],
]);

// ================================================================ Algorithmique (Scratch)

const bloc = (type: string, enonce: string, code: string, v: number, indice: string, explication: string, consigne?: string): Question => ({
  ...questionNombre({ type, enonce, v, indice, explication, consigne }),
  code,
});

function scratchNombre(h: Hasard): Question {
  const a = entre(h, 2, 9);
  const k = entre(h, 2, 6);
  const c = entre(h, 1, 10);
  const x = nonNul(h, -5, 12);
  const v = (x + a) * k - c;
  return bloc(
    "al3-programme",
    `On répond $${nb(x)}$ à la question. Que dit le lutin à la fin ?`,
    `quand le drapeau vert est cliqué\ndemander « Choisis un nombre » et attendre\nmettre x à (réponse + ${a})\nmettre y à (x * ${k})\ndire (y - ${c})`,
    v,
    "Calcule x, puis y, puis ce que dit le lutin.",
    `x = ${x + a}, y = ${(x + a) * k}, le lutin dit ${v}.`,
  );
}

function scratchBoucle(h: Hasard): Question {
  const n = entre(h, 3, 9);
  const k = entre(h, 2, 9);
  const d = entre(h, 1, 20);
  return bloc(
    "al3-boucle",
    "Que vaut la variable s à la fin de ce script ?",
    `quand le drapeau vert est cliqué\nmettre s à ${d}\nrépéter ${n} fois\n    ajouter ${k} à s`,
    d + n * k,
    "La boucle ajoute la même valeur à chaque tour.",
    `${d} + ${n} × ${k} = ${d + n * k}.`,
  );
}

const POLYGONES: [number, string][] = [[3, "un triangle équilatéral"], [4, "un carré"], [5, "un pentagone régulier"], [6, "un hexagone régulier"], [8, "un octogone régulier"], [9, "un polygone régulier à 9 côtés"], [10, "un décagone régulier"], [12, "un polygone régulier à 12 côtés"]];

function scratchAngle(h: Hasard): Question {
  const [n, nom] = parmi(h, POLYGONES);
  const cote = entre(h, 3, 12) * 10;
  return bloc(
    "al3-angle",
    `On veut que le lutin trace ${nom}. De combien de degrés doit-il tourner à chaque étape ?`,
    `stylo en position d’écriture\nrépéter ${n} fois\n    avancer de ${cote} pas\n    tourner de ? degrés`,
    360 / n,
    "Au bout de toutes les répétitions, le lutin doit avoir fait un tour complet.",
    `360 ÷ ${n} = ${360 / n}.`,
    "Réponds en degrés.",
  );
}

function scratchPerimetre(h: Hasard): Question {
  const n = parmi(h, [3, 4, 5, 6, 8]);
  const cote = entre(h, 2, 15) * 10;
  return bloc(
    "al3-perimetre",
    "Quelle longueur totale (en pas) le lutin parcourt-il ?",
    `stylo en position d’écriture\nrépéter ${n} fois\n    avancer de ${cote} pas\n    tourner de ${360 / n} degrés`,
    n * cote,
    "Chaque tour de boucle fait avancer une fois.",
    `${n} × ${cote} = ${n * cote} pas : le périmètre du polygone.`,
  );
}

function scratchPosition(h: Hasard): Question {
  const dx = entre(h, 1, 9) * 10;
  const dy = entre(h, 1, 9) * 10;
  const n = entre(h, 2, 5);
  const x0 = signe(h) * entre(h, 0, 10) * 10;
  const q = questionPaire({
    type: "al3-position",
    enonce: "Quelles sont les coordonnées du lutin à la fin ?",
    a: x0 + n * dx,
    b: n * dy,
    champs: ["x", "y"],
    indice: "Suis x et y séparément, tour après tour.",
    explication: `x = ${x0} + ${n} × ${dx} = ${x0 + n * dx} ; y = ${n} × ${dy} = ${n * dy}.`,
  });
  return { ...q, code: `aller à x: ${x0} y: 0\nrépéter ${n} fois\n    ajouter ${dx} à x\n    ajouter ${dy} à y` };
}

export const algorithmique = monterChapitre("3eme", "algorithmique-3e", "Algorithmique (Scratch)", "Lire un script : variables, boucles, figures.", [
  ["programme", "Script de calcul", "Suivre les variables", scratchNombre],
  ["boucle", "Boucle", "Répéter et ajouter", scratchBoucle],
  ["angle", "Tracer un polygone", "Trouver l’angle de rotation", scratchAngle],
  ["perimetre", "Longueur parcourue", "Compter les pas", scratchPerimetre],
  ["position", "Position du lutin", "Suivre x et y", scratchPosition],
]);
