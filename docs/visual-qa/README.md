# Visual QA — Today (V3 Performance Intelligence)

Branche : `feature/body-os-v3-ui-redesign`. Écran traité : **Today** uniquement, conformément à la consigne de ne pas démarrer les autres écrans avant validation explicite.

## Captures

- `before/` : rendu avant cet incrément (état déjà présent sur `main`), 3 viewports.
- `after/` : rendu après cet incrément, mêmes 3 viewports.
- Moteur : Chromium (Playwright). **WebKit/Safari non disponible dans cet environnement** — seul Chromium est pré-installé dans ce sandbox ; `playwright install` n'a pas été exécuté pour ne pas installer une version non prévue par l'environnement. À vérifier manuellement sur un vrai Safari/iPhone.

## Audit initial (résumé)

- Architecture : React 19 + TypeScript, PWA Vite, aucune dépendance de design system externe — tout le visuel vit dans `src/v9.css` (un seul fichier, ~270 Ko, mélange de règles courantes et de blocs `!important` hérités d'anciennes passes de "pixel-lock").
- L'écran Today contenait déjà la bonne structure fonctionnelle (salutation, semaine, anneau calories/macros, stats, carte plan, prochaine séance) mais avec un traitement visuel plat : cartes à bordure uniforme, aucun dégradé, aucune icône dédiée (glyphes Unicode), aucun halo lumineux, aucune illustration de fond — d'où l'écart avec la direction artistique attendue (profondeur, dégradés cyan/violet, ambiance premium).
- Palette déjà correcte en valeurs : `--cyan:#00e5c7`, `--accent2:#7c3aed` (confirmés identiques à la maquette), polices Sora/Inter déjà en place.
- Aucune illustration "montagne" n'existait dans le dépôt ; créée en SVG original (voir ci-dessous).

## Modifications apportées

Fichiers modifiés :
- `src/v9/screens/Today.tsx` — structure enrichie (anneau en SVG dégradé, barres de macros, cartes d'activité avec icônes, carte Plan avec illustration vague, bouton de lancement lumineux).
- `src/v9/components/Shared.tsx` — ajout de 4 icônes au jeu partagé : `footsteps`, `moon`, `heartPulse`, `flame`.
- `src/v9.css` — nouveau bloc de styles (semaine à indicateurs circulaires avec halo, anneau à dégradé SVG, barres de progression par macro, cartes d'activité avec dégradé de fond, carte Plan avec illustration SVG masquée en fondu, bouton de lecture avec halo). Suppression des règles mortes en conflit (`.v104PlanCard`, `.v104StatsRow` redéfinis, qui entraient en collision de cascade avec les nouvelles classes).
- `public/body-os-mountain.svg` — **nouvelle ressource locale originale** : illustration de crêtes stylisées en line-art dégradé cyan/violet, utilisée en fondu (`mask-image`) derrière l'en-tête, sans jamais utiliser la maquette elle-même comme image de fond.
- `tests/e2e/today.spec.ts` — sélecteurs mis à jour pour les classes renommées (`.v108Week`, `.v108Ring`, `.v108StatsRow`).

Aucune donnée fictive n'a été introduite : tous les indicateurs vides (Pas/Sommeil/Récup, jours de la semaine sans séance) restent des états honnêtes ("—", cercle vide) tant qu'aucune donnée réelle n'existe, conformément au principe du projet.

## Critères de validation

| Critère | Statut | Preuve |
|---|---|---|
| Fidélité de composition (salutation, semaine, anneau+macros, stats, plan, prochaine séance) | PASS | `after/*.png` |
| Palette couleurs/dégradés (cyan #00E5C7 → violet #7C3AED) | PASS | anneau et carte Plan utilisent un `linearGradient` SVG avec ces valeurs exactes |
| Typographie (Sora titres / Inter interface) | PASS | déjà en place, vérifié inchangé |
| Illustrations | PASS (ressource locale créée) | `public/body-os-mountain.svg`, non généré depuis la maquette |
| Icônes cohérentes | PASS | remplace les anciens glyphes par le jeu SVG partagé |
| Compacité / absence de cadres génériques | PASS | cartes semaine/anneau rendues sans bordure, cartes stats avec dégradé au lieu d'un fond plat bordé |
| Fluidité des interactions | PARTIEL | transitions CSS sur barres de progression et anneau ; pas de mesure chiffrée de latence (voir Limitations) |
| Absence de débordement horizontal (390/393/430) | PASS | captures `after/` aux 3 largeurs, aucun scroll horizontal observé |
| `prefers-reduced-motion` respecté | PASS | l'animation de pouls du jour courant est désactivée via `@media (prefers-reduced-motion: reduce)` |
| Préservation des données/fonctions existantes | PASS | 162/162 tests Playwright verts, aucune régression |
| Build | PASS | `npm run build` propre |
| Lint | PASS | 0 erreur, 26 warnings préexistants inchangés |
| Rendu Safari/WebKit | NON TESTÉ | WebKit absent de ce sandbox (voir ci-dessus) |
| Réactivité ≤ 100 ms mesurée | NON TESTÉ | pas d'outillage de mesure de latence d'interaction mis en place dans ce round ; les interactions (clic, toggle) n'ont pas de traitement asynchrone bloquant côté code |

## Limitations rencontrées

- Pas de test Safari/WebKit réel dans ce round (environnement sans WebKit préinstallé).
- Pas de mesure chiffrée de la latence d'interaction (outillage de perf non mis en place) — seule une revue de code (aucun traitement bloquant synchrone lourd sur les handlers de clic) donne une assurance qualitative.
- Les vignettes `img` externes (YouTube) peuvent apparaître vides dans un environnement sans accès réseau sortant (confirmé : elles se chargent normalement avec un accès réseau réel, repli local `onError` déjà en place).

## Incrément 2 — Séance / Fiche exercice

Captures dans `before/workout/` et `after/workout/` (Chromium, iPhone 13 — même limitation WebKit que ci-dessus) : liste des exercices de la séance, détail d'un exercice, overlay de repos.

Constat : la structure (tableau de séries, vignette compacte, prescription) était déjà posée lors d'un round précédent au cadrage formel de cette mission ; sous l'angle plus strict de cette mission (dégradés, halos, cohérence iconographique), il manquait la richesse visuelle déjà appliquée à Today.

Modifications (`src/v9/screens/Workout.tsx`, `src/v9.css`) :
- Vignette de l'exercice : bordure en dégradé cyan→violet avec halo (au lieu d'une bordure plate).
- Pastille du groupe musculaire ("Jambes", "Pectoraux"…) en dégradé cyan→violet sous le titre, absente auparavant.
- Cartes ZONE REPS / RIR CIBLE / REPOS : icône dédiée ajoutée sur chacune (chart / flame / moon du jeu d'icônes partagé).
- Séries déjà validées : remplace le numéro texte par une pastille dégradée avec icône ✓ (cohérent avec le style "jour fait" de Today).

Non touché dans ce round : l'écran liste "Séance" (bordures plates, glyphe rond vide) et l'overlay Repos (déjà correct visuellement, risque élevé de régression sur `workout-rest-timer.spec.ts` si restructuré en widget inline comme la maquette — gain marginal jugé insuffisant face au risque).

| Critère | Statut | Preuve |
|---|---|---|
| Dégradés/halos cohérents avec Today | PASS | `after/workout/exercice-detail.png` |
| Icônes cohérentes | PASS | mêmes icônes SVG partagées que Today |
| Préservation données/fonctions | PASS | 162/162 tests verts |
| Build/lint | PASS | build propre, 0 erreur lint |
| Écran liste "Séance" retravaillé visuellement | NON FAIT | hors scope de cet incrément, signalé ci-dessus |
| Minuteur de repos en widget inline (comme la maquette) | NON FAIT | risque de régression jugé trop élevé pour le gain ; voir ci-dessus |
