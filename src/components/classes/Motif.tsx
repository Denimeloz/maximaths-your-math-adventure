// Le dessin de chaque classe : une page de cahier avec sa figure, et quelques instruments autour.
// Dessiné ici (SVG) : net à toutes les tailles, rien à télécharger.
import type { ReactNode } from "react";

const ENCRE = "#1e1b4b";
const ROUGE = "#e11d48";
const VERT = "#15803d";
const BLEU = "#2563eb";

interface TexteProps {
  x: number;
  y: number;
  children: ReactNode;
  taille?: number;
  couleur?: string;
  milieu?: boolean;
}

const T = ({ x, y, children, taille = 13, couleur = ENCRE, milieu }: TexteProps) => (
  <text x={x} y={y} fontSize={taille} fill={couleur} fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic"
    fontWeight="700" textAnchor={milieu ? "middle" : "start"}>
    {children}
  </text>
);

interface TraitProps {
  d: string;
  couleur?: string;
  epais?: number;
  plein?: string;
  tirets?: string;
}

const Trait = ({ d, couleur = ENCRE, epais = 2.2, plein = "none", tirets }: TraitProps) => (
  <path d={d} stroke={couleur} strokeWidth={epais} fill={plein} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={tirets} />
);

const axes = (
  <>
    <Trait d="M20 108 H184 M42 124 V14" epais={1.6} />
    <Trait d="M184 108 l-7 -4 M184 108 l-7 4 M42 14 l-4 7 M42 14 l4 7" epais={1.6} />
  </>
);

const FIGURES: Record<string, ReactNode> = {
  "6eme": (
    <>
      <circle cx="58" cy="56" r="36" fill="#fff" stroke={ENCRE} strokeWidth="2.2" />
      <path d="M58 56 V20 A36 36 0 1 1 22 56 Z" fill="#7dd3fc" stroke={ENCRE} strokeWidth="2.2" strokeLinejoin="round" />
      <T x={140} y={45} taille={26} milieu>3</T>
      <Trait d="M128 52 H152" />
      <T x={140} y={76} taille={26} milieu>4</T>
      <Trait d="M20 110 H180" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Trait d={`M${24 + i * 37} 104 V116`} epais={1.8} />
          <T x={24 + i * 37} y={130} taille={11} milieu>{i}</T>
        </g>
      ))}
      <circle cx="116" cy="110" r="4.5" fill={ROUGE} />
      <T x={116} y={100} taille={12} couleur={ROUGE} milieu>2,5</T>
    </>
  ),
  "5eme": (
    <>
      <Trait d="M18 100 L76 24 L140 100 Z" plein="#d1fae5" />
      <Trait d="M32 82 A23 23 0 0 1 41 100" couleur={ROUGE} />
      <Trait d="M63 41 A21 21 0 0 0 90 40" couleur={BLEU} />
      <Trait d="M117 100 A23 23 0 0 1 126 83" couleur={VERT} />
      <T x={84} y={124} taille={14} milieu>α + β + γ = 180°</T>
      <rect x="170" y="14" width="12" height="90" rx="6" fill="#fff" stroke={ENCRE} strokeWidth="2" />
      <rect x="173" y="58" width="6" height="48" fill={ROUGE} />
      <circle cx="176" cy="110" r="10" fill={ROUGE} stroke={ENCRE} strokeWidth="2" />
      <T x={150} y={36} taille={11}>+5</T>
      <T x={158} y={62} taille={11}>0</T>
      <T x={150} y={90} taille={11}>−5</T>
    </>
  ),
  "4eme": (
    <>
      {/* triangle rectangle 3, 4, 5 et les carrés de ses côtés */}
      <Trait d="M46 58 H76 V88 H46 Z" plein="#bfdbfe" />
      <Trait d="M76 88 H116 V128 H76 Z" plein="#bbf7d0" />
      <Trait d="M76 58 L106 18 L146 48 L116 88 Z" plein="#fecaca" />
      <Trait d="M76 58 V88 H116 Z" plein="#fff" />
      <Trait d="M76 80 H84 V88" epais={1.4} />
      <T x={61} y={77} taille={11} milieu>9</T>
      <T x={96} y={112} taille={11} milieu>16</T>
      <T x={111} y={57} taille={11} milieu>25</T>
      <T x={126} y={114} taille={13}>a²+b²=c²</T>
    </>
  ),
  "3eme": (
    <>
      <Trait d="M92 22 L30 112 H168 Z" plein="#ffe4e6" />
      <Trait d="M61 67 H130" couleur={ROUGE} epais={2.6} />
      <T x={92} y={17} taille={12} milieu>A</T>
      <T x={18} y={120} taille={12}>B</T>
      <T x={173} y={120} taille={12}>C</T>
      <T x={46} y={68} taille={12}>M</T>
      <T x={136} y={68} taille={12}>N</T>
      <T x={99} y={130} taille={12} milieu>(MN) // (BC)</T>
      <Trait d="M145 30 l27 -11 27 11 -27 11 Z M159 36 v11 q13 9 26 0 v-11" plein={ENCRE} />
      <T x={172} y={66} taille={12} couleur={ROUGE} milieu>DNB</T>
    </>
  ),
  seconde: (
    <>
      {axes}
      <Trait d="M16 30 Q42 186 92 24" couleur={ROUGE} epais={3} />
      <T x={98} y={34} taille={13} couleur={ROUGE}>f(x) = x²</T>
      <Trait d="M108 92 L164 60" couleur={BLEU} epais={3} />
      <Trait d="M164 60 l-12 1 M164 60 l-6 10" couleur={BLEU} epais={3} />
      <T x={130} y={66} taille={15} couleur={BLEU}>u</T>
      <Trait d="M129 51 h11 l-4 -3 M140 51 l-4 3" couleur={BLEU} epais={1.3} />
    </>
  ),
  premiere: (
    <>
      {axes}
      <Trait d="M46 104 C80 100 92 30 122 34 S158 90 180 70" couleur={BLEU} epais={3} />
      <Trait d="M58 96 L128 14" couleur={ROUGE} />
      <circle cx="84" cy="66" r="4" fill={ROUGE} />
      <T x={140} y={26} taille={15}>f ′(x)</T>
    </>
  ),
  premiere_spe: (
    <>
      {axes}
      <Trait d="M20 104 C90 102 126 84 150 14" couleur={BLEU} epais={3} />
      <Trait d="M66 112 L172 62" couleur={ROUGE} />
      <circle cx="112" cy="90" r="4" fill={ROUGE} />
      <T x={156} y={30} taille={18} couleur={BLEU}>eˣ</T>
      <T x={52} y={40} taille={13}>uₙ₊₁ = q uₙ</T>
    </>
  ),
  premiere_tc: (
    <>
      <Trait d="M20 112 H184" epais={1.6} />
      {[[34, 40, "#c7d2fe"], [72, 52, "#a5b4fc"], [110, 68, "#818cf8"], [148, 86, "#6366f1"]].map(([x, h, teinte]) => (
        <rect key={x} x={Number(x)} y={112 - Number(h)} width="24" height={Number(h)} rx="3" fill={String(teinte)} stroke={ENCRE} strokeWidth="1.8" />
      ))}
      <Trait d="M38 58 Q90 44 152 16" couleur={ROUGE} epais={2.6} />
      <Trait d="M152 16 l-12 0 M152 16 l-7 10" couleur={ROUGE} epais={2.6} />
      <T x={46} y={34} taille={17} couleur={ROUGE}>+20 %</T>
      <T x={102} y={129} taille={12} milieu>× 1,2</T>
    </>
  ),
  premiere_stmg: (
    <>
      {axes}
      {[[58, 94], [74, 86], [88, 90], [104, 70], [120, 74], [136, 54], [156, 46], [168, 34]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" fill={BLEU} />
      ))}
      <Trait d="M50 102 L178 30" couleur={ROUGE} />
      <T x={58} y={34} taille={13}>y = ax + b</T>
      <T x={112} y={128} taille={12} milieu>× 1,05 par an</T>
    </>
  ),
  terminale: (
    <>
      {axes}
      <path d="M68 108 V66 C90 42 110 30 132 44 L148 56 V108 Z" fill="#cbd5e1" />
      <Trait d="M46 94 C78 40 110 24 132 44 S168 74 184 50" couleur={BLEU} epais={3} />
      <Trait d="M68 66 V108 M148 57 V108" tirets="4 4" epais={1.5} />
      <T x={68} y={123} taille={11} milieu>a</T>
      <T x={148} y={123} taille={11} milieu>b</T>
      <T x={108} y={86} taille={14} milieu>∫ f(x) dx</T>
      <T x={146} y={26} taille={15} couleur={ROUGE}>ln x</T>
    </>
  ),
};

/** La page de cahier avec la figure ; `instruments` ajoute la reliure, le crayon, l'équerre et le compas. */
const Motif = ({ level, className, instruments }: { level: string; className?: string; instruments?: boolean }) => (
  <svg viewBox={instruments ? "-34 -18 268 186" : "-6 -6 212 152"} className={className} aria-hidden="true">
    <g transform="rotate(-3 100 70)">
      <rect x="3" y="5" width="200" height="140" rx="12" fill="#000" opacity="0.18" />
      <rect width="200" height="140" rx="12" fill="#fffdf7" />
      {[20, 40, 60, 80, 100, 120, 140, 160, 180].map((x) => <path key={x} d={`M${x} 0 V140`} stroke="#dbeafe" strokeWidth="1" />)}
      {[20, 40, 60, 80, 100, 120].map((y) => <path key={y} d={`M0 ${y} H200`} stroke="#dbeafe" strokeWidth="1" />)}
      {FIGURES[level] ?? FIGURES.premiere}
      {instruments && [16, 38, 60, 82, 104, 126].map((y) => <circle key={y} cx="1" cy={y} r="4.5" fill="#94a3b8" />)}
    </g>
    {instruments && (
      <>
        {/* le crayon */}
        <g transform="translate(184 142) rotate(-36)">
          <rect x="-44" y="-7" width="70" height="14" fill="#facc15" />
          <rect x="26" y="-7" width="10" height="14" fill="#fb7185" />
          <path d="M-44 -7 L-62 0 L-44 7 Z" fill="#fde68a" />
          <path d="M-56 -2.5 L-62 0 L-56 2.5 Z" fill={ENCRE} />
        </g>
        {/* l'équerre */}
        <path d="M-30 164 L-30 110 L24 164 Z M-20 154 L-20 134 L0 154 Z" fill="#a5f3fc" opacity="0.85" fillRule="evenodd" />
        {/* le compas */}
        <g transform="translate(214 6) rotate(24)" stroke="#f1f5f9" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M0 0 L-12 44 M0 0 L12 44 M0 -10 V0" />
          <circle r="4" fill="#64748b" />
        </g>
      </>
    )}
  </svg>
);

export default Motif;
