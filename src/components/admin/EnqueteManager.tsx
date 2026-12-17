// MaxiEnquête côté administrateur : les saisons de la classe, leur bilan (joueurs, énigmes qui coincent, tête du classement)
// et le bouton pour publier ou cacher une saison. Les récits et les réponses ne s'affichent pas ici : ils restent dans la base.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { donneesSaison, publierSaison, saisonsAdmin, type DonneesSaison, type SaisonAdmin } from "@/lib/enquete/admin";
import { enTete, resume, statsEnigmes, statutSaison } from "@/lib/enquete/bilan";

const STATUT = {
  brouillon: ["Cachée", "bg-slate-100 text-slate-700"],
  "a-venir": ["Publiée, pas encore commencée", "bg-amber-100 text-amber-800"],
  "en-cours": ["En cours", "bg-emerald-100 text-emerald-800"],
  terminee: ["Terminée", "bg-sky-100 text-sky-800"],
} as const;

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
const pourcent = (v: number) => `${Math.round(v * 100)} %`;
const un = (v: number) => v.toFixed(1).replace(".", ",");

export const EnqueteManager = ({ filterLevel }: { filterLevel: string }) => {
  const { toast } = useToast();
  const [saisons, setSaisons] = useState<SaisonAdmin[] | null>(null);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [donnees, setDonnees] = useState<DonneesSaison | null>(null);

  const charger = useCallback(() => {
    saisonsAdmin().then(
      (liste) => setSaisons(liste.filter((s) => s.level === filterLevel || filterLevel.startsWith(s.level))),
      (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
    );
  }, [filterLevel, toast]);

  useEffect(() => {
    setOuverte(null);
    setSaisons(null);
    charger();
  }, [charger]);

  useEffect(() => {
    setDonnees(null);
    if (!ouverte) return;
    donneesSaison(ouverte).then(setDonnees, (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }));
  }, [ouverte, toast]);

  const bascule = async (s: SaisonAdmin) => {
    const question = s.publiee
      ? `Cacher l'enquête « ${s.titre} » ? Les élèves ne la verront plus.`
      : `Publier l'enquête « ${s.titre} » ? Les élèves pourront la voir dès maintenant (les épisodes s'ouvrent selon les dates).`;
    if (!window.confirm(question)) return;
    try {
      await publierSaison(s.id, !s.publiee);
      toast({ title: s.publiee ? "Enquête cachée" : "Enquête publiée" });
      charger();
    } catch (e) {
      toast({ title: "Erreur", description: e instanceof Error ? e.message : "Modification impossible", variant: "destructive" });
    }
  };

  const saison = saisons?.find((s) => s.id === ouverte);
  const bilan = useMemo(() => {
    if (!donnees) return null;
    return {
      resume: resume(donnees.joueurs, donnees.resultats, donnees.accusations),
      enigmes: statsEnigmes(donnees.joueurs, donnees.enigmes, donnees.resultats),
      tete: enTete(donnees.joueurs, donnees.resultats, donnees.accusations),
    };
  }, [donnees]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Les saisons de MaxiEnquête de cette classe : leur état, le nombre de joueurs et les énigmes qui font le plus de dégâts. Les récits et les réponses ne s'affichent pas ici.
      </p>
      {!saisons && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-label="Chargement" />}
      {saisons?.length === 0 && <p className="text-sm text-muted-foreground">Aucune enquête pour cette classe.</p>}

      <ul className="space-y-2">
        {saisons?.map((s) => {
          const [libelle, teinte] = STATUT[statutSaison(s)];
          return (
            <li key={s.id} className="rounded-xl border-2 border-border bg-card p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{s.titre}</p>
                  <p className="text-sm text-muted-foreground">Du {date(s.debut)} au {date(s.fin)}</p>
                  <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${teinte}`}>{libelle}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setOuverte(ouverte === s.id ? null : s.id)}>{ouverte === s.id ? "Fermer le bilan" : "Voir le bilan"}</Button>
                  {s.code_apercu && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={`/enquete/${encodeURIComponent(s.code)}?apercu=${encodeURIComponent(s.code_apercu)}`} target="_blank" rel="noopener noreferrer" className="gap-1">
                        <ExternalLink className="h-4 w-4" aria-hidden="true" /> Aperçu
                      </a>
                    </Button>
                  )}
                  <Button variant={s.publiee ? "outline" : "default"} size="sm" onClick={() => bascule(s)} className="gap-1">
                    {s.publiee ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                    {s.publiee ? "Cacher" : "Publier"}
                  </Button>
                </div>
              </div>

              {ouverte === s.id && saison && (
                <div className="mt-3 space-y-4 border-t pt-3">
                  {!bilan && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-label="Chargement" />}
                  {bilan && (
                    <>
                      <dl className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
                        {[
                          ["Joueurs", bilan.resume.joueurs],
                          ["Ont joué", bilan.resume.actifs],
                          ["Accusations", bilan.resume.accusations],
                          ["Accusations justes", bilan.resume.accusationsJustes],
                        ].map(([nom, valeur]) => (
                          <div key={nom} className="rounded-lg bg-muted p-2">
                            <dd className="text-2xl font-bold">{valeur}</dd>
                            <dt className="text-xs text-muted-foreground">{nom}</dt>
                          </div>
                        ))}
                      </dl>
                      {bilan.resume.joueursTest > 0 && <p className="text-xs text-muted-foreground">{bilan.resume.joueursTest} joueur(s) de test non comptés.</p>}

                      <div>
                        <h4 className="mb-1 text-sm font-semibold">Les énigmes (les plus difficiles en rouge)</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="text-xs text-muted-foreground">
                              <tr><th className="py-1 pr-2">Énigme</th><th className="pr-2">Joueurs</th><th className="pr-2">Réussite</th><th className="pr-2">Essais moy.</th><th>Solution vue</th></tr>
                            </thead>
                            <tbody>
                              {bilan.enigmes.map((e) => (
                                <tr key={e.id} className="border-t">
                                  <td className="py-1 pr-2 font-mono text-xs">{e.code}</td>
                                  <td className="pr-2">{e.joueurs}</td>
                                  <td className={`pr-2 font-semibold ${e.joueurs >= 3 && e.reussite < 0.4 ? "text-red-600" : ""}`}>{e.joueurs ? pourcent(e.reussite) : "–"}</td>
                                  <td className="pr-2">{e.joueurs ? un(e.essaisMoyens) : "–"}</td>
                                  <td>{e.revelees}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div>
                        <h4 className="mb-1 text-sm font-semibold">En tête</h4>
                        {bilan.tete.length === 0 && <p className="text-sm text-muted-foreground">Personne n'a encore joué.</p>}
                        <ol className="list-decimal space-y-0.5 pl-5 text-sm">
                          {bilan.tete.map((l) => (
                            <li key={l.pseudo}>{l.pseudo} : {l.points} points, {l.enigmes} énigme{l.enigmes > 1 ? "s" : ""}</li>
                          ))}
                        </ol>
                      </div>
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
