# Sauvegarde, migration et retour arrière — V3.2 stable

La publication est autorisée par l'utilisateur le 29 novembre 2026, après validation technique. L'adresse reste https://vybz-974.github.io/mon-entrainement/ .

## Sauvegarde du code

Le dernier état publié est e22206d9eabcd24d3c54b33f373ac699d04222d9. Son index est identique octet par octet à la page récupérée en ligne avant intervention. Une archive ZIP des cinq fichiers et un bundle de tout l'historique Git sont conservés séparément dans la livraison locale. La RC2 précédente est aussi archivée. Le repère Git avant-v3.2-20261129 permet d'identifier l'ancien code.

Ces archives ne contiennent aucune donnée personnelle. Les historiques et pesées sont sur chaque appareil. Aucun stockage de l'iPhone n'a été lu ni effacé pendant le développement.

## Migration

1. Conserver un export JSON depuis l'application actuellement utilisée, à une date distincte. Les exports des versions de test restent séparés et ne sont pas fusionnés automatiquement.
2. Garder le même site, le même chemin, la clé muscu_mathieu_v1 et l'installation PWA existante. Fermer les autres onglets susceptibles de modifier le suivi.
3. Ouvrir l'application avec du réseau, puis la fermer et la rouvrir pour prendre le nouveau worker. Le cache complet du nouveau code est préparé avant son activation. Aucun rechargement forcé n'interrompt une saisie.
4. Vérifier le programme, l'historique, les pesées et la reprise de la séance en cours. La lecture initiale ne modifie pas les octets sauvegardés. La première modification garde l'état brut dans muscu_mathieu_v1_before_v32 si cette copie n'existe pas déjà ; une copie antérieure n'est jamais écrasée.
5. Faire un export V3.2 complet après vérification. Restaurer un JSON remplace le jeu local après confirmation et conserve une copie avant import. Ce n'est pas une fusion.

Le RIR conserve son format numérique ou vide. Les anciennes valeurs, y compris 6, restent intactes sans action explicite. Le choix 5+ utilise la borne numérique 5. La cible du programme ne devient jamais automatiquement un ressenti.

## Retour arrière

1. Garder d'abord un export complet V3.2 avec les nouvelles séances et un export d'avant migration séparé. Si l'application ne s'ouvre plus, rétablir temporairement son code pour récupérer l'export, sans effacer le stockage.
2. Pour revenir à la V2, restaurer l'export personnel antérieur dans la V3.2 après confirmation, puis rétablir les cinq fichiers du ZIP GitHub-avant-V32-e22206d.zip au même emplacement et republier. Le bundle permet aussi de reconstituer l'historique Git. Conserver la version V3.2 dans son propre export.
3. Actualiser en ligne en fermant puis rouvrant l'application. Vérifier les données et le fonctionnement hors connexion. Ne jamais vider Safari pour forcer une actualisation.

Les anciens lecteurs n'interprètent pas tous les cycles V3.2 de 4 à 7 séances ni l'inventaire enrichi. Aucune conversion inverse ou fusion des nouvelles séances n'est promise. Une archive de code ne restaure pas les données utilisateur à elle seule.

Une annulation de code V3.2 vers une version V3.2 antérieure peut aussi être faite avec un commit de rétablissement, sans réécrire l'historique Git. Pour une V2, privilégier le paquet antérieur complet et sa sauvegarde personnelle adaptée.
