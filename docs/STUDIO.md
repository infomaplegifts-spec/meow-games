# Meow Games · Identité et ressources

## Le personnage

Le chef de bord garde le pelage roux, les rayures, le museau clair, les yeux vert noisette et le harnais noir visibles sur la photographie fournie. Le képi, le gilet de conducteur, le laiton et l’étoile du nord appartiennent à l’univers créé pour le jeu. La V2 traduit ses traits en huit poses de dessin animé.

Le logo vectoriel associe une tête de chat angulaire à une étoile à quatre branches. La signature est dessinée en tracés, sans dépendance typographique. Sur les fonds sombres, utiliser la version couleur ou la version blanche. Sur les fonds clairs, utiliser la version encre. Garder un espace libre équivalent à la hauteur de la lettre G de GAMES.

| Couleur | Hexadécimal | Usage |
| --- | --- | --- |
| Bleu de nuit | #071623 | Fonds et écrans |
| Ambre | #FF9B45 | Pelage, marque et actions |
| Ivoire | #FFF0CF | Titre et texte |
| Turquoise | #81EDE5 | Voie active et indications |
| Laiton | #FDD892 | Cadres et boutons |

## Registre de provenance

| Ressource | Origine et traitement | Vérification restante avant exploitation |
| --- | --- | --- |
| Code, règles et calculs | Création indépendante pour cette V2. Aucun code tiers nécessaire au rendu du jeu | Revue du client par le portail et tests privés |
| Logo Meow Games | Tracés originaux, sources dans tools/brand.py et media/publisher | Disponibilité de la marque et recherche de similitudes |
| Mascotte et direction artistique | Illustration originale assistée par génération d’images à partir de la photo fournie. La photo source ne figure pas dans les fichiers du jeu | Confirmer l’autorisation du photographe et les conditions commerciales applicables |
| Décor, symboles, titre | Visuels générés pour ce projet, puis préparés en PNG et WebP. La planche Gems.png est une source de travail | Documenter les conditions du fournisseur et l’absence de conflit de droits avant dépôt |
| Musique et bruitages | Créations générées pour Moonlight Express. Midnight, sifflet ferroviaire, poinçon et miaulement. Film monté avec les mêmes pistes | Conserver les justificatifs d’utilisation commerciale et les conditions applicables au compte de génération |
| Jost | Jost Regular et Bold, converties au format WOFF2, notice SIL OFL 1.1 dans game/art/OFL.txt et dans les HTML autonomes | Préserver les notices lors de toute redistribution |
| Outils de test | Python, Node, Zstandard, Playwright et vérificateur mathématique utilisé localement. Aucun navigateur ni SDK tiers inclus dans le client | Recontrôler les licences si des dépendances sont ajoutées au produit final |

L’identité visuelle est prête pour une présentation de projet. La disponibilité juridique du nom Meow Games, du nom de jeu, du domaine et du compte éditeur reste à établir. La création du dossier de marque ne constitue pas une immatriculation de société.

## Outils pour la prochaine version

| Besoin | Outil | Travail concret |
| --- | --- | --- |
| Versionnement et gros fichiers | GitHub et Git LFS | Stocker les sources, vérifier les tailles après clonage, conserver une copie intégrale hors du dépôt |
| Calculs et régressions | Math SDK, Node, Python, Zstandard | Recalculer chaque résultat, puis comparer RTP, mises, volatilité, plafonds et distribution |
| Identité et variantes d’interface | Figma ou éditeur SVG | Préparer les composants réutilisables et les états portrait, paysage et fenêtre réduite |
| Animation du personnage | Rive ou Spine sous licence adaptée | Séparer tête, pattes, regard, queue et uniforme pour des poses articulées à valider sur téléphone |
| Rendu du jeu | HTML, CSS et Web Animations dans cette V2 | Profiler les appareils peu puissants avant d’ajouter une bibliothèque de rendu |
| Automatisation de tests | Playwright, Chromium, WebKit et Firefox | Étendre les régressions aux trois moteurs et aux conditions réseau dégradées |
| Audio | Éditeur audio multipiste et export FFmpeg | Mesurer les crêtes, créer des variations de bruitages, vérifier la boucle longue et le mode silencieux |
| Mise en préproduction | Engine Studio | Tester sur le véritable serveur et examiner les modèles et limites proposés |

Aucune connexion supplémentaire n’est requise pour consulter ou tester les trois pages HTML fournies.

## Réutiliser le personnage

1. Le fichier mascot/Meo-Neutre.png est le dessin transparent de face, en 1 086 × 1 448. L’atelier réserve une marge au-dessus pour les coiffes. Il exporte 1 086 × 1 648 pixels. Les paires numérotées 1-1, 2-2 et 3-3 correspondent au train, à l’aviation et à la royauté.
2. Dans le SVG exporté, conserver base pour le pelage et utiliser jacket, hat et extra pour la tenue, la coiffe et un accessoire. Les dégradés sont dans palette. La base est une image matricielle embarquée. Les vêtements fournis sont vectoriels. Un accessoire importé reste local et peut être replacé avec les trois curseurs.
3. L’atelier fournit une référence statique de face. Le jeu emploie une série d’illustrations distinctes, alignées par les pieds. Pour animer une nouvelle tenue dans une autre machine, dessiner ou adapter les huit poses correspondantes et remplacer game/art/pose0.webp à pose7.webp. Un export habillé de face ne produit pas automatiquement ces huit vues.
4. La planche maître est mascot/Meo-Express.png, quatre colonnes sur deux lignes. Les poses dans l’ordre sont le repos, les yeux fermés, la patte levée, le salut, la surprise, la désignation de la voie, la joie et la célébration. Garder une boîte carrée transparente identique, une hauteur commune et les pieds à environ 98 % de l’image.
5. game/performer.js définit les séquences réutilisables et leur minutage. game/cinema.js gère le billet, le poinçon, les particules, la caméra et le second acteur. Les commandes de pause, d’accélération et de réduction des mouvements ne choisissent aucun gain. Les cris et les bruits de train utilisent les pistes du jeu.

## Adapter la console

Conserver les identifiants de game/index.html et les commandes dans game/game.js. Regrouper les changements de couleur en fin de game/game.css. Les variables --brass, --bright, --panel, --key, --sky et --gold commandent les reflets, les valeurs, le métal, la voie et le texte. Remplacer le titre, les deux décors, les images des neuf symboles, les sons et les noms des symboles selon le nouveau thème. Tester les petits formats, le mode social, les libellés longs et les limites de montant. Toute modification des gains impose un nouveau calcul et une vérification complète.
