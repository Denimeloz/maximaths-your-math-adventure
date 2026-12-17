// MaxiVisu : prendre une photo avec la caméra du téléphone (page du téléphone, et téléphone de l'admin seul).
import { dessinerTraces } from "./export";
import { tailleReduite, transformerTraces, type Trace } from "./outils";

interface Options {
  video: HTMLVideoElement;
  piste: MediaStreamTrack | null;
  /** Le zoom est celui de l'objectif : l'image est déjà zoomée. */
  materiel: boolean;
  /** Le zoom numérique du téléphone : la photo est la zone visible. */
  vue: { zoom: number; x: number; y: number };
  /** Toute l'image de la vidéo, sans recadrage ni photo haute résolution : ce que les annotations du direct recouvrent exactement. */
  plein?: boolean;
  /** À dessiner dans la photo (coordonnées de l'image de la vidéo). */
  traces?: Trace[];
}

type CaptureImage = new (p: MediaStreamTrack) => { takePhoto: () => Promise<Blob> };

export async function capturerPhoto({ video, piste, materiel, vue, plein = false, traces = [] }: Options): Promise<Blob> {
  const toile = document.createElement("canvas");
  const Capture = (window as unknown as { ImageCapture?: CaptureImage }).ImageCapture;
  let fait = false;
  // haute résolution : l'appareil photo complet (quand le navigateur le permet, que le zoom n'est pas un recadrage et qu'il n'y a rien à dessiner dessus)
  if (!plein && !traces.length && piste && Capture && (materiel || vue.zoom === 1)) {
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
    if (!video.videoWidth) throw new Error("La caméra n'est pas prête.");
    // zoom numérique : la photo est la zone recadrée ; zoom de l'objectif : l'image est déjà zoomée ; « plein » : tout le cadre
    const z = plein || materiel ? 1 : vue.zoom;
    const dx = plein || materiel ? 0 : vue.x;
    const dy = plein || materiel ? 0 : vue.y;
    const sl = video.videoWidth / z;
    const sh = video.videoHeight / z;
    const sx = (0.5 + dx) * video.videoWidth - sl / 2;
    const sy = (0.5 + dy) * video.videoHeight - sh / 2;
    const { largeur, hauteur } = tailleReduite(sl, sh, 2400);
    toile.width = largeur;
    toile.height = hauteur;
    const g = toile.getContext("2d")!;
    g.drawImage(video, sx, sy, sl, sh, 0, 0, largeur, hauteur);
    // ce qui a été dessiné sur le direct se retrouve dans la photo, au même endroit
    if (traces.length) dessinerTraces(g, transformerTraces(traces, { dx: -sx, dy: -sy, kx: largeur / sl, ky: hauteur / sh }));
  }
  return new Promise<Blob>((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("Photo impossible"))), "image/jpeg", 0.85));
}
