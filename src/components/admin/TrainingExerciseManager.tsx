import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { LinksEditor, ResourceLink } from './LinksEditor';
import { Plus, Trash2, Eye, EyeOff, Edit, Save, X, Dumbbell, Upload, FileText, Loader2, BookCheck } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableItem } from './SortableItem';
import { useCurrentAcademicYearId, useAcademicYears } from '@/contexts/AcademicYearContext';
import { BulkUploadDialog } from './BulkUploadDialog';
import { CopierVers } from './CopierVers';
import { UploadCloud } from 'lucide-react';

interface TrainingExercise {
  id: string;
  academic_year_id: string | null;
  level: string;
  title: string;
  description: string | null;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
  is_published: boolean;
  order_index: number;
}

type CourseLevel = '6eme' | '5eme' | '4eme' | '3eme' | 'seconde' | 'premiere' | 'premiere_spe' | 'premiere_tc' | 'premiere_stmg' | 'terminale';

interface TrainingExerciseManagerProps {
  filterLevel: CourseLevel;
}

export const TrainingExerciseManager: React.FC<TrainingExerciseManagerProps> = ({ filterLevel }) => {
  const { toast } = useToast();
  const academicYearId = useCurrentAcademicYearId();
  const { years } = useAcademicYears();
  const selectedYear = years.find(y => y.id === academicYearId);
  const isNewArchitecture = !!selectedYear && selectedYear.start_year >= 2026;
  const [items, setItems] = useState<TrainingExercise[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [editingItem, setEditingItem] = useState<TrainingExercise | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isUploadingCorrection, setIsUploadingCorrection] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const correctionInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    file_url: '',
    correction_url: '',
    resource_links: [] as ResourceLink[],
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    fetchData();
  }, [filterLevel, academicYearId]);

  const fetchData = async () => {
    if (!academicYearId) {
      setItems([]);
      return;
    }

    const { data, error } = await supabase
      .from('training_exercises')
      .select('*')
      .eq('level', filterLevel)
      .or(`academic_year_id.eq.${academicYearId},academic_year_id.is.null`)
      .order('order_index');
    if (error) {
      console.error('Error loading training exercises:', error);
      toast({ title: "Erreur", description: "Impossible de charger les exercices", variant: "destructive" });
    } else {
      setItems(data || []);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast({ title: "Erreur", description: "Le fichier ne doit pas dépasser 20MB", variant: "destructive" });
      return;
    }

    setIsUploadingFile(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `training-exercises/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('course-files').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('course-files').getPublicUrl(fileName);
      setForm(prev => ({ ...prev, file_url: publicUrl }));
      toast({ title: "Succès", description: "Fichier téléchargé" });
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de télécharger le fichier", variant: "destructive" });
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleCorrectionUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast({ title: "Erreur", description: "Le fichier ne doit pas dépasser 20MB", variant: "destructive" });
      return;
    }

    setIsUploadingCorrection(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `corrections/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('course-files').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('course-files').getPublicUrl(fileName);
      setForm(prev => ({ ...prev, correction_url: publicUrl }));
      toast({ title: "Succès", description: "Corrigé téléchargé" });
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de télécharger le corrigé", variant: "destructive" });
    } finally {
      setIsUploadingCorrection(false);
    }
  };

  const handleSave = async (publier: boolean = true) => {
    if (!form.title.trim()) {
      toast({ title: "Erreur", description: "Le titre est requis", variant: "destructive" });
      return;
    }

    if (!academicYearId) {
      toast({ title: "Erreur", description: "Aucune annee scolaire selectionnee", variant: "destructive" });
      return;
    }

    const data = {
      title: form.title,
      description: form.description || null,
      file_url: form.file_url || null,
      correction_url: form.correction_url || null,
      resource_links: form.resource_links.filter(l => l.url.trim()) as any,
      academic_year_id: academicYearId,
    };

    if (editingItem) {
      const { error } = await supabase
        .from('training_exercises')
        .update(data)
        .eq('id', editingItem.id);

      if (error) {
        console.error('Error updating training exercise:', error);
        toast({ title: "Erreur", description: "Impossible de modifier l'exercice", variant: "destructive" });
        return;
      }

      if (!error) {
        toast({ title: "Succès", description: "Exercice modifié" });
        fetchData();
        resetForm();
      }
    } else {
      const { error } = await supabase
        .from('training_exercises')
        .insert({
          ...data,
          level: filterLevel,
          academic_year_id: academicYearId,
          order_index: items.length,
          is_published: publier,
        });

      if (error) {
        console.error('Error creating training exercise:', error);
        toast({ title: "Erreur", description: "Impossible de creer l'exercice", variant: "destructive" });
        return;
      }

      if (!error) {
        toast({ title: "Succès", description: "Exercice créé" });
        fetchData();
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cet exercice ?")) return;
    await supabase.from('training_exercises').delete().eq('id', id);
    toast({ title: "Supprimé" });
    fetchData();
  };

  const handleTogglePublish = async (item: TrainingExercise) => {
    const newPublished = !item.is_published;
    await supabase.from('training_exercises').update({ is_published: newPublished }).eq('id', item.id);
    fetchData();
  };

  const handleEdit = (item: TrainingExercise) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description || '',
      file_url: item.file_url || '',
      correction_url: item.correction_url || '',
      resource_links: Array.isArray(item.resource_links) ? item.resource_links : [],
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setForm({
      title: '',
      description: '',
      file_url: '',
      correction_url: '',
      resource_links: [] as ResourceLink[],
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    const newItems = arrayMove(items, oldIndex, newIndex);
    setItems(newItems);

    // Update order_index in database
    const updates = newItems.map((item, index) => ({
      id: item.id,
      order_index: index,
    }));

    for (const update of updates) {
      await supabase.from('training_exercises').update({ order_index: update.order_index }).eq('id', update.id);
    }
    toast({ title: "Ordre mis à jour" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display text-foreground">{isNewArchitecture ? 'Devoirs de maison' : "Exercices d'entraînement"}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setShowBulk(true)} className="rounded-xl">
            <UploadCloud className="w-4 h-4 mr-2" />
            Dépôt en lot
          </Button>
          <Button onClick={() => setShowForm(true)} className="btn-3d bg-primary rounded-xl">
            <Plus className="w-4 h-4 mr-2" />
            Nouvel exercice
          </Button>
          {academicYearId && (
            <BulkUploadDialog
              open={showBulk}
              onOpenChange={setShowBulk}
              rubrique="Devoirs de maison"
              destination={{ type: 'table', table: 'training_exercises', level: filterLevel, academicYearId, startOrder: items.length }}
              onDone={fetchData}
            />
          )}
        </div>
      </div>

      {showForm && (
        <div className="card-sticker bg-card border-rainbow-orange/30 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-display text-foreground">
              {editingItem ? 'Modifier l\'exercice' : 'Nouvel exercice'}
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
                placeholder="Titre de l'exercice"
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Description</label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Description"
                className="rounded-xl"
                rows={2}
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Fichier (sujet)</label>
              <div className="flex items-center gap-4">
                {form.file_url ? (
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl flex-1">
                    <FileText className="w-6 h-6 text-rainbow-blue" />
                    <a href={form.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-rainbow-blue hover:underline truncate">
                      Voir le fichier
                    </a>
                    <button onClick={() => setForm(prev => ({ ...prev, file_url: '' }))} className="ml-auto">
                      <X className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.doc,.docx,.ppt,.pptx" />
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploadingFile} className="rounded-xl">
                      {isUploadingFile ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                      {isUploadingFile ? 'Upload...' : 'Ajouter un fichier'}
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Correction Upload */}
            <div>
              <label className="text-sm font-body text-muted-foreground mb-1 block">Corrigé</label>
              <div className="flex items-center gap-4">
                {form.correction_url ? (
                  <div className="flex items-center gap-3 p-3 bg-rainbow-green/10 rounded-xl flex-1">
                    <BookCheck className="w-6 h-6 text-rainbow-green" />
                    <a href={form.correction_url} target="_blank" rel="noopener noreferrer" className="text-sm text-rainbow-green hover:underline truncate">
                      Voir le corrigé
                    </a>
                    <button onClick={() => setForm(prev => ({ ...prev, correction_url: '' }))} className="ml-auto">
                      <X className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={correctionInputRef} onChange={handleCorrectionUpload} className="hidden" accept=".pdf,.doc,.docx,.ppt,.pptx" />
                    <Button type="button" variant="outline" onClick={() => correctionInputRef.current?.click()} disabled={isUploadingCorrection} className="rounded-xl border-rainbow-green/50 text-rainbow-green hover:bg-rainbow-green/10">
                      {isUploadingCorrection ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <BookCheck className="w-4 h-4 mr-2" />}
                      {isUploadingCorrection ? 'Upload...' : 'Ajouter le corrigé'}
                    </Button>
                  </>
                )}
              </div>
            </div>

            <LinksEditor value={form.resource_links} onChange={links => setForm(prev => ({ ...prev, resource_links: links }))} />

            <div className="flex gap-3 pt-4">
              <Button onClick={() => handleSave(true)} disabled={isUploadingFile || isUploadingCorrection} className="btn-3d bg-primary rounded-xl">
                <Save className="w-4 h-4 mr-2" />
                {editingItem ? 'Enregistrer' : 'Enregistrer et publier'}
              </Button>
              {!editingItem && (
                <Button variant="outline" onClick={() => handleSave(false)} disabled={isUploadingFile || isUploadingCorrection} className="rounded-xl">Enregistrer sans publier</Button>
              )}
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
                      <div className="w-10 h-10 rounded-xl bg-rainbow-orange/20 flex items-center justify-center">
                        <Dumbbell className="w-5 h-5 text-rainbow-orange" />
                      </div>
                      <div>
                        <p className="font-display text-foreground">{item.title}</p>
                        <div className="flex items-center gap-3 mt-1">
                          {item.file_url && (
                            <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-rainbow-blue hover:underline">
                              <FileText className="w-3 h-3" />
                              Fichier
                            </a>
                          )}
                          {item.correction_url && (
                            <a href={item.correction_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-rainbow-green hover:underline">
                              <BookCheck className="w-3 h-3" />
                              Corrigé
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleTogglePublish(item)} className="rounded-xl">
                        {item.is_published ? <Eye className="w-4 h-4 text-rainbow-green" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(item)} className="rounded-xl">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <CopierVers table="training_exercises" row={item} />
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="rounded-xl text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </SortableItem>
            ))}
            {items.length === 0 && (
              <p className="text-muted-foreground text-center py-8">Aucun exercice d'entraînement</p>
            )}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};
