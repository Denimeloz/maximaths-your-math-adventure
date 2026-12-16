// L'entrée de MaxiEnquête sur la page d'accueil, sous MaxiTables. Rien ne s'affiche tant qu'aucune enquête n'est ouverte
// (ou si le serveur ne répond pas) : la page d'accueil ne doit jamais montrer une erreur à cause d'elle.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Fingerprint, Trophy } from "lucide-react";
import { lireSaisons, type SaisonResume } from "@/lib/enquete/api";

const NOM_CLASSE: Record<string, string> = { "6eme": "6e", "5eme": "5e", "4eme": "4e", "3eme": "3e", seconde: "2nde", premiere: "1re", terminale: "Terminale" };

const EnqueteAccueil = () => {
  const [saisons, setSaisons] = useState<SaisonResume[]>([]);
  useEffect(() => {
    lireSaisons().then((r) => setSaisons(r.saisons.filter((s) => s.statut !== "terminee")), () => undefined);
  }, []);
  if (!saisons.length) return null;

  return (
    <section aria-labelledby="enquete-accueil" className="mt-6 md:mt-8">
      <div className="relative isolate overflow-hidden rounded-[2rem] border-2 border-fuchsia-300/40 bg-gradient-to-br from-slate-900 via-purple-900 to-fuchsia-800 p-5 text-white shadow-2xl md:flex md:items-center md:justify-between md:gap-10 md:p-8">
        <div className="pointer-events-none absolute inset-0 -z-10 hidden md:block" aria-hidden="true">
          <span className="absolute -right-12 -top-16 h-60 w-60 rounded-full bg-white/10" />
          <span className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-amber-300/10" />
        </div>
        <div className="md:max-w-xl">
          <h2 id="enquete-accueil" className="flex items-center gap-2.5 font-display text-2xl font-semibold md:text-3xl">
            <Fingerprint className="h-7 w-7 shrink-0 text-amber-300" aria-hidden="true" />
            MaxiEnquête
          </h2>
          <p className="mt-1.5 font-body text-fuchsia-100">
            Une affaire à résoudre en deux semaines : un épisode par jour, des énigmes de maths, des suspects à écarter. Un pseudo suffit, et ton nom monte dans le classement.
          </p>
        </div>
        <div className="mt-5 flex flex-col gap-3 md:mt-0 md:w-80 md:shrink-0">
          {saisons.map((s) => (
            <Link
              key={s.code}
              to={`/enquete/${s.code}`}
              className="group flex items-center justify-between gap-3 rounded-2xl bg-secondary px-5 py-4 font-display text-lg font-semibold text-secondary-foreground shadow-md outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="min-w-0">
                <span className="block truncate">Enquête de {NOM_CLASSE[s.level] ?? s.level}</span>
                {s.haut[0] && (
                  <span className="flex items-center gap-1 text-sm font-normal opacity-80">
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> {s.haut[0].pseudo}, {s.haut[0].points} pts
                  </span>
                )}
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EnqueteAccueil;
