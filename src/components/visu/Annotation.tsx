// MaxiVisu : dessiner sur une photo (stylo, surligneur, émojis, gomme). Les coordonnées sont celles de la photo,
// donc les traces restent à leur place quand on zoome, tourne ou retourne l'image.
import { useRef, useState } from "react";
import { Download, Eraser, Highlighter, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  COULEURS_STYLO, COULEUR_SURLIGNEUR, EMOJIS, cheminSvg, epaisseur, tailleEmoji, traceTouchee, type Outil, type Trace,
} from "@/lib/visu/outils";
import { cn } from "@/lib/utils";

interface Calque {
  largeur: number;
  hauteur: number;
  traces: Trace[];
  onTraces: (t: Trace[]) => void;
  outil: Outil;
  /** Faux : les traces sont seulement affichées. */
  actif: boolean;
}

export const CalqueAnnotation = ({ largeur, hauteur, traces, onTraces, outil, actif }: Calque) => {
  const svg = useRef<SVGSVGElement>(null);
  const [enCours, setEnCours] = useState<Trace | null>(null);

  // le point de la photo sous le doigt, quelle que soit la rotation ou le zoom de l'image
  const point = (e: React.PointerEvent): [number, number] => {
    const s = svg.current!;
    const p = s.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(s.getScreenCTM()!.inverse());
    return [q.x, q.y];
  };

  const gommer = (x: number, y: number) => {
    const i = traceTouchee(traces, x, y, largeur * 0.01);
    if (i >= 0) onTraces(traces.filter((_, k) => k !== i));
  };

  const debut = (e: React.PointerEvent) => {
    if (!actif) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // pas de capture possible : le tracé suit quand même le pointeur au-dessus du calque
    }
    const [x, y] = point(e);
    if (outil.genre === "gomme") return gommer(x, y);
    if (outil.genre === "emoji") return onTraces([...traces, { genre: "emoji", emoji: outil.emoji, x, y, taille: tailleEmoji(largeur) }]);
    const stylo = outil.genre === "stylo";
    setEnCours({
      genre: "trait",
      couleur: stylo ? outil.couleur : COULEUR_SURLIGNEUR,
      largeur: epaisseur(largeur, stylo ? "stylo" : "surligneur"),
      opacite: stylo ? 1 : 0.35,
      points: [[x, y]],
    });
  };

  const bouge = (e: React.PointerEvent) => {
    if (!actif || !(e.buttons & 1)) return;
    const [x, y] = point(e);
    if (outil.genre === "gomme") return gommer(x, y);
    setEnCours((t) => (t && t.genre === "trait" ? { ...t, points: [...t.points, [x, y]] } : t));
  };

  const fin = () => {
    if (enCours) onTraces([...traces, enCours]);
    setEnCours(null);
  };

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${largeur} ${hauteur}`}
      className={cn("absolute inset-0 h-full w-full", actif && "cursor-crosshair")}
      style={{ touchAction: actif ? "none" : "auto", pointerEvents: actif ? "auto" : "none" }}
      onPointerDown={debut}
      onPointerMove={bouge}
      onPointerUp={fin}
      onPointerCancel={fin}
      aria-label="Annotations de la photo"
    >
      {[...traces, ...(enCours ? [enCours] : [])].map((t, i) =>
        t.genre === "trait" ? (
          <path key={i} d={cheminSvg(t.points)} fill="none" stroke={t.couleur} strokeWidth={t.largeur} strokeOpacity={t.opacite} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <text key={i} x={t.x} y={t.y} fontSize={t.taille} textAnchor="middle" dominantBaseline="central">{t.emoji}</text>
        ),
      )}
    </svg>
  );
};

const Bouton = ({ titre, actif, onClick, children, disabled }: { titre: string; actif?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
  <Button type="button" variant={actif ? "default" : "outline"} size="sm" aria-pressed={actif} aria-label={titre} title={titre} disabled={disabled} onClick={onClick} className="gap-1.5">
    {children}
  </Button>
);

interface Barre {
  outil: Outil;
  onOutil: (o: Outil) => void;
  peutAnnuler: boolean;
  onAnnuler: () => void;
  onToutEffacer: () => void;
  /** Absent : pas de bouton d'enregistrement (la photo, elle, part avec ses annotations). */
  onEnregistrer?: () => void;
}

export const BarreAnnotation = ({ outil, onOutil, peutAnnuler, onAnnuler, onToutEffacer, onEnregistrer }: Barre) => (
  <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-primary/40 bg-card p-2" role="toolbar" aria-label="Outils de dessin">
    {COULEURS_STYLO.map((c) => (
      <button key={c.valeur} type="button" onClick={() => onOutil({ genre: "stylo", couleur: c.valeur })} aria-label={`Stylo ${c.nom.toLowerCase()}`} aria-pressed={outil.genre === "stylo" && outil.couleur === c.valeur}
        className={cn("flex h-9 w-9 items-center justify-center rounded-full border-2 outline-none focus-visible:ring-2 focus-visible:ring-ring", outil.genre === "stylo" && outil.couleur === c.valeur ? "border-foreground" : "border-transparent")}>
        <span className="h-6 w-6 rounded-full" style={{ background: c.valeur }} />
      </button>
    ))}
    <Bouton titre="Surligneur" actif={outil.genre === "surligneur"} onClick={() => onOutil({ genre: "surligneur" })}><Highlighter className="h-4 w-4" aria-hidden="true" /></Bouton>
    <Bouton titre="Gomme (touche un trait pour l'effacer)" actif={outil.genre === "gomme"} onClick={() => onOutil({ genre: "gomme" })}><Eraser className="h-4 w-4" aria-hidden="true" /></Bouton>
    <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
    {EMOJIS.map((e) => (
      <button key={e} type="button" onClick={() => onOutil({ genre: "emoji", emoji: e })} aria-label={`Poser ${e}`} aria-pressed={outil.genre === "emoji" && outil.emoji === e}
        className={cn("flex h-9 w-9 items-center justify-center rounded-lg border-2 text-xl outline-none focus-visible:ring-2 focus-visible:ring-ring", outil.genre === "emoji" && outil.emoji === e ? "border-foreground bg-muted" : "border-transparent")}>
        {e}
      </button>
    ))}
    <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
    <Bouton titre="Annuler le dernier" disabled={!peutAnnuler} onClick={onAnnuler}><Undo2 className="h-4 w-4" aria-hidden="true" /></Bouton>
    <Bouton titre="Tout effacer" disabled={!peutAnnuler} onClick={onToutEffacer}><Trash2 className="h-4 w-4" aria-hidden="true" /></Bouton>
    {onEnregistrer && <Button type="button" size="sm" className="ml-auto gap-1.5" onClick={onEnregistrer}><Download className="h-4 w-4" aria-hidden="true" /> Enregistrer l'image</Button>}
  </div>
);

