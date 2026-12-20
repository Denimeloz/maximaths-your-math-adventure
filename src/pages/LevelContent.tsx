import React, { useEffect, useMemo, useRef, useState } from 'react';
import Banniere from '@/components/classes/Banniere';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CoursChapterView from '@/components/CoursChapterView';
import NotFound from '@/pages/NotFound';
import PhotoLightbox, { type LightboxImage } from '@/components/PhotoLightbox';
import { fetchSiteLabels } from '@/lib/siteLabels';
import { LEVEL_LABELS, isLevelId, levelStyle, type LevelId } from '@/lib/levels';
import { CHAPTER_SECTIONS, getLevelMenu, isLevelContentType, levelMenuPath, usesNewArchitecture, type LevelContentType } from '@/lib/levelMenus';

import { Button } from '@/components/ui/button';
import { ResourceLinks } from '@/components/ResourceLinks';
import { niveauJeuDepuis } from '@/lib/jeux/enquetes';
import { 
  BookOpen, 
  FileText, 
  ClipboardCheck,
  ArrowRight,
  ArrowLeft,
  Star,
  Award,
  Lightbulb,
  Dumbbell,
  Target,
  Megaphone,
  Camera,
  Video,
  Gamepad2,
  ExternalLink
} from 'lucide-react';

type ContentType = LevelContentType;
type CourseLevel = LevelId;

const levelLabels = LEVEL_LABELS;

const contentConfig: Record<ContentType, { icon: React.ElementType; title: string; description: string }> = {
  infos: {
    icon: Megaphone,
    title: 'Informations pour la classe',
    description: 'Directives et informations importantes'
  },
  activites: {
    icon: Lightbulb,
    title: 'Activité de découverte',
    description: 'Exploration et découverte de nouvelles notions'
  },
  cours: {
    icon: BookOpen,
    title: "Cours et chapitres",
    description: 'Tous les chapitres et leçons'
  },
  'exercices-entrainement': {
    icon: Dumbbell,
    title: "Exercices d'entraînement",
    description: 'Exercices pour pratiquer et renforcer vos compétences'
  },
  'tests-entrainement': {
    icon: Target,
    title: "Tests (Évaluations formatives)",
    description: 'Tests pour évaluer vos connaissances'
  },
  devoirs: {
    icon: FileText,
    title: 'Devoirs de niveaux',
    description: 'Exercices et travaux pratiques'
  },
  evaluations: {
    icon: ClipboardCheck,
    title: 'Évaluations',
    description: 'Tests et examens'
  },
  'prepa-dnb': {
    icon: Star,
    title: 'Prépa DNB',
    description: 'Préparation au Diplôme National du Brevet'
  },
  'examens-blancs': {
    icon: Award,
    title: 'Examens blancs',
    description: 'Sujets et corrigés des examens blancs'
  },
  'classe-activite': {
    icon: Camera,
    title: 'Classe en activité',
    description: 'Photos et moments de classe en action'
  },
  'jeux-genially': {
    icon: Gamepad2,
    title: 'Espace Game',
    description: 'Jeux éducatifs et présentations interactives'
  },
  'chap-activite': {
    icon: Lightbulb,
    title: 'Activité de découverte',
    description: 'Découverte des notions, chapitre par chapitre'
  },
  'chap-cours': {
    icon: BookOpen,
    title: 'Cours',
    description: 'Leçons et supports de cours, chapitre par chapitre'
  },
  'chap-exercices': {
    icon: Dumbbell,
    title: "Exercices d'entraînement",
    description: "Exercices pour pratiquer, chapitre par chapitre"
  },
  'chap-accompagnement': {
    icon: Target,
    title: 'Accompagnement personnalisé',
    description: 'Soutien et approfondissement, chapitre par chapitre'
  },
  'chap-multimedia': {
    icon: Video,
    title: 'Vidéo, Podcast & autres',
    description: 'Vidéos, audios, podcasts et liens, chapitre par chapitre'
  }
};

interface LinkItem {
  title: string;
  url: string;
}

interface Course {
  id: string;
  title: string;
  description: string | null;
  level: CourseLevel;
  category: string;
  video_links?: LinkItem[] | null;
  game_links?: LinkItem[] | null;
}

interface Activity {
  id: string;
  title: string;
  description: string | null;
  level: string;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
}

interface FileAttachment {
  url: string;
  name: string;
}

interface ImageFile {
  url: string;
  name: string;
}

interface ClassPhoto {
  id: string;
  title: string;
  description: string | null;
  level: string;
  image_urls: ImageFile[] | null;
}

interface ClassInfo {
  id: string;
  title: string;
  content: string | null;
  level: string;
  file_url: string | null;
  file_urls: FileAttachment[] | null;
  resource_links?: any;
}

interface Activity {
  id: string;
  title: string;
  description: string | null;
  level: string;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
}

interface Assignment {
  id: string;
  title: string;
  description: string | null;
  level: string | null;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
}

interface Evaluation {
  id: string;
  title: string;
  description: string | null;
  level: string | null;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
}

interface DnbContent {
  id: string;
  title: string;
  description: string | null;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
  category: string;
  year: number | null;
}

interface ExamenBlancContent {
  id: string;
  title: string;
  description: string | null;
  session_label: string | null;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
}

interface TrainingExercise {
  id: string;
  title: string;
  description: string | null;
  level: string;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
}

interface TrainingTest {
  id: string;
  title: string;
  description: string | null;
  level: string;
  file_url: string | null;
  correction_url: string | null;
  resource_links?: any;
}

interface GamesGeniallyItem {
  resource_links?: any;
  id: string;
  title: string;
  description: string | null;
  level: string;
  file_url: string | null;
  links: { title: string; url: string }[] | null;
}

/** Toutes les rubriques de la classe sur une ligne : on passe de l'une à l'autre sans revenir à l'accueil. */
const OngletsRubriques = ({ level, type, yearId, isNew, libelles }: { level: string; type: string; yearId: string | null; isNew: boolean; libelles: Record<string, string> }) => {
  const rangee = useRef<HTMLElement>(null);
  useEffect(() => {
    const ligne = rangee.current;
    const courante = ligne?.querySelector<HTMLElement>('[aria-current="page"]');
    if (ligne && courante) ligne.scrollTo({ left: courante.offsetLeft - (ligne.clientWidth - courante.clientWidth) / 2 });
  }, [type, yearId]);

  return (
    <nav ref={rangee} aria-label="Rubriques de la classe" className="relative mx-auto flex max-w-4xl gap-2 overflow-x-auto pb-2">
      {getLevelMenu(level, isNew).map((item) => (
        <Link key={item.id} to={levelMenuPath(level, item.id, yearId)} aria-current={item.id === type ? 'page' : undefined}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-b-4 px-4 py-2 text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ring ${
            item.id === type ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary'
          }`}>
          <item.icon className="h-4 w-4" aria-hidden="true" />
          {libelles[item.id] || item.label}
        </Link>
      ))}
    </nav>
  );
};

const LevelContent = () => {
  const { levelId, contentType } = useParams<{ levelId: string; contentType: string }>();
  const [searchParams] = useSearchParams();
  const yearId = searchParams.get('year');
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [classInfos, setClassInfos] = useState<ClassInfo[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [dnbContent, setDnbContent] = useState<DnbContent[]>([]);
  const [examensBlancs, setExamensBlancs] = useState<ExamenBlancContent[]>([]);
  const [trainingExercises, setTrainingExercises] = useState<TrainingExercise[]>([]);
  const [trainingTests, setTrainingTests] = useState<TrainingTest[]>([]);
  const [classPhotos, setClassPhotos] = useState<ClassPhoto[]>([]);
  const [gamesGenially, setGamesGenially] = useState<GamesGeniallyItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [resolvedYearId, setResolvedYearId] = useState<string | null>(yearId);
  const [yearStartYear, setYearStartYear] = useState<number | null>(null);
  // Tant que l'année n'est pas connue, on affiche le chargement plutôt qu'un faux « contenu bientôt disponible »
  const [yearResolved, setYearResolved] = useState(false);
  // Album ouvert dans la visionneuse et position de la photo affichée
  const [lightbox, setLightbox] = useState<{ title: string; images: LightboxImage[]; index: number } | null>(null);
  const [siteLabels, setSiteLabels] = useState<Record<string, string>>({});

  const level = levelId as CourseLevel;
  const type = contentType as ContentType;
  const style = levelStyle(level);
  const isNewArchitecture = usesNewArchitecture(yearStartYear);
  const isValidPage = isLevelId(levelId) && isLevelContentType(contentType);

  const displayConfig = useMemo(() => {
    const config = { ...(contentConfig[type] || contentConfig.cours) };
    if (type === 'tests-entrainement') {
      if (level === '3eme') config.title = 'Tests ou Mini DNB';
      else if (isNewArchitecture) config.title = 'Tests';
    }
    if (siteLabels[type]) {
      config.title = siteLabels[type];
    } else if (isNewArchitecture && type === 'activites') {
      config.title = "Espace d'approfondissement";
      config.description = "Ressources pour aller plus loin et approfondir les notions";
    } else if (isNewArchitecture && type === 'exercices-entrainement') {
      config.title = 'Devoirs de maison';
      config.description = 'Devoirs à réaliser à la maison pour consolider les apprentissages';
    }
    return config;
  }, [type, level, isNewArchitecture, siteLabels]);

  const Icon = displayConfig.icon;

  // If no year in URL, fall back to active year; also fetch start_year of resolved year
  useEffect(() => {
    let cancelled = false;
    setYearResolved(false);
    (async () => {
      let id = yearId;
      let startYear: number | null = null;
      if (!id) {
        // `limit(1)` : ne plante pas si deux années se retrouvent actives par erreur
        const { data } = await (supabase as any).from('academic_years').select('id,start_year').eq('is_active', true).order('start_year', { ascending: false }).limit(1);
        id = data?.[0]?.id || null;
        startYear = data?.[0]?.start_year ?? null;
      } else {
        const { data: y } = await (supabase as any).from('academic_years').select('start_year').eq('id', id).maybeSingle();
        startYear = y?.start_year ?? null;
      }
      if (cancelled) return;
      setResolvedYearId(id);
      setYearStartYear(startYear);
      setYearResolved(true);
    })();
    return () => { cancelled = true; };
  }, [yearId]);

  useEffect(() => {
    let mounted = true;
    async function loadLabels() {
      if (!resolvedYearId) {
        setSiteLabels({});
        return;
      }
      try {
        const labels = await fetchSiteLabels(resolvedYearId);
        if (mounted) setSiteLabels(labels || {});
      } catch {
        if (mounted) setSiteLabels({});
      }
    }
    loadLabels();
    return () => { mounted = false; };
  }, [resolvedYearId]);




  useEffect(() => {
    if (contentType === 'ressources-dnb') {
      navigate('/ressources-dnb', { replace: true });
      return;
    }
    if (isValidPage && yearResolved) {
      fetchContent();
    }
  }, [levelId, contentType, navigate, resolvedYearId, yearResolved, isValidPage]);

  const fetchContent = async () => {
    setIsLoading(true);
    if (!resolvedYearId) { setIsLoading(false); return; }



    
    if (type === 'cours') {
      const { data } = await supabase
        .from('courses')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .neq('category', 'activite')
        .order('order_index', { ascending: true });
      
      if (data) setCourses(data as unknown as Course[]);
    }
    else if (type === 'activites') {
      // Activities from dedicated table
      const { data } = await (supabase as any)
        .from('activities')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setActivities(data as Activity[]);
    }
    else if (type === 'infos') {
      // Class information
      const { data } = await (supabase as any)
        .from('class_info')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setClassInfos(data as ClassInfo[]);
    } 
    else if (type === 'devoirs') {
      const { data } = await supabase
        .from('assignments')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setAssignments(data);
    } 
    else if (type === 'evaluations') {
      const { data } = await supabase
        .from('evaluations')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setEvaluations(data);
    }
    else if (type === 'exercices-entrainement') {
      const { data } = await supabase
        .from('training_exercises')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setTrainingExercises(data as TrainingExercise[]);
    }
    else if (type === 'tests-entrainement') {
      const { data } = await supabase
        .from('training_tests')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setTrainingTests(data as TrainingTest[]);
    }
    else if (type === 'prepa-dnb') {
      const { data } = await supabase
        .from('dnb_content')
        .select('*')
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setDnbContent(data as DnbContent[]);
    }
    else if (type === 'examens-blancs') {
      const { data } = await (supabase as any)
        .from('examens_blancs')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });

      if (data) setExamensBlancs(data as ExamenBlancContent[]);
    }
    else if (type === 'classe-activite') {
      const { data } = await (supabase as any)
        .from('class_photos')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setClassPhotos(data as ClassPhoto[]);
    }
    else if (type === 'jeux-genially') {
      const { data } = await (supabase as any)
        .from('games_genially')
        .select('*')
        .eq('level', level)
        .or(`academic_year_id.eq.${resolvedYearId},academic_year_id.is.null`)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      
      if (data) setGamesGenially(data as GamesGeniallyItem[]);
    }
    
    setIsLoading(false);
  };

  const renderEmptyState = () => (
    <div className="card-sticker bg-card border-border p-12 text-center max-w-xl mx-auto">
      <Icon className={`w-20 h-20 mx-auto mb-6 ${style.text} opacity-50`} />
      <h2 className="text-2xl font-display text-foreground mb-4">
        Contenu bientôt disponible !
      </h2>
      <p className="text-muted-foreground font-body mb-6">
        Cette rubrique sera complétée prochainement pour la classe de {levelLabels[level]}.
      </p>
      <Button onClick={() => navigate('/')} className="btn-3d bg-primary rounded-xl">
        <Star className="w-4 h-4 mr-2" />
        Retour à l'accueil
      </Button>
    </div>
  );

  const renderCourses = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <div 
          key={course.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 cursor-pointer group`}
          onClick={() => navigate(`/course/${course.id}`)}
        >
          <h3 className={`text-xl font-display text-foreground mb-2 ${style.groupHoverText} transition-colors`}>
            {course.title}
          </h3>
          
          {course.description && (
            <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-2">
              {course.description}
            </p>
          )}

          {/* Video & Game links */}
          {(() => {
            const videoLinks: LinkItem[] = Array.isArray((course as any).video_links) ? (course as any).video_links : [];
            const gameLinks: LinkItem[] = Array.isArray((course as any).game_links) ? (course as any).game_links : [];
            if (videoLinks.length === 0 && gameLinks.length === 0) return null;
            return (
              <div className="flex flex-wrap gap-2 mb-4">
                {videoLinks.map((link, idx) => (
                  <a
                    key={`v-${idx}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-rainbow-coral/10 text-rainbow-coral hover:bg-rainbow-coral/20 transition-colors`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    {link.title || 'Vidéo'}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
                {gameLinks.map((link, idx) => (
                  <a
                    key={`g-${idx}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-rainbow-green/10 text-rainbow-green hover:bg-rainbow-green/20 transition-colors`}
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    {link.title || 'Jeu'}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            );
          })()}
          
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
            <span className="text-sm text-muted-foreground font-body capitalize">
              {course.category}
            </span>
            <ArrowRight className={`w-5 h-5 ${style.text} group-hover:translate-x-1 transition-transform`} />
          </div>
        </div>
      ))}
    </div>
  );

  const renderActivities = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {activities.map((activity) => (
        <div 
          key={activity.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              {isNewArchitecture ? "Espace d'approfondissement" : 'Activité de découverte'}
            </span>
          </div>
          
          <h3 className={`text-xl font-display text-foreground mb-2`}>
            {activity.title}
          </h3>
          
          {activity.description && (
            <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-2">
              {activity.description}
            </p>
          )}
          
          <ResourceLinks links={activity.resource_links} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {activity.file_url && (
              <a 
                href={activity.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                Sujet
              </a>
            )}
            {activity.correction_url && (
              <a 
                href={activity.correction_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-green hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-4 h-4" />
                Corrigé
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderClassInfos = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {classInfos.map((info) => (
        <div 
          key={info.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <Megaphone className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              Information importante
            </span>
          </div>
          
          <h3 className={`text-xl font-display text-foreground mb-2`}>
            {info.title}
          </h3>
          
          {info.content && (
            <p className="text-muted-foreground font-body text-sm mb-4 whitespace-pre-wrap">
              {info.content}
            </p>
          )}
          
          <ResourceLinks links={info.resource_links} className="mb-3" compact />

          {((info.file_urls && info.file_urls.length > 0) || info.file_url) && (
            <div className="pt-4 border-t border-border space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Pièces jointes :</p>
              {info.file_urls && info.file_urls.map((file, idx) => (
                <a 
                  key={idx}
                  href={file.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
                >
                  <FileText className="w-4 h-4" />
                  {file.name}
                </a>
              ))}
              {!info.file_urls?.length && info.file_url && (
                <a 
                  href={info.file_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
                >
                  <FileText className="w-4 h-4" />
                  Pièce jointe
                </a>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderAssignments = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {assignments.map((assignment) => (
        <div 
          key={assignment.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <FileText className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              Devoir de niveau
            </span>
          </div>
          
          <h3 className={`text-xl font-display text-foreground mb-2`}>
            {assignment.title}
          </h3>
          
          {assignment.description && (
            <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-2">
              {assignment.description}
            </p>
          )}
          
          <ResourceLinks links={assignment.resource_links} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {assignment.file_url && (
              <a 
                href={assignment.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                Sujet
              </a>
            )}
            {assignment.correction_url && (
              <a 
                href={assignment.correction_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-green hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-4 h-4" />
                Corrigé
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderTrainingExercises = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {trainingExercises.map((exercise) => (
        <div 
          key={exercise.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <Dumbbell className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              Exercice d'entraînement
            </span>
          </div>
          
          <h3 className={`text-xl font-display text-foreground mb-2`}>
            {exercise.title}
          </h3>
          
          {exercise.description && (
            <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-2">
              {exercise.description}
            </p>
          )}
          
          <ResourceLinks links={exercise.resource_links} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {exercise.file_url && (
              <a 
                href={exercise.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                Sujet
              </a>
            )}
            {exercise.correction_url && (
              <a 
                href={exercise.correction_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-green hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-4 h-4" />
                Corrigé
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderTrainingTests = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {trainingTests.map((test) => (
        <div 
          key={test.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <Target className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              Test d'entraînement
            </span>
          </div>
          
          <h3 className={`text-xl font-display text-foreground mb-2`}>
            {test.title}
          </h3>
          
          {test.description && (
            <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-2">
              {test.description}
            </p>
          )}
          
          <ResourceLinks links={test.resource_links} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {test.file_url && (
              <a 
                href={test.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                Sujet
              </a>
            )}
            {test.correction_url && (
              <a 
                href={test.correction_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-green hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-4 h-4" />
                Corrigé
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderEvaluations = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {evaluations.map((evaluation) => (
        <div 
          key={evaluation.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <ClipboardCheck className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              Évaluation
            </span>
          </div>
          
          <h3 className={`text-xl font-display text-foreground mb-2`}>
            {evaluation.title}
          </h3>
          
          {evaluation.description && (
            <p className="text-muted-foreground font-body text-sm line-clamp-3 mb-4">
              {evaluation.description}
            </p>
          )}

          <ResourceLinks links={evaluation.resource_links} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {evaluation.file_url && (
              <a 
                href={evaluation.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                Sujet
              </a>
            )}
            {evaluation.correction_url && (
              <a 
                href={evaluation.correction_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-green hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-4 h-4" />
                Corrigé
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderDnbContent = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {dnbContent.map((item) => (
        <div 
          key={item.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <Star className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground capitalize">
              {item.category}
              {item.year && ` • ${item.year}`}
            </span>
          </div>
          
          <h3 className={`text-xl font-display text-foreground mb-2`}>
            {item.title}
          </h3>
          
          {item.description && (
            <p className="text-muted-foreground font-body text-sm line-clamp-3 mb-4">
              {item.description}
            </p>
          )}
          
          <ResourceLinks links={item.resource_links} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {item.file_url && (
              <a 
                href={item.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                Sujet
              </a>
            )}
            {item.correction_url && (
              <a 
                href={item.correction_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-green hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-4 h-4" />
                Corrigé
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderExamensBlancs = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {examensBlancs.map((item) => (
        <div key={item.id} className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}>
          <div className="flex items-center gap-2 mb-3">
            <Award className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              Examen blanc{item.session_label && ` • ${item.session_label}`}
            </span>
          </div>
          <h3 className="text-xl font-display text-foreground mb-2">{item.title}</h3>
          {item.description && (
            <p className="text-muted-foreground font-body text-sm line-clamp-3 mb-4">{item.description}</p>
          )}
          <ResourceLinks links={item.resource_links} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {item.file_url && (
              <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-rainbow-blue hover:underline flex items-center gap-1">
                <FileText className="w-4 h-4" />
                Sujet
              </a>
            )}
            {item.correction_url && (
              <a href={item.correction_url} target="_blank" rel="noopener noreferrer" className="text-sm text-rainbow-green hover:underline flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                Corrigé
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderClassPhotos = () => (
    <div className="space-y-8">
      {classPhotos.map((album) => (
        <div key={album.id} className={`card-sticker bg-card ${style.border} p-6`}>
          <div className="flex items-center gap-2 mb-3">
            <Camera className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">Classe en activité</span>
          </div>
          
          <h3 className="text-xl font-display text-foreground mb-2">{album.title}</h3>
          
          {album.description && (
            <p className="text-muted-foreground font-body text-sm mb-4">{album.description}</p>
          )}
          
          {Array.isArray(album.image_urls) && album.image_urls.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
              {album.image_urls.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightbox({ title: album.title, images: album.image_urls || [], index: idx })}
                  aria-label={`Ouvrir la photo ${idx + 1} sur ${album.image_urls?.length} de l'album ${album.title}`}
                  className="block rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-colors group"
                >
                  <img
                    src={img.url}
                    alt={img.name || album.title}
                    className="w-full h-32 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderGamesGenially = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {gamesGenially.map((item) => (
        <div 
          key={item.id}
          className={`card-sticker bg-card ${style.border} ${style.borderHover} p-6 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <Gamepad2 className={`w-5 h-5 ${style.text}`} />
            <span className="text-xs font-body text-muted-foreground">
              Espace Game
            </span>
          </div>
          
          <h3 className="text-xl font-display text-foreground mb-2">
            {item.title}
          </h3>
          
          {item.description && (
            <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-2">
              {item.description}
            </p>
          )}
          
          <ResourceLinks links={item.links as any} className="mb-3" compact />
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            {item.file_url && (
              <a 
                href={item.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-rainbow-blue hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                Fichier
              </a>
            )}
            {Array.isArray(item.links) && item.links.map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-rainbow-green/10 text-rainbow-green hover:bg-rainbow-green/20 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {link.title || 'Lien'}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const getContent = () => {
    if (isLoading || !yearResolved) {
      return (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }

    if (CHAPTER_SECTIONS[type]) {
      if (!resolvedYearId) return renderEmptyState();
      return <CoursChapterView level={level} academicYearId={resolvedYearId} section={CHAPTER_SECTIONS[type]} />;
    }

    if (type === 'cours') {
      if (isNewArchitecture && resolvedYearId) {
        return <CoursChapterView level={level} academicYearId={resolvedYearId} />;
      }
      return courses.length > 0 ? renderCourses() : renderEmptyState();


    } else if (type === 'infos') {
      return classInfos.length > 0 ? renderClassInfos() : renderEmptyState();
    } else if (type === 'activites') {
      return activities.length > 0 ? renderActivities() : renderEmptyState();
    } else if (type === 'exercices-entrainement') {
      return trainingExercises.length > 0 ? renderTrainingExercises() : renderEmptyState();
    } else if (type === 'tests-entrainement') {
      return trainingTests.length > 0 ? renderTrainingTests() : renderEmptyState();
    } else if (type === 'devoirs') {
      return assignments.length > 0 ? renderAssignments() : renderEmptyState();
    } else if (type === 'evaluations') {
      return evaluations.length > 0 ? renderEvaluations() : renderEmptyState();
    } else if (type === 'prepa-dnb') {
      return dnbContent.length > 0 ? renderDnbContent() : renderEmptyState();
    } else if (type === 'examens-blancs') {
      return examensBlancs.length > 0 ? renderExamensBlancs() : renderEmptyState();
    } else if (type === 'classe-activite') {
      return classPhotos.length > 0 ? renderClassPhotos() : renderEmptyState();
    } else if (type === 'jeux-genially') {
      const classeJeu = niveauJeuDepuis(level ?? null);
      if (!classeJeu) return gamesGenially.length > 0 ? renderGamesGenially() : renderEmptyState();
      return (
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => navigate(`/espace-game?classe=${classeJeu}`)}
            className="group flex w-full items-center gap-4 rounded-3xl bg-white p-5 text-left shadow-sm outline-none ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Gamepad2 className="h-7 w-7" /></span>
            <span className="flex-1">
              <span className="block font-display text-xl text-foreground">Rituel du jour, énigmes et enquêtes</span>
              <span className="block text-muted-foreground">Cinq questions chaque jour, des casse-têtes et des enquêtes où chaque problème résolu te donne un indice.</span>
            </span>
            <span className="font-semibold text-primary">Jouer</span>
          </button>
          {gamesGenially.length > 0 && renderGamesGenially()}
        </div>
      );
    }
    
    return renderEmptyState();
  };

  // La redirection vers /ressources-dnb est gérée plus haut ; toute autre adresse inconnue → page 404
  if (contentType === 'ressources-dnb') return null;
  if (!isValidPage) return <NotFound />;

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Header />
      
      <main className="container mx-auto px-4 py-12 pt-24">
        {/* Back button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </Button>

        {/* La classe, puis ses rubriques en onglets */}
        <div className="mx-auto mb-4 max-w-4xl">
          <Banniere level={level} compacte titre="p" />
        </div>
        {yearResolved && <OngletsRubriques level={level} type={type} yearId={resolvedYearId} isNew={isNewArchitecture} libelles={siteLabels} />}

        <div className="mb-8 mt-6 text-center">
          <h1 className="flex items-center justify-center gap-3 font-display text-3xl text-foreground md:text-4xl">
            <Icon className={`h-8 w-8 shrink-0 ${style.text}`} aria-hidden="true" />
            <span>
              {displayConfig.title} <span className="text-rainbow">{levelLabels[level]}</span>
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-2xl font-body text-muted-foreground">{displayConfig.description}</p>
        </div>

        {/* Content */}
        {getContent()}
      </main>

      <PhotoLightbox
        images={lightbox?.images ?? []}
        index={lightbox ? lightbox.index : null}
        title={lightbox?.title}
        onIndexChange={(index) => setLightbox(prev => (index === null || !prev ? null : { ...prev, index }))}
      />
      
      <Footer />
    </div>
  );
};

export default LevelContent;