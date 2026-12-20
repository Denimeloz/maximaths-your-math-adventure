import React, { useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { BookCheck, CheckCircle2, FileText, Loader2, UploadCloud, X, AlertTriangle } from 'lucide-react';
import {
  FICHIERS_ACCEPTES, cleRapprochement, estUnCorrige, televerser, titreDepuisNom, typeRessource,
} from '@/lib/adminDepot';

/** Où les documents sont rangés : une rubrique de classe, ou une rubrique d'un chapitre. */
export type DestinationDepot =
  | { type: 'table'; table: 'assignments' | 'evaluations' | 'training_tests' | 'training_exercises'; level: string; academicYearId: string; startOrder: number }
  | { type: 'chapter'; chapterId: string; section: string; startOrder: number };

interface Element {
  id: string;
  file: File;
  title: string;
  correction: File | null;
  etat: 'attente' | 'envoi' | 'ok' | 'erreur';
  erreur?: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Nom de la rubrique, pour le titre de la fenêtre */
  rubrique: string;
  destination: DestinationDepot;
  /** Appelé quand au moins un document a été enregistré, pour recharger la liste */
  onDone: () => void;
}

let compteur = 0;

export const BulkUploadDialog: React.FC<Props> = ({ open, onOpenChange, rubrique, destination, onDone }) => {
  const { toast } = useToast();
  const [elements, setElements] = useState<Element[]>([]);
  const [enCours, setEnCours] = useState(false);
  const [survol, setSurvol] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const ajouter = (liste: FileList | File[]) => {
    const fichiers = Array.from(liste).filter(f => /\.(pdf|docx?|pptx?)$/i.test(f.name));
    if (fichiers.length === 0) {
      toast({ title: 'Aucun fichier utilisable', description: 'Formats acceptés : PDF, Word, PowerPoint', variant: 'destructive' });
      return;
    }
    setElements(prev => {
      const suite = [...prev];
      // les sujets d'abord, puis on rattache chaque corrigé au sujet dont le nom est le même
      const sujets = fichiers.filter(f => !estUnCorrige(f.name));
      const corriges = fichiers.filter(f => estUnCorrige(f.name));
      for (const f of sujets) {
        suite.push({ id: `f${++compteur}`, file: f, title: titreDepuisNom(f.name), correction: null, etat: 'attente' });
      }
      for (const c of corriges) {
        const cle = cleRapprochement(c.name);
        const cible = suite.find(e => !e.correction && cleRapprochement(e.file.name) === cle);
        if (cible) cible.correction = c;
        else suite.push({ id: `f${++compteur}`, file: c, title: titreDepuisNom(c.name), correction: null, etat: 'attente' });
      }
      return suite;
    });
  };

  const modifierTitre = (id: string, title: string) =>
    setElements(prev => prev.map(e => (e.id === id ? { ...e, title } : e)));
  const retirer = (id: string) => setElements(prev => prev.filter(e => e.id !== id));
  const retirerCorrige = (id: string) => setElements(prev => prev.map(e => (e.id === id ? { ...e, correction: null } : e)));

  const maj = (id: string, valeurs: Partial<Element>) =>
    setElements(prev => prev.map(e => (e.id === id ? { ...e, ...valeurs } : e)));

  const enregistrer = async (publier: boolean) => {
    const aFaire = elements.filter(e => e.etat !== 'ok');
    if (aFaire.length === 0) return;
    if (aFaire.some(e => !e.title.trim())) {
      toast({ title: 'Titre manquant', description: 'Chaque document doit avoir un titre', variant: 'destructive' });
      return;
    }
    setEnCours(true);
    let reussis = 0;
    let position = destination.startOrder + elements.filter(e => e.etat === 'ok').length;
    for (const e of aFaire) {
      maj(e.id, { etat: 'envoi', erreur: undefined });
      try {
        const dossier = destination.type === 'table' ? destination.table : 'chapter-resources';
        const url = await televerser(e.file, dossier);
        const urlCorrige = e.correction ? await televerser(e.correction, 'corrections') : null;
        if (destination.type === 'table') {
          const { error } = await (supabase as any).from(destination.table).insert({
            title: e.title.trim(),
            file_url: url,
            correction_url: urlCorrige,
            resource_links: [],
            level: destination.level,
            academic_year_id: destination.academicYearId,
            order_index: position,
            is_published: publier,
          });
          if (error) throw error;
        } else {
          const { error } = await (supabase as any).from('chapter_resources').insert({
            chapter_id: destination.chapterId,
            section: destination.section,
            kind: typeRessource(e.file.name),
            title: e.title.trim(),
            url,
            correction_url: urlCorrige,
            display_order: position,
            is_published: publier,
          });
          if (error) throw error;
        }
        position += 1;
        reussis += 1;
        maj(e.id, { etat: 'ok' });
      } catch (err: any) {
        maj(e.id, { etat: 'erreur', erreur: err?.message || 'Échec de l’envoi' });
      }
    }
    setEnCours(false);
    if (reussis > 0) {
      onDone();
      toast({
        title: `${reussis} document${reussis > 1 ? 's' : ''} enregistré${reussis > 1 ? 's' : ''}`,
        description: publier ? 'Publiés : les abonnés sont prévenus' : 'Enregistrés sans publier : ils restent invisibles pour les élèves',
      });
    }
    if (reussis === aFaire.length) {
      setElements([]);
      onOpenChange(false);
    }
  };

  const fermer = (ouvert: boolean) => {
    if (enCours) return;
    if (!ouvert) setElements([]);
    onOpenChange(ouvert);
  };

  const restants = elements.filter(e => e.etat !== 'ok').length;

  return (
    <Dialog open={open} onOpenChange={fermer}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Dépôt en lot : {rubrique}</DialogTitle>
          <DialogDescription>
            Dépose plusieurs fichiers d'un coup. Le titre vient du nom du fichier et reste modifiable. Un fichier dont le nom
            contient « corrigé » est rattaché au sujet qui porte le même nom.
          </DialogDescription>
        </DialogHeader>

        <div
          onDragOver={ev => { ev.preventDefault(); setSurvol(true); }}
          onDragLeave={() => setSurvol(false)}
          onDrop={ev => { ev.preventDefault(); setSurvol(false); ajouter(ev.dataTransfer.files); }}
          className={`flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${survol ? 'border-primary bg-primary/5' : 'border-border'}`}
        >
          <UploadCloud className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Glisse tes fichiers ici (PDF, Word, PowerPoint)</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={FICHIERS_ACCEPTES}
            className="hidden"
            onChange={ev => { if (ev.target.files) ajouter(ev.target.files); ev.target.value = ''; }}
          />
          <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={enCours}>
            Choisir des fichiers
          </Button>
        </div>

        {elements.length > 0 && (
          <ul className="space-y-2">
            {elements.map(e => (
              <li key={e.id} className="rounded-xl border border-border p-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-rainbow-blue" />
                  <Input
                    value={e.title}
                    onChange={ev => modifierTitre(e.id, ev.target.value)}
                    disabled={enCours || e.etat === 'ok'}
                    className="h-9 rounded-lg"
                    aria-label={`Titre de ${e.file.name}`}
                  />
                  {e.etat === 'envoi' && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
                  {e.etat === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0 text-rainbow-green" />}
                  {e.etat === 'erreur' && <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />}
                  {e.etat !== 'ok' && !enCours && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => retirer(e.id)} aria-label="Retirer ce fichier">
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <p className="mt-1 truncate pl-6 text-xs text-muted-foreground">{e.file.name}</p>
                {e.correction && (
                  <p className="mt-1 flex items-center gap-1 pl-6 text-xs text-rainbow-green">
                    <BookCheck className="h-3 w-3" /> Corrigé : {e.correction.name}
                    {e.etat !== 'ok' && !enCours && (
                      <button type="button" onClick={() => retirerCorrige(e.id)} className="ml-1 underline">retirer</button>
                    )}
                  </p>
                )}
                {e.erreur && <p className="mt-1 pl-6 text-xs text-destructive">{e.erreur}</p>}
              </li>
            ))}
          </ul>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={() => fermer(false)} disabled={enCours}>Annuler</Button>
          <Button type="button" variant="outline" onClick={() => enregistrer(false)} disabled={enCours || restants === 0}>
            {enCours && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enregistrer sans publier
          </Button>
          <Button type="button" onClick={() => enregistrer(true)} disabled={enCours || restants === 0}>
            Enregistrer et publier
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BulkUploadDialog;
