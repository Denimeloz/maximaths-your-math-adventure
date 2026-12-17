// MaxiVisu : la taille que prend vraiment l'image d'une vidéo dans sa boîte (les bandes noires ne comptent pas),
// pour que le zoom et les déplacements aient le même sens sur le téléphone et sur l'ordinateur.
import { useEffect, useState, type RefObject } from "react";
import { cadreAffiche } from "@/lib/visu/outils";

export function useCadre(video: RefObject<HTMLVideoElement | null>, actif: boolean): ReturnType<typeof cadreAffiche> | undefined {
  const [cadre, setCadre] = useState<ReturnType<typeof cadreAffiche>>();

  useEffect(() => {
    const v = video.current;
    if (!v || !actif) return;
    const mesurer = () => setCadre(cadreAffiche(v.clientWidth, v.clientHeight, v.videoWidth, v.videoHeight));
    mesurer();
    const observateur = new ResizeObserver(mesurer);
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
