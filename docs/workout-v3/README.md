# BODY OS V3 · Lisibilité Today et Workout

Today utilise des libellés plus grands et plus contrastés, un titre sans ombre et une navigation fixée sans translation. Workout reprend les couleurs de Today, le rail d’exercices, la vignette vidéo, le sélecteur Séries/Historique et la mise en avant de la série active. Les boutons Précédent et Suivant complètent le balayage sur l’en-tête. Le repos utilise toujours le panneau superposé. Le compteur, la validation de série et les données proviennent des parcours existants.

| Dimensions | Today | Workout |
| --- | --- | --- |
| 390 × 844 | [Capture](today-390.png) | [Capture](workout-390.png) |
| 393 × 852 | [Capture](today-393.png) | [Capture](workout-393.png) |
| 430 × 932 | [Capture](today-430.png) | [Capture](workout-430.png) |

Les captures ont été réalisées avec Playwright dans Chromium mobile, au lundi 23 novembre 2026. Le test interactif a vérifié aux trois tailles l’absence de débordement horizontal sur Today, la largeur du tableau de saisie, le changement d’exercice, la validation et l’ouverture du repos.

Les tests des séries utilisent un template de séance fixe pour stabiliser leurs cibles RIR. Le test du bouton +30 s contrôle l’échéance exacte et l’affichage par rapport à l’horloge plutôt que deux secondes fixes sensibles à la vitesse d’exécution. Les 11 tests ciblant les séries et le repos passent. La suite complète n’a pas été réexécutée pour cette étape.
