// MaxiVisu dans l'admin : le téléphone devient un visualiseur sans fil, sans quitter l'espace d'administration.
import { ExternalLink, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageProfesseur from "@/components/visu/Professeur";

export const VisuManager = () => (
  <div className="space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
          <ScanLine className="h-6 w-6 text-primary" aria-hidden="true" /> MaxiVisu
        </h2>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          Scanne le QR code avec ton téléphone : il devient un visualiseur sans fil pour montrer au tableau une copie, un schéma ou une page de manuel, en photo ou en direct.
        </p>
      </div>
      <Button asChild variant="outline" size="sm" className="gap-1.5">
        <a href="/visu" target="_blank" rel="noopener noreferrer">
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> Ouvrir en page seule
        </a>
      </Button>
    </header>
    <PageProfesseur />
  </div>
);
