# Duel de preuves et duel de mémoire (à deux, en ligne)

Page statique à deux joueurs, chacun sur son appareil : `public/jeux/duel-de-preuves/index.html`, servie à
`/jeux/duel-de-preuves/` (`noindex`). Elle est proposée dans **Espace Game**, section « Duel à deux », pour les classes
qui ont des preuves dans la banque (aujourd'hui : seconde).

- **Jeux** : duel de preuves (10 preuves tirées au hasard dans la banque ; les deux joueurs cherchent la ligne fausse sans voir la réponse de l'autre, puis dévoilement et correction) et duel de mémoire (deux manches).
- **En ligne** : canal Supabase Realtime en diffusion seule (`duel-preuves-<CODE>`). Un joueur crée une partie (code à 4 lettres), l'autre la rejoint. Seul celui qui a créé la partie passe à la preuve suivante.
- **Banque** (migration `20261223120000_duel_preuves.sql`) : tables `duel_preuves` et `duel_paires`, lisibles par les administrateurs seulement. La page passe par des fonctions serveur :
  - `duel_tirer_preuves(classe, n)` : tirage de l'hôte, sans la ligne fausse ni les remarques ;
  - `duel_preuves_par_ids(ids)` : mêmes preuves pour le second joueur ;
  - `duel_corriger(id)` : la correction, demandée une fois les deux réponses données ;
  - `duel_paires_manche(classe, manche)` : cartes du memory ;
  - `duel_classes_disponibles()` : classes qui ont des preuves (sert à Espace Game).
- **Contenu** : comme la banque du quiz, les preuves ne sont pas dans ce dépôt public. Elles sont importées à part (Jarvis : `livrables/applications/duel-de-preuves/`, `exporter-donnees.js`, puis `npx supabase db query --remote --file donnees/duel-donnees.sql --yes`). Avec le même code stable (`seconde-vecteurs-01`...), un réimport met à jour sans doublon.
- **Limite connue** : la correction n'est plus dans le code de la page, mais un élève qui appellerait la fonction `duel_corriger` à la main avant de répondre la verrait. Il faudrait, pour l'empêcher, un arbitrage côté serveur comme dans le quiz en direct.
- **Ajouter des preuves** : une ligne par preuve dans `duel_preuves` (classe, thème, énoncé, figure SVG, lignes `[{t, r}]`, numéro de la ligne fausse ou NULL). Pas encore d'écran d'administration : import SQL.
