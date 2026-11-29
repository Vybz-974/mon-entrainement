# V3.2 — Règles de programmation et fondements scientifiques

Les résultats ci-dessous éclairent les recommandations. Les valeurs réellement livrées, les filtres de structures, les plafonds de départ et les calculs sont décrits dans [ENGINE-V32.md](ENGINE-V32.md). Ces conventions de produit ne sont pas des seuils physiologiques démontrés.

Recherche documentaire arrêtée au **28 novembre 2026**. Population de référence : adultes généralement en bonne santé pratiquant la musculation. Cette documentation décrit des points de départ modifiables, sans prédire une réponse individuelle. Elle ne transforme ni les séries réalisées, ni le RIR déclaré, ni le temps écoulé en mesure physiologique de récupération.

## Ce que les références permettent de retenir

| Sujet | Résultat retenu et limites | Référence |
| --- | --- | --- |
| Cadre général | La mise à jour ACSM de 2026 encourage une prescription progressive et individualisée. Des charges plus élevées favorisent la force ; le volume est un levier de l’hypertrophie. Les données de groupe ne définissent pas un programme optimal pour chaque personne. | [R1 — ACSM 2026](https://doi.org/10.1249/MSS.0000000000003897) |
| Volume | La synthèse de 2017 observe une relation moyenne entre volume hebdomadaire et hypertrophie. Cela ne démontre pas une progression illimitée ni un nombre minimal obligatoire pour chaque individu. | [R2 — Schoenfeld et al., 2017](https://pubmed.ncbi.nlm.nih.gov/27433992/) |
| Séries directes et indirectes | La méta-régression publiée en ligne en décembre 2025, dans un numéro de 2026, distingue ces contributions et relève des rendements décroissants. La comptabilisation fractionnaire étudiée est un modèle statistique ; elle n’est pas une mesure exacte de la sollicitation personnelle. | [R3 — Pelland et al., 2026](https://pubmed.ncbi.nlm.nih.gov/41343037/) |
| Fréquence musculaire | À volume égal, la méta-analyse de 2019 ne trouve pas d’avantage hypertrophique significatif ou substantiel à une fréquence plus élevée. Répartir le travail reste utile pour l’organiser et respecter le temps disponible. | [R4 — Schoenfeld et al., 2019](https://pubmed.ncbi.nlm.nih.gov/30558493/) |
| Charges et répétitions | Plusieurs combinaisons de charges, séries et fréquence sont efficaces. La méta-analyse en réseau de 2023 favorise les charges élevées pour la force et les séries multiples pour l’hypertrophie, sans justifier une plage unique de répétitions pour tous. | [R5 — Currier et al., 2023](https://pubmed.ncbi.nlm.nih.gov/37414459/) |
| Proximité de l’échec | La méta-régression de 2024 associe une proximité accrue de l’échec à davantage d’hypertrophie, mais pas de façon comparable aux gains de force. Les RIR ont été estimés à partir des protocoles ; la relation exacte reste incertaine. | [R6 — Robinson et al., 2024](https://pubmed.ncbi.nlm.nih.gov/38970765/) |
| Fatigue et échec | Un essai de huit semaines sur les quadriceps trouve une hypertrophie similaire avec 1–2 RIR et à l’échec, avec davantage de perte de répétitions et de vitesse à l’échec. Ce résultat local ne certifie pas la récupération de tout le corps. | [R7 — Refalo et al., 2024](https://pubmed.ncbi.nlm.nih.gov/38393985/) |
| Repos entre séries | La synthèse de 2024 suggère un petit avantage aux repos supérieurs à 60 secondes, avec une incertitude importante. Elle ne démontre pas qu’une durée exacte soit optimale pour chaque exercice. | [R8 — Singer et al., 2024](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/full) |
| Structure de programme | La comparaison split contre Full Body ne montre pas de différence substantielle de force ou d’hypertrophie lorsque le volume est égal. Ces essais courts ne départagent pas universellement tous les splits portant un nom commercial ou traditionnel. | [R9 — Ramos-Campo et al., 2024](https://doi.org/10.1519/JSC.0000000000004774) |
| Semaines allégées | Un essai de 2024 sur un arrêt complet d’une semaine ne démontre pas un bénéfice hypertrophique automatique. Un arrêt complet et une réduction du volume sont des stratégies différentes ; le moteur ne promet pas une « resensibilisation » mesurée. | [R10 — Coleman et al., 2024](https://pubmed.ncbi.nlm.nih.gov/38274324/) |

Les références et résumés accessibles consultés sont détaillés dans `science-sources.json`. Le texte ACSM 2026 a été consulté dans sa version intégrale reproduite en PDF ; le lien DOI demeure la référence bibliographique. Certaines notices PubMed ont un accès variable : cela est indiqué dans le registre, sans prétendre avoir consulté un texte intégral lorsqu’un résumé seul était disponible.

## Décisions pratiques du générateur

Les nombres de cette section sont des **conventions d’implémentation prudentes et modifiables**, éclairées par les résultats ci-dessus. Ce ne sont ni des seuils de sécurité médicale, ni des doses scientifiquement optimales propres à chaque utilisateur. Les valeurs effectivement produites par le moteur et les limites de temps doivent être visibles avant activation.

### Cycle, semaine et liberté de calendrier

- Un cycle contient **1 à 7 séances**. Le nombre de séances du cycle et l’objectif de séances par semaine sont deux paramètres distincts.
- Le jour de pratique est libre. Il n’y a ni jour manqué inventé, ni obligation de rattrapage, ni reset de programme le lundi.
- L’ordre réglé donne une suggestion ; choisir une autre séance ne détruit pas le programme et ne réécrit pas les historiques.
- Un cycle n’est pas nécessairement une semaine. Pour estimer le volume hebdomadaire moyen d’une rotation complète : `séries du cycle × objectif hebdomadaire / nombre de séances du cycle`. Cette estimation suppose une rotation régulière et une fréquentation conforme à l’objectif ; l’historique des séries réellement faites reste distinct.
- Une seule séance hebdomadaire est autorisée. Le moteur en signale le compromis de fréquence et de volume, sans la présenter comme inutile. Une disponibilité de sept jours ne signifie pas que sept séances difficiles sont nécessaires.

### Volume de départ et niveau

Repères proposés pour des **séries principales directement attribuées** à un groupe : débutant 4–8, intermédiaire 6–12, avancé 8–16 séries par semaine lorsque le temps, les exercices et les fréquences le permettent. Ces fourchettes sont des points de départ de produit, non des bornes cliniques. Un programme court peut rester en dessous ; un avertissement honnête est préférable à l’ajout de séries impossibles à caser.

Base par exercice : généralement 2 séries au débutant, 3 à l’intermédiaire et à l’avancé. La progression du niveau ne déclenche pas mécaniquement une hausse de tous les exercices. Le moteur répartit d’abord un budget global raisonnable puis ajoute éventuellement 1–2 séries hebdomadaires à une priorité déclarée, au lieu de doubler son volume.

Les triceps peuvent être prioritaires tout en recevant déjà du travail indirect des poussées. Les épaules ne doivent pas cumuler automatiquement de nombreuses poussées horizontales, verticales et variantes pike. Les informations de priorité sont des préférences ; elles ne prouvent pas un retard musculaire mesuré.

**Comptabilisation :** le volume affiché doit annoncer sa convention. Compter une série pour chaque groupe principal déclaré conserve la lisibilité des données existantes ; ne pas additionner silencieusement une série secondaire complète. Les contributions indirectes peuvent être signalées à part. Une estimation de « séries effectives » ou une fraction arbitraire ne doit pas être présentée comme une mesure physiologique validée.

### Répétitions, charge et RIR

Points de départ usuels : travail orienté force en salle 3–6 répétitions sur mouvements maîtrisés ; travail général ou d’hypertrophie 6–12 ou 8–15 ; isolations souvent 10–20. Le PDC et les élastiques s’adaptent à la difficulté réellement disponible, avec des plages plus hautes possibles. Une plage ne définit pas à elle seule le stimulus.

Le générateur ne déduit pas un 1RM ou une charge de travail certaine à partir d’un record isolé. Les charges manquantes restent à renseigner. Les kg nominaux des tubes ne sont jamais convertis en kg de barre et le poids de corps n’est pas traité comme un tonnage libre.

RIR proposé : autour de 3 pour une première prise en main, 2 en routine intermédiaire, éventuellement 1–2 sur exercices adaptés et maîtrisés. Les mouvements lourds ou complexes ne sont pas programmés automatiquement à l’échec. Le RIR réellement réalisé reste celui saisi par l’utilisateur ; l’absence de saisie ne devient pas un RIR inventé.

### Repos et tempo

Convention de départ : environ 180 secondes pour un mouvement orienté force, 120 secondes pour un mouvement polyarticulaire général, 90 secondes pour une isolation ; les maintiens simples peuvent partir de 60 secondes. Augmenter le repos demeure possible si la performance ou la technique baisse. Pour raccourcir une séance, réduire son contenu plutôt que promettre le même travail avec des repos artificiellement comprimés.

Un tempo contrôlé, par exemple 2–0–1, sert de consigne modifiable. Une durée sous tension particulière n’est pas présentée comme intrinsèquement supérieure. Le tempo, l’amplitude et le montage sont des éléments à conserver lors des comparaisons de performances.

### Durée estimée

La durée indiquée est une estimation de planning, calculée à partir des séries, répétitions ou maintiens, tempo indicatif, repos et transitions. Une marge d’échauffement et d’installation peut être ajoutée et doit être annoncée. Le moteur ne mesure pas la durée réelle d’une répétition non chronométrée. Les exercices unilatéraux nécessitent le travail des deux côtés et le modèle doit le prendre en compte.

La priorité est le respect du budget de temps choisi : réduire les accessoires et le nombre de séries, puis signaler les groupes peu couverts. Une séance générée ne doit pas prétendre durer 30 minutes si ses repos seuls dépassent ce temps. Les minutes estimées ne sont pas des calories ou un indice de fatigue.

## Structures : critères d’organisation, sans classement universel

Les compatibilités ci-dessous sont des décisions d’ergonomie et de faisabilité. Elles doivent être distinguées d’une preuve d’infériorité d’un autre split.

| Structure | Usage pratique et compatibilité à expliquer |
| --- | --- |
| Full Body | Point de départ simple pour 1–3 séances hebdomadaires ; une quatrième peut être envisageable en répartissant le volume. Les groupes majeurs sont répartis dans chaque séance, selon temps et matériel. |
| Upper / Lower | Alternance du haut et du bas, pratique à partir de 2 séances ; 4 donne une répétition de l’alternance. Avec une fréquence impaire, la rotation peut se poursuivre la semaine suivante : ne pas promettre exactement deux stimulations de chaque groupe chaque semaine. |
| Push Pull Legs | Cycle de trois contenus ; 3 ou 6 séances hebdomadaires sont des exemples simples, 4–5 peuvent utiliser une rotation glissante si le générateur sait l’expliquer. En dessous de trois présences, le cycle s’étale ; ne pas le proposer comme une semaine complète sans avertissement. |
| Push Pull Legs + Upper Lower | Cinq contenus distincts. Cohérent lorsque l’utilisateur dispose de cinq présences et du temps nécessaire ; ne pas tronquer silencieusement un des cinq thèmes. |
| Arnold Split | Rotation pectoraux/dos, épaules/bras, jambes. Volume indirect des épaules et bras à surveiller. À réserver comme suggestion aux pratiquants qui souhaitent cette répartition et peuvent l’assumer ; le nom n’implique pas une supériorité. |
| Bro Split | Répartition ciblée par groupe, généralement cinq contenus. La faible fréquence par groupe et la concentration du volume doivent être visibles. Éviter comme choix automatique pour un débutant disposant de peu de jours. |
| Powerbuilding | Combine des mouvements orientés force avec des accessoires d’hypertrophie. La durée nécessaire au repos et l’expérience sur les mouvements principaux sont prises en compte ; aucun 1RM automatique n’est nécessaire. |
| Programme libre | L’utilisateur choisit ses 1–7 contenus. Le moteur affiche les volumes et limites, sans imposer la conformité à un split prédéfini. |

Le générateur peut ne proposer qu’un sous-ensemble pour une fréquence, un niveau ou une durée donnés. Son explication doit être concrète — nombre de contenus, temps et distribution — et non « les études prouvent que ce split est mauvais ». Le programme produit est affiché avant activation et reste éditable.

## Matériel, alternatives et stimulation comparable

Le programme sportif, le lieu et l’inventaire sont distincts. Une alternative doit chercher le même type de mouvement, les groupes principaux, une difficulté appropriée et un équipement réellement déclaré. Cette correspondance n’est pas une équivalence exacte de charge ou d’activation musculaire.

Sans barre, anneaux, haltères ou résistance élastique adaptée, aucun tirage PDC réellement résistant n’est disponible dans la bibliothèque domestique. Le Superman peut rester un exercice de contrôle, mais ne remplace pas une traction ou un rowing. Le moteur doit annoncer le manque d’alternative plutôt que remplir artificiellement le dos avec des pompes ou du gainage.

Les supports doivent correspondre au mouvement illustré. Les dips sur support ne sont pas imposés : les pompes serrées sont une option si l’épaule est inconfortable. Un montage d’élastiques exige toujours les vérifications et limites de sa notice ; une recommandation de programme n’approuve pas le montage.

## Progression et fatigue : règles explicables

Une suggestion de progression se fonde sur plusieurs séries comparables déjà réalisées : même mouvement, résistance ou montage, tempo et amplitude proches, haut de plage atteint avec un RIR renseigné. Elle propose ensuite une petite hausse de charge ou de difficulté, ou quelques répétitions supplémentaires. Elle n’applique jamais une hausse parce qu’un seul record lourd existe.

En PDC, plusieurs leviers sont possibles : répétitions, maintien, séries, amplitude contrôlée, tempo, assistance, travail unilatéral et lest. Ils ne sont pas interchangeables en difficulté. Une variante peut être plus facile pour une mobilité et plus difficile pour une autre ; le changement reste choisi et consigné. En élastiques, comparer des montages différents comme s’ils représentaient la même charge est exclu.

La gestion de fatigue repose sur des faits observables et des choix : séries récentes, difficultés ou baisses répétées déclarées, douleur ou inconfort rapporté, qualité d’exécution et disponibilité. Ces signaux peuvent inviter à réduire la séance, conserver la charge ou prendre du repos. Ils ne donnent ni pourcentage de récupération ni durée médicale exacte de récupération.

Une semaine allégée peut être un choix modifiable, mais aucune décharge obligatoire n’est déclenchée par un compteur fixe, et aucun « rebond anabolique » n’est garanti. Les séries anciennes, les records et les séances interrompues sont conservés quelle que soit la modification du programme.

## Limites à garder visibles

Les études portent sur des groupes, souvent de petits effectifs et des périodes limitées. Les résultats ne permettent pas de prévoir des kilogrammes de muscle, un taux hormonal, une récupération en heures ou une probabilité personnelle de blessure. La recommandation du générateur n’est pas une validation clinique de l’utilisateur. Les préférences, l’adhérence et la faisabilité sont des raisons valables de choisir une structure différente.

Cette documentation fixe les principes et les plages de conception. Toute différence entre ces repères et les constantes effectivement livrées doit être expliquée dans le rapport du moteur, sans attribuer au corpus scientifique un chiffre choisi par le produit.
