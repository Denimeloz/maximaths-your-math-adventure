// Où la progression aux tables est gardée : sur l'appareil pour tout le monde, et dans le compte d'un élève connecté.
import { useCallback, useEffect, useState } from "react";
import { envoyer, lireSuivi } from "@/lib/suivi/suivi";
import { cle, noter, type Progres, type Reponse } from "./moteur";

const cleLocale = (userId?: string) => `maximaths-tables-v1:${userId ?? "visiteur"}`;

export function lireLocal(userId?: string): Progres {
  try {
    const brut = JSON.parse(localStorage.getItem(cleLocale(userId)) ?? "{}");
    return brut && typeof brut === "object" ? brut : {};
  } catch {
    return {};
  }
}

/** La progression gardée dans le compte ; `null` si elle n'est pas lisible. */
export async function lireDuCompte(userId: string): Promise<Progres | null> {
  const lignes = await lireSuivi(userId, "tables");
  if (!lignes) return null;
  return Object.fromEntries(lignes.map((l) => [l.notion, { vues: l.vues, reussies: l.points, serie: l.serie }]));
}

/** Ma progression et de quoi l'enrichir. */
export function useProgres(userId?: string) {
  const [progres, setProgres] = useState<Progres>(() => lireLocal(userId));

  useEffect(() => {
    let actuel = true;
    setProgres(lireLocal(userId));
    if (userId) {
      lireDuCompte(userId)
        // le compte fait foi ; vide (compte administrateur, premier essai) : l'appareil
        .then((p) => actuel && p && Object.keys(p).length && setProgres(p))
        .catch(() => undefined);
    }
    return () => {
      actuel = false;
    };
  }, [userId]);

  const garder = useCallback(
    (reponses: Reponse[]) => {
      if (!reponses.length) return;
      setProgres((avant) => noter(avant, reponses));
      try {
        localStorage.setItem(cleLocale(userId), JSON.stringify(noter(lireLocal(userId), reponses)));
      } catch {
        // stockage plein ou refusé : le jeu marche quand même
      }
      if (userId) envoyer(reponses.map((r) => ({ domaine: "tables", niveau: "", notion: cle(r.a, r.b), points: r.juste ? 1 : 0 })));
    },
    [userId],
  );

  return { progres, garder };
}
