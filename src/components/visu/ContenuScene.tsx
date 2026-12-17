// MaxiVisu : ce qu'on voit sur l'écran noir (le direct ou une photo, ses annotations, le projecteur, le rideau).
// Le même composant sert à l'écran du professeur et à la fenêtre pour les élèves (partagée dans Meet, Zoom ou Teams).
import { useCallback, useEffect, useRef } from "react";
import { CalqueAnnotation } from "@/components/visu/Annotation";
import { useCadre, type Cadre } from "@/components/visu/useCadre";
import { deplacerProjecteur, redimensionnerProjecteur, styleImage, type Outil, type Projecteur, type Reglages, type Trace } from "@/lib/visu/outils";
import { cn } from "@/lib/utils";

export interface Photo {
  id: number;
  url: string;
  largeur: number;
  hauteur: number;
}

export type Vue = { genre: "direct" } | { genre: "photo"; id: number };

/** Les annotations du direct sont rangées sous la clé 0 (les photos ont des numéros à partir de 1). */
export const CLE_DIRECT = 0;

interface Props {
  flux: MediaStream | null;
  vue: Vue;
  photos: Photo[];
  /** Une deuxième photo, à droite de l'image principale. */
  comparaison: number | null;
  traces: Record<number, Trace[]>;
  reglages: Reglages;
  rideau: boolean;
  outil: Outil;
  /** Faux sur la fenêtre des élèves : on regarde seulement. */
  interactif: boolean;
  annoter: boolean;
  onTraces?: (cle: number, traces: Trace[]) => void;
  projecteur: Projecteur | null;
  onProjecteur?: (p: Projecteur) => void;
  hauteurPhoto: string;
  message: string;
  onCadre?: (c: Cadre | undefined) => void;
  onVideo?: (v: HTMLVideoElement | null) => void;
}

const CadreProjecteur = ({ p, onChange, interactif }: { p: Projecteur; onChange?: (p: Projecteur) => void; interactif: boolean }) => {
  const depart = useRef<{ x: number; y: number } | null>(null);
  const bouger = (e: React.PointerEvent, action: (dx: number, dy: number) => void) => {
    const d = depart.current;
    const boite = e.currentTarget.closest("[data-projecteur-zone]")?.getBoundingClientRect();
    if (!d || !boite) return;
    depart.current = { x: e.clientX, y: e.clientY };
    action((e.clientX - d.x) / boite.width, (e.clientY - d.y) / boite.height);
  };
  const prendre = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    depart.current = { x: e.clientX, y: e.clientY };
  };
  const lacher = () => { depart.current = null; };
  return (
    <div data-projecteur-zone className="pointer-events-none absolute inset-0">
      <div
        className={cn("absolute rounded-md border-2 border-dashed border-white/80", interactif && "pointer-events-auto cursor-move touch-none")}
        style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.l * 100}%`, height: `${p.h * 100}%`, boxShadow: "0 0 0 9999px rgba(0,0,0,0.85)" }}
        onPointerDown={interactif ? prendre : undefined}
        onPointerMove={interactif ? (e) => bouger(e, (dx, dy) => onChange?.(deplacerProjecteur(p, dx, dy))) : undefined}
        onPointerUp={lacher}
        onPointerCancel={lacher}
        aria-label="Projecteur : déplace le cadre pour montrer une partie de l'image"
      >
        {interactif && (
          <span
            className="absolute -bottom-3 -right-3 h-7 w-7 cursor-nwse-resize touch-none rounded-full border-2 border-white bg-primary"
            onPointerDown={prendre}
            onPointerMove={(e) => { e.stopPropagation(); bouger(e, (dl, dh) => onChange?.(redimensionnerProjecteur(p, dl, dh))); }}
            onPointerUp={lacher}
            onPointerCancel={lacher}
            aria-label="Agrandir ou réduire le projecteur"
          />
        )}
      </div>
    </div>
  );
};

const ContenuScene = ({ flux, vue, photos, comparaison, traces, reglages, rideau, outil, interactif, annoter, onTraces, projecteur, onProjecteur, hauteurPhoto, message, onCadre, onVideo }: Props) => {
  const video = useRef<HTMLVideoElement | null>(null);
  const direct = !!flux && vue.genre === "direct";
  const cadre = useCadre(video, direct);
  const style = styleImage(reglages, cadre);
  const photo = vue.genre === "photo" ? photos.find((p) => p.id === vue.id) : undefined;
  const seconde = comparaison !== null ? photos.find((p) => p.id === comparaison) : undefined;

  useEffect(() => { onCadre?.(cadre); }, [cadre, onCadre]);

  // la vidéo peut être remontée quand la disposition change : on lui redonne le flux à chaque fois
  const poserVideo = useCallback((el: HTMLVideoElement | null) => {
    video.current = el;
    if (el) el.srcObject = flux;
    onVideo?.(el);
  }, [flux, onVideo]);

  const photoPanneau = (p: Photo, principal: boolean) => (
    <div className="relative flex h-full min-w-0 flex-1 items-center justify-center overflow-hidden">
      <div className="relative inline-block max-h-full max-w-full transition-transform" style={style}>
        <img src={p.url} alt={principal ? "La photo envoyée par le téléphone" : "La photo à comparer"} draggable={false} className={cn("block max-w-full select-none", hauteurPhoto)} />
        <CalqueAnnotation largeur={p.largeur} hauteur={p.hauteur} traces={traces[p.id] ?? []} outil={outil} actif={interactif && annoter && principal}
          onTraces={(t) => onTraces?.(p.id, t)} />
      </div>
    </div>
  );

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black">
      {direct ? (
        <div className={cn("flex h-full w-full", seconde && "gap-1")}>
          <div className="relative h-full min-w-0 flex-1 overflow-hidden">
            <div className="absolute inset-0 transition-transform" style={style}>
              <video ref={poserVideo} autoPlay muted playsInline className="h-full w-full object-contain" aria-label="Le direct du téléphone" />
              {cadre && cadre.sourceL > 0 && (
                <CalqueAnnotation largeur={cadre.sourceL} hauteur={cadre.sourceH} traces={traces[CLE_DIRECT] ?? []} outil={outil} actif={interactif && annoter}
                  onTraces={(t) => onTraces?.(CLE_DIRECT, t)} />
              )}
            </div>
          </div>
          {seconde && photoPanneau(seconde, false)}
        </div>
      ) : photo ? (
        <div className={cn("flex h-full w-full", seconde && "gap-1")}>
          {photoPanneau(photo, true)}
          {seconde && photoPanneau(seconde, false)}
        </div>
      ) : (
        <p className="max-w-sm px-6 text-center text-white/80">{message}</p>
      )}
      {rideau && <div className="absolute inset-0 flex items-center justify-center bg-neutral-900 text-white/60">Image masquée</div>}
      {projecteur && <CadreProjecteur p={projecteur} onChange={onProjecteur} interactif={interactif} />}
    </div>
  );
};

export default ContenuScene;
