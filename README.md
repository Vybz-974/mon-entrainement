# Mon Entraînement — V3.2 stable

Application PWA mobile, sans compte ni synchronisation. L'adresse principale reste https://vybz-974.github.io/mon-entrainement/ . Version 3.2.0 du 29 novembre 2026.

Cette livraison conserve les quatre modes, la direction artistique, les 63 illustrations, les programmes personnalisables de 1 à 7 séances, les historiques, pesées, favoris, bilans et sauvegardes. Le dernier ajustement est une échelle RIR 0 à 5+, commune aux séances, fiches d'exercices et éditeurs. La cible recommandée et le ressenti facultatif sont séparés. Aucun nouveau changement du moteur sportif n'est inclus.

## Construire et tester

Node.js 24 ; aucune dépendance à installer pour l'application.

```text
node tools/build.mjs
node tools/build.mjs --release
node tools/build.mjs --test-site
node tools/build.mjs --standalone dist-standalone
npm test
```

La suite comprend 151 tests, dont 8 pour le RIR, ainsi que les régressions de migration, restauration, cycles, archivage, matériel et cache. Les essais physiques sur iPhone, Safari, sélecteurs de fichiers, son et vibrations ne sont pas simulés par ces tests.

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
