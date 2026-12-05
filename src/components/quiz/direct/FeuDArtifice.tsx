// Quelques secondes de feu d'artifice par-dessus la page, sans bloquer les boutons.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const COULEURS = ["#f5b301", "#e5484d", "#30a46c", "#3b82f6", "#a855f7", "#f97316"];
const DUREE_MS = 6_000; // plus de nouvelles fusées ensuite
const GRAVITE = 0.045;

interface Eclat {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vie: number;
  couleur: string;
}

const FeuDArtifice = () => {
  const toile = useRef<HTMLCanvasElement>(null);
  const [termine, setTermine] = useState(false);

  useEffect(() => {
    const ecran = toile.current;
    const dessin = ecran?.getContext("2d");
    if (!ecran || !dessin) return;
    const largeur = window.innerWidth;
    const hauteur = window.innerHeight;
    const finesse = Math.min(2, window.devicePixelRatio || 1);
    ecran.width = largeur * finesse;
    ecran.height = hauteur * finesse;
    dessin.scale(finesse, finesse);

    let eclats: Eclat[] = [];
    const eclater = () => {
      const x = largeur * (0.12 + 0.76 * Math.random());
      const y = hauteur * (0.12 + 0.4 * Math.random());
      const couleur = COULEURS[Math.floor(Math.random() * COULEURS.length)];
      for (let i = 0; i < 70; i++) {
        const angle = (Math.PI * 2 * i) / 70;
        const force = 1.2 + Math.random() * 3.2;
        eclats.push({ x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force, vie: 1, couleur });
      }
    };

    const depart = performance.now();
    let prochaine = depart;
    let image = 0;
    const animer = (maintenant: number) => {
      if (maintenant >= prochaine && maintenant - depart < DUREE_MS) {
        eclater();
        if (maintenant === depart) eclater();
        prochaine = maintenant + 250 + Math.random() * 350;
      }
      dessin.clearRect(0, 0, largeur, hauteur);
      eclats = eclats.filter((e) => e.vie > 0);
      for (const e of eclats) {
        e.vx *= 0.98;
        e.vy = e.vy * 0.98 + GRAVITE;
        e.x += e.vx;
        e.y += e.vy;
        e.vie -= 0.013;
        dessin.globalAlpha = Math.max(0, e.vie);
        dessin.fillStyle = e.couleur;
        dessin.beginPath();
        dessin.arc(e.x, e.y, 2.6, 0, Math.PI * 2);
        dessin.fill();
      }
      if (eclats.length || maintenant - depart < DUREE_MS) image = requestAnimationFrame(animer);
      else setTermine(true);
    };
    image = requestAnimationFrame(animer);
    return () => cancelAnimationFrame(image);
  }, []);

  // hors de la carte, sinon un parent transformé enfermerait le dessin
  return termine
    ? null
    : createPortal(<canvas ref={toile} className="pointer-events-none fixed inset-0 z-[60] h-full w-full" aria-hidden="true" />, document.body);
};

export default FeuDArtifice;
