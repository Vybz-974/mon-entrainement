# Mon Entraînement — V3.2.2

Application PWA mobile, sans compte ni synchronisation. L'adresse principale reste https://vybz-974.github.io/mon-entrainement/ . Version 3.2.2 — 22 décembre 2026.

Cette livraison conserve les quatre modes, la direction artistique, les 63 illustrations, les programmes personnalisables de 1 à 7 séances, les historiques, pesées, favoris, bilans et sauvegardes. Le correctif V3.2.1 distingue les orientations force et remise en forme, explique les bases communes des objectifs musculaires et demande un aperçu validé avant adaptation d’un programme existant. Les quatre réinitialisations disposent d’un périmètre précis, d’un export proposé et de deux confirmations pour l’effacement complet. L’échelle RIR facultative reste conservée.

## Nouveautés V3.2.2

- Espace spécialisé Charles Glass, inspiré de démonstrations publiques, sans affiliation officielle : 3 cycles indépendants, 6 séances ciblées, 18 variantes et 8 sources.
- Historique de charges distinct pour les variantes, cycle principal et données existantes conservés.
- Dégressives et triple sets, avec propositions facultatives et suivi de chaque passage.
- Gestion de la douleur : arrêt du mouvement, alternatives classiques et repères de rééquilibrage de l’épaule, sans diagnostic ni promesse thérapeutique.

## Construire et tester

Node.js 24 ; aucune dépendance à installer pour l'application.

```text
node tools/build.mjs
node tools/build.mjs --release
node tools/build.mjs --test-site
node tools/build.mjs --standalone dist-standalone
npm test
```

La suite comprend 190 tests, dont les contrôles du RIR, des objectifs et des réinitialisations, ainsi que les régressions de migration, restauration, cycles, archivage, matériel et cache. Les essais physiques sur iPhone, Safari, sélecteurs de fichiers, son et vibrations ne sont pas simulés par ces tests.

Le contenu de `dist-release` constitue le paquet Pages. Les fichiers racine index.html, sw.js, manifest, icônes et assets sont sa copie prête à servir, conservée pour la publication du dépôt existant depuis main à la racine. Le workflow manuel permet aussi un déploiement par GitHub Actions si Pages utilise cette source. Ne pas changer la source de Pages sans nécessité.

## Données et cache

La publication principale conserve la clé locale `muscu_mathieu_v1`, l'identité PWA et le chemin existants. Aucune lecture ne réécrit les anciennes données. La première modification garde une copie brute sous `muscu_mathieu_v1_before_v32` si elle n'existe pas. Le lecteur accepte les sauvegardes antérieures, conserve les champs inconnus et les séances en cours, et bloque une écriture provenant d'un onglet devenu obsolète.

Les données personnelles restent dans le navigateur ; les fichiers sources ne les contiennent pas. Les variantes preview et test utilisent des clés distinctes. Le service worker précache 145 fichiers locaux, soit le shell et 140 WebP. Une installation interrompue ne remplace pas le worker actif. Seuls les anciens caches V3.2 appartenant exactement au même périmètre sont nettoyés ; ni localStorage, ni sauvegardes, ni caches V2/V3.0 ou autres applications ne sont effacés.

Avant mise à jour, conserver un export JSON personnel indépendant. Fermer puis rouvrir l'application avec du réseau pour actualiser le code ; ne pas effacer les données Safari ni désinstaller la PWA. L'installation hors connexion exige une première ouverture et un cache complet en ligne.

## Documentation

- docs/RIR-V32.md : échelle et compatibilité des valeurs.
- docs/ENGINE-V32.md et docs/rules-science.md : moteur sportif et références.
- docs/ACCOMPAGNEMENT-V32.md : activation, suivi et bilans.
- docs/SAUVEGARDE-MIGRATION-RETOUR.md : migration et retour arrière.
- docs/VALIDATION-STABLE-V32.md : contrôles et limites de cette livraison.

Le jeu de référence tests/fixtures/published-v2/index.html conserve l'ancien lecteur publié pour vérifier la réexportation des extensions sans perte. Les rapports des phases précédentes ne sont pas des certificats de tests physiques iPhone.

## Correctif V3.2.1

Voir [docs/CORRECTIF-V321.md](docs/CORRECTIF-V321.md) pour l’audit, les règles, leurs références et le périmètre exact des réinitialisations. [docs/VALIDATION-V321.md](docs/VALIDATION-V321.md) détaille les tests. Les 504 combinaisons de fréquence, objectif, niveau et environnement du nouveau test sont distinctes de l’ancienne matrice de stabilisation.

Aucun programme existant n’est recalculé à l’ouverture. Un changement d’objectif passe par l’aperçu avant/après et la validation « Appliquer aux prochaines séances ». Les anciens objectifs personnalisés restent conservés. Les conseils par objectif sont attachés aux nouvelles prescriptions ; une séance commencée conserve les siens.

Réinitialisation : Profil → Préférences d’entraînement → Réinitialisation. Les actions partielles gardent l’historique, les records et les pesées. Les programmes d’origine sont ajoutés sans effacer ceux déjà enregistrés. L’effacement complet retire aussi les copies internes de ce jeu local après la seconde confirmation. Garder l’export externe proposé si un retour est souhaité. Les versions de test et les autres appareils restent séparés.

Le repère de retour avant cette livraison est `v3.2.0` (commit b1afad0f49282ce62514ccf6699f78aec81c34e6). Le code antérieur ne peut pas récupérer des données volontairement effacées : seul un export personnel complet permet cette restauration.

## Expérimentation V4 (branche commerciale)

`npm run build:commercial` produit un aperçu isolé des formules Gratuit/Premium. Aucun achat ni blocage de fonctions n'est activé. La page Profil → Offres et Premium n'apparaît que dans l'aperçu V4. Voir [docs/V4-OFFRES-COMMERCIALES.md](docs/V4-OFFRES-COMMERCIALES.md) pour le périmètre, les étapes de validation et le futur modèle d'accès sécurisé.
