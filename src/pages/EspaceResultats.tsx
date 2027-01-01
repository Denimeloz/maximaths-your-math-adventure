// « Mes résultats » (01/01/2027) : tout ce qui était sur la longue page de profil et parlait du travail de l'élève.
import { Grid3x3, Target } from "lucide-react";
import type { ReactNode } from "react";
import EspaceLayout from "@/components/espace/EspaceLayout";
import Resultats from "@/components/quiz/Resultats";
import BilanGlobal from "@/components/suivi/BilanGlobal";
import { MesTables } from "@/components/tables/MesTables";
import { useAuth } from "@/contexts/AuthContext";

const Section = ({ titre, icone: Icone, children }: { titre: string; icone: typeof Target; children: ReactNode }) => (
  <section className="card-cartoon space-y-4 border-border bg-card p-5">
    <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
      <Icone className="h-5 w-5 text-rainbow-orange" aria-hidden="true" /> {titre}
    </h2>
    {children}
  </section>
);

const EspaceResultats = () => {
  const { user, profile, isAdmin } = useAuth();

  return (
    <EspaceLayout>
      <header>
        <h1 className="font-display text-3xl text-foreground">Mes résultats</h1>
        <p className="mt-1 font-body text-muted-foreground">Ce qui va bien, ce qui te dérange, et où t’entraîner pour progresser.</p>
      </header>

      {!user ? null : isAdmin ? (
        <p className="card-cartoon border-border bg-card p-5 font-body">
          Compte administrateur : tes résultats ne sont pas enregistrés. Le suivi des élèves est dans l’administration.
        </p>
      ) : (
        <>
          <Section titre="Mes points forts et mes points faibles" icone={Target}>
            <BilanGlobal userId={user.id} entrainer vide="Fais un quiz, un exercice interactif ou un jeu : tes points forts et tes points faibles apparaîtront ici." />
          </Section>
          <Section titre="Le détail de mes quiz" icone={Target}>
            <Resultats userId={user.id} classes={profile?.classes ?? []} entrainer vide="Ton premier quiz apparaîtra ici." />
          </Section>
          <Section titre="Ma carte des tables" icone={Grid3x3}>
            <MesTables userId={user.id} />
          </Section>
        </>
      )}
    </EspaceLayout>
  );
};

export default EspaceResultats;
