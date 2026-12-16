// La salle d'attente : le code, le QR, les joueurs arrivés, et le bouton du créateur.
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Share2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/quiz/direct/Avatar";
import type { EtatDirect } from "@/lib/quiz/direct";
import { cn } from "@/lib/utils";

interface Props {
  etat: EtatDirect;
  occupe: boolean;
  onCommencer: () => void;
  onRetirer: (joueur: string) => void;
}

const Salle = ({ etat, occupe, onCommencer, onRetirer }: Props) => {
  const [copie, setCopie] = useState(false);
  const lien = `${window.location.origin}/quiz/direct/${etat.code}`;
  const joueurs = etat.joueurs ?? [];
  const assez = joueurs.length >= (etat.mode === "anime" ? 1 : 2);

  const partager = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: "MaxiQuiz MAXIMATHS", text: `Viens jouer ! Code : ${etat.code}`, url: lien });
      await navigator.clipboard.writeText(lien);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {
      // partage annulé : rien à faire, le code reste à l'écran
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-primary p-5 text-center text-primary-foreground">
        <p className="text-sm text-primary-foreground/80">Code de la partie</p>
        <p className="font-display text-5xl font-semibold tracking-[0.2em]">{etat.code}</p>
        <div className="mx-auto mt-4 w-fit rounded-2xl bg-white p-3">
          <QRCodeSVG value={lien} size={168} />
        </div>
        <Button variant="secondary" size="lg" className="mt-4 w-full max-w-xs" onClick={partager}>
          {copie ? <Check className="mr-2 h-5 w-5" /> : "share" in navigator ? <Share2 className="mr-2 h-5 w-5" /> : <Copy className="mr-2 h-5 w-5" />}
          {copie ? "Lien copié" : "Inviter des joueurs"}
        </Button>
      </div>

      <div>
        <h2 className="mb-2 font-display text-lg" aria-live="polite">
          {joueurs.length} joueur{joueurs.length > 1 ? "s" : ""} dans la salle
        </h2>
        <ul className="flex flex-wrap gap-2">
          {joueurs.map((j) => (
            <li key={j.pseudo}
              className={cn("flex items-center gap-1.5 rounded-full border-2 py-1 pl-1 font-semibold animate-in zoom-in-50 duration-300",
                j.moi ? "border-secondary bg-secondary/20" : "border-border bg-card",
                etat.createur && !j.moi ? "pr-1.5" : "pr-3")}>
              <Avatar valeur={j.avatar} className="h-9 w-9" />
              {j.pseudo}
              {etat.createur && !j.moi && j.id && (
                <button type="button" onClick={() => onRetirer(j.id!)} aria-label={`Retirer ${j.pseudo}`}
                  className="rounded-full p-1 text-muted-foreground outline-none hover:bg-muted hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring">
                  <X className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {etat.createur ? (
        <div className="space-y-2">
          <Button size="lg" className="w-full" onClick={onCommencer} disabled={!assez || occupe}>Commencer</Button>
          {!assez && <p className="text-center text-sm text-muted-foreground">Attends qu'au moins un autre joueur arrive.</p>}
        </div>
      ) : (
        <p className="text-center font-semibold text-muted-foreground">Tu es dans la salle. La partie va bientôt commencer.</p>
      )}
    </div>
  );
};

export default Salle;
