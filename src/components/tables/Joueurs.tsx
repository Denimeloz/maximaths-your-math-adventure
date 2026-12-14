// Avant une partie à deux : chacun choisit son pseudo, sa couleur et son personnage, puis se déclare prêt.
import { useState } from "react";
import { Check, Dices, X } from "lucide-react";
import { Avatar } from "@/components/quiz/direct/Avatar";
import { ANIMAUX } from "../../../supabase/functions/_shared/quiz/avatars.ts";
import { jouer, vibrer } from "@/lib/tables/sons";
import { cn } from "@/lib/utils";
import { RELIEF } from "./Commun";

export const COULEURS = [
  { id: "bleu", nom: "Bleu", hex: "#2563eb" },
  { id: "orange", nom: "Orange", hex: "#ea580c" },
  { id: "vert", nom: "Vert", hex: "#15803d" },
  { id: "rose", nom: "Rose", hex: "#db2777" },
  { id: "violet", nom: "Violet", hex: "#7c3aed" },
  { id: "rouge", nom: "Rouge", hex: "#dc2626" },
];

export interface Profil {
  pseudo: string;
  couleur: string;
  animal: string;
}

const PSEUDOS = ["Baobab", "Comète", "Éclair", "Panthère", "Tornade", "Génie", "Fusée", "Cyclone", "Étoile", "Capitaine", "Ananas", "Tonnerre"];

const CLE = "maximaths-tables-joueurs";

const DEFAUT: Profil[] = [
  { pseudo: "", couleur: "#2563eb", animal: "lion" },
  { pseudo: "", couleur: "#ea580c", animal: "renard" },
];

/** Les derniers joueurs de cet appareil, pour ne pas tout refaire à chaque partie. */
export function lireJoueurs(): Profil[] {
  try {
    const j = JSON.parse(localStorage.getItem(CLE) ?? "");
    if (Array.isArray(j) && j.length === 2) return j.map((p, i) => ({ ...DEFAUT[i], ...p }));
  } catch {
    // rien de gardé
  }
  return DEFAUT;
}

const Fiche = ({ profil, autre, pret, onChange, onPret }: {
  profil: Profil;
  autre: Profil;
  pret: boolean;
  onChange: (p: Profil) => void;
  onPret: () => void;
}) => (
  <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto p-3 text-white transition-colors"
    style={{ background: `linear-gradient(160deg, ${profil.couleur}, ${profil.couleur}cc)` }}>
    <div className="flex w-full max-w-sm items-center gap-2">
      <Avatar valeur={`${profil.animal}.rien`} className="h-14 w-14 rounded-full ring-4 ring-white" />
      <label className="min-w-0 flex-1">
        <span className="sr-only">Ton pseudo</span>
        <input value={profil.pseudo} maxLength={12} placeholder="Ton pseudo" autoComplete="off" disabled={pret}
          onChange={(e) => onChange({ ...profil, pseudo: e.target.value })}
          className="w-full rounded-2xl border-2 border-white bg-white px-4 py-2.5 font-display text-xl font-bold text-indigo-950 outline-none placeholder:text-indigo-950/40 focus-visible:ring-4 focus-visible:ring-white/60" />
      </label>
      <button type="button" disabled={pret} aria-label="Un pseudo au hasard"
        onClick={() => onChange({ ...profil, pseudo: PSEUDOS.filter((p) => p !== autre.pseudo)[Math.floor(Math.random() * (PSEUDOS.length - 1))] })}
        className={cn(RELIEF, "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-black/30 bg-white text-indigo-950")}>
        <Dices className="h-6 w-6" aria-hidden="true" />
      </button>
    </div>
    <div className="flex gap-2.5" role="group" aria-label="Ta couleur">
      {COULEURS.map((c) => (
        <button key={c.id} type="button" title={c.nom} aria-label={c.nom} aria-pressed={profil.couleur === c.hex}
          disabled={pret || autre.couleur === c.hex} onClick={() => onChange({ ...profil, couleur: c.hex })}
          className={cn("flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white shadow-md transition-transform",
            profil.couleur === c.hex && "scale-125", autre.couleur === c.hex && "opacity-25")}
          style={{ backgroundColor: c.hex }}>
          {profil.couleur === c.hex ? <Check className="h-5 w-5" aria-hidden="true" />
            : autre.couleur === c.hex ? <X className="h-5 w-5" aria-hidden="true" /> : null}
        </button>
      ))}
    </div>
    <div className="grid w-full max-w-sm grid-cols-6 gap-1.5" role="group" aria-label="Ton personnage">
      {ANIMAUX.map((a) => (
        <button key={a.id} type="button" title={a.nom} aria-pressed={profil.animal === a.id} disabled={pret}
          onClick={() => { jouer("touche"); onChange({ ...profil, animal: a.id }); }}
          className={cn("rounded-full p-0.5 transition-transform", profil.animal === a.id ? "scale-110 bg-white" : "opacity-80")}>
          <Avatar valeur={`${a.id}.rien`} className="h-auto w-full max-w-12" />
        </button>
      ))}
    </div>
    <button type="button" aria-pressed={pret} onClick={onPret}
      className={cn(RELIEF, "w-full max-w-sm rounded-2xl py-2.5 font-display text-xl font-bold",
        pret ? "border-green-900 bg-green-600 text-white" : "border-black/30 bg-white text-indigo-950")}>
      {pret ? "Prêt ! On attend l'autre" : "Je suis prêt"}
    </button>
  </div>
);

const Joueurs = ({ onPrets, onQuitter }: { onPrets: (p: Profil[]) => void; onQuitter: () => void }) => {
  const [profils, setProfils] = useState(lireJoueurs);
  const [prets, setPrets] = useState([false, false]);

  const declarer = (i: number) => {
    const suite = prets.map((p, k) => (k === i ? !p : p));
    setPrets(suite);
    jouer("juste");
    vibrer(30);
    if (!suite.every(Boolean)) return;
    const noms = profils.map((p, k) => ({ ...p, pseudo: p.pseudo.trim() || COULEURS.find((c) => c.hex === p.couleur)?.nom || `Joueur ${k + 1}` }));
    try {
      localStorage.setItem(CLE, JSON.stringify(profils));
    } catch {
      // les joueurs ne seront pas retenus
    }
    onPrets(noms);
  };

  const fiche = (i: number) => (
    <Fiche profil={profils[i]} autre={profils[1 - i]} pret={prets[i]} onPret={() => declarer(i)}
      onChange={(p) => setProfils((ps) => ps.map((x, k) => (k === i ? p : x)))} />
  );

  return (
    <>
      <div className="flex min-h-0 flex-1 rotate-180 flex-col">{fiche(1)}</div>
      <div className="relative z-10 h-0">
        <button type="button" aria-label="Quitter" onClick={onQuitter}
          className="absolute left-1/2 top-0 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-border bg-card text-foreground shadow-lg">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col border-t-4 border-white">{fiche(0)}</div>
    </>
  );
};

export default Joueurs;
