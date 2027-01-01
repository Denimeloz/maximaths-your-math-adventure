import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import EspaceLayout from '@/components/espace/EspaceLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Camera, KeyRound, Lock, LogOut, MessageCircle, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { estNatif } from '@/lib/natif';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { LEVEL_IDS, LEVEL_LABELS } from '@/lib/levels';
import { estCompteEleve, identifiantAffiche, lienDemande, lienDemandeMail, type Sujet } from '@/lib/eleves';
import { adresseGoogle, delierGoogle, erreurRetourGoogle, identiteGoogle, lierGoogle } from '@/lib/google';
import GoogleLogo from '@/components/GoogleLogo';

// Mon profil (25/10/2026) : photo, identité, type de compte et classes, établissement, présentation,
// mot de passe. Après une invitation, la personne arrive ici (?bienvenue=1) pour choisir son mot de passe.
// Compte élève (pseudo, 28/10/2026) : il arrive ici après l'inscription par classe (?eleve=1) ; son « mot de
// passe » est un code d'au moins 6 chiffres.
// 01/01/2027 : la page est la rubrique « Profil et réglages » de l'espace élève (les résultats sont dans « Mes
// résultats »). Pour un compte élève, le prénom, le nom, le type de compte et la classe sont grisés : ils ne se
// changent que par l'administration (la base le garantit, voir 20270101100000_profil_eleve_verrouille.sql).
// La suppression du compte d'un élève devient une demande (WhatsApp) sur le site ; dans l'application iPhone elle
// reste directe, car l'App Store exige de pouvoir supprimer son compte depuis l'application.

const TYPES: Record<string, string> = { enseignant: 'Enseignant', eleve: 'Élève', parent: 'Parent', autre: 'Autre' };

interface Champs {
  first_name: string;
  last_name: string;
  phone: string;
  profession: string;
  account_type: string;
  classes: string[];
  school: string;
  city: string;
  country: string;
  bio: string;
}

const Section: React.FC<{ titre: string; children: React.ReactNode; icone?: React.ElementType }> = ({ titre, children, icone: Icone = UserRound }) => (
  <section className="card-cartoon bg-card border-border p-5 space-y-4">
    <h2 className="font-display text-lg text-foreground flex items-center gap-2">
      <Icone className="w-5 h-5 text-rainbow-orange" /> {titre}
    </h2>
    {children}
  </section>
);

/** Un champ que l'élève ne change pas seul : grisé, avec un cadenas et le moyen de demander la correction. */
const Fige: React.FC<{ identifiant: string; sujet: Sujet; children: React.ReactNode }> = ({ identifiant, sujet, children }) => (
  <div className="space-y-1.5">
    {children}
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Modifiable par l’administration.</span>
      <a href={lienDemande(sujet, identifiant)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4">
        <MessageCircle className="h-3 w-3" aria-hidden="true" /> Écris-nous sur WhatsApp
      </a>
      <a href={lienDemandeMail(sujet, identifiant)} className="font-semibold text-primary underline underline-offset-4">ou par e-mail</a>
    </p>
  </div>
);

const Profil: React.FC = () => {
  const navigate = useNavigate();
  const [confirmation, setConfirmation] = useState('');
  const [suppression, setSuppression] = useState(false);
  const [params] = useSearchParams();
  const { user, profile, isAdmin, isLoading, refreshProfile, signOut } = useAuth();
  const [champs, setChamps] = useState<Champs | null>(null);
  const [extra, setExtra] = useState<{ jules_verne: boolean; access_until: string | null }>({ jules_verne: false, access_until: null });
  const [avatar, setAvatar] = useState<string | null>(null);
  // ce que le profil contenait au chargement : le verrou dépend de ce que la base garde, pas de ce qu'on tape
  const [initial, setInitial] = useState<{ account_type: string; classes: number } | null>(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const [motDePasse, setMotDePasse] = useState({ nouveau: '', confirmation: '' });
  const fichier = useRef<HTMLInputElement>(null);
  const accueil = params.has('bienvenue') || params.has('mot-de-passe');

  useEffect(() => {
    if (!isLoading && !user) navigate('/auth', { replace: true });
  }, [isLoading, user, navigate]);

  // Retour de Google après « Lier mon compte Google » (28/10/2026)
  useEffect(() => {
    const erreur = erreurRetourGoogle();
    if (erreur) toast.error('Compte Google non relié', { description: erreur });
    else if (params.has('google')) {
      toast.success('Compte Google relié : tu peux maintenant te connecter avec Google');
      navigate('/profil', { replace: true });
    }
  }, [params, navigate]);

  useEffect(() => {
    if (!user) return;
    // Tous les champs du profil, y compris ceux ajoutés le 25/10 (pas encore dans les types de Lovable)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from('profiles').select('*').eq('user_id', user.id).maybeSingle().then(({ data }: { data: Record<string, unknown> | null }) => {
      const p = data ?? {};
      const texte = (k: string) => (typeof p[k] === 'string' ? (p[k] as string) : '');
      setChamps({
        first_name: texte('first_name'), last_name: texte('last_name'), phone: texte('phone'), profession: texte('profession'),
        account_type: texte('account_type'), classes: Array.isArray(p.classes) ? (p.classes as string[]) : [],
        school: texte('school'), city: texte('city'), country: texte('country'), bio: texte('bio'),
      });
      setInitial({ account_type: texte('account_type'), classes: Array.isArray(p.classes) ? (p.classes as string[]).length : 0 });
      setExtra({ jules_verne: p.jules_verne === true, access_until: (p.access_until as string) ?? null });
      setAvatar((p.avatar_url as string) ?? null);
    });
  }, [user, profile?.updated_at]);

  if (!user || !champs || !initial) {
    return (
      <div className="min-h-screen bg-hero-gradient">
        <Header />
        <p className="pt-32 text-center text-muted-foreground">Chargement…</p>
      </div>
    );
  }

  // Ce que la base ne laisse pas changer (sauf à l'administration) : le type de compte une fois renseigné, et pour un
  // compte élève le prénom, le nom et la classe renseignée
  const typeFige = !isAdmin && initial.account_type !== '';
  const eleveFige = !isAdmin && initial.account_type === 'eleve';
  const nomFige = eleveFige;
  const classeFigee = eleveFige && initial.classes > 0;

  const maj = (cle: keyof Champs, valeur: string | string[]) => setChamps({ ...champs, [cle]: valeur });

  const enregistrer = async () => {
    setEnregistrement(true);
    // les champs grisés ne sont pas envoyés ; fonction et présentation d'un élève non plus (masquées)
    const ignores = new Set<string>([
      ...(nomFige ? ['first_name', 'last_name'] : []),
      ...(typeFige ? ['account_type'] : []),
      ...(classeFigee ? ['classes'] : []),
      ...(eleve ? ['profession', 'bio'] : []),
    ]);
    const propre = Object.fromEntries(
      Object.entries(champs)
        .filter(([k]) => !ignores.has(k))
        .map(([k, v]) => [k, typeof v === 'string' ? (v.trim() === '' && k !== 'first_name' && k !== 'last_name' ? null : v.trim()) : v]),
    );
    if ('account_type' in propre && !propre.account_type) propre.account_type = null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from('profiles').update(propre).eq('user_id', user.id);
    setEnregistrement(false);
    if (error) {
      toast.error('Enregistrement impossible', { description: error.message });
      return;
    }
    toast.success('Profil enregistré');
    refreshProfile();
  };

  const changerPhoto = async (f: File) => {
    if (!f.type.startsWith('image/')) return toast.error('Choisis une image (JPG, PNG…)');
    if (f.size > 3 * 1024 * 1024) return toast.error('Image trop lourde (3 Mo au plus)');
    const extension = f.name.split('.').pop()?.toLowerCase() || 'jpg';
    const chemin = `${user.id}/avatar-${Date.now()}.${extension}`;
    const { error } = await supabase.storage.from('avatars').upload(chemin, f, { upsert: false, contentType: f.type });
    if (error) return toast.error('Envoi de la photo impossible', { description: error.message });
    const url = supabase.storage.from('avatars').getPublicUrl(chemin).data.publicUrl;
    await supabase.from('profiles').update({ avatar_url: url }).eq('user_id', user.id);
    setAvatar(url);
    refreshProfile();
    toast.success('Photo mise à jour');
  };

  const eleve = estCompteEleve(user.email);
  const google = identiteGoogle(user);

  const supprimerCompte = async () => {
    setSuppression(true);
    const { error } = await supabase.functions.invoke('supprimer-mon-compte', { body: { confirmation: 'SUPPRIMER' } });
    if (error) {
      setSuppression(false);
      toast.error('Suppression impossible', { description: 'Réessaie plus tard, ou écris à l’administration.' });
      return;
    }
    // Le compte n'existe plus : la déconnexion peut échouer côté serveur, seule la session locale compte
    await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
    toast.success('Ton compte a été supprimé');
    navigate('/');
  };

  const relierGoogle = async () => {
    const { error } = await lierGoogle();
    if (error) toast.error('Liaison impossible', { description: error.message });
  };

  const retirerGoogle = async () => {
    const { error } = await delierGoogle(user);
    if (error) return toast.error('Impossible de délier Google', { description: error.message });
    await supabase.auth.refreshSession();
    toast.success('Compte Google délié');
  };

  const changerMotDePasse = async () => {
    if (eleve && !/^\d{6,}$/.test(motDePasse.nouveau)) return toast.error('Ton code : au moins 6 chiffres');
    if (!eleve && motDePasse.nouveau.length < 8) return toast.error('Au moins 8 caractères');
    if (motDePasse.nouveau !== motDePasse.confirmation) return toast.error(eleve ? 'Les deux codes ne sont pas identiques' : 'Les deux mots de passe ne sont pas identiques');
    const { error } = await supabase.auth.updateUser({ password: motDePasse.nouveau });
    if (error) return toast.error('Changement impossible', { description: error.message });
    setMotDePasse({ nouveau: '', confirmation: '' });
    toast.success(eleve ? 'Code enregistré : note-le bien' : 'Mot de passe enregistré');
    if (accueil) navigate('/profil', { replace: true });
  };

  const nomAffiche = [champs.first_name, champs.last_name].filter(Boolean).join(' ') || identifiantAffiche(user.email);

  const identifiant = eleve ? identifiantAffiche(user.email) : '';

  return (
    <EspaceLayout>
        <header>
          <h1 className="font-display text-3xl text-foreground">Profil et réglages</h1>
          <p className="mt-1 font-body text-muted-foreground">Ta photo, tes informations, ton code de connexion.</p>
        </header>
        {accueil && (
          <div className="rounded-2xl border-2 border-rainbow-orange bg-rainbow-orange/10 p-4">
            <p className="font-display text-lg">{params.has('bienvenue') ? 'Bienvenue sur MAXIMATHS !' : 'Choisis ton nouveau mot de passe'}</p>
            <p className="text-sm font-body">Commence par choisir ton mot de passe (en bas de la page), puis complète ton profil.</p>
          </div>
        )}
        {params.has('eleve') && (
          <div className="rounded-2xl border-2 border-rainbow-orange bg-rainbow-orange/10 p-4">
            <p className="font-display text-lg">Bienvenue sur MAXIMATHS !</p>
            <p className="text-sm font-body">
              Ton compte est prêt et rangé dans ta classe. Pour te reconnecter : ton pseudo <strong>{identifiantAffiche(user.email)}</strong> et ton code.
              Plus bas, tu peux ajouter une photo, changer ton code{estNatif() ? '.' : ' ou relier ton compte Google pour te connecter plus vite.'}
            </p>
          </div>
        )}

        {/* En-tête du profil avec la photo */}
        <div className="card-cartoon bg-card border-border p-5 flex flex-col sm:flex-row items-center gap-5">
          <button type="button" onClick={() => fichier.current?.click()} className="relative group shrink-0" aria-label="Changer la photo de profil">
            {avatar ? (
              <img src={avatar} alt="" className="w-24 h-24 rounded-full object-cover" />
            ) : (
              <span className="w-24 h-24 rounded-full bg-rainbow-blue text-white flex items-center justify-center font-display text-3xl">
                {nomAffiche[0]?.toUpperCase()}
              </span>
            )}
            <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-rainbow-orange text-white flex items-center justify-center shadow">
              <Camera className="w-4 h-4" />
            </span>
          </button>
          <input ref={fichier} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && changerPhoto(e.target.files[0])} />
          <div className="text-center sm:text-left flex-1 min-w-0">
            <p className="text-2xl font-display text-foreground truncate">{nomAffiche}</p>
            <p className="text-sm text-muted-foreground">{eleve ? `Pseudo : ${identifiantAffiche(user.email)}` : user.email}</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
              {isAdmin && <span className="px-2 py-0.5 rounded-full text-xs bg-rainbow-orange/20 text-rainbow-orange font-semibold">Administrateur</span>}
              {champs.account_type && <span className="px-2 py-0.5 rounded-full text-xs bg-rainbow-blue/10 text-rainbow-blue font-semibold">{TYPES[champs.account_type]}</span>}
              {extra.jules_verne && <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-semibold">Jules Verne</span>}
            </div>
          </div>
          <Button variant="outline" className="gap-2" onClick={async () => { await signOut(); navigate('/'); }}>
            <LogOut className="w-4 h-4" /> Déconnexion
          </Button>
        </div>

        <Section titre="Identité">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              {nomFige ? (
                <Fige identifiant={identifiant} sujet="nom">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div><Label>Prénom</Label><Input value={champs.first_name} disabled readOnly /></div>
                    <div><Label>Nom</Label><Input value={champs.last_name} disabled readOnly /></div>
                  </div>
                </Fige>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  <div><Label>Prénom</Label><Input value={champs.first_name} onChange={(e) => maj('first_name', e.target.value)} /></div>
                  <div><Label>Nom</Label><Input value={champs.last_name} onChange={(e) => maj('last_name', e.target.value)} /></div>
                </div>
              )}
            </div>
            <div>
              <Label>{eleve ? 'Téléphone d’un parent (facultatif)' : 'Téléphone (WhatsApp)'}</Label>
              <Input value={champs.phone} onChange={(e) => maj('phone', e.target.value)} placeholder="+225 …" />
            </div>
            {!eleve && <div><Label>Fonction</Label><Input value={champs.profession} onChange={(e) => maj('profession', e.target.value)} placeholder="Professeur de mathématiques, parent…" /></div>}
          </div>
        </Section>

        <Section titre={eleve ? 'Ma classe' : 'Classes suivies'}>
          <div>
            <Label>Je suis</Label>
            {typeFige ? (
              <Fige identifiant={identifiant} sujet="classe">
                <p className="mt-1 flex h-10 w-full items-center rounded-md border border-input bg-muted px-3 text-sm text-muted-foreground">{TYPES[champs.account_type] ?? champs.account_type}</p>
              </Fige>
            ) : (
              <select value={champs.account_type} onChange={(e) => maj('account_type', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm mt-1">
                <option value="">Non précisé</option>
                {Object.entries(TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            )}
          </div>
          <div>
            <Label>{champs.account_type === 'parent' ? 'Classes de mes enfants' : champs.account_type === 'enseignant' ? 'Classes où j’enseigne' : 'Ma classe'}</Label>
            {classeFigee ? (
              <Fige identifiant={identifiant} sujet="classe">
                <div className="mt-1 flex flex-wrap gap-2">
                  {champs.classes.map((id) => (
                    <span key={id} className="px-3 py-1 rounded-full text-sm border bg-primary/10 text-primary border-primary/30 font-semibold">{LEVEL_LABELS[id as keyof typeof LEVEL_LABELS] ?? id}</span>
                  ))}
                </div>
              </Fige>
            ) : (
              <>
                <p className="text-xs text-muted-foreground mb-2">Plus tard, les notifications et les nouveautés seront filtrées selon ces classes.</p>
                <div className="flex flex-wrap gap-2">
                  {LEVEL_IDS.map((id) => {
                    const actif = champs.classes.includes(id);
                    return (
                      <button key={id} type="button" onClick={() => maj('classes', actif ? champs.classes.filter((c) => c !== id) : [...champs.classes, id])}
                        className={`px-3 py-1 rounded-full text-sm border transition-colors ${actif ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-muted'}`}>
                        {LEVEL_LABELS[id]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </Section>

        <Section titre="Établissement et lieu">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-3"><Label>Établissement</Label><Input value={champs.school} onChange={(e) => maj('school', e.target.value)} /></div>
            <div className="sm:col-span-2"><Label>Ville</Label><Input value={champs.city} onChange={(e) => maj('city', e.target.value)} /></div>
            <div><Label>Pays</Label><Input value={champs.country} onChange={(e) => maj('country', e.target.value)} placeholder="Côte d’Ivoire" /></div>
          </div>
          {!eleve && <div><Label>Présentation (facultatif)</Label><Textarea rows={3} value={champs.bio} onChange={(e) => maj('bio', e.target.value)} /></div>}
          <div className="flex justify-end">
            <Button onClick={enregistrer} disabled={enregistrement} className="gap-2"><Save className="w-4 h-4" /> Enregistrer le profil</Button>
          </div>
        </Section>

        <Section titre="Accès" icone={ShieldCheck}>
          <p className="text-sm font-body">
            {extra.jules_verne ? 'Compte reconnu comme élève ou famille de Jules Verne.' : 'Compte non rattaché à Jules Verne.'}
            {extra.access_until && ` Accès ouvert jusqu’au ${new Date(extra.access_until).toLocaleDateString('fr-FR')}.`}
          </p>
          <p className="text-xs text-muted-foreground">Ces informations sont gérées par l’administration.</p>
        </Section>

        {!estNatif() && <div id="google" className="scroll-mt-28"><Section titre="Connexion avec Google" icone={GoogleLogo}>
          {google ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-body">Relié à <strong>{adresseGoogle(user) ?? 'ton compte Google'}</strong> : tu peux te connecter avec le bouton « Se connecter avec Google ».</p>
              <Button variant="outline" onClick={retirerGoogle}>Délier</Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-body">
                Relie ton compte Google pour te connecter en un geste, sans {eleve ? 'pseudo ni code' : 'mot de passe'}.
                {eleve && <> Utilise <strong>ton propre compte Google</strong>, jamais celui d’un parent : sinon, il ouvrirait ton compte MAXIMATHS.</>}
              </p>
              <Button variant="outline" onClick={relierGoogle} className="gap-2"><GoogleLogo /> Lier mon compte Google</Button>
            </div>
          )}
        </Section></div>}

        <Section titre={eleve ? 'Mon code' : accueil ? 'Choisis ton mot de passe' : 'Mot de passe'} icone={KeyRound}>
          {eleve && <p className="text-xs text-muted-foreground">Ton code sert à te connecter avec ton pseudo. Choisis au moins 6 chiffres, et ne le donne à personne. Code oublié ? {!estNatif() && !google && 'Relie ton compte Google ci-dessus pour te reconnecter seul, ou '}<a href={lienDemande('code', identifiant)} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">écris-nous sur WhatsApp</a>.</p>}
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>{eleve ? 'Nouveau code' : 'Nouveau mot de passe'}</Label><Input type="password" inputMode={eleve ? 'numeric' : undefined} autoComplete="new-password" value={motDePasse.nouveau} onChange={(e) => setMotDePasse({ ...motDePasse, nouveau: e.target.value })} /></div>
            <div><Label>Confirmation</Label><Input type="password" inputMode={eleve ? 'numeric' : undefined} autoComplete="new-password" value={motDePasse.confirmation} onChange={(e) => setMotDePasse({ ...motDePasse, confirmation: e.target.value })} /></div>
          </div>
          <div className="flex justify-end">
            <Button onClick={changerMotDePasse} variant={accueil ? 'default' : 'outline'} className="gap-2"><KeyRound className="w-4 h-4" /> {eleve ? 'Enregistrer le code' : 'Enregistrer le mot de passe'}</Button>
          </div>
        </Section>

        <Section titre="Supprimer mon compte" icone={Trash2}>
          {eleve && !isAdmin && !estNatif() ? (
            <>
              <p className="text-sm font-body">
                La suppression efface ton compte, tes résultats et ta photo, et elle est définitive. Pour éviter une erreur, elle passe par l’administration :
                écris-nous, on vérifie avec toi (et avec tes parents si besoin) avant de la faire.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" className="h-auto min-h-10 gap-2 whitespace-normal py-2 text-left text-destructive">
                  <a href={lienDemande('suppression', identifiant)} target="_blank" rel="noreferrer"><MessageCircle className="w-4 h-4" /> Demander la suppression sur WhatsApp</a>
                </Button>
                <Button asChild variant="ghost"><a href={lienDemandeMail('suppression', identifiant)}>Ou par e-mail</a></Button>
              </div>
            </>
          ) : isAdmin ? (
            <p className="text-sm font-body">Un administrateur doit d’abord faire retirer ses droits par un autre administrateur.</p>
          ) : (
            <>
              <p className="text-sm font-body">La suppression efface ton compte, ton profil et ta photo. Elle est définitive. Les documents du site restent consultables.</p>
              <AlertDialog onOpenChange={() => setConfirmation('')}>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="gap-2 text-destructive"><Trash2 className="w-4 h-4" /> Supprimer mon compte</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer définitivement ton compte ?</AlertDialogTitle>
                    <AlertDialogDescription>Cette action ne peut pas être annulée. Écris SUPPRIMER pour confirmer.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <Input value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder="SUPPRIMER" aria-label="Écris SUPPRIMER pour confirmer" autoCapitalize="characters" />
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction disabled={confirmation.trim() !== 'SUPPRIMER' || suppression} onClick={(e) => { e.preventDefault(); supprimerCompte(); }}>
                      Supprimer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </Section>
    </EspaceLayout>
  );
};

export default Profil;
