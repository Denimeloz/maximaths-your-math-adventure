// MaxiVisu, côté téléphone : la caméra, un bouton pour envoyer une photo, un autre pour le direct.
import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, Radio, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Telephone, type EtatLiaison } from "@/lib/visu/liaison";
import { tailleReduite } from "@/lib/visu/outils";
import { cn } from "@/lib/utils";

const TELEPHONE: Record<EtatLiaison, string> = {
  attente: "En attente de l'ordinateur…",
  connexion: "Connexion à l'ordinateur…",
  connecte: "Connecté à l'ordinateur",
  perdu: "Liaison perdue : rouvre le lien ou rescanne le QR code.",
};

const PageTelephone = ({ code }: { code: string }) => {
  const video = useRef<HTMLVideoElement>(null);
  const liaison = useRef<Telephone | null>(null);
  const flux = useRef<MediaStream | null>(null);
  const [etat, setEtat] = useState<EtatLiaison>("connexion");
  const [erreur, setErreur] = useState("");
  const [direct, setDirect] = useState(false);
  const [envoi, setEnvoi] = useState<"" | "en cours" | "envoyee">("");

  useEffect(() => {
    let fini = false;
    (async () => {
      try {
        const camera = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (fini) return camera.getTracks().forEach((t) => t.stop());
        flux.current = camera;
        if (video.current) video.current.srcObject = camera;
        const l = new Telephone(code, {
          onEtat: setEtat,
          onTorche: (allumee) => {
            const piste = camera.getVideoTracks()[0];
            void piste?.applyConstraints({ advanced: [{ torch: allumee } as MediaTrackConstraintSet] }).catch(() => undefined);
          },
        });
        liaison.current = l;
        await l.demarrer(camera);
      } catch (e) {
        setErreur(e instanceof Error && e.name === "NotAllowedError" ? "Autorise l'appareil photo pour envoyer des images." : e instanceof Error ? e.message : "L'appareil photo n'est pas disponible.");
      }
    })();
    return () => {
      fini = true;
      liaison.current?.arreter();
      flux.current?.getTracks().forEach((t) => t.stop());
    };
  }, [code]);

  const photographier = async () => {
    const v = video.current;
    const l = liaison.current;
    if (!v || !l || !v.videoWidth) return;
    setEnvoi("en cours");
    try {
      const { largeur, hauteur } = tailleReduite(v.videoWidth, v.videoHeight);
      const toile = document.createElement("canvas");
      toile.width = largeur;
      toile.height = hauteur;
      toile.getContext("2d")!.drawImage(v, 0, 0, largeur, hauteur);
      const jpeg = await new Promise<Blob>((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("Photo impossible"))), "image/jpeg", 0.85));
      await l.envoyerPhoto(jpeg);
      setEnvoi("envoyee");
      window.setTimeout(() => setEnvoi(""), 1500);
    } catch (e) {
      setEnvoi("");
      setErreur(e instanceof Error ? e.message : "L'envoi a échoué.");
    }
  };

  const basculerDirect = async () => {
    const suite = !direct;
    setDirect(suite);
    await liaison.current?.passerEnDirect(suite);
  };

  const connecte = etat === "connecte";
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      <video ref={video} autoPlay muted playsInline className="min-h-0 flex-1 object-contain" aria-label="Ce que voit l'appareil photo" />
      <div className="space-y-3 bg-black/90 p-4">
        <p className="flex items-center justify-center gap-2 text-sm" role="status">
          {connecte ? <Wifi className="h-4 w-4 text-emerald-400" aria-hidden="true" /> : etat === "perdu" ? <WifiOff className="h-4 w-4 text-red-400" aria-hidden="true" /> : <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {TELEPHONE[etat]}
        </p>
        {erreur && <p role="alert" className="rounded-lg bg-red-900/60 p-2 text-center text-sm">{erreur}</p>}
        <div className="flex gap-3">
          <Button size="lg" className="h-14 flex-1 gap-2 text-lg" disabled={!connecte || envoi === "en cours"} onClick={photographier}>
            <Camera className="h-6 w-6" aria-hidden="true" /> {envoi === "envoyee" ? "Envoyée !" : envoi === "en cours" ? "Envoi…" : "Envoyer la photo"}
          </Button>
          <Button size="lg" variant={direct ? "default" : "secondary"} aria-pressed={direct} disabled={!connecte}
            className={cn("h-14 gap-2 text-lg", direct && "bg-red-600 hover:bg-red-700")} onClick={basculerDirect}>
            <Radio className="h-6 w-6" aria-hidden="true" /> {direct ? "Arrêter" : "Direct"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PageTelephone;
