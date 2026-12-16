import { Input } from "@/components/ui/input";
import type { QuestionJeu } from "@/lib/joa/api";

interface Props {
  question: QuestionJeu;
  valeurs: string[];
  onChange: (valeurs: string[]) => void;
  /** Sert à repérer les champs pour passer de l'un à l'autre avec Entrée. */
  prefixe: string;
  autoFocus?: boolean;
  onEntree?: () => void;
}

/** Une ou deux cases de réponse (deux pour une durée : heures et minutes). */
const Saisie = ({ question, valeurs, onChange, prefixe, autoFocus, onEntree }: Props) => (
  <span className="inline-flex flex-wrap items-center gap-2">
    {question.champs.map((c, k) => (
      <span key={k} className="inline-flex items-center gap-1.5">
        <Input
          data-joa-champ
          id={`${prefixe}-${k}`}
          value={valeurs[k] ?? ""}
          onChange={(e) => onChange(question.champs.map((_, j) => (j === k ? e.target.value : valeurs[j] ?? "")))}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            // dernière case de la question et rien d'autre à faire qu'avancer : c'est le travail de l'épreuve
            if (onEntree && k === question.champs.length - 1) return onEntree();
            const tous = [...document.querySelectorAll<HTMLInputElement>("input[data-joa-champ]")];
            tous[tous.indexOf(e.currentTarget) + 1]?.focus();
          }}
          inputMode="decimal"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus && k === 0}
          maxLength={20}
          aria-label={c.etiquette ?? "Réponse"}
          className="h-11 w-28 text-center font-mono text-lg sm:w-32"
        />
        {c.unite && <span className="text-sm font-semibold text-muted-foreground">{c.unite}</span>}
      </span>
    ))}
  </span>
);

export default Saisie;
