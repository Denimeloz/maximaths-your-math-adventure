// MaxiVisu : un PDF avec une photo par page, construit sans bibliothèque (les photos sont déjà des JPEG, le PDF les embarque telles quelles).
// Module sans React ni alias, pour être testé directement : node --test tests/visu/

export interface PagePdf {
  jpeg: Uint8Array;
  largeur: number;
  hauteur: number;
}

/** La taille de la page en points : le grand côté de la photo fait 842 pt (un A4), sans jamais déformer la photo. */
export function taillePage(largeur: number, hauteur: number): { l: number; h: number } {
  const echelle = 842 / Math.max(largeur, hauteur);
  return { l: Math.round(largeur * echelle * 100) / 100, h: Math.round(hauteur * echelle * 100) / 100 };
}

export function construirePdf(pages: PagePdf[]): Uint8Array {
  if (!pages.length) throw new Error("Aucune photo à enregistrer.");
  const texte = new TextEncoder();
  const morceaux: Uint8Array[] = [];
  const positions: number[] = [];
  let longueur = 0;
  const ecrire = (m: string | Uint8Array) => {
    const octets = typeof m === "string" ? texte.encode(m) : m;
    morceaux.push(octets);
    longueur += octets.length;
  };
  const objet = (numero: number, contenu: (string | Uint8Array)[]) => {
    positions[numero] = longueur;
    ecrire(`${numero} 0 obj\n`);
    contenu.forEach(ecrire);
    ecrire("\nendobj\n");
  };

  // 1 : catalogue, 2 : liste des pages, puis pour chaque page : la page, son contenu, son image
  const numeroPage = (i: number) => 3 + i * 3;
  ecrire("%PDF-1.4\n%âãÏÓ\n");
  objet(1, ["<< /Type /Catalog /Pages 2 0 R >>"]);
  objet(2, [`<< /Type /Pages /Kids [${pages.map((_, i) => `${numeroPage(i)} 0 R`).join(" ")}] /Count ${pages.length} >>`]);
  pages.forEach((p, i) => {
    const { l, h } = taillePage(p.largeur, p.hauteur);
    const n = numeroPage(i);
    const dessin = `q ${l} 0 0 ${h} 0 0 cm /Im0 Do Q`;
    objet(n, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${l} ${h}] /Resources << /XObject << /Im0 ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`]);
    objet(n + 1, [`<< /Length ${dessin.length} >>\nstream\n${dessin}\nendstream`]);
    objet(n + 2, [
      `<< /Type /XObject /Subtype /Image /Width ${p.largeur} /Height ${p.hauteur} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`,
      p.jpeg,
      "\nendstream",
    ]);
  });

  const total = 3 + pages.length * 3;
  const debutXref = longueur;
  ecrire(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) ecrire(`${String(positions[n]).padStart(10, "0")} 00000 n \n`);
  ecrire(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${debutXref}\n%%EOF\n`);

  const pdf = new Uint8Array(longueur);
  let place = 0;
  for (const m of morceaux) {
    pdf.set(m, place);
    place += m.length;
  }
  return pdf;
}
