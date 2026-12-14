// L'entrée du quiz sur la page d'accueil : s'entraîner seul (la classe se choisit dans le quiz) ou jouer en direct.
import { Link } from "react-router-dom";
import { ArrowRight, ListChecks, Target, Users } from "lucide-react";
import { Scene } from "@/components/quiz/Scene";

const QuizAccueil = () => (
  <section aria-labelledby="quiz-accueil" className="mt-6 md:mt-8">
    <Scene className="p-5 md:flex md:items-center md:justify-between md:gap-10 md:p-8">
    <div className="md:max-w-xl">
      <h2 id="quiz-accueil" className="flex items-center gap-2.5 font-display text-2xl font-semibold text-white md:text-3xl">
        <ListChecks className="h-7 w-7 shrink-0 text-amber-300" aria-hidden="true" />
        Quiz d'automatismes
      </h2>
      <p className="mt-1.5 font-body text-indigo-100">Chrono, séries, étoiles : réponds à l'écran, la correction est immédiate.</p>
    </div>
    <div className="mt-5 flex flex-col gap-3 md:mt-0 md:w-80 md:shrink-0">
      <Link to="/quiz"
        className="group flex items-center justify-center gap-2.5 rounded-2xl bg-secondary px-5 py-4 font-display text-lg font-semibold text-secondary-foreground shadow-md outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <Target className="h-5 w-5" aria-hidden="true" />
        S'entraîner en solo
        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
      <Link to="/quiz/direct"
        className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-white/40 px-5 py-3.5 font-display text-base font-semibold outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring">
        <Users className="h-5 w-5" aria-hidden="true" />
        Jouer à plusieurs, en direct
      </Link>
    </div>
    </Scene>
  </section>
);

export default QuizAccueil;
