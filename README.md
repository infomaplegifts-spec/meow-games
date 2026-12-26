# Meow Games · Moonlight Express V2

**Version 2.0 · 26 décembre 2026 · Démonstration animée et dossier de préproduction Engine**

![Méo à bord de Moonlight Express](media/identity/Grille.jpg)

## Télécharger la version GitHub

Dans GitHub, choisir **Code → Download ZIP**, puis extraire le dossier entier. Ouvrir **dist/Meow-Games-Studio-V2.html**. Cette présentation utilise ses fichiers voisins et une vidéo allégée. Les pages du jeu et de l’atelier fonctionnent aussi seules. Ne déplacer que ces deux pages si vous voulez les ouvrir séparément.

Le master vidéo complet et les sources de la présentation autonome sont inclus. Pour recréer exactement la livraison portable dans un nouveau dossier voisin, lancer depuis la racine du dépôt avec Python 3.12.

```sh
python kit/portable.py
```

La commande réunit les deux parties du film, reconstruit la page autonome avec son contenu embarqué et compare chacun des 126 fichiers aux empreintes du kit d’origine. Elle s’arrête si le dossier de destination existe déjà. Aucune connexion réseau ni dépendance externe n’est nécessaire à cette opération.

## Jouer hors ligne

Après extraction du ZIP, ouvrir **dist/Meow-Games-Studio-V2.html** dans un navigateur récent. Le studio contient le jeu, le film, l’atelier de costumes et le calculateur de séries. Pour une ouverture plus légère, lancer directement **dist/Moonlight-Express-V2.html**. Aucun serveur local ni compte n’est nécessaire. Sur téléphone, les lecteurs d’aperçu de fichiers peuvent bloquer JavaScript. Utiliser un navigateur qui exécute les fichiers HTML locaux.

Activer le son avec le haut-parleur. **Voir le bonus animé** lance la séquence des trois lunes, choisie pour illustrer le jeu. **Embarquer** ouvre la grille normale. Les crédits sont fictifs. Le bouton circulaire joue un tour. Les doubles chevrons changent la vitesse. Cliquer sur Méo pour le saluer ou sur le logo pour découvrir sa dédicace.

L’horloge à gauche des crédits ouvre le carnet. Treize relectures permettent de voir les groupes, les cascades, les trois bonus ainsi que tous les minima et plafonds. Le solde reste inchangé pendant une relecture. Le carnet affiche aussi les 20 derniers tours joués. Le bouton d’information donne les règles, le tableau des gains et les probabilités en français ou en anglais.

| Événement | Tours gratuits | Intervalle |
| --- | ---: | ---: |
| Jeu de base | 0 | 0 à 200× |
| 3 Scatters · Clair de lune | 6 | 0,3 à 20 000× |
| 4 Scatters · Aurore boréale | 9 | 0,3 à 40 000× |
| 5 Scatters · Étoile polaire | 12 | 0,3 à 60 000× |

Les tours gratuits sont inclus dans le tour de départ. Le gain minimum garanti de 0,3× concerne le bonus entier. Son plafond inclut les gains du départ. Les paiements sont détaillés dans [le modèle](docs/MODELE.md). Le retour théorique pondéré est de 96,30 %. La volatilité est élevée.

## Préparer une autre machine

**Habiller Méo** dans le studio ouvre l’atelier. On peut aussi ouvrir **dist/Meo-Atelier.html**. L’atelier mélange coiffes, tenues, deux couleurs et un accessoire PNG ou WebP local. Il permet d’exporter un PNG transparent ou un SVG à calques. Le dossier [mascot](mascot) contient le modèle neutre, les costumes, les exports et les sources. [Le guide visuel](docs/STUDIO.md) décrit comment remplacer les huit poses animées et personnaliser les commandes.

## Préproduction

| Élément | Utilisation |
| --- | --- |
| dist/frontend.zip | Client de préproduction à tester avec le serveur de jeu |
| dist/math.zip | Manifeste, poids et résultats compressés du mode base |
| media/ | Vignettes 3:4 et 16:9, illustrations, film MP4 et logos |
| game/ | Sources du client, poses, polices, licence et sons |
| math/ | Fichiers du moteur identiques à ceux du paquet mathématique |
| tools/ | Génération, assemblage, captures et publication GitHub privée |
| qa/ | Tests, scénarios et résultats mesurés |
| docs/ENGINE.md | Texte de soumission FR et EN, vérifications et réserves |
| SHA256SUMS.txt | Contrôle d’intégrité de tous les fichiers distribués |

**Ne pas envoyer la démo ou le studio à la place du client.** La connexion au portefeuille, la reprise de tour et la rediffusion ont été testées avec des réponses simulées. Aucune approbation Engine ni publication de jeu en argent réel n’est comprise. Vérifier les modèles de mise, les droits et le rendu sur appareils physiques dans l’environnement privé de l’opérateur.

## Reproduire les contrôles

Les trois pages de démonstration sont déjà assemblées. Pour reconstruire dans une copie de travail, prévoir Node.js 24, Python 3.12, Zstandard en ligne de commande et Chromium. Les commandes suivantes se lancent depuis la racine du projet.

```sh
python -m pip install -r requirements.txt
python -m playwright install chromium
node tools/generate.js
python qa/verify.py
python qa/streaks.py
node qa/sampling.js
node qa/sampling.js large
python tools/build.py
python tools/atelier.py
python tools/showcase.py
python qa/browser.py
python qa/studio.py
python qa/release.py
```

La variable CHROME_BIN permet de choisir un exécutable Chromium. Les simulations aléatoires varient à chaque exécution. Le script qa/release.py vérifie les caractéristiques propres à cette version et renouvelle les empreintes. Le contrôle du SDK est séparé et documenté dans [la fiche Engine](docs/ENGINE.md). Les scripts tools/movie.py et tools/posters.py permettent de refaire les captures. Le premier exige FFmpeg. Réassembler ensuite le studio et relancer les tests.

## Copie privée sur GitHub

La publication reste indépendante de l’ouverture des pages. Pour lancer l’export depuis une copie intacte, avec Git, GitHub CLI et Node.js installés, exécuter les commandes ci-dessous en remplaçant MON_COMPTE par son propre identifiant GitHub.

```sh
gh auth login --hostname github.com --web --git-protocol https
node tools/github-private.js MON_COMPTE
```

Le script vérifie le propriétaire, les empreintes et le caractère privé du dépôt meow-games. Si le dépôt personnel est vide ou absent, la livraison va sur main. Si une branche principale existe, le projet est déposé dans le dossier Moonlight-Express-V2 sur une nouvelle branche meow-v2. Aucune branche existante n’est écrasée. Le script exclut les fichiers ajoutés après la création du manifeste.
