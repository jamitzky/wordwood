# 🇨🇳 词语森林 – Chinesisch

[Projekt](../../README.md) · [Design-Manifest](../../DESIGN-MANIFEST.md) · [GPL-3.0-only](../../LICENSE)

## Status und Umfang

Wordwood 7.0 Entwicklungsversion mit lokalisiertem gemeinsamem 44-Orte-Abenteuer, sechs Mini-Adventures und 14 Nebenaufträgen. Der Kurs enthält 2.040 Lerneinträge (173 Grund-/Aufbaukarten und 1.867 kombinierte Ausdrücke) und 44 Satz-/Grammatikaufgaben. Die alten 2.000 Karten aus Schriftwelten 1.1 wurden ins Providerformat übernommen. B1/B2 sind kleine Beispielkurse.

## Sprachspezifische Didaktik

Mandarin, vereinfachte Schriftzeichen, Pinyin mit Tonzeichen, Radikale, Zeichenkomponenten, Zähleinheitswörter und Satzbau. Töne bleiben bei Lesungsübungen unterscheidbar. Traditionelle Zeichen und akustische Übungen sind nicht Teil des ersten Releases.

Engine-Strategie: `CJKStrategy / TokenizerStrategy`.

## Build

```sh
python build.py --language zh
```

Das Ergebnis ist `dist/Wordwood-7.0-Chinese.html`. Eine Datei, vollständig offline. Freigabe nach bestandenen CI-Tests.

## Schrifttrainer-Plugin

28 Hanzi-Karten, 12 Radikal-/Komponentenkarten (aus Schriftwelten 1.1). Pinyin-Lesungen mit Tonzeichen; Radikale werden nach Bedeutung gelernt. Lesungsquiz, Bedeutungsquiz soweit vorhanden, umgekehrte Zeichenerkennung, Memory, optionale Lesehilfe. Das Plugin nutzt gemeinsame spaced repetition mit separaten Skill-IDs. Keine automatische Handschrifterkennung, Strichreihenfolge oder Audioübungen. Die zusätzlichen Orte sind im Baumhaus und auf der Karte erreichbar.

## Grenzen und Qualität

Linguistische Prüfung durch Muttersprachler steht aus. Keine Zertifizierung als offizieller Sprachkurs. Änderungen an Wortschatz, Grammatik, UI und Befehlen bitte mit Beispielen und reproduzierbaren Tests einreichen. Bei neuen Datenquellen Herkunft und Lizenz dokumentieren.
