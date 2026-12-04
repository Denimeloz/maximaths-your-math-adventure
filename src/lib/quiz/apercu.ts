// « Ma réponse se lit : ... » : la saisie de l'élève écrite comme au tableau, avant qu'il valide.
import { analyser, depouiller, type Noeud } from "../../../supabase/functions/_shared/quiz/correction.ts";

const priorite = (n: Noeud): number => {
  if (n.t === "op") return n.op === "+" || n.op === "-" ? 1 : n.op === "*" ? 2 : n.op === "^" ? 4 : 5;
  return n.t === "neg" ? 2 : 5;
};

function ecrire(n: Noeud, mini = 0): string {
  const latex = (() => {
    switch (n.t) {
      case "n":
        return n.src.replace(".", "{,}");
      case "var":
        return n.nom === "π" ? "\\pi " : n.nom;
      case "neg":
        return `-${ecrire(n.a, 2)}`;
      case "rac":
        return `\\sqrt{${ecrire(n.a)}}`;
      case "pct":
        return `${ecrire(n.a, 5)}\\,\\%`;
      case "op": {
        if (n.op === "+") return `${ecrire(n.a, 1)}+${ecrire(n.b, n.b.t === "neg" ? 3 : 1)}`;
        if (n.op === "-") return `${ecrire(n.a, 1)}-${ecrire(n.b, n.b.t === "neg" ? 3 : 2)}`;
        if (n.op === "/") return `\\dfrac{${ecrire(n.a)}}{${ecrire(n.b)}}`;
        if (n.op === "^") return `${ecrire(n.a, 5)}^{${ecrire(n.b)}}`;
        const gauche = ecrire(n.a, 2);
        const droite = ecrire(n.b, n.b.t === "neg" ? 3 : 2);
        // « 2 × 3 » garde son signe ; « 2x », « 3(x+1) » et « x(x+4) » s'écrivent sans
        const signe = /^[\d-]/.test(droite) || droite.startsWith("\\dfrac") ? "\\times " : "";
        return `${gauche}${signe}${droite}`;
      }
    }
  })();
  return priorite(n) < mini ? `\\left(${latex}\\right)` : latex;
}

const SIGNES: Record<string, string> = {
  ";": "\\;;\\;",
  "<": "<",
  ">": ">",
  "<=": "\\leqslant ",
  "≤": "\\leqslant ",
  ">=": "\\geqslant ",
  "≥": "\\geqslant ",
};

/** LaTeX de la saisie, ou null tant qu'elle n'est pas lisible. */
export function apercu(saisie: string, unite?: string): string | null {
  if (!saisie.trim()) return null;
  try {
    // solutions séparées par « ; », ou inéquation : chaque morceau est lu à part
    return saisie
      .split(/(;|<=|>=|<|>|≤|≥)/)
      .map((morceau, i) => (i % 2 ? SIGNES[morceau] : ecrire(analyser(depouiller(morceau, unite)))))
      .join("");
  } catch {
    return null;
  }
}
