import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Video,
  FolderOpen,
  BookOpen,
  Users,
  LogOut,
  Shield,
  ClipboardList,
  FileCheck,
  Home,
  Star,
  Award,
  ChevronDown,
  Lightbulb,
  Dumbbell,
  Target,
  Puzzle,
  Megaphone,
  Camera,
  Gamepad2,
  GraduationCap,
  Spline,
  CalendarRange,
  CalendarPlus,
  BellRing,
  UserRound,
  Zap,
  LifeBuoy,
  Route,
  Presentation,
  ListChecks,
  Grid3x3,
  Library,
  Flag,
  Radio,
  Fingerprint,
  BarChart3,
  ScanLine,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState, useEffect } from 'react';
import { useAcademicYears } from '@/contexts/AcademicYearContext';
import { compterSignalements } from '@/lib/quiz/signalements';
import { aDesExamensBlancs } from '@/lib/levelMenus';

export type AdminCourseLevel =
  | '6eme' | '5eme' | '4eme' | '3eme'
  | 'seconde' | 'premiere' | 'premiere_spe' | 'premiere_tc' | 'premiere_stmg' | 'terminale'
  | 'club-maths'
  | 'spiral-progression'
  | 'automatismes'
  | 'videos-et-conseils-pour-progresser'
  | 'projets-eleves'
  | 'parcours-revision'
  | 'ressources-parents';


const LEVEL_LABELS: Record<string, string> = {
  '6eme': '6ème', '5eme': '5ème', '4eme': '4ème', '3eme': '3ème',
  'seconde': 'Seconde', 'premiere': 'Première', 'premiere_spe': 'Première spé maths', 'premiere_tc': 'Première tronc commun', 'premiere_stmg': 'Première STMG', 'terminale': 'Terminale',
};

const SPIRAL_SUBSECTIONS = [
  { id: '6eme', label: '6ème', icon: BookOpen },
  { id: '5eme', label: '5ème', icon: BookOpen },
  { id: '4eme', label: '4ème', icon: BookOpen },
  { id: '3eme', label: '3ème', icon: BookOpen },
  { id: 'seconde', label: 'Seconde', icon: BookOpen },
  { id: 'premiere', label: 'Première', icon: BookOpen },
  { id: 'premiere_spe', label: 'Première spé maths', icon: BookOpen },
  { id: 'premiere_tc', label: 'Première tronc commun', icon: BookOpen },
  { id: 'premiere_stmg', label: 'Première STMG', icon: BookOpen },
  { id: 'terminale', label: 'Terminale', icon: BookOpen },
];

const getSubSections = (level: AdminCourseLevel, isNewArchitecture: boolean = false) => {
  if (level === 'club-maths') {
    return [
      { id: 'enigmes', label: 'Énigmes hebdomadaires', icon: Puzzle },
      { id: 'projets', label: 'Projets pédagogiques', icon: BookOpen },
    ];
  }
  if (level === 'spiral-progression') return SPIRAL_SUBSECTIONS;
  if (level === 'automatismes') return [{ id: 'automatismes', label: 'Gérer les supports', icon: Zap }];
  if (level === 'videos-et-conseils-pour-progresser') return [{ id: 'videos-et-conseils-pour-progresser', label: 'Gérer les vidéos et conseils', icon: LifeBuoy }];
  if (level === 'projets-eleves') return [{ id: 'projets-eleves', label: 'Gérer les projets', icon: Presentation }];
  if (level === 'parcours-revision') return [{ id: 'parcours-revision', label: 'Gérer les parcours', icon: Route }];
  if (level === 'ressources-parents') return [{ id: 'ressources-parents', label: 'Gérer les ressources', icon: Users }];

  if (isNewArchitecture) {
    // Ordre 2026-2027+ :
    // Infos, Cours et chapitres, Espace Game, Classe en activité,
    // Devoirs de maison, Espace d'approfondissement,
    // Test ou mini-DNB (Test hors 3ème), Évaluations, [Prépa DNB], Devoirs de niveaux, [Ressources DNB]
    const testLabel = level === '3eme' ? 'Tests ou Mini DNB' : 'Tests';
    const items: { id: string; label: string; icon: any }[] = [
      { id: 'apercu', label: "Vue d'ensemble", icon: LayoutDashboard },
      { id: 'infos', label: 'Informations pour la classe', icon: Megaphone },
      { id: 'cours', label: 'Cours et chapitres', icon: BookOpen },
      { id: 'jeux-genially', label: 'Espace Game', icon: Gamepad2 },
      { id: 'classe-activite', label: 'Classe en activité', icon: Camera },
      { id: 'exercices-entrainement', label: 'Devoirs de maison', icon: Dumbbell },
      { id: 'activites', label: "Espace d'approfondissement", icon: Lightbulb },
      { id: 'tests-entrainement', label: testLabel, icon: Target },
      { id: 'evaluations', label: 'Évaluations', icon: FileCheck },
    ];
    if (level === '3eme') items.push({ id: 'prepa-dnb', label: 'Prépa DNB', icon: Star });
    if (aDesExamensBlancs(level)) items.push({ id: 'examens-blancs', label: 'Examens blancs', icon: Award });
    items.push({ id: 'devoirs', label: 'Devoirs de niveaux', icon: ClipboardList });
    if (level === '3eme') items.push({ id: 'ressources-dnb', label: 'Ressources révision DNB', icon: GraduationCap });
    return items;
  }

  // Ancienne architecture (≤ 2025-2026) : inchangée
  const base = [
    { id: 'apercu', label: "Vue d'ensemble", icon: LayoutDashboard },
    { id: 'infos', label: 'Informations pour la classe', icon: Megaphone },
    { id: 'activites', label: 'Activité de découverte', icon: Lightbulb },
    { id: 'cours', label: "Cours et chapitres", icon: BookOpen },
    { id: 'exercices-entrainement', label: "Exercices d'entraînement", icon: Dumbbell },
    { id: 'tests-entrainement', label: level === '3eme' ? 'Tests ou Mini DNB' : 'Tests (Évaluations formatives)', icon: Target },
    { id: 'devoirs', label: 'Devoirs de niveaux', icon: ClipboardList },
    { id: 'evaluations', label: 'Évaluations', icon: FileCheck },
    { id: 'jeux-genially', label: 'Espace Game', icon: Gamepad2 },
  ];
  if (level === '3eme') {
    base.push({ id: 'prepa-dnb', label: 'Prépa DNB', icon: Star });
    base.push({ id: 'ressources-dnb', label: 'Ressources révision DNB', icon: GraduationCap });
    base.push({ id: 'classe-activite', label: 'Classe en activité', icon: Camera });
  }
  if (level === 'seconde') {
    base.push({ id: 'classe-activite', label: 'Classe en activité', icon: Camera });
  }
  return base;
};


const accountItems = [
  { title: 'Accueil', url: '/', icon: Home },
];

interface AdminSidebarProps {
  activeTab?: string;
  activeLevel?: AdminCourseLevel | null;
  onTabChange?: (tab: string, level?: AdminCourseLevel | null, academicYearId?: string | null) => void;
}

export function AdminSidebar({ activeTab, activeLevel, onTabChange: onTabChangeProp }: AdminSidebarProps) {
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();

  // Sur téléphone, le menu se referme dès qu'une rubrique est choisie
  const onTabChange: AdminSidebarProps['onTabChange'] = (tab, level, academicYearId) => {
    onTabChangeProp?.(tab, level, academicYearId);
    if (isMobile) setOpenMobile(false);
  };
  const { profile, signOut } = useAuth();
  // Erreurs du MaxiQuiz en attente : le compteur se met à jour à chaque changement de rubrique
  const [signalements, setSignalements] = useState(0);
  useEffect(() => {
    compterSignalements().then(setSignalements).catch(() => setSignalements(0));
  }, [activeTab]);
  const { years, classes, selectedYearId } = useAcademicYears();

  const [openYears, setOpenYears] = useState<Record<string, boolean>>({});
  const [openLevels, setOpenLevels] = useState<Record<string, boolean>>({});

  // Auto-open the currently-selected year
  useEffect(() => {
    if (selectedYearId) setOpenYears(prev => ({ ...prev, [selectedYearId]: true }));
  }, [selectedYearId]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const toggleYear = (id: string) => setOpenYears(p => ({ ...p, [id]: !p[id] }));
  // Une seule classe (ou un seul espace commun) ouverte à la fois : le menu reste court
  const toggleLevel = (id: string) => setOpenLevels(p => ({ [id]: !p[id] }));

  // La classe où l'on travaille s'ouvre toute seule (et referme les autres)
  useEffect(() => {
    if (!activeLevel) return;
    const classe = classes.find(c => c.class_level === activeLevel && c.academic_year_id === selectedYearId);
    const cle = classe ? `${selectedYearId}:${classe.id}` : activeLevel;
    setOpenLevels(prev => (prev[cle] && Object.keys(prev).filter(k => prev[k]).length === 1 ? prev : { [cle]: true }));
  }, [activeLevel, selectedYearId, classes]);

  const isActiveSection = (yearId: string | null, level: AdminCourseLevel, sectionId: string) =>
    activeLevel === level && activeTab === sectionId && (yearId === null || selectedYearId === yearId);

  return (
    <Sidebar className="border-r border-border bg-card">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rainbow-purple to-rainbow-pink flex items-center justify-center">
            <Shield className="w-5 h-5 text-secondary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-foreground truncate">{profile?.first_name || 'Admin'}</p>
            <p className="text-xs text-rainbow-purple font-body font-semibold">Administrateur</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="overflow-y-auto overflow-x-hidden">
        {/* Outils du site */}
        <SidebarGroup>
          <SidebarGroupLabel className="font-display text-muted-foreground">Outils du site</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('dashboard', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'dashboard' && !activeLevel ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('academic-years', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'academic-years' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <CalendarPlus className="w-4 h-4 mr-2" />
                  <span>Nouvelle année</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('notifications', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'notifications' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <BellRing className="w-4 h-4 mr-2" />
                  <span>Notifications</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => navigate('/quiz/direct?role=anime')} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <Radio className="w-4 h-4 mr-2" />
                  <span>Créer un MaxiQuiz en direct</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('quiz-resultats', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'quiz-resultats' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <ListChecks className="w-4 h-4 mr-2" />
                  <span>Résultats des MaxiQuiz</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('tables-resultats', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'tables-resultats' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <Grid3x3 className="w-4 h-4 mr-2" />
                  <span>MaxiTables</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('suivi-eleves', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'suivi-eleves' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  <span>Suivi des élèves</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('enquete-bilan', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'enquete-bilan' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <Fingerprint className="w-4 h-4 mr-2" />
                  <span>MaxiEnquête</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('lives', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'lives' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <Video className="w-4 h-4 mr-2" />
                  <span>MaxiLive</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('visu', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'visu' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <ScanLine className="w-4 h-4 mr-2" />
                  <span>MaxiVisu</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('dossiers', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'dossiers' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <FolderOpen className="w-4 h-4 mr-2" />
                  <span>Dossiers d'exercices</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('quiz-banque', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'quiz-banque' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <Library className="w-4 h-4 mr-2" />
                  <span>Questions du MaxiQuiz</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('quiz-signalements', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'quiz-signalements' ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <Flag className="w-4 h-4 mr-2" />
                  <span>Erreurs du MaxiQuiz</span>
                  {signalements > 0 && (
                    <span className="ml-auto rounded-full bg-destructive px-2 text-xs font-semibold text-destructive-foreground">
                      {signalements}
                    </span>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Années scolaires */}
        <SidebarGroup>
          <SidebarGroupLabel className="font-display text-muted-foreground">Contenu par année et par classe</SidebarGroupLabel>
          <SidebarGroupContent>
            {years.length === 0 && (
              <p className="px-3 py-2 text-xs text-muted-foreground italic">
                Aucune année. Créez-en une via « Nouvelle année ».
              </p>
            )}
            {years.map(year => {
              const yClasses = classes.filter(c => c.academic_year_id === year.id);
              return (
                <Collapsible key={year.id} open={!!openYears[year.id]} onOpenChange={() => toggleYear(year.id)}>
                  <CollapsibleTrigger className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-muted/50 ${selectedYearId === year.id ? 'text-rainbow-purple' : 'text-foreground'}`}>
                    <span className="flex items-center gap-2">
                      <CalendarRange className="w-4 h-4" />
                      {year.label}
                      {year.is_active && <Star className="w-3 h-3 fill-rainbow-purple text-rainbow-purple" />}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openYears[year.id] ? 'rotate-180' : ''}`} />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="ml-3 border-l-2 border-muted pl-2">
                      {yClasses.length === 0 ? (
                        <p className="text-xs text-muted-foreground italic px-3 py-2">Aucune classe ouverte.</p>
                      ) : yClasses.map(c => {
                        const lvl = c.class_level as AdminCourseLevel;
                        const key = `${year.id}:${c.id}`;
                        return (
                          <Collapsible key={c.id} open={!!openLevels[key]} onOpenChange={() => toggleLevel(key)}>
                            <CollapsibleTrigger className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-colors hover:bg-muted/50 ${selectedYearId === year.id && activeLevel === lvl ? 'text-rainbow-purple font-medium' : 'text-foreground'}`}>
                              <span className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-rainbow-purple/60" />
                                {LEVEL_LABELS[c.class_level] || c.class_level}
                              </span>
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openLevels[key] ? 'rotate-180' : ''}`} />
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              <SidebarMenu className="ml-3 mt-1 border-l border-muted/60 pl-2">
                                {getSubSections(lvl, year.start_year >= 2026).map(section => (
                                  <SidebarMenuItem key={section.id}>
                                    <SidebarMenuButton
                                      onClick={() => onTabChange?.(section.id, lvl, year.id)}
                                      className={`cursor-pointer transition-colors text-sm ${isActiveSection(year.id, lvl, section.id) ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                                    >
                                      <section.icon className="w-4 h-4 mr-2" />
                                      <span className="truncate">{section.label}</span>
                                    </SidebarMenuButton>
                                  </SidebarMenuItem>
                                ))}
                              </SidebarMenu>
                            </CollapsibleContent>
                          </Collapsible>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Espaces transverses */}
        <SidebarGroup>
          <SidebarGroupLabel className="font-display text-muted-foreground">Espaces communs à plusieurs classes</SidebarGroupLabel>
          <SidebarGroupContent>
            {[
              { id: 'club-maths' as AdminCourseLevel, label: 'Club Jules Verne', icon: Puzzle },
              { id: 'spiral-progression' as AdminCourseLevel, label: 'Progression Spiralée', icon: Spline },
              { id: 'automatismes' as AdminCourseLevel, label: 'Automatismes', icon: Zap },
              { id: 'videos-et-conseils-pour-progresser' as AdminCourseLevel, label: 'Vidéos et conseils pour progresser', icon: LifeBuoy },
              { id: 'projets-eleves' as AdminCourseLevel, label: 'Projets des élèves', icon: Presentation },
              { id: 'parcours-revision' as AdminCourseLevel, label: 'Parcours de révision', icon: Route },
              { id: 'ressources-parents' as AdminCourseLevel, label: 'Ressources pour les parents', icon: Users },
            ].map(item => {
              // Un espace qui n'a qu'une seule rubrique (Automatismes, Vidéos et conseils...) est un simple bouton
              const rubriques = getSubSections(item.id);
              if (rubriques.length === 1) {
                const rubrique = rubriques[0];
                const parAnnee = item.id === 'automatismes' || item.id === 'videos-et-conseils-pour-progresser' || item.id === 'projets-eleves' || item.id === 'parcours-revision';
                return (
                  <SidebarMenu key={item.id}>
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        onClick={() => { onTabChange?.(rubrique.id, item.id, parAnnee ? (selectedYearId || undefined) : null); setOpenLevels({}); }}
                        className={`cursor-pointer transition-colors font-medium ${activeLevel === item.id ? 'bg-rainbow-purple/10 text-rainbow-purple' : 'hover:bg-muted/50'}`}
                      >
                        <item.icon className="w-4 h-4 mr-2" />
                        <span className="truncate">{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                );
              }
              return (
              <Collapsible key={item.id} open={!!openLevels[item.id]} onOpenChange={() => toggleLevel(item.id)}>
                <CollapsibleTrigger className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-muted/50 ${activeLevel === item.id ? 'text-rainbow-purple' : 'text-foreground'}`}>
                  <span className="flex items-center gap-2">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openLevels[item.id] ? 'rotate-180' : ''}`} />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenu className="ml-4 mt-1 border-l-2 border-muted pl-2">
                    {getSubSections(item.id).map(section => (
                      <SidebarMenuItem key={section.id}>
                        <SidebarMenuButton
                          onClick={() => onTabChange?.(section.id, item.id, (item.id === 'automatismes' || item.id === 'videos-et-conseils-pour-progresser' || item.id === 'projets-eleves' || item.id === 'parcours-revision') ? (selectedYearId || undefined) : null)}
                          className={`cursor-pointer transition-colors text-sm ${activeLevel === item.id && activeTab === section.id ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                        >
                          <section.icon className="w-4 h-4 mr-2" />
                          <span className="truncate">{section.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </CollapsibleContent>
              </Collapsible>
              );
            })}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Gestion */}
        <SidebarGroup>
          <SidebarGroupLabel className="font-display text-muted-foreground">Gestion</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => onTabChange?.('users', null, null)}
                  className={`cursor-pointer transition-colors ${activeTab === 'users' && !activeLevel ? 'bg-rainbow-purple/10 text-rainbow-purple font-medium' : 'hover:bg-muted/50'}`}
                >
                  <Users className="w-4 h-4 mr-2" />
                  <span>Utilisateurs</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => navigate('/profil')} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <UserRound className="w-4 h-4 mr-2" />
                  <span>Mon profil</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="font-display text-muted-foreground">Compte</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {accountItems.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton onClick={() => navigate(item.url)} className="cursor-pointer transition-colors hover:bg-muted/50">
                    <item.icon className="w-4 h-4 mr-2" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
        <Button
          variant="outline"
          className="w-full justify-start gap-2 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4" />
          Déconnexion
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
