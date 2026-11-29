# Validation V3.2.1 — objectifs et réinitialisation

## Tests automatisés

174 tests passent, aucun échec ni test ignoré. Les 151 régressions de V3.2 sont conservées. Les ajouts vérifient les prescriptions à objectif seul variable, les ressemblances voulues des objectifs musculaires, les 504 combinaisons de fréquence 1–7 × six objectifs × trois niveaux × quatre environnements, les préférences, les limites de temps et de matériel, les RIR, les conseils et l’aperçu d’adaptation.

L’adaptation pure ne fait aucune écriture. Sa validation conserve le programme, les journées, le suivi d’activation, l’historique et la séance en cours. Les aperçus périmés, archivés ou supprimés sont refusés. Les cibles anciennes personnalisées restent conservées, sans sélection automatique d’un nouvel objectif.

Les réinitialisations partielles conservent historiques anciens et V3, records, pesées et champs inconnus. La restauration des quatre programmes ajoute des copies sans effacer les précédents. La reprise du cycle protège les séances et anciens brouillons en cours. Les préférences de profil, de fréquence, de poids, les favoris, l’inventaire et les séances sont conservés lors de la remise à zéro de l’apparence et des signaux.

Les contrôles de l’interface compilée simulent les deux confirmations distinctes : annulation de la première, annulation de la seconde, validation des deux, absence d’effacement avant la seconde, blocage si un autre onglet écrit. Les opérations partielles proposent un export JSON exact et gardent la copie avant réinitialisation. L’effacement retire seulement les clés de l’application et ses copies internes. Un export complet de sept séances avec une séance en cours est restauré après l’effacement. Le test de stockage couvre le refus et le rétablissement après une erreur de retrait.

La matrice historique de 60 320 configurations n’est pas annoncée comme relancée. Le test des 504 cas et les régressions complémentaires constituent le contrôle actuel.

## Essais dans le navigateur

Données synthétiques sur une adresse locale distincte du site principal, format 390 × 844.

- Création d’un programme d’hypertrophie via l’assistant, aperçu puis utilisation.
- Démarrage d’une séance, saisie d’une charge de test et validation d’une série.
- Changement de l’objectif vers force : aperçu avant/après, plages 8–12 vers 3–6 et repos 120 vers 180 sur les mouvements principaux, isolations conservées. Pas d’écriture avant le bouton d’application.
- Après application, reprise de la séance commencée : ancienne plage 8–12, RIR conseillé et série validée conservés.
- Réinitialisation du cycle, restauration des quatre programmes et remise à zéro des préférences confirmées sur le jeu d’essai ; les programmes précédents et l’historique de test restent disponibles.
- Affichage des deux confirmations de l’effacement complet, puis annulation à la dernière : retour intact à la page. L’effacement intégral et la restauration sont exécutés dans les tests automatisés du véritable bundle avec un stockage mémoire isolé, sans effacer de données d’un navigateur utilisateur.
- Serveur arrêté : rechargement de l’application, navigation vers le profil, les préférences et la nouvelle page de réinitialisation depuis le cache ; aucune erreur de console observée.
- Aucun débordement horizontal observé sur les nouveaux écrans au format testé.

## Ressources, migration et limites

Les photographies, les 63 illustrations, les thèmes et la navigation sont conservés. Les ressources d’exécution restent 145 fichiers, dont 140 WebP. Les tests du worker vérifient l’installation complète avant activation, l’échec d’installation, le cache au chemin Pages et la séparation des applications de test. La clé de données principale, le manifest et les icônes restent identiques.

Aucun programme ou historique réel de l’iPhone n’a été lu ni modifié pour ces essais. Les essais physiques Safari, installation PWA, mode avion sur iPhone, son et vibrations restent à confirmer en utilisation réelle. Les estimations sportives ne mesurent pas la récupération ni la composition corporelle.

Les anciens rapports V3.2 sont conservés comme comptes rendus de ces étapes. Le correctif et la procédure spécifique de réinitialisation sont décrits dans CORRECTIF-V321.md.

La publication est demandée explicitement par l’utilisateur après les tests. Le résultat du déploiement, le commit et les empreintes de la version réellement servie sont consignés dans le rapport de livraison final.
