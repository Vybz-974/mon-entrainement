# Validation technique V3.2 stable — 29 novembre 2026

Version 3.2.0. Le seul ajout à la RC2 est l'échelle RIR interactive 0 à 5+, avec couleurs, descriptions et option vide. La cible recommandée et le ressenti sont distincts. Un ressenti ne se propage pas automatiquement aux séries suivantes. Le moteur de programmation sportive reste inchangé.

## Résultats

- 151 tests réussis, zéro échec et zéro test ignoré : les 143 régressions précédentes et 8 contrôles complémentaires du RIR. Exécution depuis les sources destinées au dépôt.
- Migration V1/V2/V3.1/V3.2, anciens RIR 6, champs inconnus, exercices personnalisés, favoris, poids, programme actif et séance en cours préservés. L'ouverture initiale reste sans écriture ; sauvegarde exacte avant première modification et avant import.
- Cycles de 1 à 7 séances, programmes, archivage, suppression avec confirmation et restauration couverts par les régressions. Les 60 320 configurations de la stabilisation précédente ne sont pas présentées comme une nouvelle exécution exhaustive de cette étape.
- RIR : 0 et 5+ sélectionnables, descriptions actualisées, absence de saisie possible, correction conservant la précédente valeur et le timer, cible indépendante de la mesure, export/import et valeur historique 6.
- Interface réelle : séance de test, saisie RIR 0, validation et repos, retour à vide pour la série suivante, correction vers Non renseigné, fiche avec exploration de 5+, modification du RIR cible sans modifier une séance commencée.
- Hors connexion local : serveur arrêté, rechargement, reprise de la séance et échelle RIR fonctionnels depuis le cache. Aucun stockage effacé pour forcer le test.
- Petit écran : le premier contrôle à 320 pixels a montré des boutons trop étroits et un débordement. Correction en deux rangées de trois boutons ; contrôle final à 320 pixels sans débordement, boutons environ 59 × 46 pixels. Capture finale au format 390 × 844.
- Service worker : installation complète avant activation, installation interrompue sans remplacement du worker actif, navigation et illustrations précachées sous /mon-entrainement/, nettoyage limité aux caches V3.2 de ce même périmètre. Manifest, icônes et clé de données principale conservés.
- Code ancien publié sauvegardé en ZIP et historique Git complet en bundle ; identité de la page en ligne vérifiée avant intervention. Ancienne RC2 sauvegardée séparément. Procédure de retour arrière livrée.

## Limites connues

Les tests utilisent des données synthétiques. Aucun stockage privé de l'iPhone n'a été lu. La fluidité matérielle, Safari réel, l'installation PWA, le mode avion sur iPhone, les sélecteurs natifs, le verrouillage, le son et les vibrations ne sont pas certifiés par ces contrôles de navigateur. L'utilisateur avait confirmé une bonne impression ergonomique et l'accès à l'aperçu précédent via ChatGPT.

Les limites graphiques secondaires SmartWorkout déjà documentées demeurent : raccord partiellement masqué du leg curl, angle de l'oiseau et aspect du support bulgare. Les consignes et la notice restent nécessaires. Cette livraison n'est pas une nouvelle refonte graphique ni une certification biomécanique.

L'ancien lecteur V2 n'interprète pas tous les nouveaux cycles et équipements. La préservation impose de conserver l'export complet V3.2 et l'export personnel antérieur séparément lors d'un retour arrière.

## Publication

La publication sur le dépôt existant et à l'adresse habituelle est explicitement autorisée. Le résultat distant et les contrôles de la page publiée sont consignés séparément dans le rapport final, sans assimiler la préparation locale à une publication réussie.
