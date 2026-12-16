import { useEffect, useRef, useState } from "react";

/**
 * Un compte à rebours en secondes (au dixième près). Il se base sur l'heure réelle, pas sur le nombre de tops :
 * un onglet mis en veille ne retarde pas la fin. `surFin` est appelé une seule fois.
 */
export function useCompteARebours(secondes: number, actif: boolean, surFin: () => void) {
  const [restant, setRestant] = useState(secondes);
  const fin = useRef(surFin);
  fin.current = surFin;

  useEffect(() => {
    setRestant(secondes);
    if (!actif) return;
    const echeance = Date.now() + secondes * 1000;
    let fini = false;
    const tic = () => {
      const r = Math.max(0, (echeance - Date.now()) / 1000);
      setRestant(r);
      if (r <= 0 && !fini) {
        fini = true;
        clearInterval(horloge);
        fin.current();
      }
    };
    const horloge = setInterval(tic, 200);
    return () => {
      fini = true;
      clearInterval(horloge);
    };
  }, [secondes, actif]);

  return restant;
}

export const formaterTemps = (s: number) => {
  const t = Math.ceil(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
