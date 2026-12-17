// MaxiVisu : redresser une feuille ou un cahier photographié de travers, comme un scanner.
// On cherche la grande zone claire de la photo (la feuille sur la table), on repère ses quatre coins, puis on corrige la perspective.
// Module sans React ni navigateur (il travaille sur les pixels RGBA), pour être testé directement : node --test tests/visu/

export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export type Point = [number, number];
/** Haut gauche, haut droite, bas droite, bas gauche. */
export type Quadrilatere = [Point, Point, Point, Point];

const TAILLE_ANALYSE = 320;

/** Le seuil de Otsu : sépare au mieux le sombre (la table) du clair (la feuille). */
function seuilOtsu(histogramme: number[], total: number): number {
  let somme = 0;
  for (let i = 0; i < 256; i++) somme += i * histogramme[i];
  let sommeFond = 0;
  let poidsFond = 0;
  let meilleur = 0;
  let seuil = 128;
  for (let t = 0; t < 256; t++) {
    poidsFond += histogramme[t];
    if (!poidsFond) continue;
    const poidsForme = total - poidsFond;
    if (!poidsForme) break;
    sommeFond += t * histogramme[t];
    const ecart = (sommeFond / poidsFond - (somme - sommeFond) / poidsForme) ** 2 * poidsFond * poidsForme;
    if (ecart > meilleur) {
      meilleur = ecart;
      seuil = t;
    }
  }
  return seuil;
}

/** Bouche les petits trous du clair (lignes du cahier, écriture) : un dilaté puis un érodé de rayon r, en deux passes (horizontale puis verticale). */
function fermer(masque: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const passe = (src: Uint8Array, valeur: 0 | 1): Uint8Array => {
    // valeur 1 : dilatation (un voisin clair suffit) ; valeur 0 : érosion (un voisin sombre suffit)
    const a = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let r1 = valeur ? 0 : 1;
        for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) {
          if (valeur ? src[y * w + k] : !src[y * w + k]) { r1 = valeur ? 1 : 0; break; }
        }
        a[y * w + x] = r1;
      }
    }
    const b = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let r1 = valeur ? 0 : 1;
        for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) {
          if (valeur ? a[k * w + x] : !a[k * w + x]) { r1 = valeur ? 1 : 0; break; }
        }
        b[y * w + x] = r1;
      }
    }
    return b;
  };
  return passe(passe(masque, 1), 0);
}

const aire = (q: Point[]) => Math.abs(q.reduce((s, [x, y], i) => s + x * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * y, 0)) / 2;

function convexe(q: Point[]): boolean {
  let signe = 0;
  for (let i = 0; i < q.length; i++) {
    const [ax, ay] = q[i];
    const [bx, by] = q[(i + 1) % q.length];
    const [cx, cy] = q[(i + 2) % q.length];
    const p = (bx - ax) * (cy - by) - (by - ay) * (cx - bx);
    if (p === 0) return false;
    if (signe && Math.sign(p) !== signe) return false;
    signe = Math.sign(p);
  }
  return true;
}

/** Les quatre coins de la feuille, en pixels de la photo ; null si on ne la trouve pas (feuille qui remplit déjà l'image, fond trop proche...). */
export function trouverFeuille(img: Pixels): Quadrilatere | null {
  const echelle = Math.max(1, Math.max(img.width, img.height) / TAILLE_ANALYSE);
  const w = Math.max(1, Math.floor(img.width / echelle));
  const h = Math.max(1, Math.floor(img.height / echelle));
  const gris = new Uint8Array(w * h);
  const histo = new Array<number>(256).fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // moyenne du bloc de pixels d'origine : un peu de flou, et le bruit disparaît
      const x0 = Math.floor(x * echelle);
      const y0 = Math.floor(y * echelle);
      const x1 = Math.min(img.width, Math.max(x0 + 1, Math.floor((x + 1) * echelle)));
      const y1 = Math.min(img.height, Math.max(y0 + 1, Math.floor((y + 1) * echelle)));
      let s = 0;
      let n = 0;
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const i = (yy * img.width + xx) * 4;
          s += 0.299 * img.data[i] + 0.587 * img.data[i + 1] + 0.114 * img.data[i + 2];
          n++;
        }
      }
      const v = Math.round(s / n);
      gris[y * w + x] = v;
      histo[v]++;
    }
  }
  const seuil = seuilOtsu(histo, w * h);
  const brut = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) brut[i] = gris[i] > seuil ? 1 : 0;
  const clair = fermer(brut, w, h, 3);

  // la plus grande zone claire d'un seul tenant
  const vu = new Uint8Array(w * h);
  const pile = new Int32Array(w * h);
  let meilleure: { taille: number; coins: [number, number, number, number, Point[]] } | null = null;
  for (let depart = 0; depart < w * h; depart++) {
    if (!clair[depart] || vu[depart]) continue;
    let sommet = 0;
    pile[sommet++] = depart;
    vu[depart] = 1;
    let taille = 0;
    // TL : x+y minimal, BR : x+y maximal, TR : x−y maximal, BL : x−y minimal
    let tl: Point = [0, 0], br: Point = [0, 0], tr: Point = [0, 0], bl: Point = [0, 0];
    let sMin = Infinity, sMax = -Infinity, dMax = -Infinity, dMin = Infinity;
    while (sommet) {
      const i = pile[--sommet];
      const x = i % w;
      const y = (i - x) / w;
      taille++;
      const s = x + y;
      const d = x - y;
      if (s < sMin) { sMin = s; tl = [x, y]; }
      if (s > sMax) { sMax = s; br = [x, y]; }
      if (d > dMax) { dMax = d; tr = [x, y]; }
      if (d < dMin) { dMin = d; bl = [x, y]; }
      if (x > 0 && clair[i - 1] && !vu[i - 1]) { vu[i - 1] = 1; pile[sommet++] = i - 1; }
      if (x < w - 1 && clair[i + 1] && !vu[i + 1]) { vu[i + 1] = 1; pile[sommet++] = i + 1; }
      if (y > 0 && clair[i - w] && !vu[i - w]) { vu[i - w] = 1; pile[sommet++] = i - w; }
      if (y < h - 1 && clair[i + w] && !vu[i + w]) { vu[i + w] = 1; pile[sommet++] = i + w; }
    }
    if (!meilleure || taille > meilleure.taille) meilleure = { taille, coins: [0, 0, 0, 0, [tl, tr, br, bl]] };
  }
  if (!meilleure) return null;

  const part = meilleure.taille / (w * h);
  if (part < 0.12 || part > 0.97) return null; // pas de feuille nette, ou elle remplit déjà l'image
  const coins = meilleure.coins[4];
  // le quadrilatère doit épouser la zone : sinon la forme n'est pas une feuille (ombre, main, reflet...)
  const rapport = aire(coins) / meilleure.taille;
  if (!convexe(coins) || rapport < 0.9 || rapport > 1.4) return null;
  return coins.map(([x, y]) => [Math.min(img.width - 1, (x + 0.5) * echelle), Math.min(img.height - 1, (y + 0.5) * echelle)]) as Quadrilatere;
}

/** La perspective : (u, v) dans le carré unité devient un point du quadrilatère (méthode de Heckbert). */
function homographie([p0, p1, p2, p3]: Quadrilatere) {
  const [x0, y0] = p0, [x1, y1] = p1, [x2, y2] = p2, [x3, y3] = p3;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  if (Math.abs(dx3) < 1e-9 && Math.abs(dy3) < 1e-9) {
    return { a: x1 - x0, b: x3 - x0, c: x0, d: y1 - y0, e: y3 - y0, f: y0, g: 0, h: 0 };
  }
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const h = (dx1 * dy3 - dx3 * dy1) / den;
  return { a: x1 - x0 + g * x1, b: x3 - x0 + h * x3, c: x0, d: y1 - y0 + g * y1, e: y3 - y0 + h * y3, f: y0, g, h };
}

const longueur = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(bx - ax, by - ay);

/** L'image de la feuille remise à plat, aux proportions de la feuille. `maxCote` : le grand côté du résultat, en pixels. */
export function redresser(img: Pixels, quad: Quadrilatere, maxCote = 2000): Pixels {
  const [hg, hd, bd, bg] = quad;
  let largeur = Math.max(longueur(hg, hd), longueur(bg, bd));
  let hauteur = Math.max(longueur(hg, bg), longueur(hd, bd));
  const reduction = Math.min(1, maxCote / Math.max(largeur, hauteur));
  largeur = Math.max(1, Math.round(largeur * reduction));
  hauteur = Math.max(1, Math.round(hauteur * reduction));
  const m = homographie(quad);
  const sortie = new Uint8ClampedArray(largeur * hauteur * 4);
  for (let j = 0; j < hauteur; j++) {
    for (let i = 0; i < largeur; i++) {
      const u = (i + 0.5) / largeur;
      const v = (j + 0.5) / hauteur;
      const k = m.g * u + m.h * v + 1;
      const sx = (m.a * u + m.b * v + m.c) / k - 0.5;
      const sy = (m.d * u + m.e * v + m.f) / k - 0.5;
      const x0 = Math.max(0, Math.min(img.width - 2, Math.floor(sx)));
      const y0 = Math.max(0, Math.min(img.height - 2, Math.floor(sy)));
      const fx = Math.max(0, Math.min(1, sx - x0));
      const fy = Math.max(0, Math.min(1, sy - y0));
      const o = (j * largeur + i) * 4;
      for (let c = 0; c < 4; c++) {
        const p = (x: number, y: number) => img.data[(y * img.width + x) * 4 + c];
        sortie[o + c] = (p(x0, y0) * (1 - fx) + p(x0 + 1, y0) * fx) * (1 - fy) + (p(x0, y0 + 1) * (1 - fx) + p(x0 + 1, y0 + 1) * fx) * fy;
      }
    }
  }
  return { data: sortie, width: largeur, height: hauteur };
}

/**
 * L'effet scanner : le fond redevient blanc et l'écriture ressort, même si la photo est mal éclairée (ombre, dégradé).
 * Principe : on estime le papier de chaque coin de la page (le point le plus clair de chaque case), puis on divise l'image par ce « fond ».
 */
export function effetScanner(img: Pixels, cellule = 24): Pixels {
  const { width: w, height: h } = img;
  const gw = Math.max(1, Math.ceil(w / cellule));
  const gh = Math.max(1, Math.ceil(h / cellule));
  const fond = new Float32Array(gw * gh * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = (Math.floor(y / cellule) * gw + Math.floor(x / cellule)) * 3;
      const o = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) if (img.data[o + k] > fond[c + k]) fond[c + k] = img.data[o + k];
    }
  }
  // un léger lissage de la grille : un reflet isolé ne crée plus une tache
  const lisse = new Float32Array(fond.length);
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      for (let k = 0; k < 3; k++) {
        let s = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const X = gx + dx, Y = gy + dy;
            if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue;
            s += fond[(Y * gw + X) * 3 + k];
            n++;
          }
        }
        lisse[(gy * gw + gx) * 3 + k] = s / n;
      }
    }
  }
  const sortie = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / cellule - 0.5));
    const y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / cellule - 0.5));
      const x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
      const o = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) {
        const g = (X: number, Y: number) => lisse[(Y * gw + X) * 3 + k];
        const bg = Math.max(1, (g(x0, y0) * (1 - tx) + g(x1, y0) * tx) * (1 - ty) + (g(x0, y1) * (1 - tx) + g(x1, y1) * tx) * ty);
        const t = Math.min(1, img.data[o + k] / bg);
        // le papier (≥ 90 % du fond) devient blanc, l'encre (≤ 25 %) reste sombre, le reste est adouci
        const u = Math.min(1, Math.max(0, (t - 0.25) / 0.65));
        sortie[o + k] = 255 * u * u * (3 - 2 * u);
      }
      sortie[o + 3] = 255;
    }
  }
  return { data: sortie, width: w, height: h };
}

/** Quatre coins dans l'ordre (haut gauche, haut droit, bas droit, bas gauche), sans croisement : le produit vectoriel garde le même signe. */
export function quadrilatereValide(q: Quadrilatere): boolean {
  return convexe(q);
}
