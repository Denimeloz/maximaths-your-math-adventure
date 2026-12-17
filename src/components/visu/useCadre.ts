// MaxiVisu : la taille que prend vraiment l'image d'une vidéo dans sa boîte (les bandes noires ne comptent pas),
// pour que le zoom et les déplacements aient le même sens sur le téléphone et sur l'ordinateur.
import { useEffect, useState, type RefObject } from "react";
import { cadreAffiche } from "@/lib/visu/outils";

export type Cadre = ReturnType<typeof cadreAffiche> & { sourceL: number; sourceH: number };

export function useCadre(video: RefObject<HTMLVideoElement | null>, actif: boolean): Cadre | undefined {
  const [cadre, setCadre] = useState<Cadre>();

  useEffect(() => {
    const v = video.current;
    if (!v || !actif) return;
    const mesurer = () => setCadre({ ...cadreAffiche(v.clientWidth, v.clientHeight, v.videoWidth, v.videoHeight), sourceL: v.videoWidth, sourceH: v.videoHeight });
    mesurer();
    // l'élément peut vivre dans une autre fenêtre (fenêtre pour les élèves) : on utilise l'observateur de sa fenêtre
    const Observateur = (v.ownerDocument.defaultView as (Window & typeof globalThis) | null)?.ResizeObserver ?? ResizeObserver;
    const observateur = new Observateur(mesurer);
    observateur.observe(v);
    v.addEventListener("loadedmetadata", mesurer);
    v.addEventListener("resize", mesurer);
    return () => {
      observateur.disconnect();
      v.removeEventListener("loadedmetadata", mesurer);
      v.removeEventListener("resize", mesurer);
    };
  }, [video, actif]);

  return actif ? cadre : undefined;
}
