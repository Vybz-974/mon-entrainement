# V3.2.1 — Objectifs et réinitialisation

## Audit initial

Avec trois séances Full Body par semaine, un cycle de trois séances, 60 minutes, un niveau intermédiaire et le même inventaire, la V3.2 produisait deux prescriptions distinctes pour six objectifs en salle, une seule dans les trois autres environnements. Seule la condition force sur les mouvements de salle modifiait les répétitions et repos. Séries, RIR et sélection étaient autrement communs. La remise en forme n'avait pas de point de départ propre et le changement d'objectif dans l'éditeur ne recalculait pas son contenu.

Les fichiers Comparaison-avant.json et Comparaison-apres.json consignent les mêmes paramètres. Les identifiants aléatoires et dates sont exclus de la comparaison ; seules les prescriptions utiles sont comparées.

## Règles livrées

- Force : répétition des mouvements principaux choisis pour favoriser leur pratique, priorité à des mouvements stables de la bibliothèque, ordre principal avant isolation. Les préférences explicites sont conservées. Plages initiales 3–6 en salle, 6–10 à domicile avec une variante et une résistance adaptées ; repos 180 secondes. Les isolations gardent 10–15 répétitions et 90 secondes. Aucune force maximale, charge adéquate ou équivalence des bandes n'est déduite.
- Hypertrophie, prise de masse, recomposition et sèche : même base de résistance à paramètres égaux. La différence d'intention est explicitée dans l'aperçu et les conseils. Ni circuits, ni répétitions très longues, ni réduction automatique de volume ne sont imposés pour une perte de poids supposée. Aucun déficit ou surplus alimentaire n'est connu.
- Remise en forme : sélection privilégiant des variantes simples, 1 série initiale chez le débutant, 2 ensuite, RIR recommandé 3. Les plages et repos peuvent rester communs avec la base musculaire. C'est une convention de départ favorisant une pratique tenable, pas une dose physiologique universelle.
- Le RIR recommandé reste 3 chez le débutant, 2 ensuite pour les autres intentions. Il n'est pas artificiellement différent pour chaque objectif et ne remplit jamais le ressenti. Les maintiens gardent le RIR vide.
- Les limites de temps, volume direct et sollicitations secondaires restent communes. Le volume peut rester égal entre force et hypertrophie lorsque les contraintes le permettent ; aucune différence n'est fabriquée pour l'affichage. Les priorités peuvent ajouter une série, avec plafonds et budget temporel.
- Les conseils de progression portent l'intention du programme dans chaque nouvelle prescription. Les anciennes prescriptions sans ce champ restent compatibles. Les nouvelles propositions ne suggèrent une surcharge après le haut de plage que si les RIR saisis satisfont aussi la cible recommandée ; une mesure absente ne devient pas une réussite inventée.

Les bornes numériques sont des choix pratiques modifiables. Les recherches soutiennent les grandes orientations ; elles ne démontrent pas que chacune de ces valeurs serait optimale pour chaque personne ou chaque résistance.

## Adaptation d'un programme existant

Changer l'objectif ne sauvegarde rien à lui seul. Le bouton d'enregistrement passe par l'aperçu de l'adaptation, avec prescriptions avant/après, ordre, durée et volume direct/secondaire. Les exercices actuels et leurs noms sont conservés, sauf retrait pour le temps explicitement montré dans l'aperçu. Charges, tempo et amplitude sont conservés et doivent être réévalués si la plage change.

L'utilisateur peut annuler ou appliquer aux prochaines séances. Le même identifiant de programme, les identifiants des journées, l'ancienneté et l'historique sont conservés. Une séance déjà commencée garde ses prescriptions. Un aperçu devenu obsolète après modification, archivage ou suppression du programme est rejeté. Les objectifs personnels anciens ne sont pas silencieusement changés en prise de masse.

## Réinitialisation

Accès : Profil → Préférences d'entraînement → Réinitialisation. Chaque carte décrit l'opération avant confirmation et propose un export JSON préalable, coché par défaut.

- Cycle : remet uniquement le prochain curseur du programme actif sur sa première séance. Les autres cycles restent inchangés. L'action est bloquée tant qu'une séance ou un brouillon antérieur est à terminer, pour ne perdre aucune série.
- Programmes d'origine : ajoute quatre programmes d'origine et sélectionne celui de l'environnement actuel avec son cycle de trois séances et son objectif de trois par semaine. Les programmes déjà enregistrés restent disponibles. L'historique et la séance en cours gardent leur programme d'origine. L'opération nécessite quatre places libres dans la bibliothèque.
- Préférences : restaure Lime sombre, son, vibrations et écran de repos automatique. Profil, objectifs de poids et de fréquence, matériel, programmes, favoris, exercices personnalisés et séance en cours sont conservés.
- Application entière : deux confirmations distinctes avant l'effacement du jeu local et de ses copies internes. Retour au premier démarrage. Les JSON externes, autres appareils et versions de test ne sont pas supprimés. Le cache du code et l'installation PWA sont conservés : aucune désinstallation n'est nécessaire.

Les trois opérations partielles conservent l'historique, les records et les pesées. La copie brute précédant la dernière opération partielle est gardée sous la clé suffixée _before_reset ; le fichier externe reste le recours indépendant. L'effacement complet supprime aussi ces copies internes après la seconde confirmation. Un changement de stockage provenant d'un autre onglet bloque l'effacement ; une erreur de stockage tente de rétablir les clés retirées.

## Références et portée

- ACSM, 2026, Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults — prise de position officielle, DOI https://doi.org/10.1249/MSS.0000000000003897 ; résumé officiel : https://acsm.org/resistance-training-guidelines-update-2026/ . Charge plus élevée et exercices prioritaires en début de séance pour la force ; volume pour l'hypertrophie, individualisation et bénéfice d'une pratique même modeste.
- Currier et al., 2023, Resistance training prescription for muscle strength and hypertrophy in healthy adults, https://bjsm.bmj.com/content/57/18/1211 . Synthèse comparative de prescriptions ; pas de démonstration de six programmes entièrement différents selon des étiquettes d'objectif.
- Nunes et al., 2021, What influence does resistance exercise order have on muscular strength gains and muscle hypertrophy?, https://pubmed.ncbi.nlm.nih.gov/32077380/ . Intérêt de placer tôt les mouvements sur lesquels la force est prioritaire ; pas de supériorité universelle d'ordre pour l'hypertrophie.
- Robinson et al., 2024, Exploring the Dose-Response Relationship Between Estimated Resistance Training Proximity to Failure, Strength Gain, and Muscle Hypertrophy, https://pubmed.ncbi.nlm.nih.gov/38970765/ . Le RIR est un repère d'effort estimé ; ces données ne produisent pas une mesure personnelle de fatigue ni un RIR optimal exact.
- Energy deficiency impairs resistance training gains in lean mass but not strength, https://pubmed.ncbi.nlm.nih.gov/34623696/ ; Resistance training volume does not influence lean mass preservation during energy restriction in trained males, https://pubmed.ncbi.nlm.nih.gov/36114738/ . Le contexte énergétique compte ; l'application ne le mesure pas et ne déduit pas une réduction universelle du volume à partir du seul choix « sèche ».

Les métadonnées et résumés scientifiques ont été vérifiés pour ce correctif. Le texte intégral ACSM était protégé par une vérification de navigateur lors de la nouvelle consultation ; le résumé officiel et la notice de l'éditeur ont été utilisés avec le registre scientifique déjà livré. Les chiffres du code sont séparés des conclusions des études.
