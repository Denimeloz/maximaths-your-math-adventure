// Enveloppe d'une page d'entraînement : un thème de couleur différent à chaque visite, et un petit bouton pour choisir le sien.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, Palette, Shuffle } from "lucide-react";
import { THEMES, THEME_ALEATOIRE, enregistrerChoix, lireChoix, retenirDernier, themeDeDepart, tirerTheme, trouverTheme, type Theme } from "@/lib/themes";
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
    <div className={cn("min-h-screen bg-theme-gradient", className)} style={theme.vars as CSSProperties} data-theme={theme.id}>
      {children}
      <div ref={boite} className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
        {ouvert && (
          <div role="group" aria-label="Thème de couleur" className="w-56 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200">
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
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={choix === t.id}
                onClick={() => choisir(t.id)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-foreground outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className="h-5 w-5 shrink-0 rounded-full ring-1 ring-slate-300"
                  style={{ background: `linear-gradient(135deg, ${t.apercu[0]} 50%, ${t.apercu[1]} 50%)` }}
                  aria-hidden="true"
                />
                <span className="flex-1">{t.nom}</span>
                {choix === t.id && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          aria-expanded={ouvert}
          onClick={() => setOuvert(!ouvert)}
          className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-foreground shadow-md outline-none ring-1 ring-slate-200 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Palette className="h-4 w-4 text-primary" aria-hidden="true" />
          Thème : {choix === THEME_ALEATOIRE ? "au hasard" : theme.nom}
        </button>
      </div>
    </div>
  );
};

export default PageTheme;
