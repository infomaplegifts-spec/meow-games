# Préparation Engine · V2.0

## État de la livraison

La démonstration est jouable. Le client serveur, les résultats et les visuels sont préparés pour des essais privés dans Engine Studio. Aucun produit n’a été téléversé, validé par un opérateur ou publié. Les règles et les vérifications de Studio en vigueur au jour du dépôt prévalent sur les contrôles locaux.

| Élément | État | Preuve ou action |
| --- | --- | --- |
| Pack mathématique | Vérifié localement | dist/math.zip contient index.json, books_base.jsonl.zst et lookUpTable_base_0.csv |
| Intégrité des résultats | Réussie | qa/stats.json et qa/distribution.csv |
| Vérificateur du SDK | Aucun écart relevé par les fonctions appelées | qa/sdk-results.json |
| Client web | Distribué pour essai privé | dist/frontend.zip, index.html à la racine |
| Connexion au serveur de jeu | Contrôlée sur réponses simulées | qa/browser-results.json |
| Ressources studio | Prêtes à importer | media/publisher, media/art, media/game, media/tiles |
| Studio, marque et conditions | À confirmer | Disponibilité du nom, propriétaire, identité, contrats, droits d’exploitation |
| Validation en environnement Engine | À effectuer | Modèles de mises, URL réelles, vérification du portefeuille, limites et relecture |
| Appareils physiques | À effectuer | Safari iOS, Chrome Android, bureau et fenêtre intégrée de l’opérateur |
| Soumission et mise en ligne | Non effectuées | Étape distincte sous le compte autorisé |

## Dossier de présentation

**Éditeur proposé** — Meow Games  
**Jeu** — Moonlight Express  
**Identifiant suggéré** — moonlight-express, sous réserve de disponibilité  
**Genre** — machine à groupes avec cascades, grille de 5 × 4  
**Mode** — base, coût 1×, base limitée à 200× et tour avec bonus plafonné à 60 000×, RTP 96,30 %  
**Langues** — français et anglais. Les autres codes de langue utilisent l’anglais.  
**Son** — désactivé au départ, activable par l’utilisateur.  
**Accès rapide** — pas de lecture automatique ni d’achat de bonus.

**Description française**

Méo, le chef de bord du train de minuit, traverse les montagnes au clair de lune. Formez des groupes de quatre symboles identiques ou plus. La voie turquoise se déplace à chaque cascade et multiplie les groupes qu’elle traverse. Sur la grille initiale, 3, 4 ou 5 lunes donnent 6, 9 ou 12 tours gratuits. Chaque billet multiplie les gains du tour gratuit et de ses cascades.

**English description**

Join Méo on a moonlit railway through the mountains. Connect four or more matching symbols. A moving turquoise track multiplies the groups it touches, shifting after each cascade. Landing 3, 4 or 5 Scatters on the opening grid awards 6, 9 or 12 free spins. Each ticket multiplies the groups on that free spin, including cascades.

## Préparation dans le portail

1. Vérifier la disponibilité et les droits des deux noms. Configurer l’éditeur sous le compte habilité. Utiliser la version blanche transparente du logo dans media/publisher.
2. Créer un jeu de test privé. Importer uniquement les trois fichiers du répertoire math/ dans la zone mathématique et le contenu du ZIP frontend dans la zone client, selon le format accepté par le portail. Le ZIP du studio, les pages de démonstration et les dossiers sources restent privés.
3. Lancer les tests de Studio. Confirmer le mode base et la casse attendue, l’étendue des mises, l’existence d’au moins un modèle de mise accepté, le coût de 1, le RTP, l’écart-type et le plafond. Corriger toute divergence avant de poursuivre.
4. Dans l’éditeur de médias, utiliser Lake.png en fond, Meo.png détouré au premier plan et le titre Moonlight Express dans la police proposée par le portail. Créer le portrait 3:4 et l’illustration 16:9, puis définir le portrait en couverture. Les JPEG fournis servent de maquettes. Les deux aperçus de taille éditeur font 408 × 546 et 640 × 360. Ne pas ajouter de multiplicateur ni de texte promotionnel.
5. Tester le chargement, le son, les niveaux de mise, la perte, le gain, la reprise d’un tour interrompu, le plafond, le réseau lent ou coupé, le mode social et la rediffusion. Vérifier la correspondance du solde avec le serveur, les devises à plusieurs décimales et les contraintes par juridiction. Les requêtes de la démo autonome sont interdites par sa politique de contenu.
6. Confirmer les règles, traductions, mentions imposées par le portail et droits de commercialisation. Vérifier qu’aucun visuel n’est destiné aux mineurs. Un feu vert technique interne ne garantit pas l’approbation éditoriale ou réglementaire.

## Contrat d’intégration à valider

Le serveur RGS est la source des résultats du client connecté. L’adresse vient du paramètre rgs_url et utilise HTTPS. Le portefeuille requiert sessionID. Les montants de portefeuille sont des entiers en millionièmes de l’unité, alors que les événements du modèle sont en centièmes de mise. Ne jamais mettre d’identifiants réels dans les captures de test ou la documentation.

- POST /wallet/authenticate charge le solde, les niveaux de mise, la juridiction et un éventuel tour actif. La reprise rejoue les événements depuis le début et n’envoie pas de deuxième demande de tour.
- POST /wallet/play transmet le mode base et le montant sélectionné. Le serveur renvoie round.state. L’adaptateur accepte le tableau direct ou un objet avec une propriété events. Un total incohérent bloque les demandes suivantes.
- POST /wallet/end-round termine un tour signalé actif. La réponse remplace le solde affiché. En cas de déconnexion, le client demande de recharger la session. Il n’envoie pas de deuxième mise automatique.
- GET /bet/replay/{game}/{version}/{mode}/{event} rejoue le tour demandé, sans appel au portefeuille. Le mode replay=true affiche un résumé et un bouton de relecture.
- Les restrictions locales gérées incluent l’accélération, la barre d’espace, la durée minimale, le temps de session, le net et le RTP. Le mode social utilise des libellés anglais. Vérifier toute exigence supplémentaire du portail, notamment les traductions et les paramètres propres à l’opérateur.

## Vérifications locales et limites

Le fichier qa/browser-results.json documente 75 contrôles sur Chromium 143. Dix tailles de fenêtre sont contrôlées de 320 × 180 à 1920 × 1080. Le test du serveur utilise uniquement des réponses simulées. Les 19 contrôles de qa/studio-results.json couvrent la présentation, les exports du personnage, le film et le jeu intégré sur deux tailles de fenêtre.

Le contrôle mathématique utilise les routines de format, de correspondance des gains, de limites de soumission et de risque du SDK public, révision d2c07b3bed8091e4c13eda3dbd1a99bc4269132a. Lors de cette vérification, les fonctions ont été isolées de l’application du SDK avec leur module statistique et les imports non requis ont été écartés. Aucun signal d’échec n’a été retourné sur les six catégories de risque. L’outil complet du portail et ses modèles de mise n’ont pas été exécutés.

Pour un second contrôle dans une installation complète du SDK à cette révision, exécuter depuis la racine du kit la commande suivante en ajustant l’emplacement du dépôt. L’adaptateur optionnel exige Git, l’environnement Python du SDK et une copie de confiance à la bonne révision. Cette commande avec le dépôt intégral reste à valider.

```powershell
python qa/sdk.py C:\dev\math-sdk
```

## Sources consultées

- [FAQ Engine](https://stake-engine.com/docs/faq). La plage stricte 96,0 à 96,7 % est aussi celle du vérificateur utilisé. Les anciens guides à la plage plus large n’ont pas servi à fixer la cible.
- [SDK mathématique et format](https://stake-engine.com/docs/math) et [vérificateur à la révision contrôlée](https://github.com/engineio/math-sdk/blob/d2c07b3bed8091e4c13eda3dbd1a99bc4269132a/utils/rgs_verification.py).
- [API de relecture](https://stake-engine.com/docs/api/bet-replay), [liste de vérification](https://studio.engine.io/docs/approval-guidelines/submission-checklist) et [consignes visuelles](https://studio.engine.io/docs/approval-guidelines/game-tile-requirements).
- [Contrôles de l’interface](https://studio.engine.io/docs/approval-guidelines/front-end-communication), [mentions générales](https://studio.engine.io/docs/approval-guidelines/general-disclaimer) et [mode social](https://studio.engine.io/docs/approval-guidelines/jurisdiction-requirements). Contrôler de nouveau la version proposée dans le portail avant dépôt.
- [Modèles de mise et risque](https://studio.engine.io/docs/approval-guidelines/math-verification). La limite de 60 000× peut réduire la mise disponible. La valeur de la démo ne constitue pas un niveau de mise approuvé.

## Retours de la communauté et décisions

Le [signalement sur le forum Stake](https://stakecommunity.com/topic/31024-slots-bonus-bug/) décrit un arrêt visuel pendant les tours gratuits au changement d’onglet. Le jeu suspend les sons, conserve la chronologie du film et contrôle la reprise. Un test simule cinq secondes d’inactivité. Le test de reconnexion vérifie la reprise d’un bonus actif sans deuxième débit. Un appareil réel reste à tester quand le système d’exploitation supprime un onglet.

Les échanges de la [communauté Engine sur le chargement](https://www.reddit.com/r/StakeEngine/comments/1o1ucr5/) ont orienté la séparation entre le client léger et la présentation. Le ZIP du client exclut le film, la simulation locale, les illustrations de travail et l’atelier. Le film de démonstration permet aussi de montrer une mécanique précise, comme le suggère [cette discussion](https://www.reddit.com/r/Stake/comments/1yrn6wt/my_stake_engine_slot/).

La fiche de contrôle propre au compte dans Studio reste nécessaire. Conserver un exemplaire des sources et des versions envoyées. Revalider les droits d’exploitation, la présentation destinée au public adulte et la compatibilité du personnage avec les règles de l’opérateur avant toute soumission.
