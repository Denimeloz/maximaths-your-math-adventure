import { Delete } from "lucide-react";

interface Props {
  /** Lettres de la question (x, y...). */
  variables: string[];
  onTouche: (texte: string) => void;
  onEffacer: () => void;
}

/** Les signes absents du clavier d'un téléphone. */
const Clavier = ({ variables, onTouche, onEffacer }: Props) => {
  const lettre = variables[0] ?? "□";
  const touches: { texte: string; affiche: string; nom: string }[] = [
    ...variables.map((v) => ({ texte: v, affiche: v, nom: v })),
    { texte: "²", affiche: `${lettre}²`, nom: "au carré" },
    { texte: "^", affiche: `${lettre}ⁿ`, nom: "puissance" },
    { texte: "/", affiche: "a/b", nom: "fraction" },
    { texte: "√", affiche: "√", nom: "racine carrée" },
    { texte: "+", affiche: "+", nom: "plus" },
    { texte: "−", affiche: "−", nom: "moins" },
    { texte: "×", affiche: "×", nom: "fois" },
    { texte: "(", affiche: "(", nom: "parenthèse ouvrante" },
    { texte: ")", affiche: ")", nom: "parenthèse fermante" },
    { texte: ",", affiche: ",", nom: "virgule" },
  ];
  const style =
    "min-h-11 min-w-11 flex-auto rounded-xl border-2 border-border bg-card px-2 text-lg font-semibold text-foreground active:bg-muted hover:bg-muted";

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Clavier de maths">
      {touches.map((t) => (
        <button
          key={t.nom}
          type="button"
          className={style}
          aria-label={t.nom}
          // le champ garde le curseur : le clavier du téléphone ne se referme pas
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => onTouche(t.texte)}
        >
          {t.affiche}
        </button>
      ))}
      <button
        type="button"
        className={`${style} !flex-none px-4`}
        aria-label="effacer"
        onPointerDown={(e) => e.preventDefault()}
        onClick={onEffacer}
      >
        <Delete className="mx-auto h-5 w-5" />
      </button>
    </div>
  );
};

export default Clavier;
