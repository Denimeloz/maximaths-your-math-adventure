// MaxiVisu : enregistrer une photo avec ses annotations (un fichier PNG sur l'appareil du professeur, rien sur un serveur).
import type { Trace } from "./outils";

/** Dessine les traces sur une image déjà posée dans le canevas (coordonnées en pixels du canevas). */
export function dessinerTraces(g: CanvasRenderingContext2D, traces: Trace[]): void {
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const t of traces) {
    if (t.genre === "trait") {
      g.globalAlpha = t.opacite;
      g.strokeStyle = t.couleur;
      g.lineWidth = t.largeur;
      g.beginPath();
      t.points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (t.points.length === 1) g.lineTo(t.points[0][0] + 0.01, t.points[0][1]);
      g.stroke();
    } else {
      g.globalAlpha = 1;
      g.font = `${t.taille}px sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(t.emoji, t.x, t.y);
    }
  }
  g.globalAlpha = 1;
}

export async function photoAnnotee(url: string, largeur: number, hauteur: number, traces: Trace[], format: "png" | "jpeg" = "png"): Promise<Blob> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const toile = document.createElement("canvas");
  toile.width = largeur;
  toile.height = hauteur;
  const g = toile.getContext("2d")!;
  g.drawImage(image, 0, 0, largeur, hauteur);
  dessinerTraces(g, traces);
  return new Promise((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("Enregistrement impossible"))), `image/${format}`, 0.9));
}

export async function telechargerPhoto(url: string, largeur: number, hauteur: number, traces: Trace[], nom: string): Promise<void> {
  const blob = await photoAnnotee(url, largeur, hauteur, traces);
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(blob);
  lien.download = nom;
  lien.click();
  window.setTimeout(() => URL.revokeObjectURL(lien.href), 5000);
}

/** Toutes les photos de la séance (avec leurs annotations) dans un seul PDF, une photo par page. */
export async function enregistrerPdf(photos: { url: string; largeur: number; hauteur: number; traces: Trace[] }[], nom: string): Promise<void> {
  const { construirePdf } = await import("./pdf");
  const pages = [];
  for (const p of photos) {
    const jpeg = await photoAnnotee(p.url, p.largeur, p.hauteur, p.traces, "jpeg");
    pages.push({ jpeg: new Uint8Array(await jpeg.arrayBuffer()), largeur: p.largeur, hauteur: p.hauteur });
  }
  const pdf = construirePdf(pages);
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(new Blob([pdf as BlobPart], { type: "application/pdf" }));
  lien.download = nom;
  lien.click();
  window.setTimeout(() => URL.revokeObjectURL(lien.href), 5000);
}
