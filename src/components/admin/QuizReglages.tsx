import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { enregistrerReglages, lireReglages, type Reglages } from "@/lib/quiz/reglages";

/** Administration : l'interrupteur de connexion obligatoire du quiz (éteint tant qu'on ne l'allume pas). */
export const QuizReglages = () => {
  const [reglages, setReglages] = useState<Reglages | null>(null);
  const [essais, setEssais] = useState("5");
  const [attente, setAttente] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    lireReglages()
      .then((r) => {
        setReglages(r);
        setEssais(String(r.essais));
      })
      .catch((e) => setMessage(e.message));
  }, []);

  if (!reglages) return message ? <p className="mb-6 text-destructive">Réglages du MaxiQuiz indisponibles : {message}</p> : null;

  const enregistrer = async (nouveaux: Reglages) => {
    setAttente(true);
    setMessage("");
    try {
      await enregistrerReglages(nouveaux);
      setReglages(nouveaux);
      setEssais(String(nouveaux.essais));
      setMessage("Enregistré.");
    } catch (e) {
      setMessage((e as Error).message);
    }
    setAttente(false);
  };

  const basculer = (allume: boolean) => {
    const phrase = allume
      ? `Les visiteurs sans compte n'auront plus que ${reglages.essais} quiz d'essai. Allumer la connexion obligatoire ?`
      : "Le MaxiQuiz redeviendra libre pour tout le monde. Éteindre la connexion obligatoire ?";
    if (window.confirm(phrase)) enregistrer({ ...reglages, connexion: allume });
  };

  const nombre = Number(essais);
  const valide = essais.trim() !== "" && Number.isInteger(nombre) && nombre >= 0 && nombre <= 50;

  return (
    <section className="mb-6 space-y-3 rounded-xl border-2 border-border bg-card p-4">
      <h2 className="text-xl font-display text-foreground">Connexion obligatoire pour le MaxiQuiz</h2>
      <div className="flex items-center gap-3">
        <Switch id="connexion-quiz" checked={reglages.connexion} disabled={attente} onCheckedChange={basculer} />
        <label htmlFor="connexion-quiz" className="font-semibold">
          {reglages.connexion ? "Allumée" : "Éteinte : le MaxiQuiz est libre pour tout le monde"}
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label htmlFor="essais-quiz">MaxiQuiz d'essai avant de devoir se connecter :</label>
        <Input
          id="essais-quiz"
          type="number"
          min={0}
          max={50}
          value={essais}
          onChange={(e) => setEssais(e.target.value)}
          className="w-20"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={attente || !valide || nombre === reglages.essais}
          onClick={() => enregistrer({ ...reglages, essais: nombre })}
        >
          Enregistrer
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Les essais sont comptés sur l'appareil. Les corrigés ne sont pas concernés par cet interrupteur.
      </p>
      {message && <p className="text-sm text-muted-foreground" role="status">{message}</p>}
    </section>
  );
};
