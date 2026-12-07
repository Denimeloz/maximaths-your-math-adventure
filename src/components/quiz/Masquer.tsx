import { useState } from "react";
import { EyeOff, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { masquerQuestion } from "@/lib/quiz/signalements";

/** Pour un administrateur qui fait le quiz : retirer tout de suite une question fausse, ou la corriger. */
const Masquer = ({ questionId }: { questionId: string }) => {
  const [masquee, setMasquee] = useState(false);
  const [attente, setAttente] = useState(false);
  const [echec, setEchec] = useState("");

  const basculer = async () => {
    setAttente(true);
    setEchec("");
    try {
      await masquerQuestion(questionId, !masquee);
      setMasquee(!masquee);
    } catch (e) {
      setEchec((e as Error).message);
    }
    setAttente(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <Button type="button" variant="outline" size="sm" onClick={basculer} disabled={attente} className="gap-1.5">
        <EyeOff className="h-4 w-4" /> {masquee ? "Réafficher la question" : "Masquer cette question"}
      </Button>
      <Button asChild variant="outline" size="sm" className="gap-1.5">
        <a href={`/admin/quiz-banque?question=${questionId}`} target="_blank" rel="noreferrer">
          <Pencil className="h-4 w-4" /> Corriger cette question
        </a>
      </Button>
      {masquee && <span className="text-muted-foreground" role="status">Elle ne sera plus posée.</span>}
      {echec && <span className="text-destructive" role="alert">{echec}</span>}
    </div>
  );
};

export default Masquer;
