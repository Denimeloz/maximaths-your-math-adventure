# Application iPhone (App Store)

Branche `claude/application-ios`. L'application est construite avec Capacitor : le site compilé (`dist`) est embarqué dans un projet iOS (`ios/`), avec le même code React et le même Supabase. Identifiant : `com.maximaths.app`.

Les documents et les comptes restent en ligne : ils sont à jour sans nouvelle version. Une modification des écrans demande en revanche une nouvelle version soumise à Apple.

## Ce qui est fait

- Projet iOS généré, icône et écran de démarrage provisoires à partir de l'icône de 512 px
- `src/lib/natif.ts` : détection de l'application, ouverture des liens et des documents dans le navigateur intégré d'iOS
- Documents (PDF, Word, PowerPoint, Excel, images) : lecteur d'iOS au lieu d'un cadre dans la page
- Hors connexion : chaque document ouvert reste sur le téléphone et se rouvre sans réseau, page `/mes-documents`, bandeau quand il n'y a pas de réseau (`src/lib/documentsHorsLigne.ts`)
- `codemagic.yaml` : compilation sans Mac, une vérification sans compte Apple et un envoi sur TestFlight
- Masqués dans l'application : installation, notifications web, connexion Google (Apple exigerait une autre option de connexion)
- Les liens d'inscription et les QR codes pointent toujours vers `maximaths.com`
- Suppression de son compte depuis Mon profil, sur le site et dans l'application (fonction `supprimer-mon-compte`)
- Notifications de l'application (10/12/2026) : le bouton « Notifications » demande l'accord d'iOS et enregistre le jeton de l'iPhone (`src/lib/pushNatif.ts`, table `push_appareils_natifs`). Toucher une notification ouvre la page annoncée. `send-push-notifications` envoie la même annonce aux navigateurs et aux iPhone (APNs)
- iPhone seulement (pas d'iPad : pas de captures iPad à fournir), langue française, `App.entitlements` pour les notifications

## Avant de fusionner sur `main`

La section « Supprimer mon compte » apparaît sur le site dès la fusion. Il faut donc, avec l'accord de Narcisse (production) :

1. Appliquer la migration `20261210120000_notifications_natives.sql` (ajout d'une table et de deux fonctions, rien de modifié)
2. Déployer les deux fonctions :

```
npx.cmd supabase functions deploy supprimer-mon-compte --no-verify-jwt
npx.cmd supabase functions deploy send-push-notifications --no-verify-jwt
```

3. Tester avec un compte de test : suppression, retour à l'accueil, reconnexion refusée ; envoyer une notification de test depuis l'administration (les navigateurs doivent toujours la recevoir)

Sans les clés APNs, `send-push-notifications` se comporte exactement comme avant : elle n'envoie qu'aux navigateurs.

## Ce qui reste avant de soumettre à Apple

1. Compilation : créer un compte sur codemagic.io, y relier le dépôt, lancer « iPhone, vérification sans compte Apple » et corriger ce qui bloque
2. Compte Apple Developer : 99 $ par an, à payer une fois la vérification réussie
3. Notifications natives : le code est prêt. Reste à créer la clé APNs (Apple Developer, Certificates, Identifiers & Profiles, Keys, cocher « Apple Push Notifications service »), à activer « Push Notifications » sur l'identifiant `com.maximaths.app`, puis à mettre dans les secrets Supabase `APNS_KEY_ID`, `APNS_TEAM_ID` et `APNS_PRIVATE_KEY` (contenu du fichier .p8). `APNS_SANDBOX=true` seulement pour une application installée depuis Xcode
4. Icône de 1024 px nette, sans transparence
5. Clé App Store Connect dans Codemagic, puis « iPhone, envoi sur TestFlight »
6. Essais sur un vrai iPhone avec TestFlight
7. App Store Connect : fiche, captures d'iPhone, confidentialité, compte de démonstration pour l'examinateur

## Mettre à jour le projet iOS

```
npm run build
npx cap sync ios
```

Les dépendances s'installent avec npm (`package-lock.json` seulement, y compris sur Cloudflare). Ne pas recréer `bun.lock` : un second verrou oublié a bloqué la mise en ligne du 11 au 13/12/2026.

## À vérifier sur un vrai iPhone

Rien n'a encore été compilé ni lancé sur iOS, et `codemagic.yaml` n'a jamais tourné. À contrôler : connexion et session gardée, ouverture d'un PDF, d'un Word et d'un PowerPoint, réouverture en mode avion, lancement en mode avion, nom affiché dans « Mes documents », vidéos, automatismes Canva, liens WhatsApp et e-mail, inscription par QR code, notifications (accord, réception application fermée et ouverte, toucher qui ouvre « Nouveautés », bouton qui coupe).
