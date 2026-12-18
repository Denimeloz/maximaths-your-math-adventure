// Les rubriques d'une classe, rangées par besoin : apprendre, s'entraîner, réviser, la vie de la classe.
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { BookOpen, Dumbbell, Target, Users, type LucideIcon } from "lucide-react";
import { levelMenuPath, type LevelMenuItem } from "@/lib/levelMenus";
import { cn } from "@/lib/utils";

const GROUPES: { titre: string; icone: LucideIcon; teinte: string; ids: string[] }[] = [
  { titre: "Apprendre", icone: BookOpen, teinte: "bg-sky-600", ids: ["chap-activite", "chap-cours", "cours", "chap-multimedia", "videos-et-conseils-pour-progresser", "activites"] },
  { titre: "S'entraîner", icone: Dumbbell, teinte: "bg-orange-600", ids: ["automatismes", "exercices-interactifs", "chap-exercices", "exercices-entrainement", "chap-accompagnement", "jeux-genially"] },
  { titre: "Réviser et s'évaluer", icone: Target, teinte: "bg-violet-600", ids: ["parcours-revision", "tests-entrainement", "evaluations", "devoirs", "prepa-dnb", "examens-blancs", "ressources-dnb"] },
  { titre: "La vie de la classe", icone: Users, teinte: "bg-emerald-600", ids: ["infos", "classe-activite", "projets-eleves"] },
];

/** Les rubriques du menu, réparties ; une rubrique nouvelle et pas encore rangée va dans le dernier groupe. */
function repartir(items: LevelMenuItem[]) {
  const ranges = new Set(GROUPES.flatMap((g) => g.ids));
  return GROUPES.map((g, i) => ({
    ...g,
    items: [
      ...g.ids.flatMap((id) => items.filter((x) => x.id === id)),
      ...(i === GROUPES.length - 1 ? items.filter((x) => !ranges.has(x.id)) : []),
    ],
  })).filter((g) => g.items.length);
}

interface Props {
  level: string;
  yearId: string;
  items: LevelMenuItem[];
  libelles: Record<string, string>;
}

const Rubriques = ({ level, yearId, items, libelles }: Props) => (
  <div className="space-y-5">
    {repartir(items).map((g, rang) => (
      <section key={g.titre}>
        <h3 className="mb-2 flex items-center gap-2 font-display text-lg font-semibold text-foreground">
          <span className={cn("flex h-8 w-8 items-center justify-center rounded-xl text-white", g.teinte)}>
            <g.icone className="h-4 w-4" aria-hidden="true" />
          </span>
          {g.titre}
        </h3>
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
          {g.items.map((item, i) => (
            <motion.li key={item.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: rang * 0.08 + i * 0.04 }}>
              <Link to={levelMenuPath(level, item.id, yearId)}
                className="group flex h-full flex-col gap-2 rounded-2xl border-2 border-b-[5px] border-border bg-card p-3 outline-none transition-transform hover:-translate-y-1 hover:border-primary focus-visible:border-primary active:translate-y-0 sm:flex-row sm:items-start">
                {item.image ? (
                  <img src={item.image} alt="" width={44} height={44} loading="lazy" className="h-11 w-11 shrink-0 transition-transform group-hover:-rotate-6 group-hover:scale-110" />
                ) : (
                  <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow transition-transform group-hover:-rotate-6 group-hover:scale-110", g.teinte)}>
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                )}
                <span lang="fr" className="min-w-0 hyphens-auto break-words">
                  <span className="block font-display text-sm font-semibold leading-snug text-foreground">{libelles[item.id] || item.label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.description}</span>
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

export default Rubriques;
