// Lire le QR d'une partie avec la caméra, sans quitter le site.
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Le code d'une partie dans un QR : le lien d'une salle, ou le code seul. Aucune autre adresse n'est suivie. */
const codeDuQr = (texte: string) =>
  texte.match(/\/quiz\/direct\/([A-Za-z0-9]{6})(?![A-Za-z0-9])/)?.[1].toUpperCase() ??
  texte.trim().toUpperCase().match(/^[A-Z0-9]{6}$/)?.[0] ??
  null;

const Camera = ({ onCode }: { onCode: (code: string) => void }) => {
  const video = useRef<HTMLVideoElement>(null);
  const trouve = useRef(onCode);
  trouve.current = onCode;
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ferme = false;
    let flux: MediaStream | undefined;
    let minuterie = 0;
    const toile = document.createElement("canvas");

    (async () => {
      try {
        // la bibliothèque de lecture n'est téléchargée qu'au premier scan
        const { default: lire } = await import("jsqr");
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        const ecran = video.current;
        if (ferme || !ecran) return flux.getTracks().forEach((t) => t.stop());
        ecran.srcObject = flux;
        await ecran.play();

        const regarder = () => {
          if (ferme) return;
          const { videoWidth: l, videoHeight: h } = ecran;
          if (l && h) {
            const reduction = Math.min(1, 640 / Math.max(l, h));
            toile.width = Math.round(l * reduction);
            toile.height = Math.round(h * reduction);
            const dessin = toile.getContext("2d", { willReadFrequently: true })!;
            dessin.drawImage(ecran, 0, 0, toile.width, toile.height);
            const image = dessin.getImageData(0, 0, toile.width, toile.height);
            const vu = lire(image.data, image.width, image.height);
            if (vu?.data) {
              const code = codeDuQr(vu.data);
              if (code) return trouve.current(code);
              setMessage("Ce QR n'est pas celui d'une partie.");
            }
          }
          minuterie = window.setTimeout(regarder, 200);
        };
        regarder();
      } catch (e) {
        if (ferme) return;
        setMessage(
          (e as Error).name === "NotAllowedError"
            ? "La caméra est refusée. Autorise-la, ou tape le code."
            : "Impossible d'ouvrir la caméra. Tape le code.",
        );
      }
    })();

    return () => {
      ferme = true;
      window.clearTimeout(minuterie);
      flux?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <>
      <video ref={video} muted playsInline className="aspect-square w-full rounded-xl bg-black object-cover" aria-label="Image de la caméra" />
      {message && <p role="alert" className="text-center font-semibold text-destructive">{message}</p>}
    </>
  );
};

const Scanner = ({ ouvert, onFermer, onCode }: { ouvert: boolean; onFermer: () => void; onCode: (code: string) => void }) => (
  <Dialog open={ouvert} onOpenChange={(o) => !o && onFermer()}>
    <DialogContent className="max-w-sm">
      <DialogHeader>
        <DialogTitle className="font-display">Scanner le QR</DialogTitle>
        <DialogDescription>Vise le QR affiché sur l'écran de la partie.</DialogDescription>
      </DialogHeader>
      <Camera onCode={onCode} />
    </DialogContent>
  </Dialog>
);

export default Scanner;
