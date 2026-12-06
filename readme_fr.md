# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood est une aventure textuelle d’apprentissage des langues, jouable hors ligne, destinée aux enfants et aux adolescents. La distribution de chaque langue cible se compose d’**un seul fichier HTML**. La version de développement est en revanche modulaire. L’allemand est la langue d’appui.

## Contrat d’architecture

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** constitue le contrat d’architecture obligatoire : chaque édition jouable doit être entièrement contenue dans **un seul fichier HTML**, sans ressources externes ni dépendance réseau. GitHub Pages n’est qu’un canal de distribution supplémentaire.

- [editions.json](editions.json) : manifeste lisible par machine des éditions, fournisseurs et plugins nécessaires.
- [Plugin API v1](plugins/README.md) : pages, activités pédagogiques, lieux du monde, bus d’événements, données persistantes des plugins et statistiques d’apprentissage communes.
- README par langue : [EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md).

La version de développement 7.0 fait l’objet de tests de régression avant sa publication. Les anciens fichiers HTML 6.0 restent utilisables de manière autonome.

## Jouer

Ouvrir dans un navigateur l’une des sept éditions (`Wordwood-7.1-English.html`, `Wordwood-7.1-French.html`, `Wordwood-7.1-Spanish.html`, `Wordwood-7.1-Italian.html`, `Wordwood-7.1-Turkish.html`, `Wordwood-7.1-Japanese.html`, `Wordwood-7.1-Chinese.html`). Aucune installation, aucun serveur ni connexion Internet nécessaires. La campagne actuelle comprend 44 lieux principaux, six mini-aventures totalisant 18 salles et 14 quêtes secondaires répétables. Les réglages permettent de choisir indépendamment le mode de jeu, la progression automatique de la difficulté, la langue de l’interface et le niveau du cours.

## Jouer en ligne (GitHub Pages)

Après activation de GitHub Pages : [Wordwood en ligne](https://jamitzky.github.io/wordwood/). La page d’accueil propose les sept langues pour jouer en ligne ou télécharger les fichiers hors ligne. Son interface est disponible en allemand, anglais, français, italien, espagnol, turc, japonais et chinois ; les cours conservent l’allemand comme langue d’appui.

Un [workflow GitHub Actions](.github/workflows/pages.yml) construit et teste les sept éditions lors des pushes sur `main` et des pull requests. Seuls les builds réussis de `main` sont publiés sur Pages. Activer la publication dans le dépôt sous **Settings → Pages → Build and deployment → Source → GitHub Actions**, puis lancer manuellement le workflow sous Actions si nécessaire. L’archive ZIP du code source publiée correspond au commit construit.

## Développement

Python 3.9 ou supérieur suffit pour le build (aucun paquet Python externe) :

```sh
python build.py
# une seule édition :
python build.py --language fr
# facultatif : répertoire de sortie
python build.py --output dist
```

Les résultats se trouvent dans `dist/`. Le fichier HTML du jeu ne nécessite **pas** Python.

## Structure

- `world.json` : graphe commun des salles, prérequis, identifiants des objets, actions et connexions des mini-donjons. Les commandes canoniques internes sont des identifiants techniques nommés en anglais ; les commandes visibles proviennent du fournisseur.
- `en.json`, `fr.json`, `es.json`, `it.json`, `tr.json`, `ja.json`, `zh.json` : données des fournisseurs (cours, dialogues, énigmes, listes de mots, traductions, aventures localisées, vocabulaire et formes de commandes). La localisation de la campagne repose sur des identifiants stables de salles. Pas de duplication de la logique du monde.
- `shell.html` : mise en page HTML/CSS commune, console d’aventure mobile comprise.
- `modules/` : noyau JavaScript commun dans l’ordre défini par `module-order.json`.
- `build.py` : assemble le graphe du monde, les données linguistiques, l’interface et les modules. Vérifie les identifiants et le nombre de lacunes.
- `examples/` : deux cours d’exemple importables (8 entrées).
- `tests/` : parcours automatisés dans le navigateur (facultatifs pour les développeurs ; nécessitent Playwright et Chromium).

## Patrons GoF

- **Abstract Factory :** `LanguageFactory.create(code)` sélectionne les stratégies de formes lexicales, de phrases et de distracteurs.
- **Strategy :** `EnglishLexicon`, `EnglishDistractors`, `FrenchStrategy`, `RomanceStrategy` (ES/IT), `TurkishStrategy` (TR), `CJKStrategy` et `TokenizerStrategy` (JA/ZH), `MixedReviewStrategy`, `DoublingIntervalStrategy`, `PromotionPolicy`.
- **Adapter :** `JsonPackAdapter` convertit le JSON du cours en structure commune Card/Exercise ; la normalisation des commandes transforme les commandes localisées en formes d’action internes.
- **Facade :** `Vocabulary`, `Learning`, `Campaign`, `Mini`, `Living`, `WordTiles`.
- **Memento :** `SaveMemento` encapsule la sauvegarde ; `SaveStore` encapsule le stockage du navigateur.

Le code source contient encore quelques fonctions historiques qui ne sont plus accessibles depuis la navigation principale. La reconnaissance des commandes et des formes est volontairement heuristique ; il ne s’agit pas d’analyseurs linguistiques complets. La campagne existante, les statistiques d’apprentissage et les commandes mobiles ont été conservées.

## Mondes de l’écriture

Le japonais et le mandarin (caractères simplifiés) utilisent la campagne commune et le module d’apprentissage de l’écriture intégré au build. Les cinq lieux d’apprentissage proviennent de Schriftwelten 1.1 : hiragana, katakana, kanji, hanzi et radicaux. Chaque cours compte 2 040 cartes (1 867 expressions combinées), 44 exercices de phrases/grammaire, et respectivement 120 cartes d’écriture japonaises et 40 chinoises. La lecture, le sens et la progression au Memory sont suivis séparément par le moteur d’apprentissage commun. Les exercices CJK peuvent contenir des `tokens` pédagogiques explicites ; `Intl.Segmenter` sert de solution de repli hors ligne. L’ordre des traits, la reconnaissance automatique de l’écriture manuscrite et les entraîneurs audio/de tons dédiés ne sont pas implémentés.

## Autres cours

Un cours de la même langue cible peut être importé **sans reconstruire le jeu** via Settings → Language course → Import vocabulary pack ou Réglages → Cours de langue. On peut aussi exporter un paquet existant comme modèle et le modifier sous un nouvel `id`. Le format `wordwood-language-pack/1` contient :

- `id`, `name`, `target` (`en`, `fr`, `es`, `it`, `tr`, `ja` ou `zh`, selon l’édition), `support` (`de`).
- `entries` : `topic`, `target`, `translation`, `level` (Pre-A1/A1/A2/B1/B2). Facultatifs : `context`, `targetContext`, `accepted`, `acceptedTranslations`.
- `exercises` : `level`, `kind` (`sentence` ou `gap`), `prompt`, `translation`, `answer`, `distractors` facultatif. Pour les lacunes, un `___` par token de réponse. Tableau facultatif `tokens` de blocs pédagogiques dont l’assemblage doit donner la réponse.

Au moins 8 mots/traductions distincts, au maximum 10 000 entrées et 1 000 exercices de phrases. Le choix du cours s’applique aux nouvelles séries d’exercices ; les mots fixes des scènes restent des compléments à l’histoire. Si un cours importé ne fournit pas d’exercices de phrases adaptés, ceux du cours intégré sont utilisés. Les niveaux du CECRL sont des propositions pédagogiques, pas des cours certifiés.

## Tests

`python build.py` construit toutes les éditions définies dans le manifeste. `python tests/single-file-audit.py` vérifie le contrat du fichier unique dans un répertoire dist propre. `python tests/offline-plugin-test.py` ouvre des fichiers HTML isolés via file://, réseau désactivé, et teste la progression des plugins, Skip, le stockage et Reset. Les tests existants de campagne et de mobilité couvrent toutes les éditions de campagne.

## Nouvelles langues cibles

1. Créer le JSON fournisseur sur le modèle de `en.json` ou `fr.json` ; ajouter les données du cours et les scènes localisées pour tous les identifiants du graphe du monde.
2. Implémenter les formes lexicales, la normalisation, les distracteurs, les synonymes de commandes et les textes d’interface propres à la langue ; enregistrer le fournisseur dans `LanguageFactory` et `Language`.
3. Ajouter l’édition et les plugins à `editions.json` et vérifier avec les tests navigateur.

Il n’est pas nécessaire de copier le moteur pour chaque langue. Les modules linguistiques ne sont toutefois pas traduits automatiquement ; insérer une liste de mots ne suffit pas à créer une langue cible complète. L’importation de fournisseurs complets à l’exécution n’est pas encore implémentée.

## Limites connues

Les éditions française, italienne et espagnole utilisent des données lexicales de base existantes et des extensions nouvellement rédigées. ES et IT comptent chacun 2 040 cartes et 69 exercices de phrases/lacunes. Les histoires sont des localisations réécrites, pas des traductions littérales. La grammaire et les traductions n’ont pas été entièrement vérifiées par des locuteurs natifs. Certains anciens textes d’interface ou d’aide peuvent encore provenir du code de base anglais ou revenir à l’allemand. Les nouvelles éditions ES/IT ont été vérifiées par les tests de campagne et de mobilité. La persistance réelle de LocalStorage à l’ouverture d’un fichier HTML local n’a pas été vérifiée de manière concluante en raison des restrictions de navigation de l’environnement de test ; la logique de stockage a été testée avec un stockage simulé. Les mini-aventures sont des histoires originales inspirées de Zork, pas des portages des jeux originaux.

## Licence

Wordwood est sous licence GNU General Public License, version 3 (GPL-3.0-only). Le texte intégral figure dans [LICENSE](LICENSE). L’utilisation, la modification et la redistribution sont autorisées selon ses conditions. La redistribution de versions modifiées est notamment soumise aux exigences de la GPLv3 relatives au code source correspondant et au maintien de la licence.

## Édition turque — Kelime Ormanı

Le turc enrichit le monde commun avec 44 lieux principaux et six mini-aventures. Le cours comprend 2 130 entrées (570 cartes de base et avancées et 1 560 combinaisons temps/verbes) et 96 exercices de phrases et de lacunes. Sa propre `TurkishStrategy` conserve les suffixes attachés aux mots, distingue les catégories grammaticales pour les distracteurs et applique les règles turques de casse. Des commandes telles que `feneri al` et `kuzeye git` correspondent aux mêmes actions internes. Les niveaux sont des propositions pédagogiques ; une relecture par des locuteurs natifs reste nécessaire, et certains textes d’interface reviennent à l’allemand ou à l’anglais.

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

Les sept éditions incluent les plugins facultatifs `speech` et `listening`. Les boutons haut-parleur et le mode lent lisent à voix haute les textes visibles des scènes, les blocs de mots sélectionnés, les solutions, les réponses validées et les cartes d’écriture. Dans la Forêt des sons, un mot est prononcé et le joueur choisit son sens allemand. La compréhension orale (`listening`) est enregistrée comme compétence distincte de la carte. Réglages : voix locale, vitesse, lecture automatique des bonnes réponses et des récits (toutes deux désactivées par défaut). Seules les voix adaptées signalées comme locales par le navigateur sont utilisées. Pas de TTS cloud, de microphone, de reconnaissance vocale ni de téléchargement dans le jeu. Sans voix adaptée, les fonctions audio sont désactivées ; le reste de la forêt fonctionne hors ligne sans changement. La qualité audio dépend du système d’exploitation ; pour les kanji, le module utilise la lecture en kana enregistrée. La prononciation effective des hanzi et des caractères isolés dépend du contexte.

- [Plugin de lecture audio](plugins/speech/README.md)
- `python tests/speech-test.py` : voix simulées pour les voix locales, de langue incorrecte ou distantes, les voix manquantes, les erreurs de synthèse, les quiz d’écoute et le stockage. Pas d’évaluation de la qualité acoustique.
