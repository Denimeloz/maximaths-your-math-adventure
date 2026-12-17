// MaxiTables : les tables de multiplication en sept jeux, seul ou à deux (/tables, puis /tables?jeu=...).
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import { ArrowLeft, Users } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BoutonSon, Cadre, ChoixTables, RELIEF } from "@/components/tables/Commun";
import CarteTables from "@/components/tables/CarteTables";
import Chaine from "@/components/tables/Dominos";
import { Illustration, Lagune, TEINTES, type Jeu } from "@/components/tables/Decor";
import Duo from "@/components/tables/Duo";
import Echauffement from "@/components/tables/Echauffement";
import Labyrinthe from "@/components/tables/Labyrinthe";
import Recolte from "@/components/tables/Recolte";
import { useAuth } from "@/contexts/AuthContext";
import { TABLES, tablesFaibles, tablesNonVues } from "@/lib/tables/moteur";
import { useProgres } from "@/lib/tables/progres";
import { jouer } from "@/lib/sons";
import { cn } from "@/lib/utils";

const JEUX: { id: Jeu; nom: string; detail: string; duo?: boolean }[] = [
  { id: "echauffement", nom: "L'échauffement", detail: "Calculs directs ou à trous" },
  { id: "recolte", nom: "La récolte", detail: "Cueille les deux facteurs" },
  { id: "chaine", nom: "La chaîne", detail: "Ferme la boucle de dominos" },
  { id: "labyrinthe", nom: "Le labyrinthe", detail: "Suis les multiples jusqu'à la sortie" },
  { id: "face", nom: "Face-à-face", detail: "Juste et plus vite que l'autre", duo: true },
  { id: "ruses", nom: "Coups malins", detail: "Trois réussites, une ruse", duo: true },
  { id: "pirogues", nom: "La course des pirogues", detail: "Premier arrivé au village", duo: true },
];

const CLE = "maximaths-tables-choix";

function lireChoix(): number[] {
  try {
    const t = JSON.parse(localStorage.getItem(CLE) ?? "");
    return Array.isArray(t) ? t.filter((x) => TABLES.includes(x)) : [2, 3, 4, 5];
  } catch {
    return [2, 3, 4, 5];
  }
}

const Tables = () => {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { progres, garder } = useProgres(user?.id);
  const [tables, setTables] = useState<number[]>(lireChoix);
  const jeu = JEUX.find((j) => j.id === params.get("jeu"));
  const faibles = tablesFaibles(progres);

  useEffect(() => {
    try {
      localStorage.setItem(CLE, JSON.stringify(tables));
    } catch {
      // le choix n'est pas retenu, rien de grave
    }
  }, [tables]);

  // /tables?revoir=faibles, depuis le profil : les tables faibles sont cochées une fois
  const coche = useRef(false);
  useEffect(() => {
    if (coche.current || params.get("revoir") !== "faibles" || !faibles.length) return;
    coche.current = true;
    setTables(faibles);
  }, [params, faibles]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [jeu]);

  const choix = <ChoixTables valeur={tables} onChange={setTables} faibles={faibles} nonVues={tablesNonVues(progres)} />;

  return (
    <MotionConfig reducedMotion="user">
      <Lagune>
        <Header />
        <main className="container mx-auto max-w-2xl space-y-5 px-4 pt-24 pb-28">
          <div className="flex items-center justify-between gap-3">
            <Link to={jeu ? "/tables" : "/"}
              className={cn(RELIEF, "inline-flex items-center gap-2 rounded-full border-border bg-card px-4 py-1.5 text-sm font-bold text-foreground")}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {jeu ? "Tous les jeux" : "Accueil"}
            </Link>
            <BoutonSon />
          </div>
          <div className="flex items-center gap-3 text-white">
            {jeu && (
              <span className={cn("flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-b-4 bg-gradient-to-br", TEINTES[jeu.id])}>
                <Illustration jeu={jeu.id} className="h-14 w-14" />
              </span>
            )}
            <div className={cn(!jeu && "w-full text-center")}>
              <motion.h1 key={jeu?.id ?? "accueil"} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className={cn("font-display font-bold drop-shadow-[0_4px_0_rgba(0,0,0,0.25)]", jeu ? "text-2xl sm:text-3xl" : "text-5xl sm:text-6xl")}>
                {jeu?.nom ?? <>Maxi <span className="text-amber-300">Tables</span></>}
              </motion.h1>
              <p className="text-sm font-semibold text-white/85">{jeu?.detail ?? "Les tables de 2 à 13, seul ou à deux."}</p>
            </div>
          </div>

          {!jeu && (
            <>
              {[false, true].map((duo) => (
                <div key={String(duo)}>
                  <h2 className="mb-2 flex items-center gap-2 font-display text-lg text-white">
                    {duo && <Users className="h-5 w-5" aria-hidden="true" />}
                    {duo ? "À deux, sur le même appareil" : "Seul"}
                  </h2>
                  <ul className="grid gap-3 sm:grid-cols-3">
                    {JEUX.filter((j) => !!j.duo === duo).map((j, i) => (
                      <motion.li key={j.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (duo ? 0.25 : 0) + i * 0.08, type: "spring", stiffness: 220, damping: 18 }}>
                        <Link to={`/tables?jeu=${j.id}`} onClick={() => jouer("pose")}
                          className={cn(RELIEF, "group flex h-full items-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-br p-4 text-white shadow-lg sm:flex-col sm:text-center", TEINTES[j.id])}>
                          <Illustration jeu={j.id} className="h-16 w-16 shrink-0 drop-shadow transition-transform group-hover:-rotate-6 group-hover:scale-110 sm:h-20 sm:w-20" />
                          <span>
                            <span className="block font-display text-lg font-bold leading-tight drop-shadow">{j.nom}</span>
                            <span className="block text-xs font-semibold text-white/90">{j.detail}</span>
                          </span>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              ))}
              <Cadre>
                <h2 className="font-display text-xl text-foreground">Ma carte des tables</h2>
                <CarteTables progres={progres} />
                <p className="text-xs text-muted-foreground">
                  Elle se remplit avec l'échauffement, la récolte, la chaîne et le labyrinthe.
                  {!user && " Sans compte, elle reste sur cet appareil."}
                </p>
              </Cadre>
            </>
          )}

          {jeu?.id === "echauffement" && <Echauffement tables={tables} progres={progres} garder={garder} choix={choix} />}
          {jeu?.id === "recolte" && <Recolte tables={tables} progres={progres} garder={garder} choix={choix} />}
          {jeu?.id === "chaine" && <Chaine tables={tables} progres={progres} garder={garder} choix={choix} />}
          {jeu?.id === "labyrinthe" && <Labyrinthe tables={tables} progres={progres} garder={garder} choix={choix} />}
          {jeu?.duo && <Duo key={jeu.id} tables={tables} mode={jeu.id as "face" | "ruses" | "pirogues"} choix={choix} />}
        </main>
        <Footer />
      </Lagune>
    </MotionConfig>
  );
};

export default Tables;
