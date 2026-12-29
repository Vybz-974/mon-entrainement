# Audit fonctionnel et sportif – Mon Entraînement V4

## Périmètre

Audit du générateur de programmes, du catalogue général, des quatre programmes de base (salle, SmartWorkout, poids du corps et hybride), des changements de matériel, des prescriptions et des routines indépendantes inspirées de Charles Glass. Les anciens programmes enregistrés, les séances commencées, les performances, les historiques et les associations d’illustrations n’ont pas été réécrits.

Le contrôle s'applique à des adultes en bonne santé, dans une logique de proposition personnalisable. Il ne valide ni une technique exécutée, ni la récupération individuelle, ni une charge maximale. Des limites de volume et des seuils prudents dans le moteur sont des choix de conception, pas des seuils biologiques démontrés.

## Défauts constatés et corrections

| Défaut | Correction |
|---|---|
| Le choix par groupe musculaire pouvait répéter des mouvements proches, mettre des bras en priorité avant les exercices principaux et manquer une composante du corps. | Rôles explicites : poussée pectoraux, tirages horizontal/vertical véritables, poussée épaules, élévations latérales/arrière des épaules, dominante genoux, charnière de hanches, flexion de genoux, extension de hanches, mollets, tronc, bras. Les exercices principaux précèdent les isolations ; les séances courtes de Full Body alternent la priorité. |
| Le Bro Split ajoutait du travail direct de bras sur les jours pectoraux/dos/épaules, puis réintégrait des épaules le jour bras. | Jour bras distinct du regroupement bras-épaules de l'Arnold Split ; sollicitations indirectes toujours prises en compte. Les séances spécialisées peuvent être nettement plus courtes : avis explicite et proposition de structure alternative. |
| Aucun exercice direct de mollets dans la bibliothèque ; pas de tronc en SmartWorkout et parfois absence de gainage dans certains programmes. | Mollets en salle, élastiques et poids du corps ; Pallof press avec élastiques, utilisation du gainage existant ; avertissement si une couverture reste incomplète. |
| Avec peu de temps, le Full Body tendait à sacrifier toujours les mêmes groupes. | Rotation des premières priorités et dose de départ adaptée aux micro-séances de 15–25 min. Une séance courte n'est pas présentée comme complète si elle ne l'est pas. |
| Confusion entre tirage véritable et accessoire (face pull, pull-over), ou entre développé et écarté ; remplacement pouvant créer des doublons ou réintroduire des exclusions. | Correspondance par rôle de mouvement, type de matériel, unité, niveau lorsque connu, exclusions et exercices déjà réservés. Les substitutions impossibles sont annoncées. |
| Prescriptions génériques qui reprenaient d'anciennes charges personnelles, ou une traction non évaluée pour les nouveaux profils. | Aucune charge libre imposée dans le programme initial d'un nouvel utilisateur. Tirage vertical à la poulie comme base salle ; anciennes données V1/V2/V3 conservées. |
| Force chez le débutant : plage très basse de répétitions en salle, progression avancée parfois présentée trop tôt. | Variantes maîtrisables, RIR cible 3, plage de départ 6–10 répétitions pour la force débutante, sans échec imposé ni charge inventée ; tirage assisté possible avec matériel réellement adapté. |
| Des routines spécialisées pouvaient être prises pour des programmes universels. | Les 6 séances ciblées et les 3 cycles indépendants restent isolés ; la couverture des mollets et du tronc n'y est pas dédiée et est désormais explicitée. Rien n'est ajouté sous une attribution non vérifiée à Charles Glass. |

9 nouveaux mouvements avec consignes propres, à ajouter aux 5 fiches textuelles déjà existantes. Les 63 illustrations originales restent disponibles ; les nouvelles fiches sont identifiées sans fausse illustration. Les guides de plusieurs mouvements principaux ont été précisés. Les charges, tempos, séries et positions historiques ne sont pas modifiés.

## Contrôles de reproductibilité

- `npm test` : suite de régression incluant les tests de cohérence sportive par rôle, les exclusions, les changements d'environnement, les données historiques et les routines spécialisées.
- `node tools/audit-programs.mjs --quick` : matrice de durées 15/60 min sur toutes les structures compatibles, 1/3/5/7 séances, objectifs force/hypertrophie/remise en forme, trois niveaux, quatre environnements + dix profils de matériel limité.
- `node tools/audit-programs.mjs` : matrice complète de 45 240 combinaisons standard (15/30/60/90/120 min, six objectifs, fréquences 1 à 7, trois niveaux, longueurs de cycle compatibles, quatre environnements) + 2 160 cas matériel.
- Un refus indiquant qu'aucun vrai tirage/exercice compatible n'existe est un résultat valide de prévention, mais pas un programme généré. Les cas de couverture partielle sont conservés avec un avertissement visible. Les programmes courts, de remise en forme, débutants, rotations longues ou très fréquentes peuvent rester significativement sous la durée maximale.

### Résultats observés pendant la correction

| Indicateur (45 240 configurations standard) | Version initiale | Après refonte des rôles et du catalogue |
|---|---:|---:|
| Programmes générés | 43 980 | 43 380 |
| Refus explicites | 1 260 | 1 860 |
| Dépassements de durée | 0 | 0 |
| Doublons d'identifiant au sein d'une séance | 0 | 0 |
| Programmes sans exercice direct de mollets | 43 980 | 11 448 |
| Programmes sans exercice de tronc | 11 730 | 9 590 |
| Programmes sans véritable tirage | 10 050 | 9 450 |

Les absences ne sont pas toutes des anomalies : par exemple, une session de 15 min peut ne permettre que quelques mouvements, ou un environnement sans résistance de tirage ne peut pas produire un vrai travail du dos. Le contrôle final ajoute la vérification des avertissements, du matériel, des exclusions et des limites de volume annoncées. Matrice rapide : 7 320 configurations, 6 564 programmes, 756 refus explicites, 21 930 séances, aucune des erreurs contrôlées.

### Exemples 60 min : salle / intermédiaire / hypertrophie

| Structure | Fréquence | Estimations représentatives |
|---|---:|---|
| Full Body | 3 | 52 / 52 / 52 min |
| Upper / Lower (cycle 2) | 3 | 52 / 52 min |
| Push Pull Legs | 3 | 51 / 51 / 52 min |
| PPL + Upper Lower | 5 | 39 / 36 / 44 / 42 / 45 min |
| Arnold Split | 3 | 53 / 50 / 52 min |
| Bro Split | 5 | 24 / 35 / 44 / 24 / 37 min |
| Powerbuilding (cycle 3) | 3 | 55 / 51 / 51 min |
| Libre (assistant) | 3 | 52 / 52 / 52 min |

Le mode libre généré part sur une base Full Body, ensuite personnalisable. Sur les formats très spécialisés, on préfère une indication de sous-utilisation à un ajout artificiel de séries redondantes. Les estimations incluent un échauffement global, le travail, le repos entre séries et les transitions ; ni l'attente de machines, ni la mobilité facultative, ni les blocs techniques optionnels ne sont inclus.

## Références générales

- ACSM, Currier et al. (2026), *Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults: An Overview of Reviews*, DOI 10.1249/MSS.0000000000003897 — https://pubmed.ncbi.nlm.nih.gov/41843416/ : progression, spécificité, exercices prioritaires en début de séance, volume, effort et fréquence. L'entraînement de tous les groupes majeurs au moins deux fois par semaine est un repère général ; les rotations avec une fréquence plus basse sont signalées, pas interdites.
- Documentation scientifique déjà présente : `docs/rules-science.md`, `docs/science-sources.json` et `src/science.mjs` pour les sources et leurs limites.

Les choix de mouvements et de prescriptions ont été vérifiés par rapport à ces principes et aux contraintes du moteur. Il ne s'agit pas d'une certification médicale ou de biomécanique individualisée. Les nouvelles fiches visuelles doivent encore être illustrées spécifiquement, et l'utilisation en situation réelle reste nécessaire pour affiner les estimations de durée.
