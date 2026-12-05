// L'entrée du quiz sur la page d'accueil : un choix de classe et on y est.
import { Link } from "react-router-dom";
import { ArrowRight, ListChecks, Users } from "lucide-react";
import { levelLabel, type LevelId } from "@/lib/levels";

// Les classes qui ont des automatismes, donc un quiz
const CLASSES: LevelId[] = ["3eme", "seconde", "premiere"];

const QuizAccueil = () => (
  <section aria-labelledby="quiz-accueil"
    className="mt-6 rounded-3xl bg-primary p-5 text-primary-foreground shadow-[0_18px_40px_-24px_hsl(218_81%_18%/0.55)] md:mt-8 md:flex md:items-center md:justify-between md:gap-8 md:p-7">
    <div>
      <h2 id="quiz-accueil" className="flex items-center gap-2.5 font-display text-2xl font-semibold md:text-3xl">
        <ListChecks className="h-7 w-7 shrink-0" aria-hidden="true" />
        Quiz d'automatismes
      </h2>
      <p className="mt-1.5 font-body text-primary-foreground/85">Réponds à l'écran, la correction est immédiate.</p>
    </div>
    <div className="mt-4 md:mt-0">
      <div className="grid grid-cols-3 gap-2 md:flex md:gap-3">
      {CLASSES.map((level) => (
        <Link key={level} to={`/quiz?classe=${level}`}
          className="group flex items-center justify-center gap-1 rounded-xl bg-secondary px-2 py-3 font-display text-sm font-semibold text-secondary-foreground outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:px-5 md:text-base">
          {levelLabel(level)}
          <ArrowRight className="hidden h-4 w-4 transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
        </Link>
      ))}
      </div>
      <Link to="/quiz/direct"
        className="mt-2 flex items-center justify-center gap-2 rounded-xl border-2 border-primary-foreground/40 px-3 py-2.5 font-display text-sm font-semibold outline-none hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-ring md:mt-3">
        <Users className="h-4 w-4" aria-hidden="true" />
        Jouer à plusieurs, en direct
      </Link>
    </div>
  </section>
);

export default QuizAccueil;
