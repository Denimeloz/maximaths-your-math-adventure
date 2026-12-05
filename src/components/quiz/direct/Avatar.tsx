// Les têtes d'animaux de MAXIMATHS, dessinées ici (aucune image à télécharger).
import type { ReactNode } from "react";
import { ACCESSOIRES, ANIMAUX, decouperAvatar, type Accessoire, type Animal } from "../../../../supabase/functions/_shared/quiz/avatars.ts";
import { cn } from "@/lib/utils";

const NOIR = "#2b2440";

const Yeux = ({ y = 52, ecart = 11 }: { y?: number; ecart?: number }) => (
  <>
    {[50 - ecart, 50 + ecart].map((x) => (
      <g key={x}>
        <circle cx={x} cy={y} r="4.2" fill={NOIR} />
        <circle cx={x + 1.4} cy={y - 1.6} r="1.4" fill="#fff" />
      </g>
    ))}
  </>
);

const Bouche = ({ y = 70 }: { y?: number }) => (
  <path d={`M43 ${y} q3.5 4 7 0 q3.5 4 7 0`} fill="none" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round" />
);

const Joues = () => (
  <g fill="#ff7a8a" opacity="0.45">
    <circle cx="29" cy="63" r="4.5" />
    <circle cx="71" cy="63" r="4.5" />
  </g>
);

const rondes = (couleur: string, dedans: string, y = 33) =>
  [27, 73].map((x) => (
    <g key={x}>
      <circle cx={x} cy={y} r="12" fill={couleur} />
      <circle cx={x} cy={y} r="6" fill={dedans} />
    </g>
  ));

const pointues = (couleur: string, dedans: string) => (
  <>
    <path d="M23 52 L24 17 L47 33 Z" fill={couleur} />
    <path d="M77 52 L76 17 L53 33 Z" fill={couleur} />
    <path d="M28 40 L28 26 L39 34 Z" fill={dedans} />
    <path d="M72 40 L72 26 L61 34 Z" fill={dedans} />
  </>
);

const DESSINS: Record<Animal, { fond: string; dessin: ReactNode }> = {
  lion: {
    fond: "#ffe3a3",
    dessin: (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={50 + 29 * Math.cos((i * Math.PI) / 6)} cy={56 + 29 * Math.sin((i * Math.PI) / 6)} r="11" fill="#c8641e" />
        ))}
        {rondes("#f2b33d", "#e08a3a")}
        <circle cx="50" cy="56" r="28" fill="#f7c04a" />
        <ellipse cx="50" cy="68" rx="14" ry="10" fill="#fff1d0" />
        <Yeux />
        <path d="M44 62 h12 l-6 6 Z" fill={NOIR} />
        <Bouche y={70} />
      </>
    ),
  },
  hibou: {
    fond: "#d9ccff",
    dessin: (
      <>
        <path d="M24 44 L24 18 L44 32 Z M76 44 L76 18 L56 32 Z" fill="#7a4f35" />
        <circle cx="50" cy="56" r="29" fill="#8d5f40" />
        <circle cx="38" cy="52" r="13" fill="#fff4dc" />
        <circle cx="62" cy="52" r="13" fill="#fff4dc" />
        <Yeux ecart={12} />
        <path d="M44 61 h12 l-6 10 Z" fill="#f59e0b" />
        <path d="M38 76 q4 4 8 0 q4 4 8 0 q4 4 8 0" fill="none" stroke="#fff4dc" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  panda: {
    fond: "#bfe8d0",
    dessin: (
      <>
        {rondes(NOIR, NOIR)}
        <circle cx="50" cy="56" r="29" fill="#fff" />
        <ellipse cx="38" cy="53" rx="9" ry="11" fill={NOIR} transform="rotate(35 38 53)" />
        <ellipse cx="62" cy="53" rx="9" ry="11" fill={NOIR} transform="rotate(-35 62 53)" />
        <circle cx="39" cy="52" r="3.4" fill="#fff" />
        <circle cx="61" cy="52" r="3.4" fill="#fff" />
        <circle cx="39.5" cy="52" r="2" fill={NOIR} />
        <circle cx="60.5" cy="52" r="2" fill={NOIR} />
        <ellipse cx="50" cy="65" rx="5" ry="3.5" fill={NOIR} />
        <Bouche y={71} />
        <Joues />
      </>
    ),
  },
  renard: {
    fond: "#c9e4ff",
    dessin: (
      <>
        {pointues("#e8702a", "#fff1e6")}
        <circle cx="50" cy="56" r="28" fill="#f2812f" />
        <path d="M23 62 Q38 58 50 70 Q62 58 77 62 Q70 83 50 84 Q30 83 23 62 Z" fill="#fff" />
        <Yeux />
        <ellipse cx="50" cy="68" rx="5" ry="3.8" fill={NOIR} />
        <Bouche y={74} />
      </>
    ),
  },
  chat: {
    fond: "#ffd0dc",
    dessin: (
      <>
        {pointues("#8b93a7", "#ffb3c1")}
        <circle cx="50" cy="56" r="28" fill="#a4acbe" />
        <Yeux />
        <path d="M45.5 62 h9 l-4.5 4.5 Z" fill="#ff6b81" />
        <Bouche y={69} />
        <path d="M33 65 L14 61 M33 69 L15 72 M67 65 L86 61 M67 69 L85 72" stroke={NOIR} strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
  elephant: {
    fond: "#fff0b8",
    dessin: (
      <>
        <ellipse cx="20" cy="54" rx="17" ry="22" fill="#8fa3c4" />
        <ellipse cx="80" cy="54" rx="17" ry="22" fill="#8fa3c4" />
        <ellipse cx="20" cy="54" rx="9" ry="14" fill="#f5b8c6" />
        <ellipse cx="80" cy="54" rx="9" ry="14" fill="#f5b8c6" />
        <circle cx="50" cy="54" r="27" fill="#a9bbd8" />
        <path d="M43 62 q0 22 10 26 q9 3 11 -6 q-6 3 -8 -2 q-2 -6 1 -18 Z" fill="#a9bbd8" stroke="#8fa3c4" strokeWidth="2" />
        <Yeux />
        <Joues />
      </>
    ),
  },
  grenouille: {
    fond: "#cfe0ff",
    dessin: (
      <>
        <circle cx="33" cy="38" r="14" fill="#4bb85c" />
        <circle cx="67" cy="38" r="14" fill="#4bb85c" />
        <ellipse cx="50" cy="61" rx="33" ry="26" fill="#58c969" />
        <circle cx="33" cy="38" r="9" fill="#fff" />
        <circle cx="67" cy="38" r="9" fill="#fff" />
        <Yeux y={39} ecart={17} />
        <path d="M32 65 q18 17 36 0" fill="none" stroke={NOIR} strokeWidth="2.6" strokeLinecap="round" />
        <Joues />
      </>
    ),
  },
  singe: {
    fond: "#d4f1c5",
    dessin: (
      <>
        <circle cx="19" cy="55" r="12" fill="#8a5a3b" />
        <circle cx="81" cy="55" r="12" fill="#8a5a3b" />
        <circle cx="19" cy="55" r="6" fill="#f3cfa6" />
        <circle cx="81" cy="55" r="6" fill="#f3cfa6" />
        <circle cx="50" cy="54" r="29" fill="#8a5a3b" />
        <path d="M50 42 C40 32 24 40 29 56 C22 70 34 82 50 82 C66 82 78 70 71 56 C76 40 60 32 50 42 Z" fill="#f3cfa6" />
        <Yeux />
        <circle cx="47" cy="63" r="1.6" fill={NOIR} />
        <circle cx="53" cy="63" r="1.6" fill={NOIR} />
        <path d="M40 70 q10 9 20 0" fill="none" stroke={NOIR} strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  tigre: {
    fond: "#bfe9ee",
    dessin: (
      <>
        {rondes("#f28c28", "#fff1e0")}
        <circle cx="50" cy="56" r="29" fill="#f7992f" />
        <path d="M50 28 v12 M40 30 l3 10 M60 30 l-3 10 M22 52 l11 3 M23 63 l10 -1 M78 52 l-11 3 M77 63 l-10 -1" stroke={NOIR} strokeWidth="3.4" strokeLinecap="round" />
        <ellipse cx="50" cy="69" rx="15" ry="11" fill="#fff" />
        <Yeux />
        <path d="M45 63 h10 l-5 5 Z" fill="#ff6b81" />
        <Bouche y={71} />
      </>
    ),
  },
  lapin: {
    fond: "#ffd9b8",
    dessin: (
      <>
        <ellipse cx="37" cy="23" rx="9" ry="22" fill="#f4f1fa" transform="rotate(-8 37 23)" />
        <ellipse cx="63" cy="23" rx="9" ry="22" fill="#f4f1fa" transform="rotate(8 63 23)" />
        <ellipse cx="37" cy="23" rx="4" ry="15" fill="#ffb3c1" transform="rotate(-8 37 23)" />
        <ellipse cx="63" cy="23" rx="4" ry="15" fill="#ffb3c1" transform="rotate(8 63 23)" />
        <circle cx="50" cy="60" r="26" fill="#fff" />
        <Yeux y={56} />
        <ellipse cx="50" cy="66" rx="4" ry="3" fill="#ff6b81" />
        <Bouche y={70} />
        <path d="M46.5 74 h7 v6 h-7 Z M50 74 v6" fill="#fff" stroke={NOIR} strokeWidth="1.2" />
        <Joues />
      </>
    ),
  },
  koala: {
    fond: "#e3d3f7",
    dessin: (
      <>
        <circle cx="22" cy="40" r="17" fill="#9aa3b2" />
        <circle cx="78" cy="40" r="17" fill="#9aa3b2" />
        <circle cx="22" cy="40" r="9" fill="#f1e4ea" />
        <circle cx="78" cy="40" r="9" fill="#f1e4ea" />
        <circle cx="50" cy="57" r="28" fill="#b3bbc9" />
        <Yeux ecart={13} />
        <ellipse cx="50" cy="62" rx="7.5" ry="10" fill={NOIR} />
        <Bouche y={76} />
        <Joues />
      </>
    ),
  },
  pingouin: {
    fond: "#bfdcff",
    dessin: (
      <>
        <circle cx="50" cy="55" r="31" fill="#2f3e63" />
        <path d="M50 42 C42 31 25 38 27 55 C28 72 39 83 50 83 C61 83 72 72 73 55 C75 38 58 31 50 42 Z" fill="#fff" />
        <Yeux />
        <path d="M42 61 h16 l-8 10 Z" fill="#f59e0b" />
        <Joues />
      </>
    ),
  },
};

const PORTES: Record<Accessoire, ReactNode> = {
  rien: null,
  // les lunettes du logo MAXIMATHS : un grand « infini »
  infini: (
    <path
      d="M50 52 C45 43 28 40 28 52 C28 64 45 61 50 52 C55 43 72 40 72 52 C72 64 55 61 50 52 Z M28 52 L21 49 M72 52 L79 49"
      fill="none" stroke="#7c1d6f" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"
    />
  ),
  pi: (
    <>
      <path d="M36 24 h28 v9 q-14 6 -28 0 Z" fill="#0f2c6b" />
      <path d="M50 8 L80 20 L50 31 L20 20 Z" fill="#16398a" />
      <text x="50" y="25" textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffd23f" fontFamily="Georgia, serif">π</text>
      <path d="M74 22 v14" stroke="#ffd23f" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="74" cy="37" r="3" fill="#ffd23f" />
    </>
  ),
  couronne: (
    <>
      <path d="M31 33 L28 10 L41 21 L50 6 L59 21 L72 10 L69 33 Z" fill="#ffc928" stroke="#b7791f" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="50" cy="25" r="3.4" fill="#e5484d" />
      <circle cx="38" cy="27" r="2.4" fill="#3b82f6" />
      <circle cx="62" cy="27" r="2.4" fill="#3b82f6" />
    </>
  ),
  casquette: (
    <>
      <path d="M27 33 C27 8 73 8 73 33 Z" fill="#e5484d" />
      <path d="M50 28 h38 q3 9 -9 9 h-29 Z" fill="#b8323a" />
      <circle cx="50" cy="14" r="3" fill="#b8323a" />
      <text x="48" y="29" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="Georgia, serif">√x</text>
    </>
  ),
  noeud: (
    <>
      <path d="M50 87 L32 77 v20 Z M50 87 L68 77 v20 Z" fill="#7c1d6f" />
      <circle cx="50" cy="87" r="5.5" fill="#ffc928" />
    </>
  ),
};

export const Avatar = ({ valeur, className }: { valeur?: string; className?: string }) => {
  const { animal, accessoire } = decouperAvatar(valeur) ?? { animal: "hibou" as const, accessoire: "rien" as const };
  const nom = ANIMAUX.find((a) => a.id === animal)!.nom;
  const porte = ACCESSOIRES.find((a) => a.id === accessoire)!.nom;
  return (
    <svg viewBox="0 0 100 100" className={cn("h-9 w-9 shrink-0", className)} role="img"
      aria-label={accessoire === "rien" ? nom : `${nom}, ${porte.toLowerCase()}`}>
      <circle cx="50" cy="50" r="50" fill={DESSINS[animal].fond} />
      {DESSINS[animal].dessin}
      {/* la grenouille a les yeux tout en haut : lunettes et chapeaux montent */}
      <g transform={animal !== "grenouille" ? undefined
        : accessoire === "infini" ? "translate(50 39) scale(1.35 1) translate(-50 -52)"
        : accessoire === "noeud" ? undefined : "translate(0 -6)"}>
        {PORTES[accessoire]}
      </g>
    </svg>
  );
};

/** Le choix du personnage : un animal, puis un accessoire. */
export const ChoixAvatar = ({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) => {
  const { animal, accessoire } = decouperAvatar(valeur) ?? { animal: "hibou" as const, accessoire: "rien" as const };
  const bouton = (choisi: boolean) =>
    cn("flex items-center justify-center rounded-full p-0.5 outline-none ring-offset-2 ring-offset-card focus-visible:ring-4 focus-visible:ring-ring",
      choisi ? "ring-4 ring-secondary" : "hover:scale-110 motion-safe:transition-transform");
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-semibold text-muted-foreground">Ton personnage</legend>
      <div className="flex justify-center">
        <Avatar key={valeur} valeur={valeur} className="h-24 w-24 animate-in zoom-in-75 duration-300" />
      </div>
      <div className="grid grid-cols-6 gap-2">
        {ANIMAUX.map((a) => (
          <button key={a.id} type="button" title={a.nom} aria-pressed={animal === a.id}
            onClick={() => onChange(`${a.id}.${accessoire}`)} className={bouton(animal === a.id)}>
            <Avatar valeur={`${a.id}.rien`} className="h-auto w-full max-w-14" />
          </button>
        ))}
      </div>
      <p className="text-sm font-semibold text-muted-foreground">Avec...</p>
      <div className="grid grid-cols-6 gap-2">
        {ACCESSOIRES.map((a) => (
          <button key={a.id} type="button" title={a.nom} aria-pressed={accessoire === a.id}
            onClick={() => onChange(`${animal}.${a.id}`)} className={bouton(accessoire === a.id)}>
            <Avatar valeur={`${animal}.${a.id}`} className="h-auto w-full max-w-14" />
          </button>
        ))}
      </div>
    </fieldset>
  );
};
