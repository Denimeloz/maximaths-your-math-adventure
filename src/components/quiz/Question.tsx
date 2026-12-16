import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import Maths from "@/components/quiz/Maths";
import Clavier from "@/components/quiz/Clavier";
import { apercu } from "@/lib/quiz/apercu";
import type { QuestionPublique } from "@/lib/quiz/api";

interface Props {
  question: QuestionPublique;
  saisies: string[];
  verrouille: boolean;
  onSaisies: (saisies: string[]) => void;
  onValider: () => void;
  /** Met le curseur dans le premier champ (vrai par défaut ; faux quand plusieurs questions sont sur la page). */
  focusAuto?: boolean;
}

/** L'énoncé, la figure, les champs de réponse et le clavier de maths. */
const Question = ({ question, saisies, verrouille, onSaisies, onValider, focusAuto = true }: Props) => {
  const champs = useRef<(HTMLInputElement | null)[]>([]);
  const [actif, setActif] = useState(0);
  const champActif = question.champs[actif] ?? question.champs[0];

  const changer = (i: number, valeur: string) => onSaisies(question.champs.map((_, k) => (k === i ? valeur : saisies[k] ?? "")));

  /** Écrit à l'endroit du curseur, puis replace le curseur. */
  const inserer = (texte: string, effacer = false) => {
    const champ = champs.current[actif];
    if (!champ || verrouille) return;
    const valeur = saisies[actif] ?? "";
    let debut = champ.selectionStart ?? valeur.length;
    const fin = champ.selectionEnd ?? debut;
    if (effacer && debut === fin) debut = Math.max(0, debut - 1);
    changer(actif, valeur.slice(0, debut) + texte + valeur.slice(fin));
    requestAnimationFrame(() => {
      champ.focus();
      champ.setSelectionRange(debut + texte.length, debut + texte.length);
    });
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        onValider();
      }}
    >
      <p className="text-lg leading-relaxed text-foreground">
        <Maths texte={question.enonce} />
      </p>
      {question.figure && (
        <img src={question.figure} alt="Figure de la question" className="mx-auto max-h-64 max-w-full rounded-lg bg-white p-2" />
      )}

      {question.champs.map((champ, i) => {
        const lu = champ.type === "texte" ? null : apercu(saisies[i] ?? "", champ.unite);
        return (
          <div key={`${question.id}-${i}`}>
            <label htmlFor={`reponse-${i}`} className="mb-1 block text-sm font-semibold text-muted-foreground">
              {champ.etiquette || "Ma réponse"}
            </label>
            <div className="flex items-center gap-2">
              <Input
                id={`reponse-${i}`}
                ref={(el) => {
                  champs.current[i] = el;
                }}
                value={saisies[i] ?? ""}
                onChange={(e) => changer(i, e.target.value)}
                onFocus={() => setActif(i)}
                readOnly={verrouille}
                autoFocus={focusAuto && i === 0}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={120}
                inputMode={champ.type === "texte" ? "text" : "decimal"}
                className="h-12 text-lg"
              />
              {champ.unite && <span className="text-lg text-muted-foreground">{champ.unite}</span>}
            </div>
            {lu && (
              <p className="mt-1 text-sm text-muted-foreground">
                Je lis : <Maths texte={`$${lu}$`} className="text-base text-foreground" />
              </p>
            )}
          </div>
        );
      })}

      {!verrouille && champActif.type !== "texte" && (
        <Clavier variables={champActif.variables} type={champActif.type} onTouche={(t) => inserer(t)} onEffacer={() => inserer("", true)} />
      )}
      {/* bouton caché : la touche Entrée valide */}
      <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
    </form>
  );
};

export default Question;
