# Mon Entraînement V4 — Prototype commercial

## Périmètre

Ce prototype ajoute une page Profil → Offres et Premium à un aperçu isolé. Il conserve les fonctions V3.2.2 accessibles, expose une comparaison de deux offres et permet de parcourir les fonctionnalités existantes. L’édition web de test dédiée inclut désormais un compte Supabase facultatif, décrit dans [V4-COMPTES.md](V4-COMPTES.md). Aucune carte bancaire n'est collectée. Le prix de 19,90 € est une hypothèse à valider, et non une offre de vente. Aucun paiement, abonnement ou faux achat n'est implémenté.

- Gratuit : entraînement, historique, bibliothèque, programmes de base, sauvegarde/export, repères de sécurité et adaptation.
- Premium envisagé : assistant avancé, cycles spécialisés, techniques d'intensification, personnalisation avancée. Tous ces outils restent accessibles dans le prototype. La répartition définitive n'est pas appliquée.
- Les sauvegardes et mesures restent locales. Les clients ne doivent jamais être empêchés de consulter ou d'exporter leurs propres données à la suite d'une modification d'offre.

## Tester

```sh
npm run build:commercial
node tools/build.mjs --commercial-preview --standalone
node tools/build.mjs
node tools/build.mjs --release
node tools/build.mjs --test-site
npm test
```

Le paquet web se trouve dans `dist-commercial/`. Le fichier HTML autonome séparé se trouve dans `dist-commercial-standalone/Apercu-multimode.html`. L'aperçu utilise `muscu_mathieu_v4_commercial_preview`, une identité PWA et un cache propres. `--commercial-preview` refuse de se combiner avec `--release` ou `--test-site`. La racine publique du dépôt reste la V3.2.2 vérifiée.

## Prochaines phases (paiement non activé)

1. Valider le prix, les fonctions réservées et l'usage réel avec quelques testeurs. Ne pas déplacer les fonctionnalités de l'app existante avant décision.
2. Inventorier et vérifier les droits des illustrations, vidéos, textes, noms et marques ; ne pas commercialiser sous le nom de Charles Glass ni affirmer une affiliation sans autorisation. Les sources pédagogiques doivent être attribuées ; utiliser une marque originale et des ressources autorisées.
3. Choisir un hébergement autorisant une application commerciale, en HTTPS, et un domaine propre. GitHub reste le dépôt de développement ; le site GitHub Pages existant n'est pas un hébergement de paiement/SaaS.
4. Concevoir une identité client minimale, distincte du dossier sportif local. Le serveur définit les droits d'accès liés au compte. La liste `src/offers.mjs` est uniquement une présentation : elle ne fait jamais foi pour les achats ou le contrôle d'accès.
5. En mode test, implémenter une session de paiement créée par le serveur, avec identifiant de l'offre et tarif déterminés côté serveur. Les clés secrètes et la vérification signée des événements de paiement restent côté serveur ; les événements dupliqués doivent être idempotents. N'accorder les droits qu'après confirmation authentique du prestataire, tenir compte des remboursements, et permettre la restauration des achats. Ne jamais se fier à un retour navigateur, un paramètre URL ou au localStorage pour accorder des droits commerciaux. Les contenus réellement payants ne doivent pas être intégralement livrés dans le paquet public ; les fonctions hors ligne demanderont une stratégie de licence avec portée et limites explicites.
6. Mettre en place mentions légales, confidentialité, conditions de vente et règles de facturation/TVA adaptées au public visé ; obtenir les autorisations requises avant tout lancement.
7. Mesurer l'intérêt et faire les tests sur iPhone avant d'investir dans une distribution App Store ou des applications hybrides. L'édition web peut jouer un son en premier plan ; les vibrations web ne sont pas disponibles sur Safari iOS et les minuteurs peuvent être suspendus en arrière-plan.

L'activation des paiements et de la distribution nécessite une décision explicite et une configuration sécurisée : environnement, compte marchand, secret serveur, domaine, modèle d'accès et conditions de vente.
