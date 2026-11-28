# BODY OS V3 · Recette Today

## Audit

- `src/main.tsx` monte l’application React dans `V9App`. Today lit le journal, le planning, les modèles de séance, les repas et les réglages via les modules `src/v9`.
- La version de départ utilisait un anneau fixe, des repères hebdomadaires sans dates, une légende de macros sans progression et une vignette de séance susceptible de dépendre de YouTube. Elle donnait aux totaux du programme l’apparence de calories consommées.
- Les mesures, l’historique et le planning sont stockés dans `localStorage`. Les photos de progression utilisent IndexedDB. Today conserve les clés, migrations et actions existantes.
- Vite et Workbox gèrent la PWA. Les polices chargées sur Google Fonts constituaient une dépendance réseau au démarrage. Les tests existants utilisent Playwright avec un profil mobile Chromium.

## Choix d’implémentation

Les cinq couleurs de référence sont centralisées dans `src/design/tokens.css`. Les variables de surface, bordure et mouvement sont partagées par les cartes. Les primitives React pour calories, macros, métriques et logo sont dans `src/design/Performance.tsx`. Les primitives chargent leurs styles via `src/design/performance.css`. La disposition de Today est dans `src/design/today.css`.

Le sommet et l’illustration Adaptive sont des SVG originaux locaux. Inter et Sora sont embarquées en WOFF2 avec leurs licences OFL. Le service worker précache les polices avec les ressources de l’application. L’anneau et les barres affichent le ratio entre le programme enregistré et les cibles. L’affichage sature à 100 % et conserve la valeur textuelle en cas de dépassement. Le libellé « Nutrition planifiée » couvre aussi le programme initial livré avec l’application.

La date courante est distinguée dans le calendrier. Une coche indique qu’une activité a été enregistrée ce jour-là. Les mesures absentes restent représentées par un tiret. Les boutons de Today réutilisent les parcours existants, y compris les réglages du planning et la fiche cardio. Les retours d’appui durent 90 ms et la préférence de mouvement réduit est prise en compte. L’habillage de la navigation est limité à Today.

## Comparaison avant/après

Les captures Playwright ont été prises dans Chromium avec émulation mobile, un profil de stockage vierge et la date figée au 26 novembre 2026. L’avant provient du commit `e60f44c`. La seconde image fournie montre le même état visuel dans Safari, avec le samedi actif et les éléments système de l’iPhone.

| Format CSS | Avant | Après |
| --- | --- | --- |
| 390 × 844 | [Capture](avant-390x844.png) | [Capture](apres-390x844.png) |
| 393 × 852 | [Capture](avant-393x852.png) | [Capture](apres-393x852.png) |
| 430 × 932 | [Capture](avant-430x932.png) | [Capture](apres-430x932.png) |

## Comparaison avec la maquette officielle

La comparaison porte sur le premier téléphone de la planche. Le visuel de référence montre un sommet cyan à droite du titre, des pastilles de semaine sans cadre, une nutrition en deux colonnes sur le fond principal, trois cartes de métriques centrées, une onde lumineuse dans Adaptive et un bouton circulaire de séance. La refonte reprend ces éléments. Après inspection du premier rendu à la maquette, la deuxième passe a retiré le cadre nutrition et remplacé le sommet violet par des reliefs cyan. La dernière passe a fondu le bord supérieur de l’illustration et ajusté les espacements selon la hauteur disponible.

Les écarts visibles comprennent le dessin du relief et du monogramme, les proportions de la navigation selon la hauteur et les libellés plus explicites. Le bouton en haut à droite conserve l’icône de réglages, puisqu’il ouvre le programme. « Nutrition planifiée » explicite la provenance des chiffres. Les mesures et la séance varient avec les données locales. L’horloge, la barre d’accueil et la barre Safari relèvent du système.

## Critères de recette

| Critère | Statut | Preuve |
| --- | --- | --- |
| Audit architecture, données, styles, tests et PWA | PASS | Constats ci-dessus, relevés sur `e60f44c` |
| Design system réutilisable, palette et typographies demandées | PASS | `src/design/` contient les jetons, primitives, illustrations et polices |
| Logo BODY OS, sommet futuriste et calendrier compact | PASS | Les six captures avant/après et les dates réelles dans le calendrier |
| Anneau cyan/violet et barres de macros | PASS | Calculs vérifiés sur données persistées, y compris dépassement et zéro |
| Pas, sommeil, récupération et Adaptive Sèche | PASS | Tests Today sur données absentes/renseignées, objectif calculé et ouverture d’Adaptive |
| Séance programmée, durée et navigation | PASS | Tests d’ouverture de la séance et de navigation Today/Layout |
| Recette visuelle itérative aux trois formats | PASS | Trois passes après réception de la planche et vérification des largeurs |
| Comparaison avec la maquette officielle | PASS | Comparaison visuelle qualitative et écarts documentés ci-dessus |
| Persistance des données | PASS | Tests de stockage versionné et de données préexistantes, lecture après rechargement hors ligne |
| PWA et Today hors ligne | PASS | Manifest autonome, icônes accessibles, service worker actif, rechargement déconnecté avec polices et données |
| Installation sur un iPhone physique | NON TESTÉ | Vérifications réalisées dans Chromium avec un profil mobile |
| Réactivité ≤ 100 ms | PASS | Sur 8 essais sous Chromium mobile, 13 à 15 ms entre le clic réglages et le premier frame après insertion de la fiche |
| Mouvement réduit | PASS | Durée CSS nulle sous `prefers-reduced-motion: reduce` |
| Build | PASS | `npm run build`, 76 ressources précachées |
| Lint | PASS | `npm run lint`, 0 erreur et 26 avertissements existants |
| Tests Today/Layout | PASS | 19 réussites sur la passe ciblée |
| Suite Playwright complète | FAIL | Dernière exécution complète avant les retouches visuelles, 158 réussites et 4 échecs. Parcours multi-écrans réussi à la relance. Minuteur réussi 3/3 à la relance, et +30 000 ms confirmés sur l’échéance stockée. Deux assertions RIR échouent aussi sur `e60f44c`. |
| Technologie, API, production et périmètre | PASS | Pile React/Vite/Workbox existante, aucune nouvelle API, édition de Today, PR en brouillon et aucun déploiement ni fusion |
| Validation humaine de Today | NON TESTÉ | En attente de revue |

Le temps mesuré couvre l’ouverture du panneau de réglages dans un navigateur émulé. La latence des autres parcours et les métriques sur appareil physique restent à mesurer. Les vidéos distantes des parcours existants nécessitent une connexion.

## Exécuter la recette

```sh
npm ci
npm run build
npm run lint
npm run test:e2e
```

Pour utiliser un Chromium système, définir `PLAYWRIGHT_CHROMIUM_EXECUTABLE` avec son chemin. Le rapport de comparaison et les captures sont dans `docs/today-v3/`. Le diff du travail part du commit `e60f44c`.
