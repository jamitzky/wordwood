# 🇹🇷 Kelime Ormanı

[Projekt](../../README.md) · [Design-Manifest](../../DESIGN-MANIFEST.md) · [GPL-3.0-only](../../LICENSE)

## Status und Umfang

Wordwood-6.0-Kampagne, übernommen in die 7.0-Entwicklungsversion: 2.130 Lerneinträge (einschließlich kombinierter Ausdrücke), 96 Satz-/Grammatikaufgaben, 44 Hauptorte, sechs Mini-Adventures und 14 Nebenaufträge. Deutsch als Stützsprache; Menüs in Deutsch oder Zielsprache. Die angegebenen Niveaus Pre-A1–B2 sind didaktische Vorschläge.

## Sprachspezifische Didaktik

Kein bestimmter Artikel, Suffixe und Vokalharmonie, Kasus, Possessivformen, türkische Groß-/Kleinschreibung und Objekt-Verb-Kommandos. 570 Grund-/Aufbaukarten und 1.560 Zeit-/Verb-Kombinationen.

Engine-Strategie: `TurkishStrategy`.

## Build

```sh
python build.py --language tr
```

Das Ergebnis unter `dist/` ist eine einzelne HTML-Datei. Sie benötigt weder Python noch Internet.

## Grenzen und Qualität

Linguistische Prüfung durch Muttersprachler steht aus. Keine Zertifizierung als offizieller Sprachkurs. Änderungen an Wortschatz, Grammatik, UI und Befehlen bitte mit Beispielen und reproduzierbaren Tests einreichen. Bei neuen Datenquellen Herkunft und Lizenz dokumentieren.
