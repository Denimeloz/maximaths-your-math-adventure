import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { signalerErreur } from "@/lib/quiz/api";

/** Sous la correction : signaler une erreur dans la question, avec un petit message facultatif. */
const Signaler = ({ questionId, saisies }: { questionId: string; saisies: string[] }) => {
  const [etat, setEtat] = useState<"ferme" | "ouvert" | "envoi" | "envoye">("ferme");
  const [message, setMessage] = useState("");
  const [echec, setEchec] = useState("");

  if (etat === "envoye") {
    return <p className="text-sm text-muted-foreground" role="status">Merci, c'est signalé.</p>;
  }
  if (etat === "ferme") {
    return (
      <button
        type="button"
        onClick={() => setEtat("ouvert")}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground underline underline-offset-4"
      >
        <Flag className="h-4 w-4" /> Signaler une erreur
      </button>
    );
  }

  const envoyer = async () => {
    setEtat("envoi");
    setEchec("");
    try {
      await signalerErreur(questionId, saisies, message);
      setEtat("envoye");
    } catch (e) {
      setEchec((e as Error).message);
      setEtat("ouvert");
    }
  };

  return (
    <div className="space-y-2 rounded-xl border-2 border-border p-3">
      <label htmlFor="signalement" className="block text-sm font-semibold">
        Qu'est-ce qui ne va pas ? (facultatif)
      </label>
      <Textarea
        id="signalement"
        rows={2}
        maxLength={300}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="N'écris pas ton nom."
        autoFocus
      />
      {echec && <p role="alert" className="text-sm text-destructive">{echec}</p>}
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={envoyer} disabled={etat === "envoi"}>
          {etat === "envoi" ? "Envoi..." : "Envoyer"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setEtat("ferme")}>
          Annuler
        </Button>
      </div>
    </div>
  );
};

export default Signaler;
