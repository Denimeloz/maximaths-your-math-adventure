// La carte des tables d'un compte, pour son profil (`lien`) et pour l'administration.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { lireDuCompte, useProgres } from "@/lib/tables/progres";
import { tablesFaibles, type Progres } from "@/lib/tables/moteur";
import CarteTables from "./CarteTables";

/** La mienne : le compte, sinon l'appareil. */
export const MesTables = ({ userId }: { userId: string }) => {
  const { progres } = useProgres(userId);
  return (
    <div className="space-y-3">
      <CarteTables progres={progres} />
      <Link to={tablesFaibles(progres).length ? "/tables?revoir=faibles" : "/tables"}
        className="inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
        {tablesFaibles(progres).length ? "Travailler mes tables faibles" : "M'entraîner aux tables"}
      </Link>
    </div>
  );
};

/** Celle d'un élève, vue par un administrateur : uniquement ce qui est dans son compte. */
export const TablesDuCompte = ({ userId }: { userId: string }) => {
  const [progres, setProgres] = useState<Progres | null>();

  useEffect(() => {
    let actuel = true;
    setProgres(undefined);
    lireDuCompte(userId)
      .then((p) => actuel && setProgres(p))
      .catch(() => actuel && setProgres(null));
    return () => {
      actuel = false;
    };
  }, [userId]);

  if (progres === undefined) return <p className="text-muted-foreground">Chargement...</p>;
  if (progres === null) return <p className="text-muted-foreground">La carte des tables ne s'affiche pas pour le moment.</p>;
  if (!Object.keys(progres).length) return <p className="text-muted-foreground">Aucun calcul de tables enregistré pour ce compte.</p>;
  return <CarteTables progres={progres} />;
};
