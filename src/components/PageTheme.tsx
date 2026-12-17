// Enveloppe d'une page d'entraînement : un décor illustré différent à chaque visite, et un petit bouton pour choisir le sien.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Image as ImageIcon, Shuffle } from "lucide-react";
import Decor from "@/components/decors/Decor";
import { THEMES_AVENTURE, THEMES_SOBRES, THEME_ALEATOIRE, enregistrerChoix, lireChoix, retenirDernier, themeDeDepart, tirerTheme, trouverTheme, type Theme } from "@/lib/themes";
import { cn } from "@/lib/utils";

const PageTheme = ({ children, className }: { children: ReactNode; className?: string }) => {
  const [choix, setChoix] = useState<string>(() => lireChoix());
  const [theme, setTheme] = useState<Theme>(() => themeDeDepart());
  const [ouvert, setOuvert] = useState(false);
  const boite = useRef<HTMLDivElement>(null);

  // le panneau se ferme avec Échap ou un clic ailleurs
  useEffect(() => {
    if (!ouvert) return;
    const clavier = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    const clic = (e: MouseEvent) => boite.current && !boite.current.contains(e.target as Node) && setOuvert(false);
    document.addEventListener("keydown", clavier);
    document.addEventListener("mousedown", clic);
    return () => {
      document.removeEventListener("keydown", clavier);
      document.removeEventListener("mousedown", clic);
    };
  }, [ouvert]);

  const choisir = (nouveau: string) => {
    setChoix(nouveau);
    enregistrerChoix(nouveau);
    const t = trouverTheme(nouveau) ?? tirerTheme(Math.random, theme.id);
    retenirDernier(t.id);
    setTheme(t);
    setOuvert(false);
  };

  return (
    <div className={cn("relative isolate min-h-screen [&>main]:min-h-screen", className)} data-theme={theme.id}>
      <div className="fixed inset-0 -z-10">
        <Decor theme={theme} />
      </div>
      {children}
      <div ref={boite} className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
        {ouvert && (
          <div role="group" aria-label="Thème" className="max-h-[70vh] w-72 overflow-y-auto rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200">
            <button
              type="button"
              aria-pressed={choix === THEME_ALEATOIRE}
              onClick={() => choisir(THEME_ALEATOIRE)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-foreground outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Shuffle className="h-5 w-5 text-primary" aria-hidden="true" />
              <span className="flex-1">Au hasard</span>
              {choix === THEME_ALEATOIRE && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
            </button>
            {[
              { titre: "Sobres", liste: THEMES_SOBRES },
              { titre: "Aventure", liste: THEMES_AVENTURE },
            ].map(({ titre, liste }) => (
              <div key={titre}>
                <p className="mb-1 mt-2 px-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{titre}</p>
                <div className="grid grid-cols-2 gap-2">
                  {liste.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={choix === t.id}
                      onClick={() => choisir(t.id)}
                      className={cn(
                        "rounded-xl border-2 p-1 text-left outline-none hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring",
                        choix === t.id ? "border-primary" : "border-transparent",
                      )}
                    >
                      <span className="relative block h-16 overflow-hidden rounded-lg ring-1 ring-slate-200">
                        <Decor theme={t} mini />
                        {choix === t.id && (
                          <Check className="absolute right-1 top-1 h-5 w-5 rounded-full bg-primary p-0.5 text-white" aria-hidden="true" />
                        )}
                      </span>
                      <span className="mt-1 block truncate text-center text-xs font-semibold text-foreground">{t.nom}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          aria-expanded={ouvert}
          onClick={() => setOuvert(!ouvert)}
          className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-foreground shadow-md outline-none ring-1 ring-slate-200 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ImageIcon className="h-4 w-4 text-primary" aria-hidden="true" />
          Thème : {choix === THEME_ALEATOIRE ? "au hasard" : theme.nom}
        </button>
      </div>
    </div>
  );
};

export default PageTheme;
