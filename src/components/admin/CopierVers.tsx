import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAcademicYears } from '@/contexts/AcademicYearContext';
import { Copy, Loader2 } from 'lucide-react';

const NOMS_CLASSES: Record<string, string> = {
  '6eme': '6ème', '5eme': '5ème', '4eme': '4ème', '3eme': '3ème', seconde: 'Seconde',
  premiere: 'Première', premiere_spe: 'Première spé maths', premiere_tc: 'Première tronc commun',
  premiere_stmg: 'Première STMG', terminale: 'Terminale',
};

interface Props {
  /** Table du document (assignments, evaluations, training_tests, training_exercises, activities) */
  table: string;
  /** La ligne complète du document à copier */
  row: Record<string, any>;
}

/**
 * Copie un document dans une autre classe ou une autre année. La copie reprend les mêmes fichiers
 * (ils ne sont pas dupliqués dans le stockage) et arrive masquée : rien n'est annoncé aux abonnés
 * tant qu'on ne la publie pas.
 */
export const CopierVers: React.FC<Props> = ({ table, row }) => {
  const { toast } = useToast();
  const { years, classes } = useAcademicYears();
  const [ouvert, setOuvert] = useState(false);
  const [anneeId, setAnneeId] = useState<string>('');
  const [classe, setClasse] = useState<string>('');
  const [enCours, setEnCours] = useState(false);

  const classesDeLAnnee = classes.filter(c => c.academic_year_id === anneeId);

  const copier = async () => {
    if (!anneeId || !classe) return;
    setEnCours(true);
    try {
      const { count } = await (supabase as any)
        .from(table)
        .select('id', { count: 'exact', head: true })
        .eq('level', classe)
        .eq('academic_year_id', anneeId);
      const copie: Record<string, any> = { ...row };
      delete copie.id;
      delete copie.created_at;
      delete copie.updated_at;
      copie.level = classe;
      copie.academic_year_id = anneeId;
      copie.order_index = count ?? 0;
      copie.is_published = false;
      const { error } = await (supabase as any).from(table).insert(copie);
      if (error) throw error;
      const annee = years.find(y => y.id === anneeId)?.label ?? '';
      toast({ title: 'Copie créée', description: `« ${row.title} » est dans ${NOMS_CLASSES[classe] ?? classe} ${annee}, masquée jusqu'à sa publication` });
      setOuvert(false);
    } catch (e: any) {
      toast({ title: 'Copie impossible', description: e?.message || 'Erreur', variant: 'destructive' });
    } finally {
      setEnCours(false);
    }
  };

  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setOuvert(true)} className="rounded-xl" title="Copier vers une autre classe ou une autre année" aria-label="Copier vers une autre classe ou une autre année">
        <Copy className="w-4 h-4" />
      </Button>
      <Dialog open={ouvert} onOpenChange={o => !enCours && setOuvert(o)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copier « {row.title} »</DialogTitle>
            <DialogDescription>
              Choisis la classe et l'année qui doivent aussi avoir ce document. La copie arrive masquée : tu la publies quand tu veux.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <Select value={anneeId} onValueChange={v => { setAnneeId(v); setClasse(''); }}>
              <SelectTrigger><SelectValue placeholder="Année scolaire" /></SelectTrigger>
              <SelectContent>{years.map(y => <SelectItem key={y.id} value={y.id}>{y.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={classe} onValueChange={setClasse} disabled={!anneeId}>
              <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
              <SelectContent>
                {classesDeLAnnee.map(c => <SelectItem key={c.id} value={c.class_level}>{NOMS_CLASSES[c.class_level] ?? c.class_level}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOuvert(false)} disabled={enCours}>Annuler</Button>
            <Button onClick={copier} disabled={!anneeId || !classe || enCours}>
              {enCours && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Copier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CopierVers;
