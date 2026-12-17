// La planche à dessin : une feuille, quatre instruments (règle, équerre, rapporteur, compas) qu'on déplace et qu'on fait
// tourner, un crayon qui suit le bord des instruments, des points nommés et une gomme. Tout est dessiné en SVG, en cm.
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from "react";
import { CheckCircle2, Eraser, Grid3x3, Hand, Maximize, MapPin, Minimize, Pencil, Ruler, Target, Trash2, Undo2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { creerDefi, notionDefi, type Verdict } from "@/lib/instruments/defis";
import { CARTE, MAX_PX_PAR_CM, MIN_PX_PAR_CM, PX_PAR_CM_DEFAUT, bornerEchelle, garderEchelle, largeurReelle, lireEchelle } from "@/lib/instruments/echelle";
import { lireReussites, noterReussite, totalReussites, type Reussites } from "@/lib/instruments/reussites";
import { useSuivi } from "@/lib/suivi/suivi";
import {
  COMPAS, EQUERRE, POIGNEE, RAPPORTEUR, REGLE, angleVers, articulation, bordLePlusProche, bordsSurFeuille, distance, distanceAuTrait, ecartAngle,
  echantillonnerArc, lettre, mine, projeterSurSegment, type Compas, type Genre, type Pose, type Pt,
} from "@/lib/instruments/geometrie";

const LARGEUR = 32;
const HAUTEUR = 20;

type Outil = "deplacer" | "crayon" | "point" | "gomme";
type Nom = Genre | "compas";
type Fond = "uni" | "carreaux" | "petits";

const COULEURS = [
  { id: "#0f172a", nom: "Noir" },
  { id: "#2563eb", nom: "Bleu" },
  { id: "#dc2626", nom: "Rouge" },
  { id: "#16a34a", nom: "Vert" },
];

const NOMS: Record<Nom, string> = { regle: "Règle", equerre: "Équerre", rapporteur: "Rapporteur", compas: "Compas" };

type Trace = { id: number; genre: "trait"; pts: Pt[]; couleur: string } | { id: number; genre: "point"; p: Pt; nom: string; couleur: string };

const POSES: Record<Genre, Pose> = {
  regle: { x: 4, y: 16.5, angle: 0 },
  equerre: { x: 1.5, y: 2.5, angle: 0 },
  rapporteur: { x: 24, y: 9.5, angle: 0 },
};

const ordreDepart: Nom[] = ["regle", "equerre", "rapporteur", "compas"];

/** Les graduations d'un segment de `longueur` cm, tous les mm, du côté `sens` (1 ou −1) de l'axe x. */
function graduations(longueur: number, sens: 1 | -1 = 1): string {
  let d = "";
  for (let i = 0; i <= Math.round(longueur * 10); i++) {
    const l = i % 10 === 0 ? 0.7 : i % 5 === 0 ? 0.5 : 0.3;
    d += `M${i / 10},0v${sens * l}`;
  }
  return d;
}

type Glisse =
  | { genre: "corps"; nom: Genre; dx: number; dy: number }
  | { genre: "rotation"; nom: Genre }
  | { genre: "pointe"; dx: number; dy: number }
  | { genre: "ecarter" }
  | { genre: "arc"; id: number; a: number }
  | { genre: "guide"; id: number; bord: [Pt, Pt] }
  | { genre: "libre"; id: number }
  | { genre: "gomme" };

const Planche = () => {
  const conteneur = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const glisse = useRef<Glisse | null>(null);
  const suivant = useRef(1);

  const [outil, setOutil] = useState<Outil>("deplacer");
  const [couleur, setCouleur] = useState(COULEURS[0].id);
  const [fond, setFond] = useState<Fond>("carreaux");
  const [plein, setPlein] = useState(false);
  const [visibles, setVisibles] = useState<Record<Nom, boolean>>({ regle: true, equerre: false, rapporteur: false, compas: false });
  const [ordre, setOrdre] = useState<Nom[]>(ordreDepart);
  const [poses, setPoses] = useState<Record<Genre, Pose>>(POSES);
  const [compas, setCompas] = useState<Compas>({ x: 18, y: 16, angle: 0, rayon: 5 });
  const [modeCompas, setModeCompas] = useState<"ecarter" | "tracer">("ecarter");
  const [traces, setTraces] = useState<Trace[]>([]);
  const [graineDefi, setGraineDefi] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const defi = useMemo(() => (graineDefi === null ? null : creerDefi(graineDefi)), [graineDefi]);
  const suivre = useSuivi();
  const [reussites, setReussites] = useState<Reussites>(() => lireReussites());
  // une réussite n'est comptée qu'une fois par défi, même si on clique plusieurs fois sur « Vérifier »
  const [defiReussi, setDefiReussi] = useState<number | null>(null);

  // L'échelle réelle : 1 cm de la feuille = 1 cm sur l'écran (ou sur le tableau), réglé une fois avec une carte bancaire
  const [pxParCm, setPxParCm] = useState<number | null>(() => lireEchelle());
  const [reel, setReel] = useState(false);
  const [etalonnage, setEtalonnage] = useState(false);
  const [essai, setEssai] = useState(PX_PAR_CM_DEFAUT);

  const verifierDefi = () => {
    if (!defi) return;
    const v = defi.verifier(traces);
    setVerdict(v);
    if (v.ok && defiReussi !== graineDefi) {
      setDefiReussi(graineDefi);
      setReussites(noterReussite(defi.type));
      suivre("jeux", "", notionDefi(defi.type), 1);
    }
  };

  const basculerReel = () => {
    if (reel) return setReel(false);
    if (pxParCm === null) {
      setEssai(PX_PAR_CM_DEFAUT);
      return setEtalonnage(true);
    }
    setReel(true);
  };

  const validerEtalonnage = () => {
    const v = bornerEchelle(essai);
    garderEchelle(v);
    setPxParCm(v);
    setReel(true);
    setEtalonnage(false);
  };

  useEffect(() => {
    const suivre = () => setPlein(document.fullscreenElement === conteneur.current);
    document.addEventListener("fullscreenchange", suivre);
    return () => document.removeEventListener("fullscreenchange", suivre);
  }, []);

  const placer = (e: PE<SVGSVGElement>): Pt => {
    const m = svg.current!.getScreenCTM()!.inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return [p.x, p.y];
  };

  const monter = (nom: Nom) => setOrdre((o) => [...o.filter((n) => n !== nom), nom]);
  const majTrace = (id: number, f: (t: Trace) => Trace) => setTraces((ts) => ts.map((t) => (t.id === id ? f(t) : t)));

  const bordsVisibles = (): [Pt, Pt][] =>
    (["regle", "equerre", "rapporteur"] as Genre[]).filter((g) => visibles[g]).flatMap((g) => bordsSurFeuille(g, poses[g]));

  const effacerPres = (p: Pt) => setTraces((ts) => ts.filter((t) => (t.genre === "trait" ? distanceAuTrait(p, t.pts) > 0.5 : distance(p, t.p) > 0.6)));

  const appuyer = (e: PE<SVGSVGElement>) => {
    const p = placer(e);
    if (outil === "deplacer") {
      const cible = (e.target as Element).closest("[data-cible]")?.getAttribute("data-cible");
      if (!cible) return;
      const [nom, partie] = cible.split(":") as [Nom, string];
      svg.current!.setPointerCapture(e.pointerId);
      monter(nom);
      if (nom === "compas") {
        if (partie === "pointe") glisse.current = { genre: "pointe", dx: compas.x - p[0], dy: compas.y - p[1] };
        else if (modeCompas === "ecarter") glisse.current = { genre: "ecarter" };
        else {
          const id = suivant.current++;
          glisse.current = { genre: "arc", id, a: compas.angle };
          setTraces((ts) => [...ts, { id, genre: "trait", pts: [mine(compas)], couleur }]);
        }
      } else if (partie === "rotation") glisse.current = { genre: "rotation", nom };
      else glisse.current = { genre: "corps", nom, dx: poses[nom].x - p[0], dy: poses[nom].y - p[1] };
      return;
    }
    svg.current!.setPointerCapture(e.pointerId);
    if (outil === "gomme") {
      glisse.current = { genre: "gomme" };
      effacerPres(p);
    } else if (outil === "point") {
      const nombre = traces.filter((t) => t.genre === "point").length;
      setTraces((ts) => [...ts, { id: suivant.current++, genre: "point", p, nom: lettre(nombre), couleur }]);
    } else {
      const id = suivant.current++;
      const bord = bordLePlusProche(p, bordsVisibles(), 0.7);
      if (bord) {
        const depart = projeterSurSegment(p, bord[0], bord[1]).point;
        glisse.current = { genre: "guide", id, bord };
        setTraces((ts) => [...ts, { id, genre: "trait", pts: [depart, depart], couleur }]);
      } else {
        glisse.current = { genre: "libre", id };
        setTraces((ts) => [...ts, { id, genre: "trait", pts: [p], couleur }]);
      }
    }
  };

  const bouger = (e: PE<SVGSVGElement>) => {
    const g = glisse.current;
    if (!g) return;
    const p = placer(e);
    if (g.genre === "corps") setPoses((ps) => ({ ...ps, [g.nom]: { ...ps[g.nom], x: p[0] + g.dx, y: p[1] + g.dy } }));
    else if (g.genre === "rotation") {
      setPoses((ps) => {
        const pose = ps[g.nom];
        return { ...ps, [g.nom]: { ...pose, angle: angleVers([pose.x, pose.y], p) - angleVers([0, 0], POIGNEE[g.nom]) } };
      });
    } else if (g.genre === "pointe") setCompas((c) => ({ ...c, x: p[0] + g.dx, y: p[1] + g.dy }));
    else if (g.genre === "ecarter") {
      setCompas((c) => ({ ...c, angle: angleVers([c.x, c.y], p), rayon: Math.min(COMPAS.rayonMax, Math.max(COMPAS.rayonMin, distance([c.x, c.y], p))) }));
    } else if (g.genre === "arc") {
      const maintenant = angleVers([compas.x, compas.y], p);
      const apres = g.a + ecartAngle(g.a, maintenant);
      const pts = echantillonnerArc(compas.x, compas.y, compas.rayon, g.a, apres).slice(1);
      majTrace(g.id, (t) => (t.genre === "trait" ? { ...t, pts: [...t.pts, ...pts] } : t));
      glisse.current = { ...g, a: apres };
      setCompas((c) => ({ ...c, angle: maintenant }));
    } else if (g.genre === "guide") {
      const fin = projeterSurSegment(p, g.bord[0], g.bord[1]).point;
      majTrace(g.id, (t) => (t.genre === "trait" ? { ...t, pts: [t.pts[0], fin] } : t));
    } else if (g.genre === "libre") {
      majTrace(g.id, (t) => (t.genre === "trait" && distance(t.pts[t.pts.length - 1], p) > 0.05 ? { ...t, pts: [...t.pts, p] } : t));
    } else effacerPres(p);
  };

  const lacher = () => {
    const g = glisse.current;
    glisse.current = null;
    // un trait réduit à un point ne sert à rien
    if (g && (g.genre === "guide" || g.genre === "libre" || g.genre === "arc")) {
      setTraces((ts) => ts.filter((t) => !(t.id === g.id && t.genre === "trait" && (t.pts.length < 2 || (distance(t.pts[0], t.pts[t.pts.length - 1]) < 0.05 && t.pts.length < 5)))));
    }
  };

  const basculer = (nom: Nom) => {
    setVisibles((v) => ({ ...v, [nom]: !v[nom] }));
    monter(nom);
  };

  const pleinEcran = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await conteneur.current?.requestFullscreen?.();
  };

  const fondTraits = useMemo(() => {
    if (fond === "uni") return "";
    const pas = fond === "carreaux" ? 1 : 0.5;
    let d = "";
    for (let x = pas; x < LARGEUR; x += pas) d += `M${x},0V${HAUTEUR}`;
    for (let y = pas; y < HAUTEUR; y += pas) d += `M0,${y}H${LARGEUR}`;
    return d;
  }, [fond]);

  const reglage = useMemo(() => graduations(REGLE.longueur), []);
  const gradEquerre = useMemo(() => graduations(EQUERRE.cote), []);
  const gradRapporteur = useMemo(() => {
    const r = RAPPORTEUR.rayon;
    let d = "";
    for (let t = 0; t <= 180; t++) {
      const l = t % 10 === 0 ? 0.8 : t % 5 === 0 ? 0.55 : 0.3;
      const c = Math.cos((t * Math.PI) / 180);
      const s = Math.sin((t * Math.PI) / 180);
      d += `M${r * c},${-r * s}L${(r - l) * c},${-(r - l) * s}`;
    }
    return d;
  }, []);

  const bouton = (actif: boolean) => cn("gap-1.5", actif && "border-primary bg-primary/10 text-primary");

  const instrument = (nom: Nom) => {
    if (!visibles[nom]) return null;
    if (nom === "compas") {
      const m = mine(compas);
      const a = articulation(compas);
      return (
        <g key="compas">
          <line x1={compas.x} y1={compas.y} x2={a[0]} y2={a[1]} stroke="#475569" strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />
          <line x1={m[0]} y1={m[1]} x2={a[0]} y2={a[1]} stroke="#475569" strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />
          <line x1={compas.x} y1={compas.y} x2={a[0]} y2={a[1]} stroke="#e2e8f0" strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />
          <line x1={m[0]} y1={m[1]} x2={a[0]} y2={a[1]} stroke="#fdba74" strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />
          <circle cx={a[0]} cy={a[1]} r={0.55} fill="#64748b" stroke="#334155" strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />
          <circle cx={compas.x} cy={compas.y} r={0.14} fill="#0f172a" pointerEvents="none" />
          <circle cx={m[0]} cy={m[1]} r={0.14} fill={couleur} pointerEvents="none" />
          <circle data-cible="compas:pointe" cx={compas.x} cy={compas.y} r={0.9} fill="#475569" fillOpacity={0.18} stroke="#475569" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="cursor-grab" />
          <circle data-cible="compas:mine" cx={m[0]} cy={m[1]} r={0.9} fill="#ea580c" fillOpacity={0.2} stroke="#ea580c" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="cursor-grab" />
        </g>
      );
    }
    const pose = poses[nom];
    const h = POIGNEE[nom];
    const transform = `translate(${pose.x} ${pose.y}) rotate(${pose.angle})`;
    const poignee = (
      <g data-cible={`${nom}:rotation`} className="cursor-alias">
        <circle cx={h[0]} cy={h[1]} r={0.6} fill="#fff" stroke="#334155" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <text x={h[0]} y={h[1] + 0.22} textAnchor="middle" fontSize={0.7} fill="#334155" pointerEvents="none">↻</text>
      </g>
    );
    const trait = { stroke: "#334155", strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" as const, fill: "none", pointerEvents: "none" as const };
    if (nom === "regle") {
      const { longueur: L, largeur: l } = REGLE;
      return (
        <g key={nom} transform={transform}>
          <rect data-cible="regle:corps" x={0} y={0} width={L} height={l} fill="#facc15" fillOpacity={0.38} stroke="#a16207" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="cursor-grab" />
          <path d={reglage} {...trait} />
          {Array.from({ length: L + 1 }, (_, i) => (
            <text key={i} x={i} y={1.45} textAnchor="middle" fontSize={0.5} fill="#334155" pointerEvents="none">{i}</text>
          ))}
          {poignee}
        </g>
      );
    }
    if (nom === "equerre") {
      const c = EQUERRE.cote;
      return (
        <g key={nom} transform={transform}>
          <polygon data-cible="equerre:corps" points={`0,0 ${c},0 0,${c}`} fill="#38bdf8" fillOpacity={0.3} stroke="#0369a1" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="cursor-grab" />
          <path d={gradEquerre} {...trait} />
          <path d={`${gradEquerre}`} {...trait} transform="rotate(90) scale(1 -1)" />
          <polyline points="0.9,0 0.9,0.9 0,0.9" {...trait} />
          {Array.from({ length: Math.floor(c) + 1 }, (_, i) => i).filter((i) => i > 0 && i % 2 === 0).map((i) => (
            <text key={i} x={i} y={1.45} textAnchor="middle" fontSize={0.45} fill="#334155" pointerEvents="none">{i}</text>
          ))}
          {poignee}
        </g>
      );
    }
    const r = RAPPORTEUR.rayon;
    const etiquettes = Array.from({ length: 17 }, (_, i) => (i + 1) * 10).filter((t) => t < 180);
    return (
      <g key={nom} transform={transform}>
        <path data-cible="rapporteur:corps" d={`M${-r},0A${r},${r} 0 0 1 ${r},0Z`} fill="#94a3b8" fillOpacity={0.28} stroke="#475569" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="cursor-grab" />
        <path d={gradRapporteur} {...trait} />
        {etiquettes.map((t) => {
          const c = Math.cos((t * Math.PI) / 180);
          const s = Math.sin((t * Math.PI) / 180);
          return (
            <g key={t} pointerEvents="none" fontSize={0.42} fill="#334155" textAnchor="middle">
              <text transform={`translate(${(r - 1.35) * c} ${-(r - 1.35) * s}) rotate(${90 - t})`} y={0.15}>{t}</text>
              <text transform={`translate(${(r - 2.15) * c} ${-(r - 2.15) * s}) rotate(${90 - t})`} y={0.15} fill="#be123c">{180 - t}</text>
            </g>
          );
        })}
        <line x1={-0.5} y1={0} x2={0.5} y2={0} {...trait} />
        <line x1={0} y1={-0.5} x2={0} y2={0.5} {...trait} />
        <circle cx={0} cy={0} r={0.12} fill="#0f172a" pointerEvents="none" />
        {poignee}
      </g>
    );
  };

  const aide =
    outil === "deplacer"
      ? "Fais glisser un instrument pour le déplacer, et la poignée ↻ pour le faire tourner. Le compas : la pointe le déplace, la mine l'écarte ou trace un arc."
      : outil === "crayon"
        ? "Trace à main levée, ou colle le crayon au bord d'un instrument : le trait suit alors le bord."
        : outil === "point"
          ? "Touche la feuille pour placer un point, nommé A, B, C..."
          : "Passe sur un trait ou un point pour l'effacer.";

  return (
    <div ref={conteneur} className={cn("space-y-3", plein && "flex h-screen flex-col bg-background p-3")}>
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(NOMS) as Nom[]).map((nom) => (
          <Button key={nom} type="button" size="sm" variant="outline" aria-pressed={visibles[nom]} onClick={() => basculer(nom)} className={bouton(visibles[nom])}>
            {NOMS[nom]}
          </Button>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
        <Button type="button" size="sm" variant="outline" aria-pressed={outil === "deplacer"} onClick={() => setOutil("deplacer")} className={bouton(outil === "deplacer")}><Hand className="h-4 w-4" aria-hidden="true" /> Déplacer</Button>
        <Button type="button" size="sm" variant="outline" aria-pressed={outil === "crayon"} onClick={() => setOutil("crayon")} className={bouton(outil === "crayon")}><Pencil className="h-4 w-4" aria-hidden="true" /> Crayon</Button>
        <Button type="button" size="sm" variant="outline" aria-pressed={outil === "point"} onClick={() => setOutil("point")} className={bouton(outil === "point")}><MapPin className="h-4 w-4" aria-hidden="true" /> Point</Button>
        <Button type="button" size="sm" variant="outline" aria-pressed={outil === "gomme"} onClick={() => setOutil("gomme")} className={bouton(outil === "gomme")}><Eraser className="h-4 w-4" aria-hidden="true" /> Gomme</Button>
        <span className="flex items-center gap-1" role="group" aria-label="Couleur du crayon">
          {COULEURS.map((c) => (
            <button key={c.id} type="button" aria-label={c.nom} aria-pressed={couleur === c.id} onClick={() => setCouleur(c.id)}
              className={cn("h-6 w-6 rounded-full border-2 border-white shadow ring-offset-1", couleur === c.id && "ring-2 ring-primary")} style={{ background: c.id }} />
          ))}
        </span>
        <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
        <Button type="button" size="sm" variant="outline" onClick={() => setTraces((ts) => ts.slice(0, -1))} disabled={!traces.length} className="gap-1.5"><Undo2 className="h-4 w-4" aria-hidden="true" /> Annuler</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setTraces([])} disabled={!traces.length} className="gap-1.5"><Trash2 className="h-4 w-4" aria-hidden="true" /> Tout effacer</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setFond((f) => (f === "carreaux" ? "petits" : f === "petits" ? "uni" : "carreaux"))} className="gap-1.5">
          <Grid3x3 className="h-4 w-4" aria-hidden="true" /> {fond === "carreaux" ? "Carreaux de 1 cm" : fond === "petits" ? "Carreaux de 5 mm" : "Feuille unie"}
        </Button>
        <Button type="button" size="sm" variant="outline" aria-pressed={graineDefi !== null} onClick={() => { setVerdict(null); setGraineDefi((g) => (g === null ? Math.floor(Math.random() * 1000) : null)); }} className={bouton(graineDefi !== null)}>
          <Target className="h-4 w-4" aria-hidden="true" /> Défi de construction
        </Button>
        <Button type="button" size="sm" variant="outline" aria-pressed={reel} onClick={basculerReel} className={bouton(reel)}>
          <Ruler className="h-4 w-4" aria-hidden="true" /> Échelle réelle
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={pleinEcran} className="gap-1.5">
          {plein ? <Minimize className="h-4 w-4" aria-hidden="true" /> : <Maximize className="h-4 w-4" aria-hidden="true" />} {plein ? "Quitter" : "Plein écran"}
        </Button>
      </div>

      {visibles.compas && (
        <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Le compas">
          <span className="font-semibold">Compas :</span>
          <Button type="button" size="sm" variant="outline" aria-pressed={modeCompas === "ecarter"} onClick={() => setModeCompas("ecarter")} className={bouton(modeCompas === "ecarter")}>Écarter</Button>
          <Button type="button" size="sm" variant="outline" aria-pressed={modeCompas === "tracer"} onClick={() => setModeCompas("tracer")} className={bouton(modeCompas === "tracer")}>Tracer un arc</Button>
          <span className="text-muted-foreground">Écartement : {compas.rayon.toFixed(1).replace(".", ",")} cm</span>
        </div>
      )}

      {etalonnage && (
        <section className="space-y-3 rounded-2xl border-2 border-primary/40 bg-primary/5 p-3" aria-label="Régler l'échelle réelle">
          <p className="font-semibold">Régler l'échelle de l'écran</p>
          <p className="text-sm text-muted-foreground">
            Pose une carte bancaire sur l'écran et ajuste jusqu'à ce que le rectangle ait exactement sa taille (8,56 cm de large). Sur un vidéoprojecteur ou un tableau blanc, mesure plutôt la barre de 10 cm avec une règle.
          </p>
          <div className="overflow-x-auto">
            <div className="relative" style={{ width: Math.max(10 * essai, CARTE.largeur * essai) + 8 }}>
              <div className="rounded-md border-2 border-primary bg-white/70" style={{ width: CARTE.largeur * essai, height: CARTE.hauteur * essai }} aria-hidden="true" />
              <div className="mt-2 h-2 border-x-2 border-b-2 border-primary" style={{ width: 10 * essai }} aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Cette barre mesure 10 cm.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" aria-label="Plus petit" onClick={() => setEssai((v) => bornerEchelle(v - 0.2))}>−</Button>
            <input type="range" min={MIN_PX_PAR_CM} max={MAX_PX_PAR_CM} step={0.1} value={essai} onChange={(e) => setEssai(Number(e.target.value))} aria-label="Taille du rectangle" className="min-w-40 flex-1" />
            <Button type="button" size="sm" variant="outline" aria-label="Plus grand" onClick={() => setEssai((v) => bornerEchelle(v + 0.2))}>+</Button>
          </div>
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={validerEtalonnage}>C'est la bonne taille</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEtalonnage(false)}>Annuler</Button>
          </div>
        </section>
      )}
      {reel && !etalonnage && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          Échelle réelle : 1 cm de la feuille mesure 1 cm sur cet écran. La feuille dépasse peut-être de l'écran : fais-la défiler.
          <Button type="button" size="sm" variant="outline" onClick={() => { setEssai(pxParCm ?? PX_PAR_CM_DEFAUT); setEtalonnage(true); }}>Régler à nouveau</Button>
        </p>
      )}

      {defi && (
        <section className="space-y-2 rounded-2xl border-2 border-primary/40 bg-primary/5 p-3" aria-label="Défi de construction">
          <p className="font-semibold">{defi.consigne}</p>
          <p className="text-sm text-muted-foreground">{defi.conseil}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" onClick={verifierDefi}>Vérifier mon tracé</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => { setVerdict(null); setGraineDefi((g) => (g ?? 0) + 1); }}>Un autre défi</Button>
            {totalReussites(reussites) > 0 && <span className="text-sm text-muted-foreground">Défis réussis sur cet appareil : {totalReussites(reussites)}</span>}
          </div>
          {verdict && (
            <p role="status" className={cn("flex items-start gap-2 rounded-xl p-2 text-sm font-medium", verdict.ok ? "bg-emerald-50 text-emerald-900" : "bg-orange-50 text-orange-900")}>
              {verdict.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
              {verdict.message}
            </p>
          )}
        </section>
      )}

      <p className="text-sm text-muted-foreground">{aide}</p>

      <div className={cn("overflow-x-auto", plein && "min-h-0 flex-1 overflow-auto")}>
      <svg
        ref={svg}
        viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}
        className={cn("select-none rounded-2xl border-2 border-border bg-white shadow-sm", reel && pxParCm !== null ? "max-w-none shrink-0" : "w-full", plein && !reel && "h-full")}
        style={{
          touchAction: "none",
          cursor: outil === "crayon" ? "crosshair" : outil === "deplacer" ? "default" : "cell",
          ...(reel && pxParCm !== null ? { width: largeurReelle(LARGEUR, pxParCm) } : {}),
        }}
        role="img"
        aria-label="Feuille de géométrie avec les instruments"
        onPointerDown={appuyer}
        onPointerMove={bouger}
        onPointerUp={lacher}
        onPointerCancel={lacher}
      >
        {fondTraits && <path d={fondTraits} stroke={fond === "carreaux" ? "#bfdbfe" : "#dbeafe"} strokeWidth={1} vectorEffect="non-scaling-stroke" fill="none" pointerEvents="none" />}
        {traces.map((t) =>
          t.genre === "trait" ? (
            <polyline key={t.id} points={t.pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={t.couleur} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />
          ) : (
            <g key={t.id} pointerEvents="none" stroke={t.couleur}>
              <line x1={t.p[0] - 0.22} y1={t.p[1] - 0.22} x2={t.p[0] + 0.22} y2={t.p[1] + 0.22} strokeWidth={2.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1={t.p[0] - 0.22} y1={t.p[1] + 0.22} x2={t.p[0] + 0.22} y2={t.p[1] - 0.22} strokeWidth={2.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <text x={t.p[0] + 0.3} y={t.p[1] - 0.3} fontSize={0.75} fontWeight={700} fill={t.couleur} stroke="#fff" strokeWidth={0.12} paintOrder="stroke">{t.nom}</text>
            </g>
          ),
        )}
        {ordre.map((nom) => instrument(nom))}
      </svg>
      </div>
      <p className="text-xs text-muted-foreground">
        {reel
          ? "Les instruments sont à l'échelle réelle de cet écran (étalonnée avec ta carte)."
          : "Les instruments sont à l'échelle de la feuille, pas de ton écran. Pour qu'ils aient leur vraie taille, appuie sur « Échelle réelle »."}
      </p>
    </div>
  );
};

export default Planche;
