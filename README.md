# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood ist ein offline spielbares Sprachlern-Textadventure für Kinder und Jugendliche. Die Distribution besteht pro Zielsprache aus **einer HTML-Datei**. Die Entwicklungsversion ist dagegen modular aufgebaut. Deutsch ist die Stützsprache für sieben Fremdsprachen; die neue Deutsch-Edition verwendet Englisch als Stützsprache.

## Architekturvertrag

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** ist der verbindliche Architekturvertrag: jede spielbare Edition muss vollständig in **einer HTML-Datei** enthalten sein, ohne externe Ressourcen oder Netzwerkabhängigkeit. GitHub Pages ist nur ein zusätzlicher Vertriebsweg.

- [editions.json](editions.json): maschinenlesbares Manifest der Editionen, Provider und benötigten Plugins.
- [Plugin API v1](plugins/README.md): Seiten, Lernaktivitäten, Weltorte, Event Bus, persistente Plugin-Daten und gemeinsame Lernstatistik.
- Sprach-READMEs: [EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md).

Die Entwicklungsversion 7.0 wird vor Freigabe über die Regressionstests geprüft. Alte 6.0-HTML-Dateien bleiben eigenständig nutzbar.

## Spielen

Eine der acht Editionen (`Wordwood-7.1-English.html`, `Wordwood-7.1-French.html`, `Wordwood-7.1-Spanish.html`, `Wordwood-7.1-Italian.html`, `Wordwood-7.1-Turkish.html`, `Wordwood-7.1-Japanese.html`, `Wordwood-7.1-Chinese.html`, `Wordwood-7.1-German.html`) im Browser öffnen. Keine Installation, kein Server, keine Internetverbindung erforderlich. Die aktuelle Kampagne umfasst 44 Hauptorte, sechs Mini-Adventures mit 18 Räumen und 14 wiederholbare Nebenaufträge. Über Settings/Réglages lassen sich Spielmodus, automatische Hochstufung, GUI-Sprache und Kursniveau unabhängig einstellen.

## Online spielen (GitHub Pages)

Nach Aktivierung von GitHub Pages: [Wordwood online](https://jamitzky.github.io/wordwood/). Die Startseite bietet alle acht Sprachen zum Spielen und zum Offline-Download an. Die Oberfläche der Startseite ist auf Deutsch, Englisch, Französisch, Italienisch, Spanisch, Türkisch, Japanisch und Chinesisch verfügbar; die Kurse nutzen weiterhin Deutsch als Stützsprache.

Ein [GitHub-Actions-Workflow](.github/workflows/pages.yml) baut und testet alle acht Editionen bei Pushes auf `main` und Pull Requests. Nur erfolgreiche Builds von `main` werden auf Pages veröffentlicht. Im Repository unter **Settings → Pages → Build and deployment → Source → GitHub Actions** die Veröffentlichung aktivieren; danach unter Actions den Workflow bei Bedarf manuell starten. Der veröffentlichte Quellcode-ZIP entspricht dem gebauten Commit.

## Entwickeln

Python 3.9 oder neuer genügt für den Build (keine externen Python-Pakete):

```sh
python build.py
# nur eine Edition:
python build.py --language fr
# optional: Zielverzeichnis
python build.py --output dist
```

Die Ergebnisse stehen unter `dist/`. Die Spiel-HTML benötigt Python **nicht**.

## Struktur

- `world.json`: gemeinsamer Raumgraph, Voraussetzungen, Fundstück-IDs, Mini-Dungeon-Aktionen und Verbindungen. Interne kanonische Mini-Kommandos sind englisch benannte technische IDs; die sichtbaren Kommandos werden vom Provider bereitgestellt.
- `en.json`, `fr.json`, `es.json`, `it.json`, `tr.json`, `ja.json`, `zh.json`: Provider-Daten (Kurs, Dialoge, Rätsel, Wortlisten, Übersetzungen, lokalisierte Abenteuer, Kommandovokabular und Befehlsformen). Die Kampagnenlokalisierung benutzt stabile Raum-IDs. Keine duplizierte Weltlogik.
- `shell.html`: gemeinsames HTML/CSS-Layout, inklusive mobiler Adventure-Konsole.
- `modules/`: gemeinsamer JavaScript-Kern in der Reihenfolge von `module-order.json`.
- `build.py`: verbindet Weltgraph, Sprachdaten, UI und Module. Prüft IDs und Lückenanzahl.
- `examples/`: zwei importierbare Beispielkurse (8 Einträge).
- `tests/`: automatisierter Browser-Durchlauf (optional für Entwickler; benötigt Playwright und Chromium).

## GoF-Patterns

- **Abstract Factory:** `LanguageFactory.create(code)` wählt Wortform-, Satz- und Distraktorstrategien.
- **Strategy:** `EnglishLexicon`, `EnglishDistractors`, `FrenchStrategy`, `RomanceStrategy` (ES/IT), `TurkishStrategy` (TR), `CJKStrategy` und `TokenizerStrategy` (JA/ZH), `MixedReviewStrategy`, `DoublingIntervalStrategy`, `PromotionPolicy`.
- **Adapter:** `JsonPackAdapter` konvertiert Kurs-JSON in die einheitliche Card-/Exercise-Struktur; die Command-Normalisierung übersetzt lokalisierte Kommandos in interne Aktionsformen.
- **Facade:** `Vocabulary`, `Learning`, `Campaign`, `Mini`, `Living`, `WordTiles`.
- **Memento:** `SaveMemento` kapselt den Spielstand; `SaveStore` kapselt den Browser-Speicher.

Der Quellcode enthält noch einige historische, nicht mehr über die Hauptnavigation erreichbare Funktionen. Die Befehls- und Formenerkennung sind bewusst heuristisch und keine vollständigen Sprachparser. Die bisherige Kampagne, die Lernstatistik und die mobilen Controls wurden beibehalten.

## Schriftwelten

Japanisch und Mandarin (vereinfachte Zeichen) verwenden die gemeinsame Kampagne und den Schrifttrainer als Build-time-Plugin. Die fünf Lernorte stammen aus Schriftwelten 1.1: Hiragana, Katakana, Kanji, Hanzi und Radikale. Je 2.040 Kurskarten (1.867 kombinierte Ausdrücke), 44 Satz-/Grammatikaufgaben, 120 japanische bzw. 40 chinesische Schriftkarten. Lesungs-, Bedeutungs- und Memory-Fortschritt werden getrennt über die gemeinsame Learning Engine verwaltet. CJK-Satzaufgaben können explizite didaktische `tokens` enthalten; `Intl.Segmenter` dient als Offline-Fallback. Strichreihenfolgen, automatische Handschrifterkennung und Audio/Tontrainer sind nicht implementiert.

## Andere Kurse

Ein gleichsprachiger Kurs kann **ohne Neu-Build** über Settings → Language course → Import vocabulary pack bzw. Réglages → Cours de langue importiert werden. Alternativ ein bestehendes Paket als Vorlage exportieren und unter einer neuen `id` ändern. Das Format `wordwood-language-pack/1` enthält:

- `id`, `name`, `target` (`en`, `fr`, `es`, `it`, `tr`, `ja` oder `zh` passend zur Edition), `support` (`de`).
- `entries`: `topic`, `target`, `translation`, `level` (Pre-A1/A1/A2/B1/B2). Optional `context`, `targetContext`, `accepted`, `acceptedTranslations`.
- `exercises`: `level`, `kind` (`sentence` oder `gap`), `prompt`, `translation`, `answer`, optional `distractors`. Bei Lücken eine `___` pro Antworttoken. Optional `tokens` als Array didaktischer Bausteine, deren Zusammenfügung die Antwort ergeben muss.

Mindestens 8 eindeutige Wörter/Übersetzungen, höchstens 10.000 Einträge, 1.000 Satzübungen. Die Kursauswahl gilt für neue Lernrunden; feste Szenenwörter bleiben ergänzend Teil der Geschichte. Wenn ein importierter Kurs keine passenden Satzaufgaben mitbringt, werden entsprechende Aufgaben des eingebauten Kurses verwendet. Die GER-Zuordnungen sind didaktische Vorschläge, keine zertifizierten Sprachkurse.

## Tests

`python build.py` baut alle im Manifest definierten Editionen. `python tests/single-file-audit.py` prüft den Ein-Datei-Vertrag in einem sauberen dist-Verzeichnis. `python tests/offline-plugin-test.py` öffnet isolierte HTML-Dateien per file:// bei deaktiviertem Netz und testet Plugin-Lernstand, Skip, Speicher und Reset. Die bestehenden Kampagnen- und Mobiltests laufen über alle Kampagneneditionen.

## Neue Zielsprachen

1. Provider-JSON nach `en.json` bzw. `fr.json` erstellen; Kursdaten sowie lokalisierte Szenen für alle IDs im Weltgraph ergänzen.
2. Sprachspezifische Wortformen, Normalisierung, Distraktoren, Kommando-Synonyme und UI-Texte implementieren; Provider in `LanguageFactory` und `Language` registrieren.
3. Edition und Plugins in `editions.json` ergänzen und mit den Browser-Tests prüfen.

Die Engine muss dafür nicht pro Sprache kopiert werden. Die Sprachmodule sind aber nicht automatisch übersetzt; das reine Einfügen einer Wortliste ergibt noch keine vollwertige neue Zielsprache. Ein Import kompletter neuer Provider zur Laufzeit ist noch nicht implementiert.

## Bekannte Grenzen

Die französische, italienische und spanische Edition verwenden bestehende Wortschatz-Grunddaten und neu geschriebene Erweiterungen. ES und IT haben je 2.040 Kurskarten und 69 Satz-/Lückenübungen. Die Geschichten sind neu formulierte Lokalisierungen, keine wortwörtlichen Übersetzungen. Grammatik und Übersetzungen sind nicht vollständig durch Muttersprachler geprüft. Einzelne historische UI-/Hinweistexte können noch aus dem englischen Grundcode stammen oder auf Deutsch zurückfallen. Die neuen ES-/IT-Editionen wurden mit den Kampagnen- und Mobiltests geprüft. Die tatsächliche LocalStorage-Persistenz beim Öffnen einer lokalen HTML-Datei wurde wegen der Navigationsbeschränkungen der Testumgebung nicht abschließend geprüft; Speicherlogik wurde mit simuliertem Browser-Speicher getestet. Die Mini-Adventures sind eigenständige, Zork-inspirierte Geschichten, keine Original-Portierung.

## Lizenz

Wordwood steht unter der GNU General Public License, Version 3 (GPL-3.0-only). Der vollständige Lizenztext befindet sich in [LICENSE](LICENSE). Nutzung, Änderung und Weitergabe sind nach Maßgabe dieser Lizenz erlaubt. Bei der Weitergabe geänderter Fassungen gelten insbesondere die GPLv3-Bedingungen zur Bereitstellung des entsprechenden Quellcodes und zur Beibehaltung der Lizenz.

## Türkische Edition – Kelime Ormanı

Türkisch ergänzt die gemeinsame Welt mit 44 Hauptorten und sechs Mini-Adventures. Der Kurs enthält 2.130 Lerneinträge (570 Grund- und Aufbaukarten sowie 1.560 Zeit-/Verb-Kombinationen) und 96 Satz- und Lückenübungen. Die eigene `TurkishStrategy` belässt Suffixe am Wort, unterscheidet Wortarten für Ablenkungswörter und nutzt türkische Groß-/Kleinschreibung. Befehle wie `feneri al` und `kuzeye git` werden auf dieselben internen Aktionen abgebildet. Die Levels sind didaktische Vorschläge; sprachliche Prüfung durch Muttersprachler steht aus, einige UI-Texte fallen auf Deutsch oder Englisch zurück.

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

Alle acht Editionen enthalten die optionalen Plugins `speech` und `listening`. Lautsprecher und Langsam-Modus lesen sichtbare Szenentexte, ausgewählte Wortbausteine, Lösungen, bestätigte Antworten und Schriftkarten vor. Im Hörwald wird ein Wort vorgelesen, danach wählt man die deutsche Bedeutung. Hörverständnis (`listening`) wird als separater Skill der Kurskarte gespeichert. Einstellungen: lokale Stimme, Geschwindigkeit, automatische richtige Antworten und Adventure-Texte (beide standardmäßig aus). Es werden nur passende, vom Browser als lokal gemeldete Stimmen verwendet. Keine Cloud-TTS, kein Mikrofon, keine Spracherkennung und kein Download im Spiel. Ohne passende Stimme sind Audiofunktionen deaktiviert; der restliche Wald funktioniert offline unverändert. Die Audioqualität hängt vom Betriebssystem ab; bei Kanji nutzt der Schrifttrainer die hinterlegte Kana-Lesung. Die tatsächliche Aussprache von Hanzi und einzelnen Zeichen ist kontextabhängig.

- [Speech-Plugin](plugins/speech/README.md)
- `python tests/speech-test.py`: simulierte Browserstimmen für lokale/falsche/remote Stimmen, fehlende Stimmen, Synthesefehler, Hörquiz und Speicherung. Keine akustische Qualitätsprüfung.

## Deutsch als Fremdsprache (DaF)

[Deutsch-Edition](languages/de/README.md) · [Online spielen / Offline-Download](https://jamitzky.github.io/wordwood/Wordwood-7.1-German.html). Die achte Edition verwendet Englisch als Stützsprache und bietet eine Deutsch/Englisch umschaltbare Oberfläche. Die gemeinsame Kampagne, Mini-Abenteuer, Nebenaufträge und Audio-Plugins bleiben erhalten. Der Kurs basiert auf den umgekehrten EN–DE-Paaren mit ergänzten Artikeln, deutschen Satzbau- und Kasusübungen; eine muttersprachliche didaktische Prüfung steht aus. `Card.de` bezeichnet historisch das Stützsprachenfeld; für DaF enthält es Englisch. Importpakete benötigen `target: "de"`, `support: "en"`.
