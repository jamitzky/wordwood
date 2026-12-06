# 🇬🇧 Wordwood – English

[Projekt](../../README.md) · [Design-Manifest](../../DESIGN-MANIFEST.md) · [GPL-3.0-only](../../LICENSE)

## Status und Umfang

Wordwood-6.0-Kampagne, übernommen in die 7.0-Entwicklungsversion: 2.128 Lerneinträge (einschließlich kombinierter Ausdrücke), 80 Satz-/Grammatikaufgaben, 44 Hauptorte, sechs Mini-Adventures und 14 Nebenaufträge. Deutsch als Stützsprache; Menüs in Deutsch oder Zielsprache. Die angegebenen Niveaus Pre-A1–B2 sind didaktische Vorschläge.

## Sprachspezifische Didaktik

Artikel (a/an/the), Infinitive mit to, Wortstellung, Zeitformen, alternative gültige Antworten und englische Adventure-Kommandos.

Engine-Strategie: `EnglishLexicon / EnglishDistractors`.

## Build

```sh
python build.py --language en
```

Das Ergebnis unter `dist/` ist eine einzelne HTML-Datei. Sie benötigt weder Python noch Internet.

## Grenzen und Qualität

Linguistische Prüfung durch Muttersprachler steht aus. Keine Zertifizierung als offizieller Sprachkurs. Änderungen an Wortschatz, Grammatik, UI und Befehlen bitte mit Beispielen und reproduzierbaren Tests einreichen. Bei neuen Datenquellen Herkunft und Lizenz dokumentieren.
