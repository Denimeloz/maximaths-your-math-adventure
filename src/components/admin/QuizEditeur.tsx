import { useCallback, useEffect, useRef, useState } from "react";
import { History, Save, X } from "lucide-react";
import Maths from "@/components/quiz/Maths";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { levelLabel } from "@/lib/levels";
import { attenduEnTexte, essayer, FORMULES, insererFormule, separateur, texteEnAttendu, TYPES_CHAMP, verifierContenu, type Champ, type Contenu, type Formule, type TypeChamp } from "@/lib/quiz/edition";
import { enregistrerQuestion, lirePourCorriger } from "@/lib/quiz/questions-admin";
import { masquerQuestion } from "@/lib/quiz/signalements";

/** Un champ en cours de modification : la réponse attendue reste du texte tant qu'on tape. */
interface Saisie {
  type: TypeChamp;
  attendu: string;
  enListe: boolean;
  etiquette: string;
  unite: string;
}

const enSaisie = (c: Champ): Saisie => ({ type: c.type, attendu: attenduEnTexte(c), enListe: Array.isArray(c.attendu), etiquette: c.etiquette ?? "", unite: c.unite ?? "" });

const enChamp = (s: Saisie): Champ => ({
  type: s.type,
  attendu: texteEnAttendu(s.type, s.attendu, s.enListe),
  ...(s.etiquette.trim() ? { etiquette: s.etiquette.trim() } : {}),
  ...(s.unite.trim() ? { unite: s.unite.trim() } : {}),
});

const Texte = ({ id, titre, valeur, onChange, lignes }: { id: string; titre: string; valeur: string; onChange: (v: string) => void; lignes: number }) => {
  const zone = useRef<HTMLTextAreaElement>(null);

  const inserer = (formule: Formule) => {
    const z = zone.current;
    if (!z) return;
    const r = insererFormule(valeur, z.selectionStart, z.selectionEnd, formule);
    onChange(r.texte);
    // après l'affichage du nouveau texte, la partie à remplacer est sélectionnée
    requestAnimationFrame(() => {
      z.focus();
      z.setSelectionRange(r.debut, r.fin);
    });
  };

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold">{titre}</label>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Ajouter une formule : ${titre}`}>
        {FORMULES.map((f) => (
          <Button key={f.id} type="button" variant="outline" size="sm" onClick={() => inserer(f.id)} className="h-9 gap-2 px-3">
            <Maths texte={f.apercu} />
            <span className="text-xs">{f.nom}</span>
          </Button>
        ))}
      </div>
      <Textarea ref={zone} id={id} rows={lignes} value={valeur} onChange={(e) => onChange(e.target.value)} className="font-mono text-sm" />
      {valeur.trim() && (
        <p className="whitespace-pre-wrap rounded-lg bg-muted/60 p-2">
          <span className="mr-2 text-xs uppercase text-muted-foreground">Aperçu</span>
          <Maths texte={valeur} />
        </p>
      )}
    </div>
  );
};

const ChampReponse = ({ numero, saisie, onChange }: { numero: string; saisie: Saisie; onChange: (s: Saisie) => void }) => {
  const [essai, setEssai] = useState("");
  const verdict = essayer(enChamp(saisie), essai);
  const liste = saisie.type === "ensemble" || saisie.type === "parmi" || saisie.type === "texte";
  const id = `champ-${numero || "1"}`;
  return (
    <fieldset className="space-y-2 rounded-xl border border-border p-3">
      <legend className="px-1 text-sm font-semibold">Réponse attendue{numero && ` n° ${numero}`}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span>Réponse</span>
          <Input value={saisie.attendu} onChange={(e) => onChange({ ...saisie, attendu: e.target.value })} className="font-mono" />
          {liste && <span className="block text-xs text-muted-foreground">Plusieurs réponses : sépare-les par « {separateur(saisie.type)} ».</span>}
        </label>
        <label className="space-y-1 text-sm">
          <span>Type de réponse</span>
          <select
            value={saisie.type}
            onChange={(e) => onChange({ ...saisie, type: e.target.value as TypeChamp })}
            className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
          >
            {TYPES_CHAMP.map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span>Texte devant la case (facultatif)</span>
          <Input value={saisie.etiquette} onChange={(e) => onChange({ ...saisie, etiquette: e.target.value })} />
        </label>
        <label className="space-y-1 text-sm">
          <span>Unité (facultatif)</span>
          <Input value={saisie.unite} onChange={(e) => onChange({ ...saisie, unite: e.target.value })} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label htmlFor={`${id}-essai`}>Essayer comme un élève :</label>
        <Input id={`${id}-essai`} value={essai} onChange={(e) => setEssai(e.target.value)} className="h-9 w-40 font-mono" />
        {verdict && (
          <span role="status" className={verdict.juste ? "font-semibold text-emerald-700" : "font-semibold text-destructive"}>
            {verdict.juste ? "Compté juste" : `Compté faux${verdict.message ? ` : ${verdict.message}` : ""}`}
          </span>
        )}
      </div>
    </fieldset>
  );
};

/** Corriger une question du quiz : énoncé, réponses attendues, solution, avec aperçu et vérification. */
const QuizEditeur = ({ questionId, onFermer, onEnregistre }: { questionId: string; onFermer: () => void; onEnregistre?: () => void }) => {
  const [donnees, setDonnees] = useState<Awaited<ReturnType<typeof lirePourCorriger>> | null>(null);
  const [enonce, setEnonce] = useState("");
  const [figure, setFigure] = useState<string | null>(null);
  const [saisies, setSaisies] = useState<Saisie[]>([]);
  const [solution, setSolution] = useState("");
  const [aRetenir, setARetenir] = useState("");
  const [aussiCopies, setAussiCopies] = useState(true);
  const [attente, setAttente] = useState(false);
  const [echec, setEchec] = useState("");
  const [reussite, setReussite] = useState("");

  const remplir = (c: Contenu) => {
    setEnonce(c.enonce);
    setFigure(c.figure);
    setSaisies(c.champs.map(enSaisie));
    setSolution(c.solution);
    setARetenir(c.a_retenir);
  };

  const charger = useCallback(async () => {
    try {
      const lu = await lirePourCorriger(questionId);
      setDonnees(lu);
      remplir(lu.question);
      setEchec("");
    } catch (e) {
      setEchec((e as Error).message);
    }
  }, [questionId]);

  useEffect(() => {
    charger();
  }, [charger]);

  if (!donnees) {
    return echec
      ? <p role="alert" className="text-destructive">Impossible d'ouvrir la question : {echec}</p>
      : <p className="text-muted-foreground">Ouverture de la question...</p>;
  }

  const { question, copies, versions } = donnees;
  const contenu: Contenu = { enonce, figure, champs: saisies.map(enChamp), solution, a_retenir: aRetenir };
  const erreurs = verifierContenu(contenu);

  const agir = async (action: () => Promise<void>, message: string) => {
    setAttente(true);
    setEchec("");
    setReussite("");
    try {
      await action();
      await charger();
      setReussite(message);
      onEnregistre?.();
    } catch (e) {
      setEchec((e as Error).message);
    }
    setAttente(false);
  };

  const ids = [question.id, ...(aussiCopies ? copies.map((c) => c.id) : [])];

  return (
    <div className="space-y-4 rounded-xl border-2 border-primary bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg">Corriger la question</p>
          <p className="text-xs text-muted-foreground">
            {levelLabel(question.level)} · {question.theme} · {question.code}
            {question.hidden && <span className="ml-2 font-semibold text-destructive">Masquée</span>}
            {question.corrigee_le && <span className="ml-2">Corrigée le {new Date(question.corrigee_le).toLocaleDateString("fr-FR")}</span>}
          </p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onFermer} aria-label="Fermer"><X className="h-4 w-4" /></Button>
      </div>

      <p className="text-sm text-muted-foreground">
        Pour une formule, place le curseur dans la case, clique sur un bouton, puis remplace les lettres proposées.
        Vérifie le résultat dans « Aperçu » : les élèves ne voient ni les signes $ ni les codes.
      </p>

      <Texte id="edit-enonce" titre="Énoncé" valeur={enonce} onChange={setEnonce} lignes={3} />
      {figure && (
        <div className="space-y-1">
          <img src={figure} alt="Figure de la question" className="max-h-48 rounded-lg bg-white p-2" />
          <button type="button" onClick={() => setFigure(null)} className="text-sm text-muted-foreground underline">Retirer la figure</button>
        </div>
      )}
      {saisies.map((s, i) => (
        <ChampReponse key={i} numero={saisies.length > 1 ? String(i + 1) : ""} saisie={s} onChange={(n) => setSaisies(saisies.map((x, k) => (k === i ? n : x)))} />
      ))}
      <Texte id="edit-solution" titre="Solution affichée à l'élève" valeur={solution} onChange={setSolution} lignes={2} />
      <Texte id="edit-retenir" titre="À retenir" valeur={aRetenir} onChange={setARetenir} lignes={2} />

      {copies.length > 0 && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={aussiCopies} onChange={(e) => setAussiCopies(e.target.checked)} className="mt-1" />
          <span>
            Corriger aussi la même question dans {copies.map((c) => levelLabel(c.level)).join(" et ")} (recommandé).
          </span>
        </label>
      )}

      {erreurs.length > 0 && (
        <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-destructive">
          {erreurs.map((e) => <li key={e}>{e}</li>)}
        </ul>
      )}
      {echec && <p role="alert" className="text-sm text-destructive">{echec}</p>}
      {reussite && <p role="status" className="text-sm font-semibold text-emerald-700">{reussite}</p>}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={attente || erreurs.length > 0}
          onClick={() => agir(() => enregistrerQuestion(ids, contenu), "C'est enregistré : les élèves voient la version corrigée.")}
          className="gap-2"
        >
          <Save className="h-4 w-4" /> Enregistrer la correction
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={attente}
          onClick={() => agir(async () => { for (const id of ids) await masquerQuestion(id, !question.hidden); }, question.hidden ? "La question est de nouveau posée." : "La question ne sera plus posée.")}
        >
          {question.hidden ? "Réafficher la question" : "Masquer la question"}
        </Button>
      </div>

      {versions.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold"><History className="mr-1 inline h-4 w-4" /> Versions d'avant</summary>
          <ul className="mt-2 space-y-2">
            {versions.map((v) => (
              <li key={v.id} className="rounded-lg border border-border p-2">
                <p className="text-xs text-muted-foreground">Remplacée le {new Date(v.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</p>
                <p><Maths texte={v.enonce} /></p>
                <p><span className="font-semibold">Solution : </span><Maths texte={v.solution} /></p>
                <button type="button" onClick={() => remplir(v)} className="underline">Reprendre cette version (puis enregistrer)</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
};

export default QuizEditeur;
