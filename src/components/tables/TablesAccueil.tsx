// L'entrée de Maxi Tables sur la page d'accueil, juste sous le quiz : les tables en jouant, seul ou à deux.
import { Link } from "react-router-dom";
import { ArrowRight, Grid3x3, Swords } from "lucide-react";
import { cn } from "@/lib/utils";

// Quelques calculs flottants en décor : on voit tout de suite de quoi il s'agit
const CALCULS = [
  { texte: "7 × 8", haut: "8%", gauche: "56%", teinte: "bg-amber-300 text-indigo-950" },
  { texte: "12 × 4", haut: "30%", gauche: "59%", teinte: "bg-emerald-200 text-emerald-950" },
  { texte: "9 × 6", haut: "55%", gauche: "54%", teinte: "bg-white/90 text-emerald-900" },
  { texte: "6 × 6", haut: "72%", gauche: "62%", teinte: "bg-sky-200 text-sky-950" },
];

const TablesAccueil = () => (
  <section aria-labelledby="tables-accueil" className="mt-6 md:mt-8">
    <div className="relative isolate overflow-hidden rounded-[2rem] border-2 border-emerald-300/40 bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-700 p-5 text-white shadow-2xl md:flex md:items-center md:justify-between md:gap-10 md:p-8">
      {/* décor : des calculs qui flottent (cachés sur petit écran, pour ne jamais gêner la lecture) */}
      <div className="pointer-events-none absolute inset-0 -z-10 hidden md:block" aria-hidden="true">
        <span className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <span className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-amber-300/10" />
        {CALCULS.map((c) => (
          <span
            key={c.texte}
            className={cn("absolute rotate-[-6deg] rounded-xl px-3 py-1.5 font-display text-lg font-bold shadow-md odd:rotate-[5deg]", c.teinte)}
            style={{ top: c.haut, left: c.gauche }}
          >
            {c.texte}
          </span>
        ))}
      </div>

      <div className="md:max-w-xl">
        <h2 id="tables-accueil" className="flex items-center gap-2.5 font-display text-2xl font-semibold md:text-3xl">
          <Grid3x3 className="h-7 w-7 shrink-0 text-amber-300" aria-hidden="true" />
          Maxi Tables
        </h2>
        <p className="mt-1.5 font-body text-emerald-50">
          Les tables de multiplication en six jeux : récolte, dominos, duel à deux… Le site retient ce que tu sais et te fait retravailler ce qui résiste.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 md:mt-0 md:w-80 md:shrink-0">
        <Link
          to="/tables"
          className="group flex items-center justify-center gap-2.5 rounded-2xl bg-secondary px-5 py-4 font-display text-lg font-semibold text-secondary-foreground shadow-md outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Grid3x3 className="h-5 w-5" aria-hidden="true" />
          Jouer aux tables
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link
          to="/tables"
          className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-white/40 px-5 py-3.5 font-display text-base font-semibold outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Swords className="h-5 w-5" aria-hidden="true" />
          Jouer à deux, sur le même appareil
        </Link>
      </div>
    </div>
  </section>
);

export default TablesAccueil;
