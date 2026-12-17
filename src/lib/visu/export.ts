// MaxiVisu : enregistrer une photo avec ses annotations (un fichier PNG sur l'appareil du professeur, rien sur un serveur).
import type { Trace } from "./outils";

export async function photoAnnotee(url: string, largeur: number, hauteur: number, traces: Trace[]): Promise<Blob> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const toile = document.createElement("canvas");
  toile.width = largeur;
  toile.height = hauteur;
  const g = toile.getContext("2d")!;
  g.drawImage(image, 0, 0, largeur, hauteur);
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
  return new Promise((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("Enregistrement impossible"))), "image/png"));
}

export async function telechargerPhoto(url: string, largeur: number, hauteur: number, traces: Trace[], nom: string): Promise<void> {
  const blob = await photoAnnotee(url, largeur, hauteur, traces);
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(blob);
  lien.download = nom;
  lien.click();
  window.setTimeout(() => URL.revokeObjectURL(lien.href), 5000);
}
