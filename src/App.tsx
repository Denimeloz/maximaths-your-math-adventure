import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { AcademicYearProvider } from "@/contexts/AcademicYearContext";
import ScrollManager from "@/components/ScrollManager";
import { InstallAppBanner } from "@/components/InstallApp";
import NotificationInvite from "@/components/NotificationInvite";
import BandeauHorsConnexion from "@/components/BandeauHorsConnexion";
import VoeuxNouvelAn from "@/components/VoeuxNouvelAn";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Les autres pages sont chargées à la demande : un élève ne télécharge plus le code de l'espace admin.
const Auth = lazy(() => import("./pages/Auth"));
const Admin = lazy(() => import("./pages/Admin"));
const About = lazy(() => import("./pages/About"));
const CourseView = lazy(() => import("./pages/CourseView"));
const LevelContent = lazy(() => import("./pages/LevelContent"));
const ClubMaths = lazy(() => import("./pages/ClubMaths"));
const DnbRevisionResources = lazy(() => import("./pages/DnbRevisionResources"));
const ProgressionSpiralee = lazy(() => import("./pages/ProgressionSpiralee"));
const Automatismes = lazy(() => import("./pages/Automatismes"));
const Quiz = lazy(() => import("./pages/Quiz"));
const QuizDirect = lazy(() => import("./pages/QuizDirect"));
const ExercicesInteractifs = lazy(() => import("./pages/ExercicesInteractifs"));
const Dossiers = lazy(() => import("./pages/Dossiers"));
const EspaceGame = lazy(() => import("./pages/EspaceGame"));
const Tables = lazy(() => import("./pages/Tables"));
const Enquete = lazy(() => import("./pages/Enquete"));
const Joa = lazy(() => import("./pages/Joa"));
const Pixel = lazy(() => import("./pages/Pixel"));
const Instruments = lazy(() => import("./pages/Instruments"));
const Visu = lazy(() => import("./pages/Visu"));
const Lives = lazy(() => import("./pages/Lives"));
const ProjetsEleves = lazy(() => import("./pages/ProjetsEleves"));
const VideosConseils = lazy(() => import("./pages/VideosConseils"));
const ParcoursRevision = lazy(() => import("./pages/ParcoursRevision"));
const ParentResources = lazy(() => import("./pages/ParentResources"));
const Nouveautes = lazy(() => import("./pages/Nouveautes"));
const Profil = lazy(() => import("./pages/Profil"));
const Espace = lazy(() => import("./pages/Espace"));
const EspaceResultats = lazy(() => import("./pages/EspaceResultats"));
const EspaceDocuments = lazy(() => import("./pages/EspaceDocuments"));
const Activer = lazy(() => import("./pages/Activer"));
const Rejoindre = lazy(() => import("./pages/Rejoindre"));
const Confidentialite = lazy(() => import("./pages/Confidentialite"));
const MesDocuments = lazy(() => import("./pages/MesDocuments"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-screen bg-hero-gradient flex items-center justify-center" role="status" aria-label="Chargement">
    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <AcademicYearProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollManager />
            <NotificationInvite />
            <InstallAppBanner />
            <BandeauHorsConnexion />
            <VoeuxNouvelAn />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                {/* Ancienne page intermédiaire : on va directement à la connexion */}
                <Route path="/admin-login" element={<Navigate to="/auth" replace />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/courses" element={<Admin />} />
                <Route path="/admin/users" element={<Admin />} />
                <Route path="/admin/quiz-banque" element={<Admin />} />
                <Route path="/admin/stats" element={<Admin />} />
                <Route path="/admin/settings" element={<Admin />} />
                <Route path="/about" element={<About />} />
                <Route path="/niveau/:levelId/:contentType" element={<LevelContent />} />
                <Route path="/course/:courseId" element={<CourseView />} />
                <Route path="/club-maths" element={<ClubMaths />} />
                <Route path="/club-maths/:activitySlug" element={<ClubMaths />} />
                <Route path="/ressources-dnb" element={<DnbRevisionResources />} />
                <Route path="/progression-spiralee" element={<ProgressionSpiralee />} />
                <Route path="/automatismes" element={<Automatismes />} />
                <Route path="/quiz" element={<Quiz />} />
                <Route path="/quiz/direct" element={<QuizDirect />} />
                <Route path="/quiz/direct/:code" element={<QuizDirect />} />
                <Route path="/exercices-interactifs" element={<ExercicesInteractifs />} />
                <Route path="/dossiers" element={<Dossiers />} />
                <Route path="/dossiers/:id" element={<Dossiers />} />
                <Route path="/espace-game" element={<EspaceGame />} />
                <Route path="/tables" element={<Tables />} />
                <Route path="/enquete" element={<Enquete />} />
                <Route path="/enquete/:code" element={<Enquete />} />
                <Route path="/joa" element={<Joa />} />
                <Route path="/pixel" element={<Pixel />} />
                <Route path="/instruments" element={<Instruments />} />
                <Route path="/visu" element={<Visu />} />
                <Route path="/lives" element={<Lives />} />
                <Route path="/videos-et-conseils-pour-progresser" element={<VideosConseils />} />
                <Route path="/projets-eleves" element={<ProjetsEleves />} />
                <Route path="/parcours-revision" element={<ParcoursRevision />} />
                <Route path="/ressources-parents" element={<ParentResources />} />
                <Route path="/nouveautes" element={<Nouveautes />} />
                <Route path="/profil" element={<Profil />} />
                <Route path="/espace" element={<Espace />} />
                <Route path="/espace/resultats" element={<EspaceResultats />} />
                <Route path="/espace/documents" element={<EspaceDocuments />} />
                <Route path="/activer" element={<Activer />} />
                <Route path="/rejoindre/:code" element={<Rejoindre />} />
                <Route path="/confidentialite" element={<Confidentialite />} />
                <Route path="/mes-documents" element={<MesDocuments />} />

                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </AcademicYearProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
