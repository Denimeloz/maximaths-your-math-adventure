import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { LinksEditor, ResourceLink } from './LinksEditor';
import { Plus, Trash2, Eye, EyeOff, Edit, Save, X, Award, Upload, FileText, Loader2, BookCheck } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableItem } from './SortableItem';
import { useCurrentAcademicYearId } from '@/contexts/AcademicYearContext';

// Rubrique « Examens blancs » des classes d'examen (Première spé maths, Terminale) :
// un sujet en PDF, son corrigé, des liens. Même principe que « Prépa DNB » en 3ème.

interface ExamenBlanc {
  id: string;
  academic_year_id: string | null;
  level: string;
  title: string;
  description: string | null;
  session_label: string | null;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
  is_published: boolean;
  order_index: number;
}

interface Props {
  level: string;
}

const formVide = {
  title: '',
  description: '',
  session_label: '',
  file_url: '',
  correction_url: '',
  resource_links: [] as ResourceLink[],
};

// La table est récente : elle n'est pas encore dans les types générés de Supabase
const table = () => (supabase as any).from('examens_blancs');

export const ExamensBlancsManager: React.FC<Props> = ({ level }) => {
  const { toast } = useToast();
  const academicYearId = useCurrentAcademicYearId();
  const [items, setItems] = useState<ExamenBlanc[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ExamenBlanc | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isUploadingCorrection, setIsUploadingCorrection] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const correctionInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ ...formVide });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    fetchData();
  }, [academicYearId, level]);

  const fetchData = async () => {
    if (!academicYearId) {
      setItems([]);
      return;
    }
    const { data, error } = await table()
      .select('*')
      .eq('level', level)
      .or(`academic_year_id.eq.${academicYearId},academic_year_id.is.null`)
      .order('order_index', { ascending: true });
    if (error) {
      console.error('Error loading mock exams:', error);
      toast({ title: 'Erreur', description: 'Impossible de charger les examens blancs', variant: 'destructive' });
    } else {
      setItems((data as ExamenBlanc[]) || []);
    }
  };

  const televerser = async (e: React.ChangeEvent<HTMLInputElement>, dossier: 'sujets' | 'corriges') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast({ title: 'Erreur', description: 'Le fichier ne doit pas dépasser 20MB', variant: 'destructive' });
      return;
    }
    const enCours = dossier === 'sujets' ? setIsUploadingFile : setIsUploadingCorrection;
    enCours(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `examens-blancs/${dossier}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('course-files').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('course-files').getPublicUrl(fileName);
      setForm(prev => ({ ...prev, [dossier === 'sujets' ? 'file_url' : 'correction_url']: publicUrl }));
      toast({ title: 'Succès', description: dossier === 'sujets' ? 'Sujet téléchargé' : 'Corrigé téléchargé' });
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de télécharger le fichier', variant: 'destructive' });
    } finally {
      enCours(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast({ title: 'Erreur', description: 'Le titre est requis', variant: 'destructive' });
      return;
    }
    if (!academicYearId) {
      toast({ title: 'Erreur', description: 'Aucune année scolaire sélectionnée', variant: 'destructive' });
      return;
    }
    const data = {
      title: form.title.trim(),
      description: form.description || null,
      session_label: form.session_label.trim() || null,
      file_url: form.file_url || null,
      correction_url: form.correction_url || null,
      resource_links: form.resource_links.filter(l => l.url.trim()) as any,
      academic_year_id: academicYearId,
      level,
    };
    const { error } = editingItem
      ? await table().update(data).eq('id', editingItem.id)
      : await table().insert({ ...data, order_index: items.length });
    if (error) {
      toast({ title: 'Erreur', description: "L'examen n'a pas été enregistré", variant: 'destructive' });
      return;
    }
    toast({ title: 'Succès', description: editingItem ? 'Examen modifié' : 'Examen créé (masqué : publie-le avec l\'œil)' });
    fetchData();
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet examen blanc ?')) return;
    await table().delete().eq('id', id);
    toast({ title: 'Supprimé' });
    fetchData();
  };

  const handleTogglePublish = async (item: ExamenBlanc) => {
    await table().update({ is_published: !item.is_published }).eq('id', item.id);
    fetchData();
  };

  const handleEdit = (item: ExamenBlanc) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description || '',
      session_label: item.session_label || '',
      file_url: item.file_url || '',
      correction_url: item.correction_url || '',
      resource_links: Array.isArray(item.resource_links) ? item.resource_links : [],
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setForm({ ...formVide });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    const newItems = arrayMove(items, oldIndex, newIndex);
    setItems(newItems);
    for (const [index, item] of newItems.entries()) {
      await table().update({ order_index: index }).eq('id', item.id);
    }
    toast({ title: 'Ordre mis à jour' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display text-foreground">Gestion des examens blancs</h2>
        <Button onClick={() => setShowForm(true)} className="btn-3d bg-primary rounded-xl">
          <Plus className="w-4 h-4 mr-2" />
          Nouvel examen blanc
        </Button>
      </div>

      {showForm && (
        <div className="card-sticker bg-card border-rainbow-coral/30 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-display text-foreground">
              {editingItem ? "Modifier l'examen blanc" : 'Nouvel examen blanc'}
            </h3>
            <Button variant="ghost" size="icon" onClick={resetForm}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="grid gap-4">
            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Titre *</label>
              <Input
                value={form.title}
                onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Examen blanc de décembre 2026"
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Session</label>
              <Input
                value={form.session_label}
                onChange={(e) => setForm(prev => ({ ...prev, session_label: e.target.value }))}
                placeholder="Décembre 2026"
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Description</label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Durée, composition, consignes (par exemple : calculatrice interdite)"
                className="rounded-xl"
                rows={2}
              />
            </div>

            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Sujet (PDF)</label>
              <div className="flex items-center gap-4">
                {form.file_url ? (
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl flex-1">
                    <FileText className="w-6 h-6 text-rainbow-blue" />
                    <a href={form.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-rainbow-blue hover:underline truncate">
                      Voir le sujet
                    </a>
                    <button onClick={() => setForm(prev => ({ ...prev, file_url: '' }))} className="ml-auto" aria-label="Retirer le sujet">
                      <X className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={fileInputRef} onChange={(e) => televerser(e, 'sujets')} className="hidden" accept=".pdf,.doc,.docx" />
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploadingFile} className="rounded-xl">
                      {isUploadingFile ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                      {isUploadingFile ? 'Envoi…' : 'Ajouter le sujet'}
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Corrigé (PDF)</label>
              <div className="flex items-center gap-4">
                {form.correction_url ? (
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl flex-1">
                    <BookCheck className="w-6 h-6 text-rainbow-green" />
                    <a href={form.correction_url} target="_blank" rel="noopener noreferrer" className="text-sm text-rainbow-green hover:underline truncate">
                      Voir le corrigé
                    </a>
                    <button onClick={() => setForm(prev => ({ ...prev, correction_url: '' }))} className="ml-auto" aria-label="Retirer le corrigé">
                      <X className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={correctionInputRef} onChange={(e) => televerser(e, 'corriges')} className="hidden" accept=".pdf,.doc,.docx" />
                    <Button type="button" variant="outline" onClick={() => correctionInputRef.current?.click()} disabled={isUploadingCorrection} className="rounded-xl">
                      {isUploadingCorrection ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <BookCheck className="w-4 h-4 mr-2" />}
                      {isUploadingCorrection ? 'Envoi…' : 'Ajouter le corrigé'}
                    </Button>
                  </>
                )}
              </div>
            </div>

            <LinksEditor value={form.resource_links} onChange={links => setForm(prev => ({ ...prev, resource_links: links }))} />

            <div className="flex gap-3 pt-4">
              <Button onClick={handleSave} className="btn-3d bg-primary rounded-xl">
                <Save className="w-4 h-4 mr-2" />
                Enregistrer
              </Button>
              <Button onClick={resetForm} variant="outline" className="rounded-xl">
                Annuler
              </Button>
            </div>
          </div>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {items.map(item => (
              <SortableItem key={item.id} id={item.id}>
                <div className="card-cartoon bg-card border-border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rainbow-coral/20 flex items-center justify-center">
                        <Award className="w-5 h-5 text-rainbow-coral" />
                      </div>
                      <div>
                        <p className="font-display text-foreground">{item.title}</p>
                        <div className="flex items-center gap-2">
                          {item.session_label && <span className="text-sm text-muted-foreground">{item.session_label}</span>}
                          <span className="text-xs text-muted-foreground">{item.is_published ? '• Publié' : '• Masqué'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.file_url && (
                        <span className="px-2 py-1 rounded-full bg-rainbow-blue/20 text-rainbow-blue text-xs">Sujet</span>
                      )}
                      {item.correction_url && (
                        <span className="px-2 py-1 rounded-full bg-rainbow-green/20 text-rainbow-green text-xs">Corrigé</span>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => handleTogglePublish(item)} className="rounded-xl" aria-label={item.is_published ? 'Masquer' : 'Publier'}>
                        {item.is_published ? <Eye className="w-4 h-4 text-rainbow-green" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(item)} className="rounded-xl" aria-label="Modifier">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="rounded-xl text-destructive" aria-label="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </SortableItem>
            ))}
            {items.length === 0 && (
              <p className="text-muted-foreground text-center py-8">Aucun examen blanc créé</p>
            )}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};
