// MaxiVisu, côté professeur : le code et le QR code, puis l'image du téléphone en grand avec ses outils.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  Camera, ChevronLeft, ChevronRight, Columns2, Contrast, Crosshair, EyeOff, FileDown, FlipHorizontal2, Loader2, Maximize, Maximize2, Minimize2, MonitorUp, Pencil,
  Radio, RefreshCw, RotateCw, Scan, ScanText, Snowflake, Smartphone, Sun, SunMedium, ZoomIn, ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BarreAnnotation } from "@/components/visu/Annotation";
import Redressement from "@/components/visu/Redressement";
import ContenuScene, { CLE_DIRECT, type Photo, type Vue } from "@/components/visu/ContenuScene";
import { type Cadre } from "@/components/visu/useCadre";
import { Professeur, appliquerCommande, capacitesDe, type Capacites, type Commande, type EtatLiaison } from "@/lib/visu/liaison";
import { capturerPhoto } from "@/lib/visu/capture";
import { enregistrerPdf, telechargerPhoto } from "@/lib/visu/export";
import { effetScanner, redresser, trouverFeuille, type Quadrilatere } from "@/lib/visu/redresser";
import {
  ECLAT_MAX, ECLAT_MIN, OUTIL_DEPART, PROJECTEUR_DEPART, REGLAGES_DEPART, deplacementImage, deplacer, limiterVue, nouveauCode, tourner, transformerTraces, zoomer,
  type Ouvert, type Outil as OutilDessin, type Projecteur, type Reglages, type Trace,
} from "@/lib/visu/outils";
import { cn } from "@/lib/utils";

const ETATS: Record<EtatLiaison, string> = {
  attente: "En attente d'un téléphone",
  connexion: "Connexion…",
  connecte: "Téléphone connecté",
  perdu: "Liaison perdue : rescanne le QR code",
};

const SANS_CAPACITES: Capacites = { torche: false, focus: false };

const Outil = ({ titre, actif, onClick, children, disabled }: { titre: string; actif?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
  <Button type="button" variant={actif ? "default" : "outline"} size="sm" aria-pressed={actif} aria-label={titre} title={titre} disabled={disabled} onClick={onClick} className="gap-1.5">
    {children}
    <span className="hidden sm:inline">{titre}</span>
  </Button>
);

/** Ce qui a été dessiné sur le direct, et la taille de l'image de la vidéo où cela a été dessiné. */
interface Vives {
  traces: Trace[];
  sourceL: number;
  sourceH: number;
}

/** `local` : le téléphone de l'admin sert de caméra à cette page même, sans QR code ni second appareil. */
const PageProfesseur = ({ local = false }: { local?: boolean }) => {
  const [code, setCode] = useState(nouveauCode);
  const [etatLiaison, setEtat] = useState<EtatLiaison>("attente");
  const etat: EtatLiaison = local ? "connecte" : etatLiaison;
  const [erreur, setErreur] = useState("");
  const [info, setInfo] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [vue, setVue] = useState<Vue>({ genre: "direct" });
  const [flux, setFlux] = useState<MediaStream | null>(null);
  const [reglages, setReglages] = useState<Reglages>(REGLAGES_DEPART);
  const [rideau, setRideau] = useState(false);
  const [capacites, setCapacites] = useState<Capacites>(SANS_CAPACITES);
  const [torche, setTorche] = useState(false);
  // le zoom de l'objectif : gardé aussi dans une référence, car la molette envoie plusieurs crans avant que l'affichage se mette à jour
  const zoomMat = useRef<number | null>(null);
  const [exposition, setExposition] = useState(0);
  const [lumiere, setLumiere] = useState(false);
  const [annoter, setAnnoter] = useState(false);
  const [outil, setOutil] = useState<OutilDessin>(OUTIL_DEPART);
  const [traces, setTraces] = useState<Record<number, Trace[]>>({});
  const [comparaison, setComparaison] = useState<number | null>(null);
  const [projecteur, setProjecteur] = useState<Projecteur | null>(null);
  const [grand, setGrand] = useState(false);
  const [pleinEcran, setPleinEcran] = useState(false);
  const [fenetre, setFenetre] = useState<Window | null>(null);
  const [lecture, setLecture] = useState<{ etat: "en cours" | "fini"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState("");
  const [ajuster, setAjuster] = useState<{ photoId: number; coins: Quadrilatere | null } | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const zone = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const cadre = useRef<Cadre | undefined>(undefined);
  const genreVue = useRef<Vue["genre"]>("direct");
  const glisse = useRef<{ x: number; y: number } | null>(null);
  const liaison = useRef<Professeur | null>(null);
  const suivante = useRef(1);
  const urls = useRef<string[]>([]);
  const roue = useRef<(sens: 1 | -1, fort: boolean) => void>(() => undefined);
  const ouvertRef = useRef<() => Ouvert | undefined>(() => undefined);

  const enAttente = useRef<{ vives: Vives; quand: number } | null>(null);

  const ajouter = useCallback((jpeg: Blob, pourAnnoter = false, vives?: Vives) => {
    const url = URL.createObjectURL(jpeg);
    urls.current.push(url);
    const image = new Image();
    image.onload = () => {
      const id = suivante.current++;
      setPhotos((p) => [...p, { id, url, largeur: image.naturalWidth, hauteur: image.naturalHeight }]);
      setVue({ genre: "photo", id });
      setReglages((r) => ({ ...REGLAGES_DEPART, noirEtBlanc: r.noirEtBlanc, eclat: r.eclat }));
      if (vives?.traces.length) {
        // ce qui était dessiné sur le direct passe dans la photo, au même endroit : plus de double travail
        const reporte = transformerTraces(vives.traces, { kx: image.naturalWidth / vives.sourceL, ky: image.naturalHeight / vives.sourceH });
        setTraces((x) => ({ ...x, [id]: reporte, [CLE_DIRECT]: [] }));
      }
      setAnnoter(pourAnnoter || !!vives?.traces.length);
    };
    image.src = url;
  }, []);

  useEffect(() => {
    if (local) return;
    const l = new Professeur(code, {
      onEtat: setEtat,
      onPhoto: (jpeg) => {
        const att = enAttente.current;
        enAttente.current = null;
        ajouter(jpeg, false, att && Date.now() - att.quand < 20_000 ? att.vives : undefined);
      },
      onFlux: (f) => {
        setFlux(f);
        if (f) setVue({ genre: "direct" });
      },
      onCapacites: (c) => {
        setCapacites(c);
        zoomMat.current = c.zoom?.valeur ?? null;
        setExposition(c.exposition?.valeur ?? 0);
        setTorche(false);
      },
      // le téléphone zoome ou se déplace : l'image du direct suit (une photo en cours d'examen ne bouge pas)
      onVue: (v) => {
        if (v.materiel !== undefined) zoomMat.current = v.materiel;
        if (genreVue.current === "direct") setReglages((r) => ({ ...r, ...limiterVue(v.zoom, v.x, v.y, undefined, ouvertRef.current()) }));
      },
    });
    liaison.current = l;
    l.demarrer().catch((e) => setErreur(e instanceof Error ? e.message : "Connexion impossible."));
    return () => l.arreter();
  }, [code, ajouter, local]);

  // téléphone de l'admin : la caméra de cet appareil remplace le direct d'un autre téléphone
  useEffect(() => {
    if (!local) return;
    let fini = false;
    let camera: MediaStream | null = null;
    (async () => {
      try {
        camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
        if (fini) return camera.getTracks().forEach((t) => t.stop());
        const c = capacitesDe(camera.getVideoTracks()[0] ?? null);
        setCapacites(c);
        zoomMat.current = c.zoom?.valeur ?? null;
        setExposition(c.exposition?.valeur ?? 0);
        setFlux(camera);
      } catch (e) {
        setErreur(e instanceof Error && e.name === "NotAllowedError" ? "Autorise l'appareil photo pour utiliser MaxiVisu." : e instanceof Error ? e.message : "L'appareil photo n'est pas disponible.");
      }
    })();
    return () => {
      fini = true;
      camera?.getTracks().forEach((t) => t.stop());
      setFlux(null);
    };
  }, [local]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  genreVue.current = vue.genre;

  // dès qu'un téléphone est connecté, on n'a plus besoin du QR code : l'image prend toute la place
  useEffect(() => {
    if (etat === "connecte") setGrand(true);
  }, [etat]);

  useEffect(() => {
    const suivre = () => setPleinEcran(document.fullscreenElement === zone.current);
    document.addEventListener("fullscreenchange", suivre);
    return () => document.removeEventListener("fullscreenchange", suivre);
  }, []);

  // molette : zoom (écouteur non passif pour garder la page immobile)
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const surRoue = (e: WheelEvent) => {
      e.preventDefault();
      roue.current(e.deltaY < 0 ? 1 : -1, false);
    };
    el.addEventListener("wheel", surRoue, { passive: false });
    return () => el.removeEventListener("wheel", surRoue);
  }, []);

  // la fenêtre pour les élèves : on s'aperçoit qu'elle est fermée, et elle se ferme avec la page
  useEffect(() => {
    if (!fenetre) return;
    const veille = window.setInterval(() => fenetre.closed && setFenetre(null), 500);
    return () => window.clearInterval(veille);
  }, [fenetre]);
  useEffect(() => () => fenetre?.close(), [fenetre]);

  // raccourcis : espace = photo, flèches = changer de photo, R = rideau, P = projecteur, Échap = sortir du plein écran
  const raccourcis = useRef<(e: KeyboardEvent) => void>(() => undefined);
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => raccourcis.current(e);
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, []);

  const photoVue = vue.genre === "photo" ? photos.find((p) => p.id === vue.id) : undefined;
  const cleTraces = photoVue ? photoVue.id : CLE_DIRECT;
  const materielDispo = vue.genre === "direct" && !!flux && !!capacites.zoom;

  // de combien la boîte noire dépasse l'image affichée (vidéo ou photo), pour ne jamais montrer de noir en déplaçant
  ouvertRef.current = () => {
    if (cadre.current && genreVue.current === "direct") return cadre.current.ouvert;
    const boite = scene.current;
    const img = boite?.querySelector("img");
    return boite && img?.clientWidth && img.clientHeight ? { x: boite.clientWidth / img.clientWidth, y: boite.clientHeight / img.clientHeight } : undefined;
  };

  // zoomer : avec l'objectif du téléphone quand il sait le faire (l'image reste nette), sinon en recadrant
  const zoomerVue = (sens: 1 | -1, fort: boolean) => {
    const cap = capacites.zoom;
    if (materielDispo && cap) {
      const facteur = fort ? 1.3 : 1.15;
      const z = Math.round(Math.min(cap.max, Math.max(cap.min, (zoomMat.current ?? cap.valeur) * (sens > 0 ? facteur : 1 / facteur))) * 100) / 100;
      zoomMat.current = z;
      commander({ zoom: z });
      setReglages((r) => ({ ...r, ...limiterVue(1, 0, 0) }));
    } else {
      setReglages((r) => zoomer(r, sens * (fort ? 0.5 : 0.25), ouvertRef.current()));
    }
  };
  roue.current = zoomerVue;

  // une commande à l'objectif : envoyée au téléphone, ou appliquée à la caméra de cet appareil
  const commander = (c: Commande) => {
    if (local) void appliquerCommande(flux?.getVideoTracks()[0] ?? null, c);
    else liaison.current?.commande(c);
  };

  const geler = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const toile = document.createElement("canvas");
    toile.width = v.videoWidth;
    toile.height = v.videoHeight;
    toile.getContext("2d")!.drawImage(v, 0, 0);
    const vives = traces[CLE_DIRECT] ?? [];
    toile.toBlob((b) => b && ajouter(b, false, vives.length ? { traces: vives, sourceL: v.videoWidth, sourceH: v.videoHeight } : undefined), "image/jpeg", 0.9);
  };

  const nouveauTelephone = () => {
    liaison.current?.oublier();
    setFlux(null);
    setCapacites(SANS_CAPACITES);
    zoomMat.current = null;
  };

  // glisser pour déplacer l'image zoomée (pas pendant qu'on annote)
  const taille = () => {
    if (cadre.current && genreVue.current === "direct") return cadre.current;
    const img = scene.current?.querySelector("img");
    return img ? { largeur: img.clientWidth, hauteur: img.clientHeight } : undefined;
  };
  const glisser = {
    onPointerDown: (e: React.PointerEvent) => {
      if (annoter || reglages.zoom <= 1) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      glisse.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const avant = glisse.current;
      const t = taille();
      if (!avant || !t) return;
      glisse.current = { x: e.clientX, y: e.clientY };
      const d = deplacementImage((e.clientX - avant.x) / (t.largeur * reglages.zoom), (e.clientY - avant.y) / (t.hauteur * reglages.zoom), reglages);
      setReglages((r) => deplacer(r, -d.dx, -d.dy, ouvertRef.current()));
    },
    onPointerUp: () => { glisse.current = null; },
    onPointerCancel: () => { glisse.current = null; },
  };

  const basculerPleinEcran = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void zone.current?.requestFullscreen?.();
  };

  // ------------------------------------------------------------ photos : navigation, comparaison, PDF
  const indexPhoto = photoVue ? photos.findIndex((p) => p.id === photoVue.id) : -1;
  const aller = (i: number) => {
    const p = photos[i];
    if (!p) return;
    setVue({ genre: "photo", id: p.id });
    setReglages((r) => ({ ...REGLAGES_DEPART, noirEtBlanc: r.noirEtBlanc, eclat: r.eclat }));
    setLecture(null);
  };
  const basculerComparaison = () => {
    if (comparaison !== null) return setComparaison(null);
    const autre = [...photos].reverse().find((p) => p.id !== photoVue?.id);
    if (autre) setComparaison(autre.id);
  };

  const tout = async (action: () => Promise<void>, texte: string) => {
    setOccupe(texte);
    setErreur("");
    try {
      await action();
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "L'opération a échoué.");
    } finally {
      setOccupe("");
    }
  };

  const enregistrerToutPdf = () =>
    tout(() => enregistrerPdf(photos.map((p) => ({ ...p, traces: traces[p.id] ?? [] })), "seance-maxivisu.pdf"), "Création du PDF…");

  const enregistrerImage = () =>
    tout(async () => {
      if (photoVue) return telechargerPhoto(photoVue.url, photoVue.largeur, photoVue.hauteur, traces[photoVue.id] ?? [], `copie-${photoVue.id}.png`);
      const v = video.current;
      if (!v || !v.videoWidth) throw new Error("Pas d'image à enregistrer.");
      const toile = document.createElement("canvas");
      toile.width = v.videoWidth;
      toile.height = v.videoHeight;
      toile.getContext("2d")!.drawImage(v, 0, 0);
      const blob = await new Promise<Blob>((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("Enregistrement impossible."))), "image/jpeg", 0.9));
      const url = URL.createObjectURL(blob);
      try {
        await telechargerPhoto(url, toile.width, toile.height, traces[CLE_DIRECT] ?? [], "direct.png");
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
    }, "Enregistrement…");

  // ------------------------------------------------------------ redresser et lire une photo
  const pixelsDe = async (p: Photo) => {
    const image = new Image();
    image.src = p.url;
    await image.decode();
    const toile = document.createElement("canvas");
    toile.width = image.naturalWidth;
    toile.height = image.naturalHeight;
    const g = toile.getContext("2d")!;
    g.drawImage(image, 0, 0);
    return { toile, pixels: g.getImageData(0, 0, toile.width, toile.height) };
  };

  // 1. la détection propose les quatre coins, 2. le professeur les ajuste, 3. la feuille est remise à plat
  const redresserPhoto = () =>
    photoVue &&
    tout(async () => {
      setInfo("");
      const { pixels } = await pixelsDe(photoVue);
      setAjuster({ photoId: photoVue.id, coins: trouverFeuille(pixels) });
    }, "Recherche de la feuille…");

  const validerRedressement = (coins: Quadrilatere, scanner: boolean) => {
    const photo = photos.find((p) => p.id === ajuster?.photoId);
    if (!photo) return;
    setAjuster(null);
    void tout(async () => {
      const { pixels } = await pixelsDe(photo);
      let plat = redresser(pixels, coins);
      if (scanner) plat = effetScanner(plat);
      const toile = document.createElement("canvas");
      toile.width = plat.width;
      toile.height = plat.height;
      toile.getContext("2d")!.putImageData(new ImageData(plat.data, plat.width, plat.height), 0, 0);
      const blob = await new Promise<Blob>((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("Redressement impossible."))), "image/jpeg", 0.92));
      ajouter(blob);
      setInfo("Feuille redressée : elle est ajoutée comme nouvelle photo.");
    }, "Redressement…");
  };

  const lireTexte = () =>
    photoVue &&
    tout(async () => {
      setInfo("");
      setLecture({ etat: "en cours", texte: "" });
      try {
        // la bibliothèque et la langue ne se chargent qu'à la première lecture
        const { createWorker } = await import("tesseract.js");
        const ouvrier = await createWorker("fra");
        const { toile } = await pixelsDe(photoVue);
        const { data } = await ouvrier.recognize(toile);
        await ouvrier.terminate();
        setLecture({ etat: "fini", texte: data.text.trim() });
      } catch (e) {
        setLecture(null);
        throw new Error(e instanceof Error && e.message ? `Lecture impossible : ${e.message}` : "Lecture impossible : vérifie ta connexion Internet.");
      }
    }, "Lecture du texte…");

  // ------------------------------------------------------------ fenêtre pour les élèves
  const ouvrirFenetre = () => {
    if (fenetre) {
      fenetre.close();
      setFenetre(null);
      return;
    }
    const f = window.open("", "maxivisu-eleves", "popup=yes,width=1100,height=700");
    if (!f) return setErreur("Le navigateur a bloqué la fenêtre : autorise les fenêtres surgissantes pour ce site.");
    f.document.title = "MaxiVisu : image pour les élèves";
    for (const n of document.head.querySelectorAll('link[rel="stylesheet"], style')) f.document.head.appendChild(n.cloneNode(true));
    f.document.documentElement.style.height = "100%";
    f.document.body.style.cssText = "margin:0;height:100%;background:#000;overflow:hidden";
    setFenetre(f);
  };

  raccourcis.current = (e) => {
    const cible = e.target as HTMLElement | null;
    if (e.ctrlKey || e.metaKey || e.altKey || cible?.closest("input, textarea, select, button, [contenteditable]")) return;
    if (e.key === " " && etat === "connecte") {
      e.preventDefault();
      declencherPhoto();
    } else if (e.key === "ArrowLeft" && photoVue) aller(indexPhoto - 1);
    else if (e.key === "ArrowRight" && photoVue) aller(indexPhoto + 1);
    else if (e.key.toLowerCase() === "r") setRideau((x) => !x);
    else if (e.key.toLowerCase() === "p") setProjecteur((p) => (p ? null : PROJECTEUR_DEPART));
  };

  const lien = `${window.location.origin}/visu?code=${code}`;
  const hauteurPhoto = pleinEcran ? "max-h-[calc(100vh-9rem)]" : grand ? "max-h-[78vh]" : "max-h-[62vh]";
  const message = local
    ? "Autorise l'appareil photo : l'image s'affiche ici."
    : etat === "connecte" ? "Prends une photo avec le téléphone, ou passe en Direct : l'image s'affiche ici." : "Scanne le QR code avec le téléphone pour commencer.";
  // la photo reprend les annotations faites sur le direct : on demande alors l'image entière, qu'elles recouvrent exactement
  const declencherPhoto = () => {
    const traceesDirect = traces[CLE_DIRECT] ?? [];
    const c = cadre.current;
    const vives: Vives | null = vue.genre === "direct" && traceesDirect.length && c?.sourceL ? { traces: traceesDirect, sourceL: c.sourceL, sourceH: c.sourceH } : null;
    if (local) {
      const v = video.current;
      if (!v) return;
      void tout(async () => ajouter(await capturerPhoto({ video: v, piste: flux?.getVideoTracks()[0] ?? null, materiel: !!capacites.zoom, vue: { zoom: 1, x: 0, y: 0 }, plein: !!vives }), false, vives ?? undefined), "Photo…");
      return;
    }
    enAttente.current = vives ? { vives, quand: Date.now() } : null;
    commander(vives ? { photo: true, plein: true } : { photo: true });
  };
  const annotable = vue.genre === "direct" ? !!flux : !!photoVue;
  const peutComparer = photos.length > (photoVue ? 1 : 0);

  const propsScene = {
    flux, vue, photos, comparaison, traces, reglages, rideau, outil, projecteur, message,
    onTraces: (cle: number, t: Trace[]) => setTraces((x) => ({ ...x, [cle]: t })),
    onProjecteur: setProjecteur,
  };
  const surCadre = useCallback((c: Cadre | undefined) => { cadre.current = c; }, []);
  const surVideo = useCallback((v: HTMLVideoElement | null) => { video.current = v; }, []);

  return (
    <div className={cn("grid gap-5", !grand && !local && "lg:grid-cols-[1fr_16rem]")}>
      <section ref={zone} aria-label="L'image du téléphone" className={cn("min-w-0 space-y-3", pleinEcran && "flex h-screen flex-col space-y-0 gap-3 bg-background p-3")}>
        <div ref={scene} {...glisser}
          className={cn("relative overflow-hidden rounded-2xl bg-black", pleinEcran ? "min-h-0 flex-1" : grand ? "h-[78vh]" : "h-[62vh]", reglages.zoom > 1 && !annoter && "cursor-grab touch-none active:cursor-grabbing")}>
          <ContenuScene {...propsScene} annoter={annoter} interactif hauteurPhoto={hauteurPhoto} onCadre={surCadre} onVideo={surVideo} />
          {fenetre && <p className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs text-white">Affichée aussi dans la fenêtre des élèves</p>}
        </div>

        <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Outils d'affichage">
          <Outil titre="Photo" disabled={etat !== "connecte"} onClick={declencherPhoto}><Camera className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Zoom +" onClick={() => zoomerVue(1, true)}><ZoomIn className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Zoom −" onClick={() => zoomerVue(-1, true)}><ZoomOut className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Tourner" onClick={() => setReglages(tourner)}><RotateCw className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Miroir" actif={reglages.miroir} onClick={() => setReglages((r) => ({ ...r, miroir: !r.miroir }))}><FlipHorizontal2 className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Noir et blanc" actif={reglages.noirEtBlanc} onClick={() => setReglages((r) => ({ ...r, noirEtBlanc: !r.noirEtBlanc }))}><Contrast className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Lumière" actif={lumiere} onClick={() => setLumiere((x) => !x)}><SunMedium className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Rideau" actif={rideau} onClick={() => setRideau((x) => !x)}><EyeOff className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Projecteur" actif={!!projecteur} onClick={() => setProjecteur((p) => (p ? null : PROJECTEUR_DEPART))}><Crosshair className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Annoter" actif={annoter && annotable} disabled={!annotable} onClick={() => setAnnoter((a) => !a)}><Pencil className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Geler" disabled={!flux || vue.genre !== "direct"} onClick={geler}><Snowflake className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Comparer" actif={comparaison !== null} disabled={comparaison === null && !peutComparer} onClick={basculerComparaison}><Columns2 className="h-4 w-4" aria-hidden="true" /></Outil>
          {photoVue && <Outil titre="Redresser" disabled={!!occupe} onClick={() => void redresserPhoto()}><Scan className="h-4 w-4" aria-hidden="true" /></Outil>}
          {photoVue && <Outil titre="Lire le texte" disabled={!!occupe} onClick={() => void lireTexte()}><ScanText className="h-4 w-4" aria-hidden="true" /></Outil>}
          {capacites.torche && (
            <Outil titre="Torche" actif={torche} onClick={() => { commander({ torche: !torche }); setTorche((t) => !t); }}><Sun className="h-4 w-4" aria-hidden="true" /></Outil>
          )}
          {!local && <Outil titre="Fenêtre élèves" actif={!!fenetre} onClick={ouvrirFenetre}><MonitorUp className="h-4 w-4" aria-hidden="true" /></Outil>}
          <Outil titre={grand ? "Réduire" : "Agrandir"} actif={grand} onClick={() => setGrand((g) => !g)}>{grand ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}</Outil>
          <Outil titre={pleinEcran ? "Quitter le plein écran" : "Plein écran"} onClick={basculerPleinEcran}><Maximize className="h-4 w-4" aria-hidden="true" /></Outil>
          {flux && vue.genre !== "direct" && <Outil titre="Retour au direct" onClick={() => setVue({ genre: "direct" })}><Radio className="h-4 w-4" aria-hidden="true" /></Outil>}
        </div>

        {ajuster && (() => {
          const p = photos.find((x) => x.id === ajuster.photoId);
          return p ? <Redressement photo={p} coinsDepart={ajuster.coins} onValider={validerRedressement} onAnnuler={() => setAjuster(null)} /> : null;
        })()}

        {lumiere && (
          <div className="grid gap-3 rounded-2xl border-2 border-border bg-card p-3 sm:grid-cols-2" role="group" aria-label="Réglages de la lumière">
            <label className="text-sm font-semibold">
              Éclaircir l'image : ×{reglages.eclat.toFixed(1).replace(".", ",")}
              <input type="range" min={ECLAT_MIN} max={ECLAT_MAX} step={0.05} value={reglages.eclat} className="mt-1 w-full" onChange={(e) => setReglages((r) => ({ ...r, eclat: Number(e.target.value) }))} />
            </label>
            {capacites.exposition && (
              <label className="text-sm font-semibold">
                Exposition de l'objectif : {exposition > 0 ? "+" : ""}{exposition.toFixed(1).replace(".", ",")}
                <input type="range" min={capacites.exposition.min} max={capacites.exposition.max} step={capacites.exposition.pas} value={exposition} className="mt-1 w-full"
                  onChange={(e) => { const v = Number(e.target.value); setExposition(v); commander({ exposition: v }); }} />
              </label>
            )}
            <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setReglages((r) => ({ ...r, eclat: 1 }))} disabled={reglages.eclat === 1}>Luminosité normale</Button>
              {capacites.focus && <Button type="button" variant="outline" size="sm" onClick={() => commander({ focus: { x: 0.5, y: 0.5 } })}>Faire le point au centre</Button>}
              {flux && !capacites.exposition && <p className="text-xs text-muted-foreground">Ce téléphone ne laisse pas régler l'exposition de l'objectif : l'éclaircissement se fait sur l'image.</p>}
            </div>
          </div>
        )}

        {comparaison !== null && (
          <label className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-border bg-card p-3 text-sm font-semibold">
            À droite :
            <select className="rounded-lg border border-input bg-background px-2 py-1" value={comparaison} onChange={(e) => setComparaison(Number(e.target.value))}>
              {photos.map((p, i) => <option key={p.id} value={p.id}>Photo {i + 1}</option>)}
            </select>
            <span className="text-xs font-normal text-muted-foreground">Les deux images partagent le zoom : zoomer sur une zone la montre des deux côtés.</span>
          </label>
        )}

        {annoter && annotable && (
          <BarreAnnotation
            outil={outil}
            onOutil={setOutil}
            peutAnnuler={(traces[cleTraces] ?? []).length > 0}
            onAnnuler={() => setTraces((x) => ({ ...x, [cleTraces]: (x[cleTraces] ?? []).slice(0, -1) }))}
            onToutEffacer={() => setTraces((x) => ({ ...x, [cleTraces]: [] }))}
            onEnregistrer={() => void enregistrerImage()}
          />
        )}

        {(occupe || info) && <p role="status" className="flex items-center gap-2 rounded-xl bg-muted p-3 text-sm">{occupe && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{occupe || info}</p>}
        {erreur && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{erreur}</p>}

        {lecture && (
          <div className="space-y-2 rounded-2xl border-2 border-border bg-card p-3">
            <p className="text-sm font-semibold">Texte lu sur la photo</p>
            {lecture.etat === "en cours" ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Lecture en cours (la première fois, la langue se charge : cela peut prendre un moment)…</p>
            ) : (
              <>
                <textarea readOnly value={lecture.texte || "Aucun texte reconnu."} rows={6} className="w-full rounded-lg border border-input bg-background p-2 text-sm" aria-label="Texte lu sur la photo" />
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => void navigator.clipboard?.writeText(lecture.texte)}>Copier le texte</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setLecture(null)}>Fermer</Button>
                  <p className="text-xs text-muted-foreground">La lecture marche bien sur du texte imprimé, mal sur l'écriture à la main et les formules. Relis toujours.</p>
                </div>
              </>
            )}
          </div>
        )}

        {photos.length > 0 && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">Photos de la séance ({photos.length})</p>
              {photoVue && (
                <>
                  <Button type="button" size="icon" variant="outline" className="h-8 w-8" aria-label="Photo précédente" disabled={indexPhoto <= 0} onClick={() => aller(indexPhoto - 1)}><ChevronLeft className="h-4 w-4" aria-hidden="true" /></Button>
                  <span className="text-sm tabular-nums" aria-live="polite">{indexPhoto + 1} / {photos.length}</span>
                  <Button type="button" size="icon" variant="outline" className="h-8 w-8" aria-label="Photo suivante" disabled={indexPhoto >= photos.length - 1} onClick={() => aller(indexPhoto + 1)}><ChevronRight className="h-4 w-4" aria-hidden="true" /></Button>
                </>
              )}
              <Button type="button" size="sm" variant="outline" className="ml-auto gap-1.5" disabled={!!occupe} onClick={() => void enregistrerToutPdf()}><FileDown className="h-4 w-4" aria-hidden="true" /> Tout enregistrer en PDF</Button>
            </div>
            <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Les photos reçues pendant cette séance">
              {photos.map((p, i) => (
                <li key={p.id} className="shrink-0">
                  <button type="button" onClick={() => aller(i)} aria-label={`Photo ${i + 1}`}
                    className={cn("block overflow-hidden rounded-lg border-2 outline-none focus-visible:ring-2 focus-visible:ring-ring", vue.genre === "photo" && vue.id === p.id ? "border-primary" : "border-border")}>
                    <img src={p.url} alt="" className="h-16 w-24 object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {!local && <aside className="space-y-3">
        <div className="card-sticker space-y-3 bg-card p-4 text-center">
          <div className="mx-auto w-fit rounded-xl bg-white p-2"><QRCodeSVG value={lien} size={176} level="M" /></div>
          <p className="text-sm text-muted-foreground">ou ouvre <strong>maximaths.com/visu</strong> sur le téléphone et tape le code</p>
          <p className="select-all font-display text-3xl font-bold tracking-[0.3em]" aria-label={`Code de séance ${code.split("").join(" ")}`}>{code}</p>
          <p className="flex items-center justify-center gap-2 text-sm font-semibold" role="status">
            {etat === "connexion" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Smartphone className={cn("h-4 w-4", etat === "connecte" && "text-emerald-600")} aria-hidden="true" />}
            {ETATS[etat]}
          </p>
          <div className="flex flex-col gap-2">
            {etat !== "attente" && <Button variant="outline" size="sm" onClick={nouveauTelephone}>Changer de téléphone</Button>}
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => { setPhotos([]); setTraces({}); setAnnoter(false); setComparaison(null); setProjecteur(null); setLecture(null); setVue({ genre: "direct" }); setFlux(null); setCapacites(SANS_CAPACITES); setCode(nouveauCode()); }}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Nouveau code
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Raccourcis : espace pour prendre une photo à distance, flèches pour changer de photo, R pour le rideau, P pour le projecteur.</p>
        <p className="text-xs text-muted-foreground">Rien n'est envoyé ni enregistré sur un serveur : les photos restent dans cette page et disparaissent quand tu la fermes, sauf celles que tu enregistres toi-même sur ton appareil.</p>
      </aside>}

      {fenetre && createPortal(
        <div className="h-screen w-screen">
          <ContenuScene {...propsScene} annoter={false} interactif={false} hauteurPhoto="max-h-screen" />
        </div>,
        fenetre.document.body,
      )}
    </div>
  );
};

export default PageProfesseur;
