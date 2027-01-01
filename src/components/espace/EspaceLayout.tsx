// Le cadre de l'espace élève (01/01/2027) : un menu latéral sur ordinateur, une barre d'onglets en bas sur téléphone.
// Quatre rubriques : Tableau de bord, Résultats, Documents et dossiers, Profil et réglages.
import { useEffect, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, FolderOpen, LayoutDashboard, LifeBuoy, Loader2, LogOut, UserRound, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { estCompteEleve, identifiantAffiche, lienDemande } from "@/lib/eleves";
import { levelLabel } from "@/lib/levels";
import { cn } from "@/lib/utils";

interface Rubrique {
  vers: string;
  titre: string;
  court: string;
  icone: LucideIcon;
  /** Adresses qui allument aussi cette rubrique. */
  aussi?: string[];
  couleur: string;
}

const RUBRIQUES: Rubrique[] = [
  { vers: "/espace", titre: "Tableau de bord", court: "Accueil", icone: LayoutDashboard, couleur: "text-rainbow-orange" },
  { vers: "/espace/resultats", titre: "Mes résultats", court: "Résultats", icone: BarChart3, couleur: "text-rainbow-green" },
  { vers: "/espace/documents", titre: "Documents et dossiers", court: "Dossiers", icone: FolderOpen, aussi: ["/dossiers"], couleur: "text-rainbow-purple" },
  { vers: "/profil", titre: "Profil et réglages", court: "Profil", icone: UserRound, couleur: "text-rainbow-blue" },
];

const actif = (r: Rubrique, chemin: string) =>
  r.vers === "/espace" ? chemin === "/espace" : [r.vers, ...(r.aussi ?? [])].some((v) => chemin === v || chemin.startsWith(`${v}/`));

const EspaceLayout = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, profile, isLoading, signOut } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) navigate("/auth", { replace: true });
  }, [isLoading, user, navigate]);

  if (!user) {
    return (
      <div className="min-h-screen bg-hero-gradient">
        <Header />
        <p className="flex items-center justify-center gap-2 pt-32 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Chargement…
        </p>
      </div>
    );
  }

  const nom = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || identifiantAffiche(user.email);
  const pseudo = estCompteEleve(user.email) ? identifiantAffiche(user.email) : user.email ?? "";
  const classes = (profile?.classes ?? []).map((c) => levelLabel(c)).join(", ");

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Header />
      <div className="mx-auto flex max-w-6xl gap-6 px-4 pb-24 pt-24 md:pb-12">
        {/* Menu latéral (ordinateur et tablette) */}
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="card-cartoon sticky top-24 space-y-4 border-border bg-card p-4">
            <Link to="/profil" className="flex items-center gap-3 rounded-2xl p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Mon profil">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rainbow-blue font-display text-xl text-white">{nom[0]?.toUpperCase()}</span>
              )}
              <span className="min-w-0">
                <span className="block truncate font-display text-foreground">{nom}</span>
                <span className="block truncate text-xs text-muted-foreground">{classes || pseudo}</span>
              </span>
            </Link>

            <nav aria-label="Mon espace" className="space-y-1">
              {RUBRIQUES.map((r) => {
                const allume = actif(r, pathname);
                return (
                  <NavLink
                    key={r.vers}
                    to={r.vers}
                    end
                    aria-current={allume ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-2.5 font-body font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                      allume ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-muted",
                    )}
                  >
                    <r.icone className={cn("h-5 w-5 shrink-0", !allume && r.couleur)} aria-hidden="true" /> {r.titre}
                  </NavLink>
                );
              })}
            </nav>

            <div className="space-y-1 border-t border-border pt-3">
              <a
                href={lienDemande("aide", estCompteEleve(user.email) ? identifiantAffiche(user.email) : "")}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <LifeBuoy className="h-4 w-4" aria-hidden="true" /> Besoin d’aide ? WhatsApp
              </a>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  navigate("/");
                }}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" /> Déconnexion
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">{children}</main>
      </div>

      {/* Barre d'onglets (téléphone) */}
      <nav
        aria-label="Mon espace"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {RUBRIQUES.map((r) => {
            const allume = actif(r, pathname);
            return (
              <li key={r.vers}>
                <Link
                  to={r.vers}
                  aria-current={allume ? "page" : undefined}
                  className={cn("flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring", allume ? "text-primary" : "text-muted-foreground")}
                >
                  <span className={cn("flex h-8 w-14 items-center justify-center rounded-full transition-colors", allume && "bg-primary/15")}>
                    <r.icone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {r.court}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="pb-16 md:pb-0">
        <Footer />
      </div>
    </div>
  );
};

export default EspaceLayout;
