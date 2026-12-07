// Calcul de l'avancement d'un élève dans un dossier : fonctions pures, sans base de données (testées dans tests/exercices/dossiers.test.ts).
export interface DossierExercice { chapitre_id: string; exercice_id: string }
export interface Serie { chapitre_id: string; exercice_id: string; score: number; score_max: number; created_at: string }
export interface DossierSuivi { created_at: string; date_limite: string | null; exercices: DossierExercice[] }

// ---------------------------------------------------------------- avancement

export interface EtatExercice {
  fait: boolean;
  series: number;
  meilleur: number | null; // en pourcentage
  dernier: string | null;
}

/**
 * L'état d'un exercice d'un dossier pour un élève : une série terminée depuis la création du dossier compte,
 * qu'elle ait été lancée depuis le dossier ou depuis la page des exercices.
 */
export function etatExercice(series: Serie[], dossier: Pick<DossierSuivi, "created_at">, item: DossierExercice): EtatExercice {
  const faites = series.filter(
    (s) => s.chapitre_id === item.chapitre_id && s.exercice_id === item.exercice_id && new Date(s.created_at) >= new Date(dossier.created_at),
  );
  if (!faites.length) return { fait: false, series: 0, meilleur: null, dernier: null };
  return {
    fait: true,
    series: faites.length,
    meilleur: Math.round(Math.max(...faites.map((s) => (s.score / s.score_max) * 100))),
    dernier: faites.map((s) => s.created_at).sort((a, b) => +new Date(a) - +new Date(b)).slice(-1)[0] ?? null,
  };
}

export interface Avancement {
  faits: number;
  total: number;
  pourcentage: number;
  dernier: string | null;
}

export function avancement(series: Serie[], dossier: DossierSuivi): Avancement {
  const etats = dossier.exercices.map((i) => etatExercice(series, dossier, i));
  const faits = etats.filter((e) => e.fait).length;
  const dates = etats.map((e) => e.dernier).filter((d): d is string => !!d).sort((a, b) => +new Date(a) - +new Date(b));
  return { faits, total: etats.length, pourcentage: etats.length ? Math.round((faits / etats.length) * 100) : 0, dernier: dates.slice(-1)[0] ?? null };
}

/** « en retard » une fois la date limite passée, tant que tout n'est pas fait. */
export const enRetard = (d: Pick<DossierSuivi, "date_limite">, a: Avancement, maintenant = new Date()) =>
  !!d.date_limite && new Date(d.date_limite) < maintenant && a.faits < a.total;
