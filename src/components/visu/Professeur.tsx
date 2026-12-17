// MaxiVisu, côté professeur : le code et le QR code, puis l'image du téléphone en grand avec ses outils.
import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Contrast, EyeOff, FlipHorizontal2, Loader2, Maximize, Pencil, Radio, RefreshCw, RotateCw, Snowflake, Smartphone, Sun, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BarreAnnotation, CalqueAnnotation } from "@/components/visu/Annotation";
import { Professeur, type EtatLiaison } from "@/lib/visu/liaison";
import { telechargerPhoto } from "@/lib/visu/export";
import { OUTIL_DEPART, REGLAGES_DEPART, nouveauCode, styleImage, tourner, zoomer, type Outil as OutilDessin, type Reglages, type Trace } from "@/lib/visu/outils";
import { cn } from "@/lib/utils";

interface Photo {
  id: number;
  url: string;
  largeur: number;
  hauteur: number;
}

type Vue = { genre: "direct" } | { genre: "photo"; id: number };

const ETATS: Record<EtatLiaison, string> = {
  attente: "En attente d'un téléphone",
  connexion: "Connexion…",
  connecte: "Téléphone connecté",
  perdu: "Liaison perdue : rescanne le QR code",
};

const Outil = ({ titre, actif, onClick, children, disabled }: { titre: string; actif?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
  <Button type="button" variant={actif ? "default" : "outline"} size="sm" aria-pressed={actif} aria-label={titre} title={titre} disabled={disabled} onClick={onClick} className="gap-1.5">
    {children}
    <span className="hidden sm:inline">{titre}</span>
  </Button>
);

const PageProfesseur = () => {
  const [code, setCode] = useState(nouveauCode);
  const [etat, setEtat] = useState<EtatLiaison>("attente");
  const [erreur, setErreur] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [vue, setVue] = useState<Vue>({ genre: "direct" });
  const [flux, setFlux] = useState<MediaStream | null>(null);
  const [reglages, setReglages] = useState<Reglages>(REGLAGES_DEPART);
  const [rideau, setRideau] = useState(false);
  const [torche, setTorche] = useState<{ dispo: boolean; allumee: boolean }>({ dispo: false, allumee: false });
  const [annoter, setAnnoter] = useState(false);
  const [outil, setOutil] = useState<OutilDessin>(OUTIL_DEPART);
  const [traces, setTraces] = useState<Record<number, Trace[]>>({});
  const video = useRef<HTMLVideoElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const liaison = useRef<Professeur | null>(null);
  const suivante = useRef(1);
  const urls = useRef<string[]>([]);

  const ajouter = useCallback((jpeg: Blob, pourAnnoter = false) => {
    const url = URL.createObjectURL(jpeg);
    urls.current.push(url);
    const image = new Image();
    image.onload = () => {
      const id = suivante.current++;
      setPhotos((p) => [...p, { id, url, largeur: image.naturalWidth, hauteur: image.naturalHeight }]);
      setVue({ genre: "photo", id });
      setReglages((r) => ({ ...REGLAGES_DEPART, noirEtBlanc: r.noirEtBlanc }));
      setAnnoter(pourAnnoter);
    };
    image.src = url;
  }, []);

  useEffect(() => {
    const l = new Professeur(code, {
      onEtat: setEtat,
      onPhoto: (jpeg) => ajouter(jpeg),
      onFlux: (f) => {
        setFlux(f);
        if (f) setVue({ genre: "direct" });
      },
      onTorche: (dispo) => setTorche({ dispo, allumee: false }),
    });
    liaison.current = l;
    l.demarrer().catch((e) => setErreur(e instanceof Error ? e.message : "Connexion impossible."));
    return () => l.arreter();
  }, [code, ajouter]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  useEffect(() => {
    if (video.current) video.current.srcObject = flux;
  }, [flux, vue]);

  const photoVue = vue.genre === "photo" ? photos.find((p) => p.id === vue.id) : undefined;
  const style = styleImage(reglages);

  const geler = (pourAnnoter = false) => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const toile = document.createElement("canvas");
    toile.width = v.videoWidth;
    toile.height = v.videoHeight;
    toile.getContext("2d")!.drawImage(v, 0, 0);
    toile.toBlob((b) => b && ajouter(b, pourAnnoter), "image/jpeg", 0.9);
  };

  const nouveauTelephone = () => {
    liaison.current?.oublier();
    setFlux(null);
    setTorche({ dispo: false, allumee: false });
  };

  const lien = `${window.location.origin}/visu?code=${code}`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_16rem]">
      <section aria-label="L'image du téléphone" className="min-w-0 space-y-3">
        <div ref={scene} className="relative flex h-[62vh] items-center justify-center overflow-hidden rounded-2xl bg-black">
          {flux && vue.genre === "direct" ? (
            <video ref={video} autoPlay muted playsInline className="h-full w-full object-contain transition-transform" style={style} aria-label="Le direct du téléphone" />
          ) : photoVue ? (
            <div className="relative inline-block max-h-full max-w-full transition-transform" style={style}>
              <img src={photoVue.url} alt="La photo envoyée par le téléphone" draggable={false} className="block max-h-[62vh] max-w-full select-none" />
              <CalqueAnnotation largeur={photoVue.largeur} hauteur={photoVue.hauteur} traces={traces[photoVue.id] ?? []} outil={outil} actif={annoter}
                onTraces={(t) => setTraces((x) => ({ ...x, [photoVue.id]: t }))} />
            </div>
          ) : (
            <p className="max-w-sm px-6 text-center text-white/80">
              {etat === "connecte" ? "Prends une photo avec le téléphone, ou passe en Direct : l'image s'affiche ici." : "Scanne le QR code avec le téléphone pour commencer."}
            </p>
          )}
          {rideau && <div className="absolute inset-0 flex items-center justify-center bg-neutral-900 text-white/60">Image masquée</div>}
        </div>

        <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Outils d'affichage">
          <Outil titre="Zoom +" onClick={() => setReglages((r) => zoomer(r, 0.5))}><ZoomIn className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Zoom −" onClick={() => setReglages((r) => zoomer(r, -0.5))}><ZoomOut className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Tourner" onClick={() => setReglages(tourner)}><RotateCw className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Miroir" actif={reglages.miroir} onClick={() => setReglages((r) => ({ ...r, miroir: !r.miroir }))}><FlipHorizontal2 className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Noir et blanc" actif={reglages.noirEtBlanc} onClick={() => setReglages((r) => ({ ...r, noirEtBlanc: !r.noirEtBlanc }))}><Contrast className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Rideau" actif={rideau} onClick={() => setRideau((x) => !x)}><EyeOff className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Annoter" actif={annoter && !!photoVue} disabled={vue.genre === "direct" ? !flux : !photoVue} onClick={() => (vue.genre === "direct" ? geler(true) : setAnnoter((a) => !a))}><Pencil className="h-4 w-4" aria-hidden="true" /></Outil>
          <Outil titre="Geler" disabled={!flux || vue.genre !== "direct"} onClick={() => geler()}><Snowflake className="h-4 w-4" aria-hidden="true" /></Outil>
          {torche.dispo && (
            <Outil titre="Torche" actif={torche.allumee} onClick={() => { liaison.current?.commande({ torche: !torche.allumee }); setTorche((t) => ({ ...t, allumee: !t.allumee })); }}><Sun className="h-4 w-4" aria-hidden="true" /></Outil>
          )}
          <Outil titre="Plein écran" onClick={() => void scene.current?.requestFullscreen?.()}><Maximize className="h-4 w-4" aria-hidden="true" /></Outil>
          {flux && vue.genre !== "direct" && <Outil titre="Retour au direct" onClick={() => setVue({ genre: "direct" })}><Radio className="h-4 w-4" aria-hidden="true" /></Outil>}
        </div>

        {annoter && photoVue && (
          <BarreAnnotation
            outil={outil}
            onOutil={setOutil}
            peutAnnuler={(traces[photoVue.id] ?? []).length > 0}
            onAnnuler={() => setTraces((x) => ({ ...x, [photoVue.id]: (x[photoVue.id] ?? []).slice(0, -1) }))}
            onToutEffacer={() => setTraces((x) => ({ ...x, [photoVue.id]: [] }))}
            onEnregistrer={() => void telechargerPhoto(photoVue.url, photoVue.largeur, photoVue.hauteur, traces[photoVue.id] ?? [], `copie-${photoVue.id}.png`).catch((e) => setErreur(e instanceof Error ? e.message : "Enregistrement impossible."))}
          />
        )}

        {photos.length > 0 && (
          <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Les photos reçues pendant cette séance">
            {photos.map((p, i) => (
              <li key={p.id} className="shrink-0">
                <button type="button" onClick={() => { setVue({ genre: "photo", id: p.id }); setReglages((r) => ({ ...REGLAGES_DEPART, noirEtBlanc: r.noirEtBlanc })); }}
                  aria-label={`Photo ${i + 1}`}
                  className={cn("block overflow-hidden rounded-lg border-2 outline-none focus-visible:ring-2 focus-visible:ring-ring", vue.genre === "photo" && vue.id === p.id ? "border-primary" : "border-border")}>
                  <img src={p.url} alt="" className="h-16 w-24 object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="space-y-3">
        <div className="card-sticker space-y-3 bg-card p-4 text-center">
          <div className="mx-auto w-fit rounded-xl bg-white p-2"><QRCodeSVG value={lien} size={176} level="M" /></div>
          <p className="text-sm text-muted-foreground">ou ouvre <strong>maximaths.com/visu</strong> sur le téléphone et tape le code</p>
          <p className="select-all font-display text-3xl font-bold tracking-[0.3em]" aria-label={`Code de séance ${code.split("").join(" ")}`}>{code}</p>
          <p className="flex items-center justify-center gap-2 text-sm font-semibold" role="status">
            {etat === "connexion" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Smartphone className={cn("h-4 w-4", etat === "connecte" && "text-emerald-600")} aria-hidden="true" />}
            {ETATS[etat]}
          </p>
          {erreur && <p role="alert" className="rounded-lg bg-destructive/10 p-2 text-sm text-destructive">{erreur}</p>}
          <div className="flex flex-col gap-2">
            {etat !== "attente" && <Button variant="outline" size="sm" onClick={nouveauTelephone}>Changer de téléphone</Button>}
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => { setPhotos([]); setTraces({}); setAnnoter(false); setVue({ genre: "direct" }); setFlux(null); setCode(nouveauCode()); }}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Nouveau code
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Rien n'est envoyé ni enregistré sur un serveur : les photos restent dans cette page et disparaissent quand tu la fermes, sauf celles que tu enregistres toi-même sur ton appareil.</p>
      </aside>
    </div>
  );
};

export default PageProfesseur;
