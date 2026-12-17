// MaxiVisu : ajuster à la main les quatre coins de la feuille avant de la redresser (la détection automatique propose, le professeur corrige).
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Photo } from "@/components/visu/ContenuScene";
import { quadrilatereValide, type Point, type Quadrilatere } from "@/lib/visu/redresser";

interface Props {
  photo: Photo;
  /** Les coins trouvés automatiquement ; null si aucune feuille n'a été reconnue. */
  coinsDepart: Quadrilatere | null;
  onValider: (coins: Quadrilatere, effetScanner: boolean) => void;
  onAnnuler: () => void;
}

const NOMS = ["haut gauche", "haut droit", "bas droit", "bas gauche"];

const Redressement = ({ photo, coinsDepart, onValider, onAnnuler }: Props) => {
  const { largeur: w, hauteur: h } = photo;
  const marge = 0.1;
  const [coins, setCoins] = useState<Quadrilatere>(
    coinsDepart ?? [[w * marge, h * marge], [w * (1 - marge), h * marge], [w * (1 - marge), h * (1 - marge)], [w * marge, h * (1 - marge)]],
  );
  const [scanner, setScanner] = useState(true);
  const svg = useRef<SVGSVGElement>(null);
  const actif = useRef<number | null>(null);

  const point = (e: React.PointerEvent): Point => {
    const s = svg.current!;
    const p = s.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(s.getScreenCTM()!.inverse());
    return [Math.min(w - 1, Math.max(0, q.x)), Math.min(h - 1, Math.max(0, q.y))];
  };
  const deplacer = (e: React.PointerEvent) => {
    const i = actif.current;
    if (i === null) return;
    const p = point(e);
    setCoins((c) => c.map((v, k) => (k === i ? p : v)) as Quadrilatere);
  };
  const valide = quadrilatereValide(coins);
  const r = Math.max(w, h) * 0.022;

  return (
    <div className="space-y-3 rounded-2xl border-2 border-primary/40 bg-card p-3">
      <p className="text-sm font-semibold">
        {coinsDepart ? "Vérifie les quatre coins de la feuille, déplace-les si besoin." : "Je n'ai pas reconnu la feuille : place les quatre coins à la main."}
      </p>
      <div className="flex justify-center bg-black">
        <svg ref={svg} viewBox={`0 0 ${w} ${h}`} className="max-h-[60vh] max-w-full touch-none select-none" style={{ aspectRatio: `${w} / ${h}` }}
          onPointerMove={deplacer} onPointerUp={() => { actif.current = null; }} onPointerCancel={() => { actif.current = null; }} aria-label="La photo, avec les quatre coins de la feuille">
          <image href={photo.url} width={w} height={h} />
          <polygon points={coins.map((c) => c.join(",")).join(" ")} fill="rgba(37,99,235,0.15)" stroke={valide ? "#2563eb" : "#dc2626"} strokeWidth={r * 0.25} />
          {coins.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#2563eb" stroke="white" strokeWidth={r * 0.2} className="cursor-move"
              onPointerDown={(e) => { actif.current = i; try { (e.currentTarget as SVGCircleElement).setPointerCapture(e.pointerId); } catch { /* sans capture, le glissement suit quand même au-dessus de l'image */ } }}>
              <title>{`Coin ${NOMS[i]}`}</title>
            </circle>
          ))}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={scanner} onChange={(e) => setScanner(e.target.checked)} /> Effet scanner (fond blanc, écriture nette)
        </label>
        <Button type="button" size="sm" disabled={!valide} onClick={() => onValider(coins, scanner)}>Redresser</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onAnnuler}>Annuler</Button>
        {!valide && <p role="alert" className="text-sm text-destructive">Les coins se croisent : remets-les dans l'ordre.</p>}
      </div>
    </div>
  );
};

export default Redressement;
