import { supabase } from '@/integrations/supabase/client';

/** Types de fichiers acceptés pour les devoirs, évaluations et tests. */
export const FICHIERS_ACCEPTES = '.pdf,.doc,.docx,.ppt,.pptx';
export const TAILLE_MAX_OCTETS = 20 * 1024 * 1024;

/** Envoie un fichier dans le stockage des cours et renvoie son adresse publique. */
export async function televerser(file: File, dossier: string): Promise<string> {
  if (file.size > TAILLE_MAX_OCTETS) throw new Error(`« ${file.name} » dépasse 20 Mo`);
  const ext = file.name.includes('.') ? file.name.split('.').pop() : 'pdf';
  const chemin = `${dossier}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('course-files').upload(chemin, file);
  if (error) throw error;
  return supabase.storage.from('course-files').getPublicUrl(chemin).data.publicUrl;
}

const sansAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Nom de fichier lisible : sans extension, sans « (1) », tirets bas remplacés par des espaces. */
export function titreDepuisNom(nom: string): string {
  const sansExt = nom.replace(/\.[^.]+$/, '');
  const propre = sansExt.replace(/[_]+/g, ' ').replace(/\s*\(\d+\)\s*$/, '').replace(/\s+/g, ' ').trim();
  return propre.charAt(0).toUpperCase() + propre.slice(1);
}

/** Clé de rapprochement entre un sujet et son corrigé (« devoir 1 » et « devoir 1 corrigé »). */
export function cleRapprochement(nom: string): string {
  return sansAccents(nom.replace(/\.[^.]+$/, ''))
    .toLowerCase()
    .replace(/corrig[a-z]*/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export const estUnCorrige = (nom: string) => /corrig/i.test(sansAccents(nom));

/** Type d'une ressource de chapitre d'après l'extension du fichier. */
export function typeRessource(nom: string): string {
  const n = nom.toLowerCase();
  if (n.endsWith('.pdf')) return 'pdf';
  if (/\.(docx?|odt)$/.test(n)) return 'word';
  if (/\.(pptx?|odp)$/.test(n)) return 'powerpoint';
  return 'pdf';
}
