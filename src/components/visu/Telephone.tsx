// MaxiVisu, côté téléphone : la caméra, un bouton pour envoyer une photo, un autre pour le direct.
import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, Minus, Plus, Radio, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Telephone, appliquerCommande, capacitesDe, type EtatLiaison } from "@/lib/visu/liaison";
import { useCadre } from "@/components/visu/useCadre";
import { REGLAGES_DEPART, limiterVue, styleImage, tailleReduite } from "@/lib/visu/outils";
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
  // le zoom : matériel (l'objectif du téléphone, net) quand le navigateur le permet, sinon numérique (l'ordinateur recadre)
  const [vue, setVue] = useState({ zoom: 1, x: 0, y: 0 });
  const [materiel, setMateriel] = useState<{ min: number; max: number } | null>(null);
  const cadre = useCadre(video, true);
  const pointeurs = useRef(new Map<number, { x: number; y: number }>());
  const geste = useRef<{ distance: number; zoom: number } | null>(null);
  const declencher = useRef<() => void>(() => undefined);
  const appui = useRef<{ x: number; y: number; bouge: boolean } | null>(null);
  const [anneau, setAnneau] = useState<{ x: number; y: number; cle: number } | null>(null);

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
        const zoomCamera = capacitesDe(camera.getVideoTracks()[0] ?? null).zoom;
        if (zoomCamera) {
          setMateriel({ min: zoomCamera.min, max: zoomCamera.max });
          setVue({ zoom: zoomCamera.valeur, x: 0, y: 0 });
        }
        const l = new Telephone(code, {
          onEtat: setEtat,
          onCommande: (c) => {
            // l'ordinateur commande l'objectif : le zoom demandé s'affiche aussi ici
            if (c.zoom !== undefined) setVue({ zoom: c.zoom, x: 0, y: 0 });
            if (c.photo) declencher.current();
            void appliquerCommande(camera.getVideoTracks()[0] ?? null, c);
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
      const toile = document.createElement("canvas");
      // haute résolution : l'appareil photo complet du téléphone (quand le navigateur le permet et que le zoom n'est pas un recadrage)
      const piste = flux.current?.getVideoTracks()[0];
      const Capture = (window as unknown as { ImageCapture?: new (p: MediaStreamTrack) => { takePhoto: () => Promise<Blob> } }).ImageCapture;
      let fait = false;
      if (piste && Capture && (materiel || vue.zoom === 1)) {
        try {
          const image = await createImageBitmap(await new Capture(piste).takePhoto());
          const { largeur, hauteur } = tailleReduite(image.width, image.height, 2400);
          toile.width = largeur;
          toile.height = hauteur;
          toile.getContext("2d")!.drawImage(image, 0, 0, largeur, hauteur);
          image.close();
          fait = true;
        } catch {
          // pas de photo haute résolution : on prend l'image de la vidéo
        }
      }
      if (!fait) {
        // zoom numérique : la photo est ce qu'on voit à l'écran (la zone recadrée) ; zoom matériel : l'image est déjà zoomée
        const z = materiel ? 1 : vue.zoom;
        const sl = v.videoWidth / z;
        const sh = v.videoHeight / z;
        const sx = (0.5 + (materiel ? 0 : vue.x)) * v.videoWidth - sl / 2;
        const sy = (0.5 + (materiel ? 0 : vue.y)) * v.videoHeight - sh / 2;
        const { largeur, hauteur } = tailleReduite(sl, sh, 2400);
        toile.width = largeur;
        toile.height = hauteur;
        toile.getContext("2d")!.drawImage(v, sx, sy, sl, sh, 0, 0, largeur, hauteur);
      }
      const jpeg = await new Promise<Blob>((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("Photo impossible"))), "image/jpeg", 0.85));
      await l.envoyerPhoto(jpeg);
      setEnvoi("envoyee");
      window.setTimeout(() => setEnvoi(""), 1500);
    } catch (e) {
      setEnvoi("");
      setErreur(e instanceof Error ? e.message : "L'envoi a échoué.");
    }
  };

  declencher.current = () => void photographier();

  const basculerDirect = async () => {
    const suite = !direct;
    setDirect(suite);
    await liaison.current?.passerEnDirect(suite);
  };

  const changer = (zoom: number, x: number, y: number) => {
    if (materiel) {
      const z = Math.round(Math.min(materiel.max, Math.max(materiel.min, zoom)) * 100) / 100;
      setVue({ zoom: z, x: 0, y: 0 });
      void flux.current?.getVideoTracks()[0]?.applyConstraints({ advanced: [{ zoom: z } as MediaTrackConstraintSet] }).catch(() => undefined);
      liaison.current?.envoyerVue({ zoom: 1, x: 0, y: 0, materiel: z }); // l'image arrive déjà zoomée : l'ordinateur n'ajoute rien
    } else {
      const v = limiterVue(zoom, x, y, undefined, cadre?.ouvert);
      setVue(v);
      liaison.current?.envoyerVue(v);
    }
  };
  const zoomMin = materiel?.min ?? 1;

  // un simple appui sur l'image : l'objectif refait la mise au point à cet endroit
  const mettreAuPoint = (e: React.PointerEvent) => {
    const boite = e.currentTarget.getBoundingClientRect();
    const lf = cadre?.largeur ?? boite.width;
    const hf = cadre?.hauteur ?? boite.height;
    const px = (e.clientX - boite.left - (boite.width - lf) / 2) / lf;
    const py = (e.clientY - boite.top - (boite.height - hf) / 2) / hf;
    if (px < 0 || px > 1 || py < 0 || py > 1) return;
    const z = materiel ? 1 : vue.zoom;
    const x = Math.min(1, Math.max(0, 0.5 + (materiel ? 0 : vue.x) + (px - 0.5) / z));
    const y = Math.min(1, Math.max(0, 0.5 + (materiel ? 0 : vue.y) + (py - 0.5) / z));
    void appliquerCommande(flux.current?.getVideoTracks()[0] ?? null, { focus: { x, y } });
    setAnneau({ x: e.clientX - boite.left, y: e.clientY - boite.top, cle: Date.now() });
    window.setTimeout(() => setAnneau(null), 900);
  };

  const toucher = {
    onPointerDown: (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointeurs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      appui.current = pointeurs.current.size === 1 ? { x: e.clientX, y: e.clientY, bouge: false } : null;
      if (pointeurs.current.size === 2) {
        const [a, b] = [...pointeurs.current.values()];
        geste.current = { distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: vue.zoom };
      }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const avant = pointeurs.current.get(e.pointerId);
      if (!avant) return;
      const apres = { x: e.clientX, y: e.clientY };
      pointeurs.current.set(e.pointerId, apres);
      if (appui.current && Math.hypot(apres.x - appui.current.x, apres.y - appui.current.y) > 8) appui.current.bouge = true;
      if (pointeurs.current.size === 2 && geste.current) {
        const [a, b] = [...pointeurs.current.values()];
        changer(geste.current.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / geste.current.distance), vue.x, vue.y);
      } else if (pointeurs.current.size === 1 && !materiel && vue.zoom > 1 && cadre) {
        // le doigt tire l'image : la zone visible se déplace dans l'autre sens
        changer(vue.zoom, vue.x - (apres.x - avant.x) / (cadre.largeur * vue.zoom), vue.y - (apres.y - avant.y) / (cadre.hauteur * vue.zoom));
      }
    },
    onPointerUp: (e: React.PointerEvent) => {
      const tape = appui.current && !appui.current.bouge && pointeurs.current.size === 1;
      pointeurs.current.delete(e.pointerId);
      geste.current = null;
      appui.current = null;
      if (tape) mettreAuPoint(e);
    },
    onPointerCancel: (e: React.PointerEvent) => {
      pointeurs.current.delete(e.pointerId);
      geste.current = null;
      appui.current = null;
    },
  };

  const connecte = etat === "connecte";
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      <div className="relative min-h-0 flex-1 touch-none select-none overflow-hidden" {...toucher}>
        <video ref={video} autoPlay muted playsInline className="h-full w-full object-contain" aria-label="Ce que voit l'appareil photo"
          style={materiel ? undefined : { transform: styleImage({ ...REGLAGES_DEPART, ...vue }, cadre).transform }} />
        {anneau && <span key={anneau.cle} className="pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border-2 border-yellow-300" style={{ left: anneau.x, top: anneau.y }} aria-hidden="true" />}
        <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-sm" aria-live="polite">×{vue.zoom.toFixed(1).replace(".", ",")}</p>
      </div>
      <div className="space-y-3 bg-black/90 p-4">
        <p className="flex items-center justify-center gap-2 text-sm" role="status">
          {connecte ? <Wifi className="h-4 w-4 text-emerald-400" aria-hidden="true" /> : etat === "perdu" ? <WifiOff className="h-4 w-4 text-red-400" aria-hidden="true" /> : <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {TELEPHONE[etat]}
        </p>
        {erreur && <p role="alert" className="rounded-lg bg-red-900/60 p-2 text-center text-sm">{erreur}</p>}
        <div className="flex items-center justify-center gap-2" role="group" aria-label="Zoom">
          <Button type="button" variant="secondary" size="icon" aria-label="Zoom moins" disabled={vue.zoom <= zoomMin} onClick={() => changer(vue.zoom / 1.25, vue.x, vue.y)}><Minus className="h-5 w-5" aria-hidden="true" /></Button>
          <Button type="button" variant="secondary" size="sm" disabled={vue.zoom <= zoomMin} onClick={() => changer(zoomMin, 0, 0)}>Recentrer</Button>
          <Button type="button" variant="secondary" size="icon" aria-label="Zoom plus" disabled={vue.zoom >= (materiel?.max ?? 4)} onClick={() => changer(vue.zoom * 1.25, vue.x, vue.y)}><Plus className="h-5 w-5" aria-hidden="true" /></Button>
        </div>
        <p className="text-center text-xs text-white/60">Pince avec deux doigts pour zoomer{materiel ? "" : ", glisse pour te déplacer"}, touche l'image pour faire le point : l'ordinateur suit.</p>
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
