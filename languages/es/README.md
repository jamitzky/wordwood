# 🇪🇸 Bosque de Palabras

[Projekt](../../README.md) · [Design-Manifest](../../DESIGN-MANIFEST.md) · [GPL-3.0-only](../../LICENSE)

## Status und Umfang

Wordwood-6.0-Kampagne, übernommen in die 7.0-Entwicklungsversion: 2.040 Lerneinträge (einschließlich kombinierter Ausdrücke), 69 Satz-/Grammatikaufgaben, 44 Hauptorte, sechs Mini-Adventures und 14 Nebenaufträge. Deutsch als Stützsprache; Menüs in Deutsch oder Zielsprache. Die angegebenen Niveaus Pre-A1–B2 sind didaktische Vorschläge.

## Sprachspezifische Didaktik

Genus, Artikel, Verbflexion, Pronomen und die üblichen spanischen Adventure-Befehle. Regionale Varianten sind noch nicht vollständig erfasst.

Engine-Strategie: `RomanceStrategy (ES)`.

## Build

```sh
python build.py --language es
```

Das Ergebnis unter `dist/` ist eine einzelne HTML-Datei. Sie benötigt weder Python noch Internet.

## Grenzen und Qualität

Linguistische Prüfung durch Muttersprachler steht aus. Keine Zertifizierung als offizieller Sprachkurs. Änderungen an Wortschatz, Grammatik, UI und Befehlen bitte mit Beispielen und reproduzierbaren Tests einreichen. Bei neuen Datenquellen Herkunft und Lizenz dokumentieren.
