import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface Props {
  level: string;
  academicYearId: string;
  isNewArchitecture: boolean;
  /** Ouvre une rubrique de la classe (même identifiant que dans le menu de gauche) */
  onOpen: (tab: string) => void;
}

interface Rubrique {
  tab: string;
  label: string;
  table: string;
}

interface Compte {
  publies: number;
  masques: number;
  /** Nombre de documents rangés dans les chapitres (rubrique Cours seulement) */
  documents?: number;
}

const rubriques = (level: string, isNew: boolean): Rubrique[] => {
  const tests = level === '3eme' ? 'Tests ou Mini DNB' : isNew ? 'Tests' : 'Tests (Évaluations formatives)';
  if (isNew) {
    return [
      { tab: 'infos', label: 'Informations pour la classe', table: 'class_info' },
      { tab: 'cours', label: 'Cours et chapitres', table: 'tab_chapters' },
      { tab: 'jeux-genially', label: 'Espace Game', table: 'games_genially' },
      { tab: 'classe-activite', label: 'Classe en activité', table: 'class_photos' },
      { tab: 'exercices-entrainement', label: 'Devoirs de maison', table: 'training_exercises' },
      { tab: 'activites', label: "Espace d'approfondissement", table: 'activities' },
      { tab: 'tests-entrainement', label: tests, table: 'training_tests' },
      { tab: 'evaluations', label: 'Évaluations', table: 'evaluations' },
      { tab: 'devoirs', label: 'Devoirs de niveaux', table: 'assignments' },
    ];
  }
  return [
    { tab: 'infos', label: 'Informations pour la classe', table: 'class_info' },
    { tab: 'activites', label: 'Activité de découverte', table: 'activities' },
    { tab: 'cours', label: 'Cours et chapitres', table: 'tab_chapters' },
    { tab: 'exercices-entrainement', label: "Exercices d'entraînement", table: 'training_exercises' },
    { tab: 'tests-entrainement', label: tests, table: 'training_tests' },
    { tab: 'devoirs', label: 'Devoirs de niveaux', table: 'assignments' },
    { tab: 'evaluations', label: 'Évaluations', table: 'evaluations' },
    { tab: 'jeux-genially', label: 'Espace Game', table: 'games_genially' },
  ];
};

/**
 * Vue d'ensemble d'une classe pour une année : combien de documents par rubrique, combien sont
 * publiés ou masqués. Un clic ouvre la rubrique. Sert à repérer d'un coup d'œil ce qui manque.
 */
export const ClassOverview: React.FC<Props> = ({ level, academicYearId, isNewArchitecture, onOpen }) => {
  const [comptes, setComptes] = useState<Record<string, Compte>>({});
  const [chargement, setChargement] = useState(true);
  const liste = rubriques(level, isNewArchitecture);

  const charger = useCallback(async () => {
    setChargement(true);
    const resultat: Record<string, Compte> = {};
    await Promise.all(liste.map(async r => {
      const select = r.table === 'tab_chapters' ? 'id, is_published' : 'is_published';
      const { data } = await (supabase as any).from(r.table).select(select)
        .eq('level', level).eq('academic_year_id', academicYearId).limit(1000);
      const lignes: any[] = data || [];
      const compte: Compte = {
        publies: lignes.filter(l => l.is_published).length,
        masques: lignes.filter(l => !l.is_published).length,
      };
      if (r.table === 'tab_chapters' && lignes.length > 0) {
        const { count } = await (supabase as any).from('chapter_resources')
          .select('id', { count: 'exact', head: true })
          .in('chapter_id', lignes.map(l => l.id));
        compte.documents = count ?? 0;
      }
      resultat[r.tab] = compte;
    }));
    setComptes(resultat);
    setChargement(false);
  }, [level, academicYearId, isNewArchitecture]);

  useEffect(() => { charger(); }, [charger]);

  if (chargement) {
    return <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Chargement de la classe…</div>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Ce qui existe déjà dans cette classe. Clique sur une rubrique pour l'ouvrir. « Masqués » = enregistrés mais pas encore visibles pour les élèves.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {liste.map(r => {
          const c = comptes[r.tab] ?? { publies: 0, masques: 0 };
          const total = c.publies + c.masques;
          return (
            <button key={r.tab} type="button" onClick={() => onOpen(r.tab)} className="text-left">
              <Card className={`h-full p-4 transition-colors hover:bg-muted/40 ${total === 0 ? 'border-dashed' : ''}`}>
                <p className="font-display text-foreground">{r.label}</p>
                {total === 0 ? (
                  <p className="mt-1 text-sm text-muted-foreground">Vide pour l'instant</p>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{c.publies}</span> publié{c.publies > 1 ? 's' : ''}
                    {c.masques > 0 && <> · <span className="font-semibold text-rainbow-orange">{c.masques}</span> masqué{c.masques > 1 ? 's' : ''}</>}
                  </p>
                )}
                {c.documents !== undefined && (
                  <p className="text-xs text-muted-foreground">{c.documents} document{c.documents > 1 ? 's' : ''} dans les chapitres</p>
                )}
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ClassOverview;
