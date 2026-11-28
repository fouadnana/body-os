# BODY OS V3 · Recette Today

## Audit

- `src/main.tsx` monte l’application React dans `V9App`. Today lit le journal, le planning, les modèles de séance, les repas et les réglages via les modules `src/v9`.
- La version de départ utilisait un anneau fixe, des repères hebdomadaires sans dates, une légende de macros sans progression et une vignette de séance susceptible de dépendre de YouTube. Elle donnait aux totaux du programme l’apparence de calories consommées.
- Les mesures, l’historique et le planning sont stockés dans `localStorage`. Les photos de progression utilisent IndexedDB. Today conserve les clés, migrations et actions existantes.
- Vite et Workbox gèrent la PWA. Les polices chargées sur Google Fonts constituaient une dépendance réseau au démarrage. Les tests existants utilisent Playwright avec un profil mobile Chromium.

## Choix d’implémentation

Les cinq couleurs de référence sont centralisées dans `src/design/tokens.css`. Les variables de surface, bordure et mouvement sont partagées par les cartes. Les primitives React pour calories, macros, métriques et logo sont dans `src/design/Performance.tsx`. Les styles de composition sont dans `src/design/today.css`.

Le sommet et l’illustration Adaptive sont des SVG originaux locaux. Inter et Sora sont embarquées en WOFF2 avec leurs licences OFL. Le service worker précache les polices avec les ressources de l’application. L’anneau et les barres affichent le ratio entre le programme enregistré et les cibles. L’affichage sature à 100 % et conserve la valeur textuelle en cas de dépassement. Le libellé « Nutrition planifiée » couvre aussi le programme initial livré avec l’application.

La date courante est distinguée dans le calendrier. Les mesures absentes restent représentées par un tiret. Les boutons de Today réutilisent les parcours existants, y compris les réglages du planning et la fiche cardio. Les retours d’appui durent 90 ms et la préférence de mouvement réduit est prise en compte. L’habillage de la navigation est limité à Today.

## Comparaison avant/après

Les captures Playwright ont été prises dans Chromium avec émulation mobile, un profil de stockage vierge et la date figée au 26 novembre 2026 pour rendre le calendrier comparable.

| Format CSS | Avant | Après | Espace entre séance et navigation, avant → après |
| --- | --- | --- | --- |
| 390 × 844 | [Capture](avant-390x844.png) | [Capture](apres-390x844.png) | 254 → 36 px |
| 393 × 852 | [Capture](avant-393x852.png) | [Capture](apres-393x852.png) | 262 → 39 px |
| 430 × 932 | [Capture](avant-430x932.png) | [Capture](apres-430x932.png) | 342 → 70 px |

La première passe laissait 81 px entre la séance et la navigation à 390 × 844. La seconde agrandit le sommet, augmente l’espacement vertical et la hauteur des cartes, puis relève la taille des icônes de navigation. Les trois formats ont été recapturés et inspectés. Aucun débordement horizontal et aucun recouvrement de la séance par la navigation sur ces vues.

La maquette officielle et l’image du rendu actuel mentionnées dans la demande étaient absentes de la session. L’avant provient de la branche au commit `e60f44c`. La palette, les éléments demandés et leur ordre ont servi de référence pour la réalisation. La fidélité des illustrations, de la géométrie et des proportions à la maquette reste à valider.
