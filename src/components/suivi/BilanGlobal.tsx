// Ce qui dérange et ce qui va bien, tout ce que l'élève a fait réuni : quiz, exercices interactifs, tables, jeux.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ThumbsUp, TrendingUp, Zap, type LucideIcon } from "lucide-react";
import Maths from "@/components/quiz/Maths";
import { NIVEAUX, trouverChapitre } from "@/lib/exercices/catalogue";
import { lireSeries } from "@/lib/dossiers";
import { levelLabel } from "@/lib/levels";
import { lireChapitres } from "@/lib/quiz/notes";
import { bilanGeneral, type Libelles, type Notion, type Source } from "@/lib/suivi/bilan";
import { lireSuivi } from "@/lib/suivi/suivi";
import { lireLocal } from "@/lib/tables/progres";
import { cn } from "@/lib/utils";

const libelles: Libelles = {
  exercice: (notion) => {
    const [chapitreId, exerciceId] = notion.split("/");
    const chapitre = trouverChapitre(chapitreId);
    const exercice = chapitre?.exercices.find((e) => e.id === exerciceId);
    // « mélange » réunit plusieurs notions : il ne dit rien sur l'une d'elles
    if (!chapitre || !exercice || exercice.id === "melange") return undefined;
    return {
      titre: exercice.titre,
      detail: `${chapitre.titre} · ${NIVEAUX.find((n) => n.id === chapitre.niveau)!.titre}`,
      lien: `/exercices-interactifs?classe=${chapitre.niveau}&chapitre=${chapitre.id}&exercice=${exercice.id}`,
    };
  },
  classe: (level) => NIVEAUX.find((n) => n.id === level)?.titre ?? levelLabel(level),
};

const SOURCES: Record<Source, string> = {
  MaxiQuiz: "bg-sky-100 text-sky-800",
  Exercices: "bg-violet-100 text-violet-800",
  MaxiTables: "bg-amber-100 text-amber-900",
  Jeux: "bg-pink-100 text-pink-800",
};

const Groupe = ({ titre, icone: Icone, couleur, barre, notions, entrainer }: {
  titre: string;
  icone: LucideIcon;
  couleur: string;
  barre: string;
  notions: Notion[];
  entrainer?: boolean;
}) => {
  const [tout, setTout] = useState(false);
  if (!notions.length) return null;
  return (
    <div>
      <h3 className={cn("mb-2 flex items-center gap-1.5 font-display", couleur)}>
        <Icone className="h-5 w-5" aria-hidden="true" /> {titre} <span className="text-sm opacity-70">({notions.length})</span>
      </h3>
      <ul className="space-y-2">
        {(tout ? notions : notions.slice(0, 6)).map((n) => (
          <li key={n.cle} className="rounded-2xl border border-border p-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold"><Maths texte={n.titre} /></p>
                <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={cn("rounded-full px-2 font-semibold", SOURCES[n.source])}>{n.source}</span>
                  <Maths texte={n.detail} />
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold tabular-nums">{n.taux} %</span>
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div className={cn("h-full rounded-full", barre)} style={{ width: `${Math.max(3, n.taux)}%` }} />
              </div>
              {entrainer && (
                <Link to={n.lien} className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary">
                  M'entraîner <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
      {notions.length > 6 && (
        <button type="button" className="mt-2 text-sm font-semibold text-primary underline" onClick={() => setTout(!tout)}>
          {tout ? "En montrer moins" : `Voir les ${notions.length - 6} autres`}
        </button>
      )}
    </div>
  );
};

export async function lireNotions(userId: string, moi: boolean): Promise<Notion[]> {
  // une source illisible n'empêche pas les autres de s'afficher
  const [chapitres, suivi, series] = await Promise.all([
    lireChapitres(userId).catch(() => []),
    lireSuivi(userId).catch(() => null),
    lireSeries(userId).catch(() => []),
  ]);
  let tables = Object.fromEntries(
    (suivi ?? []).filter((l) => l.domaine === "tables").map((l) => [l.notion, { vues: l.vues, reussies: l.points, serie: l.serie }]),
  );
  // sur son propre profil, ce qui n'est que sur l'appareil compte aussi
  if (moi && !Object.keys(tables).length) tables = lireLocal(userId);
  return bilanGeneral({ chapitres, suivi: suivi ?? [], series, tables }, libelles);
}

/** `entrainer` : pour l'élève lui-même, avec les liens vers l'entraînement. */
const BilanGlobal = ({ userId, vide, entrainer }: { userId: string; vide: string; entrainer?: boolean }) => {
  const [notions, setNotions] = useState<Notion[]>();

  useEffect(() => {
    let actuel = true;
    setNotions(undefined);
    lireNotions(userId, !!entrainer)
      .then((n) => actuel && setNotions(n))
      .catch(() => actuel && setNotions([]));
    return () => {
      actuel = false;
    };
  }, [userId, entrainer]);

  if (!notions) return <p className="text-muted-foreground">Chargement...</p>;
  if (!notions.length) return <p className="text-muted-foreground">{vide}</p>;

  const de = (statut: Notion["statut"]) => notions.filter((n) => n.statut === statut);
  const peu = de("peu").length;

  return (
    <div className="space-y-5">
      <Groupe titre="Ce qui me dérange" icone={Zap} couleur="text-destructive" barre="bg-destructive" notions={de("faible")} entrainer={entrainer} />
      <Groupe titre="À consolider" icone={TrendingUp} couleur="text-rainbow-orange" barre="bg-rainbow-orange" notions={de("moyen")} entrainer={entrainer} />
      <Groupe titre="Ce qui va bien" icone={ThumbsUp} couleur="text-green-700" barre="bg-green-600" notions={de("fort").reverse()} entrainer={entrainer} />
      {peu > 0 && (
        <p className="text-sm text-muted-foreground">
          {peu} notion{peu > 1 ? "s" : ""} encore trop peu travaillée{peu > 1 ? "s" : ""} pour juger.
        </p>
      )}
    </div>
  );
};

export default BilanGlobal;
