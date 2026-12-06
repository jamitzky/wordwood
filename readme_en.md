# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood is an offline language-learning text adventure for children and teenagers. Each target-language distribution consists of **one HTML file**. The development version, by contrast, is modular. German is the support language.

## Architecture contract

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** is the binding architecture contract: every playable edition must be contained in **one HTML file**, without external resources or network dependencies. GitHub Pages is merely an additional distribution channel.

- [editions.json](editions.json): machine-readable manifest of editions, providers and required plugins.
- [Plugin API v1](plugins/README.md): pages, learning activities, world locations, event bus, persistent plugin data and shared learning statistics.
- Language-specific READMEs: [EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md).

Development version 7.0 is checked with regression tests before release. Older 6.0 HTML files remain independently usable.

## Playing

Open one of the seven editions (`Wordwood-7.1-English.html`, `Wordwood-7.1-French.html`, `Wordwood-7.1-Spanish.html`, `Wordwood-7.1-Italian.html`, `Wordwood-7.1-Turkish.html`, `Wordwood-7.1-Japanese.html`, `Wordwood-7.1-Chinese.html`) in a browser. No installation, server or internet connection is required. The current campaign includes 44 main locations, six mini-adventures with 18 rooms, and 14 repeatable side quests. Settings/Réglages allow game mode, automatic difficulty promotion, GUI language and course level to be configured independently.

## Play online (GitHub Pages)

After enabling GitHub Pages: [Wordwood online](https://jamitzky.github.io/wordwood/). The landing page offers all seven languages for online play and offline download. Its interface is available in German, English, French, Italian, Spanish, Turkish, Japanese and Chinese; courses continue to use German as the support language.

A [GitHub Actions workflow](.github/workflows/pages.yml) builds and tests all seven editions on pushes to `main` and pull requests. Only successful builds from `main` are published to Pages. Enable publication under **Settings → Pages → Build and deployment → Source → GitHub Actions** in the repository; then manually start the workflow under Actions if needed. The published source ZIP corresponds to the built commit.

## Development

Python 3.9 or later is sufficient for the build (no external Python packages):

```sh
python build.py
# one edition only:
python build.py --language fr
# optional: output directory
python build.py --output dist
```

The results are in `dist/`. The game HTML does **not** require Python.

## Structure

- `world.json`: shared room graph, prerequisites, collectible IDs, mini-dungeon actions and connections. Internal canonical mini-commands are English-named technical IDs; visible commands are supplied by the provider.
- `en.json`, `fr.json`, `es.json`, `it.json`, `tr.json`, `ja.json`, `zh.json`: provider data (course, dialogues, puzzles, word lists, translations, localized adventures, command vocabulary and command forms). Campaign localization uses stable room IDs. No duplicated world logic.
- `shell.html`: shared HTML/CSS layout, including the mobile adventure console.
- `modules/`: shared JavaScript core in the order specified by `module-order.json`.
- `build.py`: combines the world graph, language data, UI and modules. Checks IDs and the number of blanks.
- `examples/`: two importable sample courses (8 entries).
- `tests/`: automated browser runs (optional for developers; requires Playwright and Chromium).

## GoF patterns

- **Abstract Factory:** `LanguageFactory.create(code)` selects word-form, sentence and distractor strategies.
- **Strategy:** `EnglishLexicon`, `EnglishDistractors`, `FrenchStrategy`, `RomanceStrategy` (ES/IT), `TurkishStrategy` (TR), `CJKStrategy` and `TokenizerStrategy` (JA/ZH), `MixedReviewStrategy`, `DoublingIntervalStrategy`, `PromotionPolicy`.
- **Adapter:** `JsonPackAdapter` converts course JSON to the common Card/Exercise structure; command normalization translates localized commands into internal action forms.
- **Facade:** `Vocabulary`, `Learning`, `Campaign`, `Mini`, `Living`, `WordTiles`.
- **Memento:** `SaveMemento` encapsulates the saved game; `SaveStore` encapsulates browser storage.

The source still contains some historical functions no longer reachable through the main navigation. Command and word-form recognition are deliberately heuristic, not full language parsers. The existing campaign, learning statistics and mobile controls have been retained.

## Writing worlds

Japanese and Mandarin (simplified characters) use the shared campaign and the script trainer as a build-time plugin. Five learning locations come from Schriftwelten 1.1: Hiragana, Katakana, Kanji, Hanzi and radicals. Each course has 2,040 cards (1,867 combined expressions) and 44 sentence/grammar exercises; there are 120 Japanese and 40 Chinese script cards respectively. Reading, meaning and memory progress are tracked separately by the shared Learning Engine. CJK sentence exercises may include explicit pedagogical `tokens`; `Intl.Segmenter` serves as an offline fallback. Stroke order, automatic handwriting recognition and dedicated audio/tone trainers are not implemented.

## Other courses

A course in the same target language can be imported **without rebuilding** via Settings → Language course → Import vocabulary pack or Réglages → Cours de langue. Alternatively, export an existing pack as a template and modify it under a new `id`. The `wordwood-language-pack/1` format contains:

- `id`, `name`, `target` (`en`, `fr`, `es`, `it`, `tr`, `ja` or `zh`, matching the edition), `support` (`de`).
- `entries`: `topic`, `target`, `translation`, `level` (Pre-A1/A1/A2/B1/B2). Optional `context`, `targetContext`, `accepted`, `acceptedTranslations`.
- `exercises`: `level`, `kind` (`sentence` or `gap`), `prompt`, `translation`, `answer`, optional `distractors`. Use one `___` per answer token in gap exercises. Optional `tokens` array of pedagogical building blocks whose concatenation must yield the answer.

At least 8 distinct words/translations, at most 10,000 entries and 1,000 sentence exercises. Course selection applies to new practice rounds; fixed scene words remain supplementary parts of the story. If an imported course has no suitable sentence exercises, corresponding exercises from the built-in course are used. CEFR levels are pedagogical suggestions, not certified language courses.

## Tests

`python build.py` builds all editions defined in the manifest. `python tests/single-file-audit.py` checks the single-file contract in a clean dist directory. `python tests/offline-plugin-test.py` opens isolated HTML files via file:// with networking disabled and tests plugin learning progress, Skip, storage and Reset. Existing campaign and mobile tests run across all campaign editions.

## New target languages

1. Create a provider JSON following `en.json` or `fr.json`; add course data and localized scenes for all IDs in the world graph.
2. Implement language-specific word forms, normalization, distractors, command synonyms and UI texts; register the provider in `LanguageFactory` and `Language`.
3. Add the edition and plugins to `editions.json` and verify with the browser tests.

The engine need not be copied for each language. However, language modules are not translated automatically; simply adding a word list does not produce a complete new target language. Runtime import of complete new providers is not yet implemented.

## Known limitations

The French, Italian and Spanish editions use existing basic vocabulary data and newly written extensions. ES and IT each have 2,040 course cards and 69 sentence/gap exercises. The stories are newly written localizations, not literal translations. Grammar and translations have not been fully reviewed by native speakers. Some historical UI/help texts may still originate in the English base code or fall back to German. The new ES/IT editions were checked using the campaign and mobile tests. Actual LocalStorage persistence when opening a local HTML file was not conclusively checked because of test-environment navigation restrictions; storage logic was tested with simulated browser storage. The mini-adventures are original Zork-inspired stories, not ports of the original games.

## License

Wordwood is licensed under the GNU General Public License, version 3 (GPL-3.0-only). The full license text is in [LICENSE](LICENSE). Use, modification and redistribution are permitted under its terms. Redistribution of modified versions is subject in particular to the GPLv3 requirements for providing corresponding source code and retaining the license.

## Turkish edition — Kelime Ormanı

Turkish extends the shared world with 44 main locations and six mini-adventures. The course contains 2,130 learning entries (570 basic/advanced cards and 1,560 time/verb combinations) and 96 sentence and gap exercises. Its own `TurkishStrategy` keeps suffixes attached to words, distinguishes word classes for distractors and uses Turkish casing. Commands such as `feneri al` and `kuzeye git` map to the same internal actions. Levels are pedagogical suggestions; native-speaker review is pending, and some UI texts fall back to German or English.

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

All seven editions include the optional `speech` and `listening` plugins. Speaker buttons and slow mode read aloud visible scene texts, selected word tiles, solutions, confirmed answers and script cards. In the Listening Grove a word is spoken and the player selects its German meaning. Listening comprehension (`listening`) is saved as a separate skill of the course card. Settings: local voice, speed, automatic reading of correct answers and adventure texts (both off by default). Only suitable voices reported by the browser as local are used. No cloud TTS, microphone, speech recognition or in-game download. Without a suitable voice, audio functions are disabled; the rest of the forest continues to work offline unchanged. Audio quality depends on the operating system; for Kanji, the script trainer uses the stored kana reading. Actual pronunciation of Hanzi and individual characters depends on context.

- [Speech plugin](plugins/speech/README.md)
- `python tests/speech-test.py`: simulated browser voices for local/incorrect-language/remote voices, missing voices, synthesis errors, listening quizzes and storage. No acoustic quality assessment.
