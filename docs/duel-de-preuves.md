# Duel de preuves (page à part, non listée)

Page statique à deux joueurs, chacun sur son appareil : `public/jeux/duel-de-preuves/index.html`, servie à
`/jeux/duel-de-preuves/`. Elle n'est liée depuis aucun menu du site et porte `noindex`.

- **Jeux** : duel de preuves (10 preuves sur les vecteurs, les deux joueurs corrigent la même copie sans voir la réponse de l'autre, puis dévoilement) et duel de mémoire.
- **En ligne** : canal Supabase Realtime en diffusion seule (`duel-preuves-<CODE>`), sans table ni donnée enregistrée. Un joueur crée une partie (code à 4 lettres), l'autre la rejoint.
- **Source** : le contenu (preuves, figures, cartes) vient du dossier Jarvis `livrables/applications/duel-de-preuves/` (script `build.py`). Pour le modifier, refaire le build là-bas et recopier `dist/duel-en-ligne.html` ici.
