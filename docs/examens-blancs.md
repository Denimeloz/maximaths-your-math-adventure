# Examens blancs

Rubrique des classes d'examen (**toutes les Premières** : spé maths, tronc commun, STMG, et **Terminale**), comme la Prépa DNB l'est pour la 3ème : la liste des examens blancs, chacun avec son sujet et son corrigé en PDF. Seules les années 2026-2027 et suivantes y ont accès.

## Ce que l'administrateur voit

- **Administration › 2026-2027 › Première spé maths (ou Terminale) › Examens blancs**.
- Un formulaire : titre, session (par exemple « Décembre 2026 »), description (durée, consignes, calculatrice), sujet PDF, corrigé PDF (20 Mo au maximum chacun), liens externes.
- Les cartes se réordonnent par glisser-déposer. Un nouvel examen est créé **masqué** ; l'œil le publie.
- À la publication, une notification push part comme pour les autres contenus (étiquette « Examen blanc »).

## Ce que les élèves voient

- Page publique `/niveau/premiere_spe/examens-blancs` (ou `terminale`) : une carte par examen avec les liens « Sujet » et « Corrigé ».

## Technique

- Table `public.examens_blancs` (migration `20261218180000_examens_blancs.sql`), lecture publique des examens publiés, gestion réservée aux administrateurs.
- Fichiers dans le stockage `course-files` (dossiers `examens-blancs/sujets/` et `examens-blancs/corriges/`).
- Composant d'administration : `src/components/admin/ExamensBlancsManager.tsx` ; page publique : `src/pages/LevelContent.tsx` ; menu : `src/lib/levelMenus.ts` (`aDesExamensBlancs`).
- Mise en place de la base : `npx supabase db query --remote --file supabase/migrations/20261218180000_examens_blancs.sql --yes`
