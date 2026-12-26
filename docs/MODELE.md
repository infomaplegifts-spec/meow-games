# Le modèle du train de minuit

## Règle du mode base

Une participation coûte une unité. La grille compte cinq colonnes et quatre rangées. Seuls les voisins orthogonaux sont reliés. Un ensemble maximal d’au moins quatre symboles payants identiques est compté une seule fois, y compris les formes en T ou en L. Plusieurs ensembles disjoints peuvent rapporter sur une même grille.

| Identifiant et symbole | 4 | 5 | 6 | 7 | 8–9 | 10 ou plus |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 · Cœur | 0,30 | 0,60 | 1,20 | 3 | 7,50 | 25 |
| 1 · Émeraude | 0,40 | 0,80 | 1,60 | 4 | 10 | 30 |
| 2 · Saphir | 0,50 | 1 | 2 | 5 | 12,50 | 40 |
| 3 · Améthyste | 0,60 | 1,20 | 2,50 | 6 | 15 | 50 |
| 4 · Montre | 1 | 2 | 4 | 10 | 25 | 75 |
| 5 · Valise | 1,50 | 3 | 6 | 15 | 40 | 100 |
| 6 · Locomotive | 2,50 | 5 | 10 | 25 | 60 | 150 |
| 7 · Étoile | 5 | 10 | 20 | 50 | 100 | 200 |

La lune, symbole 8, est le Scatter. Elle ne forme aucun groupe payant. La première grille contient au maximum une lune par colonne. Les lunes déjà présentes restent pendant les cascades de base. Les remplacements et les tours gratuits ne créent aucune lune supplémentaire.

| Première grille | Tours gratuits | Voie initiale de chaque tour gratuit | Intervalle du tour complet | Probabilité par tour |
| --- | ---: | ---: | ---: | ---: |
| 0 à 2 lunes | 0 | — | 0 à 200× | 98,785774 % |
| 3 lunes · Clair de lune | 6 | 3× | 0,3 à 20 000× | 0,841745 % |
| 4 lunes · Aurore boréale | 9 | 5× | 0,3 à 40 000× | 0,267298 % |
| 5 lunes · Étoile polaire | 12 | 8× | 0,3 à 60 000× | 0,105182 % |

Le jeu commence toujours avec une voie à 2×. Si un groupe la traverse, sa valeur est multipliée une seule fois, quel que soit le nombre de ses cases sur la voie. Tous les groupes disparaissent simultanément et les symboles supérieurs descendent dans leur colonne. À chaque cascade, la voie descend d’une rangée, passe de la quatrième à la première et augmente d’un point jusqu’à 10×.

Le billet s’applique à tous les groupes d’un tour gratuit et de ses cascades. Les valeurs communes sont 1, 2, 3, 5, 10, 15, 25, 40, 50, 75 et 100×. Avec quatre lunes, le billet supplémentaire vaut 200×. Avec cinq, il vaut 300×. Par exemple, quatre montres sur la voie à 3× avec un billet à 5× donnent 1 × 3 × 5 = 15×. La mise reste celle du tour initial.

Le gain de base est plafonné à 200×. Quand le départ a donné trois lunes ou plus, les tours gratuits commencent après les cascades de base. Aucun achat ni redéclenchement. Le minimum de 0,3× concerne les tours gratuits réunis. Si ces tours produisent moins, le dernier événement porte un complément explicite dans le champ guarantee. Le plafond supérieur est global au tour, départ compris. Une fois atteint, la partie est terminée et les tours restants ne sont pas exécutés. Les gains bruts de groupes peuvent dépasser le montant effectivement versé au plafond. Le client affiche le montant plafonné du champ amount.

## Comment les résultats sont produits

Le seul mode se nomme base et coûte 1×. Le générateur crée un catalogue déterministe de 200 000 scénarios. Pour représenter les résultats rares, il réserve des scénarios à chacun des trois bonus, à leur minimum et à des groupes de forte valeur. La grille et ses voisins sont évalués suivant la même table pour chaque scénario. Les résultats de présentation ont été sélectionnés parmi ces entrées. Ils ne changent pas le modèle.

La probabilité du scénario i est le poids entier de sa ligne divisé par 1 000 000 000 000. Les entrées sont regroupées par type de tour et intervalle de paiement. Les contributions cibles aux retours sont dans tools/generate.js. Les poids résiduels sont distribués entre les scénarios à 1× et à zéro. Une correction entière de trois unités de poids à 0,30× permet le calcul exact à la précision du catalogue.

Le client connecté reçoit du serveur la séquence déjà choisie. Il ne contient ni le générateur ni les poids. La démo locale tire un identifiant uniforme et l’accepte avec une probabilité égale au poids divisé par une borne supérieure commune. Les entiers aléatoires proviennent de Web Crypto avec rejet du résidu de division. Aucun changement de poids en fonction du solde, des actions, de la durée ou des tours précédents.

## Chiffres du catalogue

| Mesure | Valeur pondérée |
| --- | ---: |
| Somme des poids × paiement en centièmes | 96 300 000 000 000 |
| Retour théorique | 96,300000 % |
| Au moins une cascade | 41,225642 % |
| Gain non nul | 41,352667 % |
| Gain strictement supérieur à la mise | 19,033372 % |
| Retour égal à la mise | 7,409833 % |
| Perte nette, gains partiels compris | 73,556794 % |
| Bonus de tout niveau | 1,214226 % |
| Écart-type des retours en unités de mise | 24,247424 |
| Nombre de montants finaux distincts | 1 088 |
| Part du retour issue des paiements d’au moins 10 000× | 1,399943 point de RTP |

Le retour théorique se calcule par la somme des produits poids × paiement en centièmes, divisée par 100 fois le poids cumulé. Les quatre branches contribuent respectivement à hauteur d’environ 79,3001, 6,5854, 5,3379 et 5,0766 points. Aucun de ces nombres ne décrit le retour d’une session individuelle.

Les probabilités d’atteindre les plafonds de 200× hors bonus, 20 000×, 40 000× et 60 000× sont respectivement de 0,0031771988 %, 0,000010 %, 0,0000075 % et 0,0000066665 % par tour initial. Le dernier chiffre équivaut à environ 1 sur 15 000 375. L’écart-type élevé rend les estimations sur de courtes sessions peu précises.

## Vérification et simulations

Le vérificateur indépendant lit simultanément la table de poids et les événements décompressés. Il contrôle les 341 355 grilles, les 200 000 grilles initiales distinctes, les groupes adjacents, les chutes, les multiplicateurs, les minima, les plafonds et les montants finaux. Il vérifie la somme pondérée exacte en arithmétique entière. Les paiements du catalogue sont des multiples de 0,1×. Le fichier qa/stats.json conserve les mesures, qa/distribution.csv donne la distribution par montant et qa/sdk-results.json décrit le contrôle local par les fonctions du SDK.

| Échantillon aléatoire de la démo | Retour observé | Bonus | Erreur type du retour |
| --- | ---: | ---: | ---: |
| 250 000 tours | 97,25024 % | 1,2184 % | 4,8495 points |
| 2 000 000 tours | 97,18424 % | 1,21405 % | 1,7146 point |

Les deux simulations ont vérifié le solde crédit par crédit. La plus longue a atteint 30 124,4×. Les quatre plafonds ont été contrôlés séparément par parcours exhaustif et relecture, sans attendre un tirage rare. Pour 100 tours indépendants, la probabilité d’au moins une série de dix zéros est de 17,1149 %. En incluant les gains sous la mise, une série de dix pertes nettes atteint 73,3936 %. La présentation recalcule ces mesures selon la durée choisie.

## Scénarios à rejouer

| Niveau | Identifiant de l’exemple | Gain | Identifiant du minimum | Identifiant du plafond |
| --- | ---: | ---: | ---: | ---: |
| Base, cascades | 174 | 8,7× | 36 | 35 |
| Clair de lune | 15 | 31,1× | 5 | 1 |
| Aurore boréale | 23 | 18,4× | 1 028 | 21 |
| Étoile polaire | 7 031 | 22× | 2 034 | 30 |

Le film est une capture de l’exemple 15. Le carnet l’identifie comme relecture à solde inchangé. Les événements station sont indexés en partant de zéro, puis finalWin clôt le tour. Les champs total et amount utilisent des centièmes de mise. Le portefeuille emploie des millionièmes de l’unité monétaire. Chaque image affichée est dérivée du tableau board par rangée, de gauche à droite.
