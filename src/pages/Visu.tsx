// MaxiVisu : le téléphone devient un visualiseur sans fil. /visu : l'ordinateur du professeur ; /visu?code=XXXXXX : le téléphone.
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ScanLine } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTheme from "@/components/PageTheme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageProfesseur from "@/components/visu/Professeur";
import PageTelephone from "@/components/visu/Telephone";
import ChoixAppareil from "@/components/visu/ChoixAppareil";
import { useModeLocal } from "@/components/visu/useModeLocal";
import { LONGUEUR_CODE, lireCode } from "@/lib/visu/outils";

const Visu = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const code = lireCode(params.get("code"));
  const [saisie, setSaisie] = useState("");
  const aSaisi = params.has("code");
  const mode = useModeLocal();

  if (code) return <PageTelephone code={code} />;

  return (
    <PageTheme>
      <Header />
      <main className="container mx-auto max-w-6xl px-4 pb-14 pt-24">
        <header className="mb-4">
          <h1 className="flex items-center gap-3 font-display text-3xl font-semibold md:text-4xl">
            <ScanLine className="h-9 w-9 text-primary" aria-hidden="true" /> MaxiVisu
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
            Le téléphone devient un visualiseur : montre au tableau la copie d'un élève, un schéma ou une page de manuel, en photo ou en direct. Sans câble, sans compte.
          </p>
        </header>

        {mode.peutChoisir && <div className="mb-3"><ChoixAppareil parQr={mode.parQr} onBasculer={mode.basculer} /></div>}
        {mode.pret && <PageProfesseur key={mode.local ? "local" : "qr"} local={mode.local} />}

        {!mode.local && <form className="mt-8 flex max-w-md flex-wrap items-end gap-2 rounded-2xl border-2 border-border bg-card p-3"
          onSubmit={(e) => { e.preventDefault(); const c = lireCode(saisie); if (c) navigate(`/visu?code=${c}`); }}>
          <label className="min-w-0 flex-1 text-sm font-semibold">
            Sur le téléphone : tape le code affiché
            <Input value={saisie} onChange={(e) => setSaisie(e.target.value.toUpperCase())} maxLength={LONGUEUR_CODE} autoCapitalize="characters" autoComplete="off" className="mt-1 text-lg tracking-widest" />
          </label>
          <Button type="submit" disabled={!lireCode(saisie)}>Connecter</Button>
          {aSaisi && <p role="alert" className="w-full text-sm text-destructive">Ce code n'est pas valide : il a six caractères.</p>}
        </form>}
      </main>
      <Footer />
    </PageTheme>
  );
};

export default Visu;
