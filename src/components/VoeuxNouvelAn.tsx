import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import FeuDArtifice from '@/components/quiz/direct/FeuDArtifice';
import { VOEUX_ANNEE, VOEUX_CLE_SESSION, voeuxAAfficher, voeuxForces } from '@/lib/voeux';

// Écran de vœux affiché à l'ouverture du site, du 1er au 10 janvier : une seule fois par visite (session du navigateur),
// jamais sur un lien direct (quiz, connexion...). Il se ferme tout seul, ou d'un toucher, et ne bloque donc personne.

const DUREE_MS = 6000;
const FONDU_MS = 350;

const sansAnimation = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const lireSession = () => {
  try {
    return sessionStorage.getItem(VOEUX_CLE_SESSION) === '1';
  } catch {
    return false;
  }
};

const noterSession = () => {
  try {
    sessionStorage.setItem(VOEUX_CLE_SESSION, '1');
  } catch {
    // navigation privée : au pire l'écran revient à la prochaine ouverture
  }
};

const VoeuxNouvelAn = () => {
  // Décidé une seule fois, à l'arrivée sur le site : naviguer ensuite ne le fait pas revenir
  const [visible, setVisible] = useState(() => {
    const { pathname, search } = window.location;
    return voeuxAAfficher(Date.now(), pathname, search, lireSession());
  });

  // Vu, ou arrivée sur un lien direct pendant la période : pas de vœux plus tard dans cette visite non plus
  useEffect(() => {
    if (!voeuxForces(window.location.search)) noterSession();
  }, []);
  const [sortie, setSortie] = useState(false);
  const [calme] = useState(sansAnimation);
  const bouton = useRef<HTMLButtonElement>(null);

  const fermer = () => setSortie(true);

  useEffect(() => {
    if (!visible) return;
    bouton.current?.focus();
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const minuterie = window.setTimeout(fermer, DUREE_MS);
    const touche = (e: KeyboardEvent) => e.key === 'Escape' && fermer();
    window.addEventListener('keydown', touche);
    return () => {
      document.body.style.overflow = avant;
      window.clearTimeout(minuterie);
      window.removeEventListener('keydown', touche);
    };
  }, [visible]);

  useEffect(() => {
    if (!sortie) return;
    const fin = window.setTimeout(() => setVisible(false), FONDU_MS);
    return () => window.clearTimeout(fin);
  }, [sortie]);

  if (!visible) return null;

  return (
    <>
      {!calme && !sortie && <FeuDArtifice />}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Bonne et heureuse année ${VOEUX_ANNEE}`}
        onClick={fermer}
        className={`fixed inset-0 z-[55] flex h-[100dvh] cursor-pointer flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-950 via-purple-900 to-fuchsia-800 px-6 text-center text-white transition-opacity ease-out ${
          sortie ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ transitionDuration: `${FONDU_MS}ms` }}
      >
        <Sparkles className={`mb-5 h-12 w-12 text-yellow-300 ${calme ? '' : 'animate-float'}`} aria-hidden="true" />
        <p className={`font-display text-3xl font-bold leading-tight sm:text-5xl ${calme ? '' : 'animate-slide-up'}`}>
          Bonne et heureuse année
        </p>
        <p
          className={`mt-1 bg-gradient-to-r from-yellow-200 via-yellow-400 to-orange-400 bg-clip-text font-display text-7xl font-extrabold leading-none text-transparent sm:text-9xl ${
            calme ? '' : 'animate-bounce-in'
          }`}
        >
          {VOEUX_ANNEE}
        </p>
        <p className="mt-6 max-w-md font-body text-base text-white/90 sm:text-lg">
          L'équipe Maximaths te souhaite une année pleine de réussites, de défis relevés et de belles découvertes en maths.
        </p>
        <button
          ref={bouton}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            fermer();
          }}
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-yellow-400 px-8 font-body text-base font-bold text-indigo-950 shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Entrer sur Maximaths
        </button>
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/15" aria-hidden="true">
          <div
            className="h-full origin-left bg-yellow-300"
            style={calme ? { width: '100%' } : { animation: `voeux-compte ${DUREE_MS}ms linear forwards` }}
          />
        </div>
        <style>{'@keyframes voeux-compte{from{transform:scaleX(1)}to{transform:scaleX(0)}}'}</style>
      </div>
    </>
  );
};

export default VoeuxNouvelAn;
