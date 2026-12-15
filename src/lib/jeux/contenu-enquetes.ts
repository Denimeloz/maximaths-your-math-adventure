// Enquêtes : les problèmes de 6ème, 5ème, 4ème et terminale (réponses simples, au plus deux décimales).
import { entre, parmi, type Hasard } from "../exercices/commun.ts";
import type { Probleme } from "./enquetes.ts";

export type GenerateurProbleme = (h: Hasard) => Probleme;

/** Un nombre à la française (virgule) pour les énoncés en texte. */
const f = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
/** Un relatif avec le vrai signe moins, entre parenthèses s'il est négatif. */
const p = (x: number) => (x < 0 ? `(−${Math.abs(x)})` : String(x));
const arrondi2 = (x: number) => Math.round(x * 100) / 100;

export const sixieme: GenerateurProbleme[] = [
  (h) => {
    const a = entre(h, 12, 60), b = entre(h, 8, 40);
    return { enonce: `Un champ rectangulaire mesure ${a} m de long et ${b} m de large. Quelle est son aire, en m² ?`, reponse: a * b, indice: "L'aire d'un rectangle, c'est la longueur multipliée par la largeur.", explication: `$${a} \\times ${b} = ${a * b}$ m².` };
  },
  (h) => {
    const k = entre(h, 3, 9), q = entre(h, 4, 12);
    return { enonce: `${k * q} billes sont partagées équitablement entre ${k} enfants. Combien de billes reçoit chaque enfant ?`, reponse: q, indice: "Partager équitablement, c'est diviser.", explication: `$${k * q} \\div ${k} = ${q}$.` };
  },
  (h) => {
    const n = entre(h, 3, 8), prix = parmi(h, [1.5, 2, 2.5, 0.8, 1.2]);
    return { enonce: `Un cahier coûte ${f(prix)} €. Combien coûtent ${n} cahiers, en euros ?`, reponse: arrondi2(n * prix), indice: "Multiplie le prix d'un cahier par le nombre de cahiers.", explication: `$${n} \\times ${f(prix)} = ${f(n * prix)}$ €.` };
  },
  (h) => {
    const c = entre(h, 4, 30);
    return { enonce: `Un carré a un côté de ${c} cm. Quel est son périmètre, en cm ?`, reponse: 4 * c, indice: "Un carré a quatre côtés égaux.", explication: `$4 \\times ${c} = ${4 * c}$ cm.` };
  },
  (h) => {
    const h1 = entre(h, 1, 4), m1 = parmi(h, [10, 15, 20, 30, 40, 45]);
    return { enonce: `Un film dure ${h1} h ${m1} min. Quelle est sa durée en minutes ?`, reponse: 60 * h1 + m1, indice: "1 heure = 60 minutes.", explication: `$${h1} \\times 60 + ${m1} = ${60 * h1 + m1}$ minutes.` };
  },
  (h) => {
    const prix = entre(h, 21, 190) / 10;
    const donne = 20;
    return { enonce: `Tu paies un article de ${f(prix)} € avec un billet de ${donne} €. Combien d'euros la caissière te rend-elle ?`, reponse: arrondi2(donne - prix), indice: "On rend la différence entre ce qu'on donne et ce qu'on doit.", explication: `$${donne} - ${f(prix)} = ${f(donne - prix)}$ €.` };
  },
  (h) => {
    const [n, d] = parmi(h, [[3, 5], [1, 4], [3, 4], [2, 5], [1, 5]] as const), k = entre(h, 6, 30);
    return { enonce: `Léa lit ${n}/${d} d'un livre de ${k * d} pages. Combien de pages a-t-elle lues ?`, reponse: n * k, indice: `Pour prendre ${n}/${d} d'un nombre, divise par ${d} puis multiplie par ${n}.`, explication: `$${k * d} \\div ${d} \\times ${n} = ${n * k}$ pages.` };
  },
  (h) => {
    const a = entre(h, 2, 5), pr = parmi(h, [1.5, 2, 2.5, 3]), b = entre(h, 6, 12);
    return { enonce: `${a} stylos coûtent ${f(a * pr)} €. Combien coûtent ${b} stylos, en euros ?`, reponse: arrondi2(b * pr), indice: "Cherche d'abord le prix d'un stylo.", explication: `Un stylo coûte ${f(pr)} € donc ${b} stylos coûtent $${b} \\times ${f(pr)} = ${f(b * pr)}$ €.` };
  },
];

export const cinquieme: GenerateurProbleme[] = [
  (h) => {
    const t = entre(h, -9, -1), v = entre(h, 3, 12);
    return { enonce: `Il fait ${t} °C au lever du jour. La température monte de ${v} °C. Quelle est la nouvelle température, en °C ?`, reponse: t + v, indice: "Ajoute le nombre relatif à la température de départ.", explication: `$${p(t)} + ${v} = ${t + v}$ °C.` };
  },
  (h) => {
    const a = entre(h, 3, 9), b = entre(h, 1, 9), x = entre(h, -4, 6);
    return { enonce: `Calcule $${a}x + ${b}$ pour $x = ${p(x)}$.`, reponse: a * x + b, indice: "Remplace x par sa valeur, en gardant les parenthèses.", explication: `$${a} \\times ${p(x)} + ${b} = ${a * x + b}$.` };
  },
  (h) => {
    const a = entre(h, 30, 80), b = entre(h, 30, 80);
    return { enonce: `Dans un triangle ABC, l'angle A mesure ${a}° et l'angle B mesure ${b}°. Combien mesure l'angle C, en degrés ?`, reponse: 180 - a - b, indice: "La somme des angles d'un triangle vaut 180°.", explication: `$180 - ${a} - ${b} = ${180 - a - b}$°.` };
  },
  (h) => {
    const base = entre(h, 4, 20), hh = entre(h, 3, 12);
    return { enonce: `Un triangle a une base de ${2 * base} cm et une hauteur de ${hh} cm. Quelle est son aire, en cm² ?`, reponse: base * hh, indice: "Aire d'un triangle : base × hauteur ÷ 2.", explication: `$${2 * base} \\times ${hh} \\div 2 = ${base * hh}$ cm².` };
  },
  (h) => {
    const a = entre(h, 2, 12) * 3, b = entre(h, 2, 12) * 3, c = entre(h, 2, 12) * 3;
    return { enonce: `Trois notes : ${a}, ${b} et ${c}. Quelle est la moyenne ?`, reponse: (a + b + c) / 3, indice: "Additionne les notes puis divise par leur nombre.", explication: `$(${a} + ${b} + ${c}) \\div 3 = ${(a + b + c) / 3}$.` };
  },
  (h) => {
    const pu = parmi(h, [1.5, 2, 2.5, 3, 4.5]), a = entre(h, 2, 5), b = entre(h, 6, 12);
    return { enonce: `${a} baguettes coûtent ${f(a * pu)} €. Quel est le prix de ${b} baguettes, en euros ?`, reponse: arrondi2(b * pu), indice: "La proportionnalité : passe par le prix d'une baguette.", explication: `Une baguette : ${f(pu)} € donc ${b} baguettes : $${b} \\times ${f(pu)} = ${f(b * pu)}$ €.` };
  },
  (h) => {
    const [pc, n, d] = parmi(h, [[50, 1, 2], [25, 1, 4], [10, 1, 10], [20, 1, 5], [75, 3, 4]] as const), k = entre(h, 2, 12);
    return { enonce: `Dans un collège de ${k * 20 * d} élèves, ${pc} % sont demi-pensionnaires. Combien d'élèves cela représente-t-il ?`, reponse: (pc * k * 20 * d) / 100, indice: `${pc} % de quelque chose, c'est ${n}/${d} de ce quelque chose.`, explication: `$${k * 20 * d} \\times ${pc} \\div 100 = ${(pc * k * 20 * d) / 100}$.` };
  },
  (h) => {
    const a = entre(h, 4, 15), b = entre(h, 2, 6), c = entre(h, 2, 6);
    return { enonce: `Calcule $${a} + ${b} \\times ${c}$ en respectant les priorités.`, reponse: a + b * c, indice: "La multiplication se calcule avant l'addition.", explication: `$${b} \\times ${c} = ${b * c}$ puis $${a} + ${b * c} = ${a + b * c}$.` };
  },
];

const PIEDS: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]];

export const quatrieme: GenerateurProbleme[] = [
  (h) => {
    const [a, b, c] = parmi(h, PIEDS), k = entre(h, 1, 3);
    return { enonce: `Un triangle ABC est rectangle en A, avec AB = ${a * k} cm et AC = ${b * k} cm. Quelle est la longueur de l'hypoténuse BC, en cm ?`, reponse: c * k, indice: "Théorème de Pythagore : BC² = AB² + AC².", explication: `$BC^2 = ${a * k}^2 + ${b * k}^2 = ${(a * a + b * b) * k * k}$, donc $BC = ${c * k}$ cm.` };
  },
  (h) => {
    const a = entre(h, 2, 9), x = entre(h, -5, 9), b = entre(h, -12, 12);
    return { enonce: `Résous l'équation $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${a * x + b}$. Quelle est la valeur de $x$ ?`, reponse: x, indice: "Isole d'abord le terme en x, puis divise.", explication: `$${a}x = ${a * x}$ donc $x = ${x}$.` };
  },
  (h) => {
    const n = entre(h, 3, 9);
    return { enonce: `Calcule $2^{${n}}$.`, reponse: 2 ** n, indice: "Multiplie 2 par lui-même autant de fois que l'exposant.", explication: `$2^{${n}} = ${2 ** n}$.` };
  },
  (h) => {
    const v = entre(h, 3, 12) * 10, t = parmi(h, [2, 3, 4, 5]);
    return { enonce: `Un train parcourt ${v * t} km en ${t} heures à vitesse constante. Quelle est sa vitesse, en km/h ?`, reponse: v, indice: "Vitesse = distance ÷ durée.", explication: `$${v * t} \\div ${t} = ${v}$ km/h.` };
  },
  (h) => {
    const [pc, n, d] = parmi(h, [[50, 1, 2], [25, 1, 4], [20, 1, 5], [10, 1, 10], [75, 3, 4]] as const), k = entre(h, 2, 9);
    const prix = k * 20 * d;
    return { enonce: `Un article coûte ${prix} €. Son prix baisse de ${pc} %. Quel est le nouveau prix, en euros ?`, reponse: (prix * (100 - pc)) / 100, indice: `Multiplie par ${f((100 - pc) / 100)}.`, explication: `$${prix} \\times ${f((100 - pc) / 100)} = ${(prix * (100 - pc)) / 100}$ €. (${pc} % = ${n}/${d})` };
  },
  (h) => {
    const a = entre(h, 4, 12), b = entre(h, 3, 9), hh = entre(h, 2, 8);
    return { enonce: `Un prisme droit a pour base un rectangle de ${a} cm sur ${b} cm et pour hauteur ${hh} cm. Quel est son volume, en cm³ ?`, reponse: a * b * hh, indice: "Volume = aire de la base × hauteur.", explication: `$${a} \\times ${b} \\times ${hh} = ${a * b * hh}$ cm³.` };
  },
  (h) => {
    const total = parmi(h, [4, 5, 10, 20, 25]), r = entre(h, 1, total - 1);
    return { enonce: `Une urne contient ${total} boules, dont ${r} rouges. On tire une boule au hasard. Quelle est la probabilité qu'elle soit rouge ?`, reponse: arrondi2(r / total), indice: "Probabilité = nombre de cas favorables ÷ nombre de cas possibles.", explication: `$\\dfrac{${r}}{${total}} = ${f(r / total)}$.` };
  },
  (h) => {
    const k = entre(h, 3, 12);
    return { enonce: `Quel nombre positif a pour carré ${k * k} ?`, reponse: k, indice: "Cherche la racine carrée.", explication: `$\\sqrt{${k * k}} = ${k}$.` };
  },
  (h) => {
    const xs = Array.from({ length: 5 }, () => entre(h, 3, 30));
    const tri = [...xs].sort((a, b) => a - b);
    return { enonce: `Voici une série : ${xs.join(", ")}. Quelle est sa médiane ?`, reponse: tri[2], indice: "Range les valeurs dans l'ordre croissant et prends celle du milieu.", explication: `Dans l'ordre : ${tri.join(", ")}. La médiane est ${tri[2]}.` };
  },
];

const TRIPLES_3D: [number, number, number, number][] = [[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [1, 4, 8, 9], [4, 4, 7, 9]];

export const terminale: GenerateurProbleme[] = [
  (h) => {
    const a = entre(h, -5, 6), b = entre(h, -5, 6);
    return { enonce: `Calcule $\\ln\\left(\\mathrm{e}^{${a}} \\times \\mathrm{e}^{${b}}\\right)$.`, reponse: a + b, indice: "$\\ln(\\mathrm{e}^{k}) = k$ et $\\mathrm{e}^{a} \\times \\mathrm{e}^{b} = \\mathrm{e}^{a+b}$.", explication: `$\\ln\\left(\\mathrm{e}^{${a + b}}\\right) = ${a + b}$.` };
  },
  (h) => {
    const c = entre(h, 2, 5), k = entre(h, 1, 7);
    return { enonce: `Quelle est la limite, quand $n$ tend vers $+\\infty$, de $u_n = \\dfrac{${c * k}n + 3}{${c}n - 1}$ ?`, reponse: k, indice: "Divise le numérateur et le dénominateur par n.", explication: `La limite est le quotient des coefficients de $n$ : $\\dfrac{${c * k}}{${c}} = ${k}$.` };
  },
  (h) => {
    const a = entre(h, 2, 6), c = entre(h, -2, 3), b = entre(h, 1, 4) * parmi(h, [-1, 1]);
    return { enonce: `Soit $f(x) = (${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)})^2$. Calcule $f'(${c})$.`, reponse: 2 * a * (a * c + b), indice: "$(u^2)' = 2u'u$.", explication: `$f'(x) = 2 \\times ${a} \\times (${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)})$ donc $f'(${c}) = ${2 * a * (a * c + b)}$.` };
  },
  (h) => {
    const b = entre(h, 2, 7), k = entre(h, 1, 6);
    return { enonce: `Calcule $\\displaystyle\\int_{0}^{${b}} ${k} \\, \\mathrm{d}x$.`, reponse: k * b, indice: "Une primitive de la constante $k$ est $kx$.", explication: `$[${k}x]_0^{${b}} = ${k * b}$.` };
  },
  (h) => {
    const n = entre(h, 4, 9);
    return { enonce: `Dans une classe de ${n} élèves, on choisit un binôme (deux élèves, sans ordre). Combien de binômes sont possibles ?`, reponse: (n * (n - 1)) / 2, indice: "C'est le coefficient binomial « 2 parmi n ».", explication: `$\\dbinom{${n}}{2} = \\dfrac{${n} \\times ${n - 1}}{2} = ${(n * (n - 1)) / 2}$.` };
  },
  (h) => {
    const n = parmi(h, [20, 30, 40, 50]), pr = parmi(h, [0.1, 0.2, 0.25, 0.5]);
    return { enonce: `$X$ suit la loi binomiale $\\mathcal{B}(${n}\\,;\\,${f(pr)})$. Calcule son espérance.`, reponse: arrondi2(n * pr), indice: "$E(X) = n \\times p$.", explication: `$${n} \\times ${f(pr)} = ${f(n * pr)}$.` };
  },
  (h) => {
    const [a, b, c, d] = parmi(h, TRIPLES_3D);
    return { enonce: `Dans l'espace muni d'un repère orthonormé, quelle est la norme du vecteur $\\vec{u}(${a}\\,;\\,${b}\\,;\\,${c})$ ?`, reponse: d, indice: "$\\|\\vec{u}\\| = \\sqrt{x^2 + y^2 + z^2}$.", explication: `$\\sqrt{${a * a} + ${b * b} + ${c * c}} = \\sqrt{${d * d}} = ${d}$.` };
  },
  (h) => {
    const q = parmi(h, [2, 3]), n = entre(h, 3, 6);
    return { enonce: `Calcule $1 + ${q} + ${q}^2 + \\dots + ${q}^{${n}}$.`, reponse: (q ** (n + 1) - 1) / (q - 1), indice: "Somme d'une suite géométrique : $\\dfrac{q^{n+1} - 1}{q - 1}$.", explication: `$\\dfrac{${q}^{${n + 1}} - 1}{${q} - 1} = ${(q ** (n + 1) - 1) / (q - 1)}$.` };
  },
  (h) => {
    const k = entre(h, 2, 9), a = entre(h, 1, 8);
    return { enonce: `Résous $\\ln(x + ${a}) = \\ln(${k + a})$. Quelle est la valeur de $x$ ?`, reponse: k, indice: "La fonction ln est strictement croissante : deux logarithmes sont égaux si leurs arguments le sont.", explication: `$x + ${a} = ${k + a}$ donc $x = ${k}$.` };
  },
];
