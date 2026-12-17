// Les décors illustrés des pages d'entraînement : dessins originaux en SVG (rien à télécharger),
// inspirés des voyages de Jules Verne. Le même composant sert au fond de page et aux vignettes du menu.
import type { CSSProperties, ReactNode } from "react";
import type { Theme } from "@/lib/themes";
import DecorSobre from "@/components/decors/DecorsSobres";

const MARINE = "hsl(218 81% 23%)";
const MARINE_CLAIR = "hsl(218 55% 45%)";
const OR = "hsl(44 100% 48%)";
const OR_CLAIR = "hsl(44 100% 72%)";
const BLANC = "#fff";
const hsl = (c: string) => `hsl(${c})`;

type Taille = "petit" | "moyen" | "grand";
const LARGEURS: Record<Taille, [string, string]> = {
  petit: ["clamp(34px, 5vw, 80px)", "14%"],
  moyen: ["clamp(60px, 10vw, 160px)", "24%"],
  grand: ["clamp(96px, 16vw, 260px)", "34%"],
};

interface Place {
  haut?: string;
  bas?: string;
  gauche?: string;
  droite?: string;
}

/** Un objet posé à un endroit du décor, dessiné dans un carré (ou `h` unités de haut) de 100 de large. */
function Objet({ place, taille, h = 100, mini, children }: { place: Place; taille: Taille; h?: number; mini: boolean; children: ReactNode }) {
  const style: CSSProperties = {
    position: "absolute",
    // sur téléphone, les objets du ciel descendent (--decale) pour ne pas passer derrière le titre
    top: place.haut && (mini ? place.haut : `min(calc(${place.haut} + var(--decale, 0%)), 72%)`),
    bottom: place.bas,
    left: place.gauche,
    right: place.droite,
    width: LARGEURS[taille][mini ? 1 : 0],
  };
  return (
    <svg viewBox={`0 0 100 ${h}`} style={style} focusable="false">
      {children}
    </svg>
  );
}

/** La bande du bas (collines, vagues, sol) : deux plans étirés sur toute la largeur. */
function Sol({ theme, loin, pres }: { theme: Theme; loin: string; pres: string }) {
  return (
    <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[26%] w-full" focusable="false">
      <path d={loin} fill={hsl(theme.fonds[2])} />
      <path d={pres} fill={hsl(theme.fonds[3])} />
    </svg>
  );
}

const COLLINES_LOIN = "M0 110 Q150 30 330 100 T660 95 T960 80 T1200 100 V200 H0 Z";
const COLLINES_PRES = "M0 165 Q200 105 420 155 T820 150 T1200 140 V200 H0 Z";
const VAGUES_LOIN = "M0 90 Q75 65 150 90 T300 90 T450 90 T600 90 T750 90 T900 90 T1050 90 T1200 90 V200 H0 Z";
const SABLE = "M0 150 Q200 120 400 148 T800 145 T1200 135 V200 H0 Z";

const nuage = (
  <path d="M18 62 a16 16 0 0 1 4-31 a22 22 0 0 1 41-7 a18 18 0 0 1 22 18 a11 11 0 0 1-3 20 Z" fill={BLANC} opacity="0.95" />
);

const etoile = (x: number, y: number, r: number, couleur = OR) => (
  <path key={`${x}-${y}`} d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`} fill={couleur} />
);

const poisson = (corps: string, queue: string) => (
  <>
    <path d="M22 30 L4 16 L4 44 Z" fill={queue} />
    <ellipse cx="55" cy="30" rx="38" ry="20" fill={corps} />
    <circle cx="76" cy="24" r="4" fill={BLANC} />
    <circle cx="77" cy="24" r="2" fill={MARINE} />
    <path d="M52 14 Q62 30 52 46" fill="none" stroke={BLANC} strokeWidth="3" opacity="0.7" />
  </>
);

const algue = (
  <g fill="none" stroke="hsl(165 45% 42%)" strokeWidth="7" strokeLinecap="round">
    <path d="M30 100 C10 80 48 66 28 48 C14 34 34 24 30 10" />
    <path d="M56 100 C74 84 42 74 60 58 C72 47 58 40 62 32" />
    <path d="M78 100 C66 90 86 82 76 70" />
  </g>
);

const ballon = (
  <>
    <path d="M50 4 C20 4 12 26 12 40 C12 62 36 78 42 90 H58 C64 78 88 62 88 40 C88 26 80 4 50 4 Z" fill={MARINE} />
    <path d="M50 4 C36 8 31 26 31 40 C31 62 43 78 46 90 H54 C57 78 69 62 69 40 C69 26 64 8 50 4 Z" fill={OR} />
    <path d="M50 4 C45 10 44 28 44 40 C44 62 48 78 49 90 H51 C52 78 56 62 56 40 C56 28 55 10 50 4 Z" fill={BLANC} />
    <path d="M42 90 L45 102 M58 90 L55 102" stroke={MARINE} strokeWidth="1.5" />
    <rect x="43" y="101" width="14" height="12" rx="2" fill="hsl(28 55% 42%)" />
  </>
);

const palmier = (
  <>
    <path d="M52 140 C56 106 54 80 44 50" fill="none" stroke="hsl(28 50% 40%)" strokeWidth="8" strokeLinecap="round" />
    <g fill="hsl(150 48% 36%)">
      <path d="M44 50 C24 30 8 36 2 52 C18 44 30 48 44 50 Z" />
      <path d="M44 50 C34 22 16 16 4 24 C22 26 32 38 44 50 Z" />
      <path d="M44 50 C46 22 62 10 80 12 C64 20 54 34 44 50 Z" />
      <path d="M44 50 C66 32 86 36 96 52 C78 44 60 48 44 50 Z" />
      <path d="M44 50 C60 48 74 60 76 78 C66 62 54 56 44 50 Z" />
    </g>
    <circle cx="41" cy="54" r="5" fill="hsl(28 55% 34%)" />
    <circle cx="50" cy="55" r="5" fill="hsl(28 55% 34%)" />
  </>
);

const sapin = (
  <>
    <rect x="45" y="104" width="10" height="16" fill="hsl(28 45% 36%)" />
    <path d="M50 10 L74 48 H62 L84 80 H68 L92 108 H8 L32 80 H16 L38 48 H26 Z" fill="hsl(158 38% 32%)" />
  </>
);

const compas = (
  <g fill="none" stroke={MARINE} strokeLinecap="round">
    <path d="M50 16 L24 88 M50 16 L76 88" strokeWidth="6" />
    <path d="M24 88 L20 98" strokeWidth="2.5" />
    <path d="M36 55 Q50 64 64 55" stroke={OR} strokeWidth="4" />
    <circle cx="50" cy="14" r="8" fill={OR} stroke={MARINE} strokeWidth="3" />
    <path d="M76 88 L80 99" stroke={OR} strokeWidth="6" />
  </g>
);

const signe = (texte: string, couleur = MARINE_CLAIR) => (
  <text x="50" y="72" textAnchor="middle" fontSize="70" fontFamily="Cambria Math, Cambria, Georgia, serif" fill={couleur}>
    {texte}
  </text>
);

type Scene = (theme: Theme, mini: boolean) => ReactNode;

const SCENES: Record<string, Scene> = {
  mers: (t, mini) => (
    <>
      <Sol theme={t} loin={VAGUES_LOIN} pres={SABLE} />
      <Objet mini={mini} taille="grand" h={60} place={{ haut: "16%", droite: "3%" }}>
        <path d="M6 36 C18 18 38 16 62 18 C84 20 94 28 96 36 C94 44 84 52 62 54 C38 56 18 54 6 36 Z" fill={MARINE} />
        <path d="M40 18 V8 H60 V18" fill={MARINE} />
        <path d="M52 8 V2 H60" fill="none" stroke={MARINE} strokeWidth="3" />
        <path d="M10 36 H92" stroke={OR} strokeWidth="2.5" />
        {[34, 50, 66].map((x) => <circle key={x} cx={x} cy="30" r="5" fill={OR_CLAIR} stroke={OR} strokeWidth="2" />)}
        <path d="M6 36 L1 24 V48 Z" fill={OR} />
      </Objet>
      <Objet mini={mini} taille="moyen" h={60} place={{ haut: "46%", gauche: "3%" }}>{poisson(OR, "hsl(32 100% 46%)")}</Objet>
      <Objet mini={mini} taille="petit" h={60} place={{ haut: "34%", gauche: "11%" }}>{poisson(MARINE_CLAIR, MARINE)}</Objet>
      <Objet mini={mini} taille="petit" h={60} place={{ haut: "62%", droite: "9%" }}><g transform="translate(100 0) scale(-1 1)">{poisson("hsl(12 85% 62%)", "hsl(12 75% 48%)")}</g></Objet>
      <Objet mini={mini} taille="moyen" place={{ haut: "20%", gauche: "5%" }}>
        <g fill={BLANC} stroke="hsl(196 70% 60%)" strokeWidth="2">
          <circle cx="30" cy="80" r="10" /><circle cx="52" cy="52" r="7" /><circle cx="40" cy="26" r="5" /><circle cx="58" cy="12" r="3" />
        </g>
      </Objet>
      <Objet mini={mini} taille="moyen" place={{ bas: "6%", gauche: "2%" }}>{algue}</Objet>
      <Objet mini={mini} taille="moyen" place={{ bas: "5%", droite: "16%" }}>{algue}</Objet>
      <Objet mini={mini} taille="petit" place={{ bas: "5%", gauche: "22%" }}>{etoile(50, 60, 38, "hsl(12 85% 62%)")}</Objet>
    </>
  ),

  ballon: (t, mini) => (
    <>
      <Sol theme={t} loin={COLLINES_LOIN} pres={COLLINES_PRES} />
      <Objet mini={mini} taille="moyen" h={116} place={{ haut: "17%", gauche: "4%" }}>{ballon}</Objet>
      <Objet mini={mini} taille="petit" h={116} place={{ haut: "44%", droite: "6%" }}>{ballon}</Objet>
      <Objet mini={mini} taille="grand" h={70} place={{ haut: "13%", droite: "5%" }}>{nuage}</Objet>
      <Objet mini={mini} taille="moyen" h={70} place={{ haut: "48%", gauche: "9%" }}>{nuage}</Objet>
      <Objet mini={mini} taille="moyen" h={70} place={{ haut: "30%", droite: "20%" }}>{nuage}</Objet>
      <Objet mini={mini} taille="petit" h={40} place={{ haut: "36%", gauche: "18%" }}>
        <path d="M8 22 Q20 8 32 22 Q44 8 56 22 M52 34 Q60 24 68 34 Q76 24 84 34" fill="none" stroke={MARINE} strokeWidth="3" strokeLinecap="round" />
      </Objet>
      <Objet mini={mini} taille="petit" h={120} place={{ bas: "7%", gauche: "6%" }}>{sapin}</Objet>
      <Objet mini={mini} taille="petit" h={120} place={{ bas: "10%", droite: "14%" }}>{sapin}</Objet>
    </>
  ),

  lune: (t, mini) => (
    <>
      <Sol theme={t} loin={COLLINES_LOIN} pres={COLLINES_PRES} />
      <Objet mini={mini} taille="grand" place={{ haut: "14%", droite: "4%" }}>
        <circle cx="50" cy="50" r="42" fill={OR_CLAIR} />
        <circle cx="36" cy="36" r="9" fill={OR} opacity="0.55" /><circle cx="62" cy="62" r="12" fill={OR} opacity="0.55" /><circle cx="66" cy="30" r="5" fill={OR} opacity="0.55" />
      </Objet>
      <Objet mini={mini} taille="moyen" h={130} place={{ haut: "34%", gauche: "5%" }}>
        <g transform="rotate(32 50 60)">
          <path d="M50 4 C34 20 30 40 30 56 V86 H70 V56 C70 40 66 20 50 4 Z" fill={MARINE} />
          <path d="M30 70 H70 M30 78 H70" stroke={OR} strokeWidth="4" />
          <circle cx="50" cy="48" r="9" fill={OR_CLAIR} stroke={OR} strokeWidth="3" />
          <path d="M38 88 Q50 128 62 88 Z" fill={OR} />
          <path d="M44 88 Q50 112 56 88 Z" fill="hsl(12 90% 58%)" />
        </g>
      </Objet>
      <Objet mini={mini} taille="grand" place={{ haut: "10%", gauche: "8%" }}>
        {etoile(14, 20, 7)}{etoile(52, 10, 5)}{etoile(80, 44, 8)}{etoile(34, 58, 4, MARINE_CLAIR)}{etoile(92, 14, 4, MARINE_CLAIR)}
      </Objet>
      <Objet mini={mini} taille="grand" place={{ haut: "46%", droite: "5%" }}>
        {etoile(20, 30, 6, MARINE_CLAIR)}{etoile(66, 18, 4)}{etoile(84, 70, 7)}{etoile(40, 82, 4)}
      </Objet>
      <Objet mini={mini} taille="moyen" place={{ bas: "6%", gauche: "14%" }}>
        <ellipse cx="50" cy="78" rx="40" ry="13" fill="hsl(225 22% 74%)" />
        <ellipse cx="50" cy="75" rx="28" ry="7" fill="hsl(225 22% 66%)" />
      </Objet>
      <Objet mini={mini} taille="petit" place={{ bas: "8%", droite: "18%" }}>
        <ellipse cx="50" cy="78" rx="44" ry="15" fill="hsl(225 22% 74%)" />
      </Objet>
    </>
  ),

  ile: (t, mini) => (
    <>
      <Sol theme={t} loin={VAGUES_LOIN} pres={SABLE} />
      <Objet mini={mini} taille="moyen" place={{ haut: "14%", droite: "7%" }}>
        <circle cx="50" cy="50" r="26" fill={OR} />
        <path d="M50 4 V16 M50 84 V96 M4 50 H16 M84 50 H96 M17 17 L26 26 M74 74 L83 83 M83 17 L74 26 M26 74 L17 83" stroke={OR} strokeWidth="5" strokeLinecap="round" />
      </Objet>
      <Objet mini={mini} taille="grand" h={70} place={{ haut: "18%", gauche: "6%" }}>{nuage}</Objet>
      <Objet mini={mini} taille="grand" h={140} place={{ bas: "6%", gauche: "1%" }}>{palmier}</Objet>
      <Objet mini={mini} taille="moyen" h={140} place={{ bas: "7%", droite: "3%" }}><g transform="translate(100 0) scale(-1 1)">{palmier}</g></Objet>
      <Objet mini={mini} taille="moyen" place={{ bas: "17%", droite: "24%" }}>
        <path d="M52 10 V70 H16 Z" fill={BLANC} stroke={MARINE} strokeWidth="2" />
        <path d="M56 20 V70 H82 Z" fill={OR} />
        <path d="M10 74 H92 L78 90 H24 Z" fill={MARINE} />
      </Objet>
      <Objet mini={mini} taille="petit" h={60} place={{ bas: "3%", gauche: "30%" }}>
        <path d="M50 12 L60 34 L84 34 L65 47 L73 58 L50 48 L27 58 L35 47 L16 34 L40 34 Z" fill="hsl(12 85% 62%)" />
      </Objet>
    </>
  ),

  volcan: (t, mini) => (
    <>
      <Sol theme={t} loin="M0 140 L130 60 L240 130 L380 40 L520 135 L690 55 L830 130 L990 35 L1100 120 L1200 80 V200 H0 Z" pres={COLLINES_PRES} />
      <Objet mini={mini} taille="grand" h={110} place={{ bas: "13%", droite: "2%" }}>
        <path d="M4 108 L36 40 H64 L96 108 Z" fill={MARINE_CLAIR} />
        <path d="M36 40 L42 56 L48 46 L54 62 L60 48 L64 40 Z" fill="hsl(12 90% 55%)" />
        <path d="M50 40 C40 28 58 24 48 14" fill="none" stroke={OR} strokeWidth="4" strokeLinecap="round" />
        <circle cx="42" cy="12" r="9" fill={BLANC} /><circle cx="55" cy="9" r="11" fill={BLANC} /><circle cx="68" cy="15" r="8" fill={BLANC} />
      </Objet>
      <Objet mini={mini} taille="grand" h={70} place={{ haut: "15%", gauche: "5%" }}>{nuage}</Objet>
      <Objet mini={mini} taille="moyen" place={{ haut: "16%", droite: "9%" }}><circle cx="50" cy="50" r="28" fill={OR_CLAIR} /></Objet>
      <Objet mini={mini} taille="moyen" h={120} place={{ bas: "7%", gauche: "3%" }}>{sapin}</Objet>
      <Objet mini={mini} taille="petit" h={120} place={{ bas: "6%", gauche: "13%" }}>{sapin}</Objet>
      <Objet mini={mini} taille="petit" h={120} place={{ bas: "4%", droite: "26%" }}>{sapin}</Objet>
      <Objet mini={mini} taille="petit" place={{ bas: "3%", gauche: "26%" }}>
        <path d="M30 96 L18 62 L32 42 L44 66 L40 96 Z" fill={MARINE_CLAIR} />
        <path d="M44 96 L48 40 L64 20 L74 48 L64 96 Z" fill={OR} />
        <path d="M68 96 L76 64 L88 76 L84 96 Z" fill={MARINE} />
      </Objet>
    </>
  ),

  monde: (t, mini) => (
    <>
      <Sol
        theme={t}
        loin="M0 120 H60 V70 H110 V120 H170 Q215 40 260 120 H340 V90 H380 L400 45 L420 90 H460 V120 H610 L690 50 L770 120 H860 V60 H880 V40 H895 V60 H915 V120 H1000 Q1045 50 1090 120 H1140 V80 H1200 V200 H0 Z"
        pres="M0 150 H1200 V200 H0 Z"
      />
      <Objet mini={mini} taille="grand" place={{ haut: "15%", droite: "4%" }}>
        <circle cx="50" cy="50" r="40" fill="hsl(200 75% 80%)" stroke={MARINE} strokeWidth="3" />
        <g fill="none" stroke={MARINE} strokeWidth="1.8" opacity="0.7">
          <ellipse cx="50" cy="50" rx="18" ry="40" /><path d="M10 50 H90 M16 29 H84 M16 71 H84 M50 10 V90" />
        </g>
        <path d="M4 66 C26 96 84 74 96 30" fill="none" stroke={OR} strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
      </Objet>
      <Objet mini={mini} taille="grand" h={60} place={{ bas: "7%", gauche: "2%" }}>
        <path d="M2 52 H98" stroke={MARINE} strokeWidth="2.5" />
        <rect x="6" y="22" width="34" height="22" rx="3" fill={OR} />
        <path d="M11 28 H19 V36 H11 Z M25 28 H33 V36 H25 Z" fill={BLANC} />
        <path d="M44 14 H60 V44 H44 Z M60 24 H88 Q94 34 88 44 H60 Z" fill={MARINE} />
        <rect x="74" y="12" width="9" height="12" fill={MARINE} />
        <rect x="48" y="19" width="8" height="8" fill={OR_CLAIR} />
        {[14, 32, 52, 68, 83].map((x) => <circle key={x} cx={x} cy="46" r="6" fill={MARINE} stroke={OR} strokeWidth="2" />)}
        <circle cx="80" cy="6" r="4" fill={BLANC} /><circle cx="89" cy="4" r="5" fill={BLANC} />
      </Objet>
      <Objet mini={mini} taille="moyen" h={116} place={{ haut: "22%", gauche: "5%" }}>{ballon}</Objet>
      <Objet mini={mini} taille="moyen" h={60} place={{ bas: "5%", droite: "10%" }}>
        <path d="M6 34 H94 L80 52 H18 Z" fill={MARINE} />
        <rect x="28" y="22" width="42" height="12" fill={BLANC} stroke={MARINE} strokeWidth="2" />
        <rect x="38" y="6" width="9" height="16" fill={OR} /><rect x="54" y="6" width="9" height="16" fill={OR} />
      </Objet>
      <Objet mini={mini} taille="grand" h={70} place={{ haut: "44%", droite: "14%" }}>{nuage}</Objet>
    </>
  ),

  geometrie: (t, mini) => (
    <>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(${hsl(t.fonds[3])} 1px, transparent 1px), linear-gradient(90deg, ${hsl(t.fonds[3])} 1px, transparent 1px)`,
          backgroundSize: mini ? "12px 12px" : "40px 40px",
        }}
      />
      <Objet mini={mini} taille="grand" place={{ bas: "6%", gauche: "2%" }}>
        <path d="M8 92 V12 L92 92 Z" fill={hsl(t.fonds[2])} stroke={OR} strokeWidth="3" strokeLinejoin="round" />
        <path d="M24 76 V50 L50 76 Z" fill={BLANC} stroke={OR} strokeWidth="2" />
        {[24, 36, 48, 60, 72].map((x) => <path key={x} d={`M${x} 92 V86`} stroke={MARINE} strokeWidth="1.5" />)}
      </Objet>
      <Objet mini={mini} taille="moyen" place={{ haut: "16%", droite: "5%" }}>{compas}</Objet>
      <Objet mini={mini} taille="grand" h={60} place={{ bas: "8%", droite: "3%" }}>
        <path d="M6 54 A44 44 0 0 1 94 54 Z" fill={hsl(t.fonds[2])} stroke={MARINE} strokeWidth="2.5" />
        {[0, 30, 60, 90, 120, 150, 180].map((a) => (
          <path key={a} d="M10 54 H17" transform={`rotate(${a} 50 54)`} stroke={MARINE} strokeWidth="1.8" />
        ))}
        <circle cx="50" cy="54" r="3" fill={MARINE} />
      </Objet>
      <Objet mini={mini} taille="moyen" place={{ haut: "18%", gauche: "5%" }}>{signe("π")}</Objet>
      <Objet mini={mini} taille="petit" place={{ haut: "36%", gauche: "13%" }}>{signe("√x", OR)}</Objet>
      <Objet mini={mini} taille="moyen" place={{ haut: "52%", gauche: "3%" }}>
        <circle cx="50" cy="50" r="38" fill="none" stroke={MARINE_CLAIR} strokeWidth="3" />
        <path d="M17 69 L50 12 L83 69 Z" fill="none" stroke={OR} strokeWidth="3" />
      </Objet>
      <Objet mini={mini} taille="petit" place={{ haut: "42%", droite: "12%" }}>{signe("÷", OR)}</Objet>
      <Objet mini={mini} taille="moyen" place={{ haut: "55%", droite: "4%" }}>{signe("x²")}</Objet>
    </>
  ),
};

const Decor = ({ theme, mini = false }: { theme: Theme; mini?: boolean }) => {
  const scene = theme.famille === "sobre" ? undefined : SCENES[theme.id];
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${mini ? "" : "[--decale:30%] sm:[--decale:0%]"}`}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${hsl(theme.fonds[0])}, ${hsl(theme.fonds[1])})` }} />
      {theme.famille === "sobre" ? <DecorSobre theme={theme} mini={mini} /> : scene?.(theme, mini)}
    </div>
  );
};

export default Decor;
