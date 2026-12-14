// Où la progression est gardée : sur l'appareil pour tout le monde, et dans le compte d'un élève connecté.
// Tant que la base n'a pas la table `tables_faits`, seul l'appareil est utilisé, sans erreur visible.
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cle, noter, type Progres, type Reponse } from "./moteur";

// Table et fonction pas encore dans les types générés
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = supabase as any;

const cleLocale = (userId?: string) => `maximaths-tables-v1:${userId ?? "visiteur"}`;

function lireLocal(userId?: string): Progres {
  try {
    const brut = JSON.parse(localStorage.getItem(cleLocale(userId)) ?? "{}");
    return brut && typeof brut === "object" ? brut : {};
  } catch {
    return {};
  }
}

/** La progression gardée dans le compte ; `null` si elle n'est pas lisible. */
export async function lireDuCompte(userId: string): Promise<Progres | null> {
  const { data, error } = await base.from("tables_faits").select("a, b, vues, reussies, serie").eq("user_id", userId);
  if (error) return null;
  const progres: Progres = {};
  for (const l of data ?? []) progres[cle(l.a, l.b)] = { vues: l.vues, reussies: l.reussies, serie: l.serie };
  return progres;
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
      if (userId) void base.rpc("tables_noter", { reponses }).then(() => undefined, () => undefined);
    },
    [userId],
  );

  return { progres, garder };
}
