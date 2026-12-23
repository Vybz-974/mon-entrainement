# V4 — Comptes et droits d'accès (bêta)

Projet Supabase dédié Mon Entrainement dans Vybz&co, région Paris (eu-west-3), formule Free pour les essais. La création a été devisée à 0 $/mois. L'adresse actuelle de l'aperçu est `https://vybztraining.pages.dev/`. Le site V3.2.2 reste indépendant.

## Phase 1 — environnement de test

- Créer ou sélectionner un projet dédié, vérifier le plan et la région avant toute dépense.
- Authentification gérée par Supabase : e-mail confirmé, connexion, déconnexion et récupération de compte. Ne pas désactiver la confirmation pour faciliter les essais.
- Régler Site URL et les redirections autorisées sur l'adresse exacte du site de test ; aucun joker en production.
- Utiliser uniquement l'URL de projet et la clé publique (`sb_publishable_…`) côté navigateur. Ne jamais intégrer les clés secrètes ou `service_role` au paquet public, au dépôt ou au stockage local.
- Appliquer `supabase/migrations/20261223144000_create_entitlements.sql` au projet dédié après contrôle de son identité. Absence de ligne = Free. Un utilisateur authentifié lit uniquement sa ligne ; seule une opération serveur de confiance peut attribuer/révoquer Premium. La colonne `updated_at` doit être mise à jour par le serveur lors d'une modification.
- Vérifier les droits avec deux comptes de test distincts : aucune lecture anonyme ; aucune lecture du droit d'un autre compte ; aucun INSERT, UPDATE ou DELETE depuis le navigateur, même sur sa propre ligne ; lecture de son droit autorisée. Tester également une indisponibilité réseau ou une session expirée.

## Interface intégrée à la bêta Cloudflare

Accès invité conservé, compte facultatif depuis Profil → Mon compte. L’état de connexion et le droit lu sur le serveur sont affichés sans verrouiller de fonction pendant la bêta. SDK officiel Supabase et outil de build épinglés par le lockfile, SDK servi localement et précaché. Auth activée uniquement sur l’origine Cloudflare dédiée, jamais dans la version principale ni l’aperçu autonome. Flux implicite documenté du SDK pour une application entièrement côté navigateur ; le SDK traite les liens de confirmation et de récupération. Le navigateur conserve sa session séparément des données sportives. Une absence de réponse ou une erreur ne doit jamais accorder Premium. Les historiques, mesures et sauvegardes sportives demeurent locaux, distincts du compte, non synchronisés et non séparés par comptes sur un même navigateur. Éviter les appareils partagés. Avant une ouverture publique, auditer les rendus HTML et imports contre les injections XSS, limiter les sessions et envisager une architecture d’authentification serveur à cookies HttpOnly. Aucun paiement réel ni modification de Main.

## Limites avant commercialisation

Le droit stocké ne constitue pas à lui seul une protection des fonctions déjà distribuées dans le HTML public. Protéger les ressources payantes côté serveur avant de vendre ; définir une stratégie adaptée au hors-ligne. Ajouter alors Stripe en environnement de test, webhook signé et idempotent, gestion des remboursements, restauration d'achat et suppression du compte. Prévoir les mentions de confidentialité et un système d'envoi d'e-mail transactionnel adapté au lancement. Tester les confirmations par e-mail et l'installation sur Safari iPhone.

## Contrôles effectués

- Migration appliquée au projet dédié ; RLS active, politique SELECT sur son propre identifiant. Les rôles navigateur n’ont aucun droit d’écriture. Test transactionnel avec deux identités synthétiques : isolation des lignes, refus de modification et d’accès anonyme, puis rollback (aucun compte créé). Advisors sécurité : aucun signalement au moment du test.
- Site URL enregistré : `https://vybztraining.pages.dev/`. Le service e-mail intégré est destiné au test et restreint aux adresses d’équipe autorisées ; configurer SMTP avant toute ouverture au public. La confirmation et récupération réelles par e-mail doivent encore être testées par le propriétaire.
- Aucun paiement actif, aucun accès payant imposé ; le compte n’est pas obligatoire.
