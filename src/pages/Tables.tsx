// Maxi Tables : les tables de multiplication en six jeux, seul ou à deux (/tables, puis /tables?jeu=...).
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Grid3x3, Link2, Sailboat, Sprout, Swords, Wand2, Zap, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTheme from "@/components/PageTheme";
import { Button } from "@/components/ui/button";
import { Cadre, ChoixTables } from "@/components/tables/Commun";
import CarteTables from "@/components/tables/CarteTables";
import Chaine from "@/components/tables/Chaine";
import Duo from "@/components/tables/Duo";
import Echauffement from "@/components/tables/Echauffement";
import Recolte from "@/components/tables/Recolte";
import { useAuth } from "@/contexts/AuthContext";
import { TABLES, tablesFaibles, tablesNonVues } from "@/lib/tables/moteur";
import { useProgres } from "@/lib/tables/progres";

type Jeu = "echauffement" | "recolte" | "chaine" | "face" | "ruses" | "pirogues";

const JEUX: { id: Jeu; nom: string; detail: string; icone: LucideIcon; duo?: boolean }[] = [
  { id: "echauffement", nom: "L'échauffement", detail: "Calculs directs ou à trous", icone: Zap },
  { id: "recolte", nom: "La récolte", detail: "Retrouve les facteurs de la commande", icone: Sprout },
  { id: "chaine", nom: "La chaîne", detail: "Chaque résultat mène au suivant", icone: Link2 },
  { id: "face", nom: "Face-à-face", detail: "Juste et plus vite que l'autre", icone: Swords, duo: true },
  { id: "ruses", nom: "Coups malins", detail: "Trois réussites, une ruse", icone: Wand2, duo: true },
  { id: "pirogues", nom: "La course des pirogues", detail: "Premier arrivé au village", icone: Sailboat, duo: true },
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
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-2xl space-y-5 px-4 pt-24 pb-24">
        <Button asChild variant="ghost">
          <Link to={jeu ? "/tables" : "/"}><ArrowLeft className="mr-2 h-4 w-4" /> {jeu ? "Tous les jeux" : "Accueil"}</Link>
        </Button>
        <div className="flex items-center gap-3">
          <Grid3x3 className="h-8 w-8 shrink-0 text-rainbow-purple" />
          <div>
            <h1 className="font-display text-2xl text-foreground sm:text-3xl">{jeu?.nom ?? "Maxi Tables"}</h1>
            <p className="text-sm text-muted-foreground">{jeu?.detail ?? "Les tables de 2 à 13, seul ou à deux."}</p>
          </div>
        </div>

        {!jeu && (
          <>
            {[false, true].map((duo) => (
              <div key={String(duo)}>
                <h2 className="mb-2 font-display text-lg">{duo ? "À deux, sur le même appareil" : "Seul"}</h2>
                <ul className="grid gap-2 sm:grid-cols-3">
                  {JEUX.filter((j) => !!j.duo === duo).map((j) => (
                    <li key={j.id}>
                      <Link to={`/tables?jeu=${j.id}`}
                        className="card-sticker flex h-full items-center gap-3 border-rainbow-purple/30 bg-card p-4 outline-none hover:border-rainbow-purple focus-visible:ring-2 focus-visible:ring-ring sm:flex-col sm:text-center">
                        <j.icone className="h-8 w-8 shrink-0 text-rainbow-purple" aria-hidden="true" />
                        <span>
                          <span className="block font-display font-semibold">{j.nom}</span>
                          <span className="block text-xs text-muted-foreground">{j.detail}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <Cadre>
              <h2 className="font-display text-xl">Ma carte des tables</h2>
              <CarteTables progres={progres} />
              <p className="text-xs text-muted-foreground">
                Elle se remplit avec l'échauffement, la récolte et la chaîne.
                {!user && " Sans compte, elle reste sur cet appareil."}
              </p>
            </Cadre>
          </>
        )}

        {jeu?.id === "echauffement" && <Echauffement tables={tables} progres={progres} garder={garder} choix={choix} />}
        {jeu?.id === "recolte" && <Recolte tables={tables} progres={progres} garder={garder} choix={choix} />}
        {jeu?.id === "chaine" && <Chaine tables={tables} progres={progres} garder={garder} choix={choix} />}
        {jeu?.duo && <Duo key={jeu.id} tables={tables} mode={jeu.id as "face" | "ruses" | "pirogues"} choix={choix} />}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Tables;
