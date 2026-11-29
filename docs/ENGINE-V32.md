# Moteur V3.2 — règles effectivement livrées

Ce document décrit le code livré. Les résultats scientifiques et leurs limites sont séparés dans [rules-science.md](rules-science.md) et [science-sources.json](science-sources.json). Les constantes ci-dessous sont des conventions pratiques du produit ; elles ne sont pas des seuils physiologiques universels.

## Programme, cycle, objectif hebdomadaire et lieu

Un programme enregistré possède un identifiant, un nom, de 1 à 7 séances ordonnées, une structure descriptive et un objectif hebdomadaire. Chaque séance possède un identifiant stable et son propre nom. Un cycle peut durer plus d’une semaine : le calendrier est libre. Le programme actif est identifié indépendamment du mode choisi pour la prochaine séance.

Le mode Salle accepte les exercices de salle et le PDC disponible. À domicile, SmartWorkout utilise les élastiques, Poids du corps les variantes PDC, Hybride les deux. L’inventaire est distinct du programme. Les exercices retenus doivent satisfaire leurs prérequis, y compris les corrections matérielles de la V3.1.

Au départ, l’adaptation cherche le même mouvement, au moins un groupe principal commun, la même unité de mesure et du matériel déclaré. La proximité de difficulté, les performances antérieures et les séries récentes influencent le classement. Ce classement ne certifie pas une stimulation identique et ne convertit pas les résistances. Aucun tirage résistant n’est remplacé par Superman. Si aucun remplacement n’est pertinent, le nom du mouvement manquant est affiché et le départ de cette séance est bloqué jusqu’à adaptation.

## Structures proposées par l’assistant

| Structure | Séances dans le cycle proposées | Conditions pratiques |
| --- | --- | --- |
| Full Body | 1, 2, 3 ou 4 | Accessible à tous les niveaux |
| Upper / Lower | 2, 4 ou 6 | Objectif d’au moins 2 séances par semaine |
| Push Pull Legs | 3 ou 6 | Au moins 3 séances par semaine |
| PPL + Upper Lower | 5 | Au moins 5 séances, niveau intermédiaire ou avancé |
| Arnold Split | 3 ou 6 | Au moins 3 séances, niveau intermédiaire ou avancé |
| Bro Split | 5 | Au moins 5 séances, niveau intermédiaire ou avancé |
| Powerbuilding | 3, 4 ou 5 | Au moins 3 séances, niveau intermédiaire ou avancé |
| Programme libre | 1 à 7 | Base entièrement éditable |

Ces filtres organisent une proposition réalisable ; ils ne déclarent pas un split supérieur ou un autre dangereux. L’éditeur manuel reste libre de modifier la répartition. La durée est un budget maximal : l’application ne remplit pas artificiellement chaque minute disponible.

## Sélection et prescriptions initiales

Les exclusions sont toujours retirées du vivier. Une préférence ne force pas un exercice indisponible ou hors du niveau de variante retenu. Les préférences priment ensuite sur la diversification et les choix de départ. En PDC, le niveau détermine les variantes admissibles mais n’impose pas une progression vers l’unilatéral ; les pompes classiques restent une base pour un pratiquant expérimenté. Les dips sur support sont pénalisés par défaut au profit des pompes serrées, sauf préférence explicite.

Les exercices polyarticulaires couvrant déjà un groupe principal évitent un doublon pour ce même groupe dans la séance. Un muscle sans exercice pertinent produit un avertissement ; si une séance entière ne peut pas être constituée, la proposition est refusée avec une explication.

- Base : 2 séries par exercice chez le débutant, 3 ensuite ; à partir de 6 séances hebdomadaires, base ramenée à 2.
- Une priorité peut recevoir une série supplémentaire dans une séance où elle est prévue. Ce bonus n’est pas automatiquement ajouté aux épaules. Les plafonds de départ décrits ci-dessous s’appliquent ensuite.
- Répétitions générales : 8–12 ; isolation : 10–15. Variante PDC avancée : 6–10. Maintien : 20–40 secondes.
- Objectif force, ou premier contenu Powerbuilding : mouvements principaux de salle à 3–6 répétitions ; aucune équivalence en kg imposée aux élastiques ou au PDC. Les mouvements principaux passent avant les isolations dans ces programmes.
- Repos de départ : 180 secondes pour ces mouvements orientés force, 120 secondes en général, 90 secondes sur les isolations et maintiens. Tous restent modifiables.
- RIR cible : 3 chez le débutant, 2 ensuite. Pas de RIR automatique pour les maintiens. Le RIR réellement réalisé reste vide tant qu’il n’a pas été renseigné par l’utilisateur.
- Charge initiale générée : vide en salle ou en élastiques, zéro lest en PDC. Une charge ou un lest explicitement renseigné dans le programme prime ; sinon une performance antérieure du même mouvement peut servir de repère en séance. L’utilisateur garde la possibilité de la modifier.

## Volume, durée et ajustement

Stabilisation du 29 novembre 2026 : les nouveaux programmes placent les mouvements principaux avant les isolations, sans imposer une préfatigue des triceps. La flexion de genou est classée comme isolation ; le leg curl ne reçoit plus la prescription de force des mouvements principaux. Un rowing ou tirage vertical de base passe avant face pull/pull-over, sauf préférence explicite. Une poussée déjà présente pénalise l’ajout automatique d’un développé au-dessus de la tête. Les programmes enregistrés et les instantanés historiques ne sont pas régénérés automatiquement.

Le volume affiché est une estimation de séries principales :

**séries du cycle × objectif hebdomadaire ÷ nombre de séances du cycle**.

Un mouvement unilatéral garde des répétitions par côté et une série correspondant aux deux côtés ; le volume n’est pas doublé. Les séries de contrôle du dos sans résistance sont suivies séparément des tirages. Les séries indirectes ne sont pas additionnées aux séries principales comme une mesure prétendument exacte.

L’assistant réduit les séries au-dessus de plafonds de départ de 8 / 12 / 16 séries principales estimées par groupe et par semaine, selon le niveau, avec une marge de 2 pour une priorité. Il ne descend pas sous une série par exercice. Si un dépassement subsiste, il est signalé. Ces valeurs limitent les propositions automatiques ; l’éditeur manuel peut les dépasser. Ce ne sont ni des volumes optimaux prouvés ni des bornes médicales. Aucun minimum n’est artificiellement atteint quand le temps ou le matériel manque.

Les réductions sont réparties entre journées comparables au lieu de diminuer systématiquement les premières journées à égalité. Les sollicitations secondaires renseignées dans les définitions sont comptées séparément, sans coefficient d’équivalence. Ces métadonnées ne sont pas exhaustives, notamment pour les épaules sur certaines poussées : l’affichage est intitulé « sollicitations secondaires déclarées », jamais total physiologique.

Pour triceps, épaules et biceps, un cumul brut de contrôle supérieur à 14 / 20 / 26 contacts estimés selon le niveau entraîne une réduction des séries d’isolation au-dessus d’une série par exercice. Si cela ne suffit pas, un avertissement reste visible. Ces nombres sont des garde-fous de produit, pas des plafonds biologiques ; le cumul ne transforme pas les séries secondaires en séries principales équivalentes. Une fréquence de 6–7 séances et plus de quatre stimulations estimées d’un même groupe font l’objet d’une explication à tous les niveaux. Aucun espacement réel n’est inventé puisque le calendrier reste libre.

La durée estimée inclut 5 minutes d’échauffement, les répétitions ou maintiens, le tempo renseigné, les deux côtés si nécessaire, les repos entre séries et une minute de transition par exercice. À défaut d’un tempo numérique, une convention de 3 secondes par répétition est utilisée. Les temps d’attente en salle ne sont pas mesurés. Pour tenir le budget, le générateur réduit des séries puis retire des exercices ; les omissions sont signalées. La durée réelle enregistrée reste distincte de cette estimation.

Le leg curl SmartWorkout étant décrit une jambe après l’autre, l’estimation prend ses deux côtés en compte, sans réécrire les définitions des anciennes séances.

## Progression et fatigue

Les règles existantes comparent les séries réellement faites : exercice, type de résistance, montage, tempo, amplitude et RIR renseigné. Le haut de plage doit être atteint sur plusieurs séries comparables avant une suggestion de progression. Une hausse n’est jamais une obligation. Une mesure isolée lourde n’augmente pas toutes les prescriptions.

Les séries récentes peuvent orienter le classement des alternatives ; la fenêtre historique de 36 heures est une convention de classement, sans pourcentage ni diagnostic de récupération. L’application ne mesure pas la fatigue musculaire, la récupération médicale ou l’aptitude à un mouvement. La proximité de l’échec reste une appréciation déclarée ; un repos, une réduction de volume ou une variante plus facile restent des choix modifiables.

## Données et protection des séances

L’ouverture d’une sauvegarde V1, V2 ou V3.1 est sans réécriture. La première écriture conserve sa chaîne brute exacte sous le suffixe `_before_v32`. Les autres copies de sécurité et le contrôle des conflits entre onglets restent actifs. Les données inconnues sont conservées.

Chaque séance commencée garde les prescriptions, les mesures, l’identifiant et la révision de son programme, son nombre de séances et l’identifiant de son jour. Modifier le programme ou en sélectionner un autre ne réécrit pas cet instantané. La prochaine position est suivie par programme. Finir une ancienne séance après un changement de programme avance uniquement son ancien cycle. Une séance libre n’avance pas le cycle planifié.

La duplication crée de nouveaux identifiants de programme et de séances. L’archivage ou la suppression retire le programme de la liste courante, sans supprimer ses contenus ni les historiques : une restauration reste disponible. Pour retirer le programme actuellement sélectionné, il faut d’abord en choisir un autre. La suppression et les retraits dans l’éditeur demandent confirmation. Les modifications de l’inventaire conservent les séries faites et peuvent demander une nouvelle validation des montages pour les séries suivantes.

## Compatibilité et retour à V3.1

Les sauvegardes V1/V2/V3.1 sont acceptées et enrichies de façon additive. Les clés de stockage du site et le manifest PWA restent conservés. L’aperçu V3.2 utilise une clé séparée de la V3.1 et du site réel.

La V3.1 ne connaît pas les nouveaux cycles de 4 à 7 séances. Une sauvegarde V3.2 avec ces structures doit être restaurée dans la V3.2, et non déclarée compatible en lecture avec l’ancien moteur V3.1. Pour revenir au fonctionnement V3.1, conserver séparément l’export V3.2 complet et utiliser la sauvegarde antérieure intacte ; ne pas effacer le suivi actuel pour faire un simple changement de code.
