# 🇯🇵 ことばの森 – Japanisch

[Projekt](../../README.md) · [Design-Manifest](../../DESIGN-MANIFEST.md) · [GPL-3.0-only](../../LICENSE)

## Status und Umfang

Wordwood 7.0 Entwicklungsversion mit lokalisiertem gemeinsamem 44-Orte-Abenteuer, sechs Mini-Adventures und 14 Nebenaufträgen. Der Kurs enthält 2.040 Lerneinträge (173 Grund-/Aufbaukarten und 1.867 kombinierte Ausdrücke) und 44 Satz-/Grammatikaufgaben. Die alten 2.000 Karten aus Schriftwelten 1.1 wurden ins Providerformat übernommen. B1/B2 sind kleine Beispielkurse.

## Sprachspezifische Didaktik

Hiragana, Katakana, Kanji, Lesungen, Partikel und Satzbau; Wortgrenzen nicht anhand von Leerzeichen erzwingen. Lesehilfe im Schrifttrainer optional, getrennte Lesungs-/Bedeutungsstatistik. Kanji-Lesungen sind wort- und kontextabhängig.

Engine-Strategie: `CJKStrategy / TokenizerStrategy`.

## Build

```sh
python build.py --language ja
```

Das Ergebnis ist `dist/Wordwood-7.0-Japanese.html`. Eine Datei, vollständig offline. Freigabe nach bestandenen CI-Tests.

## Schrifttrainer-Plugin

46 Hiragana, 46 Katakana, 28 Kanji-/Wortkarten (aus Schriftwelten 1.1). Für Kanji werden ausgewählte Lesungen und Bedeutungen trainiert, keine vollständige Lesungsdatenbank. Lesungsquiz, Bedeutungsquiz soweit vorhanden, umgekehrte Zeichenerkennung, Memory, optionale Lesehilfe. Das Plugin nutzt gemeinsame spaced repetition mit separaten Skill-IDs. Keine automatische Handschrifterkennung, Strichreihenfolge oder Audioübungen. Die zusätzlichen Orte sind im Baumhaus und auf der Karte erreichbar.

## Grenzen und Qualität

Linguistische Prüfung durch Muttersprachler steht aus. Keine Zertifizierung als offizieller Sprachkurs. Änderungen an Wortschatz, Grammatik, UI und Befehlen bitte mit Beispielen und reproduzierbaren Tests einreichen. Bei neuen Datenquellen Herkunft und Lizenz dokumentieren.
