// Le planning des lives d'une classe : le professeur annonce une séance (date, heure, lien) et les élèves la voient sur /lives.
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { LEVEL_IDS, LEVEL_LABELS, levelLabel } from "@/lib/levels";
import { enregistrerLive, livesAdmin, supprimerLive } from "@/lib/lives/api";
import { dateLongue, depuisSaisie, dureeCourte, lienValide, versSaisie, type Live } from "@/lib/lives/lives";

const VIDE = { level: "3eme", title: "", description: "", saisie: "", duree: 60, link: "", replay: "", publie: true };

/** Les classes qui ont une page de cours : « Première » seule est remplacée par ses trois parcours. */
const CLASSES = LEVEL_IDS.filter((id) => id !== "premiere");

export const LivesManager = () => {
  const { toast } = useToast();
  const [lives, setLives] = useState<Live[]>([]);
  const [edition, setEdition] = useState<{ id: string | null } | null>(null);
  const [form, setForm] = useState(VIDE);

  const charger = useCallback(() => {
    livesAdmin().then(setLives, (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }));
  }, [toast]);

  useEffect(() => {
    setEdition(null);
    charger();
  }, [charger]);

  const ouvrir = (l?: Live) => {
    setEdition({ id: l?.id ?? null });
    setForm(l ? { level: l.level, title: l.title, description: l.description ?? "", saisie: versSaisie(l.starts_at), duree: l.duration_minutes, link: l.link, replay: l.replay_link ?? "", publie: l.is_published } : VIDE);
  };

  const valider = async () => {
    const debut = depuisSaisie(form.saisie);
    if (!form.title.trim()) return toast({ title: "Il manque le titre", variant: "destructive" });
    if (!debut) return toast({ title: "Il manque la date et l'heure", variant: "destructive" });
    if (!lienValide(form.link)) return toast({ title: "Le lien doit commencer par https://", variant: "destructive" });
    if (form.replay.trim() && !lienValide(form.replay)) return toast({ title: "Le lien du replay doit commencer par https://", variant: "destructive" });
    // Le replay n'est envoyé que s'il est rempli ou s'il faut l'effacer : tant que la base n'a pas la colonne, rien ne casse
    const replay = form.replay.trim() || null;
    const aEffacer = !replay && !!lives.find((x) => x.id === edition?.id)?.replay_link;
    try {
      await enregistrerLive(edition?.id ?? null, {
        level: form.level, title: form.title.trim(), description: form.description.trim() || null, starts_at: debut,
        duration_minutes: Math.min(360, Math.max(5, Math.round(form.duree) || 60)), link: form.link.trim(), is_published: form.publie, ...(replay || aEffacer ? { replay_link: replay } : {}),
      });
      toast({ title: "Live enregistré" });
      setEdition(null);
      charger();
    } catch (e) {
      toast({ title: "Erreur", description: e instanceof Error ? e.message : "Enregistrement impossible", variant: "destructive" });
    }
  };

  const supprimer = async (l: Live) => {
    if (!window.confirm(`Supprimer le live « ${l.title} » ?`)) return;
    try {
      await supprimerLive(l.id);
      charger();
    } catch (e) {
      toast({ title: "Erreur", description: e instanceof Error ? e.message : "Suppression impossible", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-semibold">MaxiLive</h2>
      <p className="text-sm text-muted-foreground">
        Annonce une séance en direct (Meet, YouTube Live...). Les élèves la voient sur la page MaxiLive, et le lien s'ouvre 15 minutes avant le début. Les heures sont celles d'Abidjan.
      </p>
      {!edition && <Button onClick={() => ouvrir()} className="gap-2"><Plus className="h-4 w-4" aria-hidden="true" /> Annoncer un live</Button>}

      {edition && (
        <div className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
          <label className="block text-sm font-semibold">Classe
            <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="mt-1 block h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
              {CLASSES.map((id) => <option key={id} value={id}>{LEVEL_LABELS[id]}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Titre
            <Input value={form.title} maxLength={120} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Revoir les équations" className="mt-1" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Date et heure (Abidjan)
              <Input type="datetime-local" value={form.saisie} onChange={(e) => setForm({ ...form, saisie: e.target.value })} className="mt-1" />
            </label>
            <label className="block text-sm font-semibold">Durée (minutes)
              <Input type="number" min={5} max={360} value={form.duree} onChange={(e) => setForm({ ...form, duree: Number(e.target.value) })} className="mt-1" />
            </label>
          </div>
          <label className="block text-sm font-semibold">Lien de la séance (https)
            <Input value={form.link} maxLength={500} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://meet.google.com/..." className="mt-1" />
          </label>
          <label className="block text-sm font-semibold">Lien du replay, à ajouter après la séance (https, facultatif)
            <Input value={form.replay} maxLength={500} onChange={(e) => setForm({ ...form, replay: e.target.value })} placeholder="https://youtube.com/..." className="mt-1" />
          </label>
          <label className="block text-sm font-semibold">Description (facultatif)
            <Textarea value={form.description} maxLength={600} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.publie} onChange={(e) => setForm({ ...form, publie: e.target.checked })} /> Visible par les élèves
          </label>
          <div className="flex gap-2">
            <Button onClick={valider} className="gap-2"><Save className="h-4 w-4" aria-hidden="true" /> Enregistrer</Button>
            <Button variant="ghost" onClick={() => setEdition(null)} className="gap-2"><X className="h-4 w-4" aria-hidden="true" /> Annuler</Button>
          </div>
        </div>
      )}

      <ul className="space-y-2">
        {lives.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-border bg-card p-3">
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-semibold">
                {l.is_published ? <Eye className="h-4 w-4 text-emerald-600" aria-label="Visible" /> : <EyeOff className="h-4 w-4 text-muted-foreground" aria-label="Masqué" />}
                {l.title}
              </p>
              <p className="text-sm text-muted-foreground">{levelLabel(l.level)} · {dateLongue(l.starts_at)} · {dureeCourte(l.duration_minutes)}</p>
            </div>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => ouvrir(l)} aria-label={`Modifier ${l.title}`}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
              <Button variant="outline" size="sm" onClick={() => supprimer(l)} aria-label={`Supprimer ${l.title}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
            </div>
          </li>
        ))}
        {!lives.length && <li className="text-sm text-muted-foreground">Aucun live annoncé pour le moment.</li>}
      </ul>
    </div>
  );
};
