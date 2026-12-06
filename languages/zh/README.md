# 🇨🇳 词语森林 – Chinesisch

[Projekt](../../README.md) · [Design-Manifest](../../DESIGN-MANIFEST.md) · [GPL-3.0-only](../../LICENSE)

## Status und Umfang

In Entwicklung auf dem Wordwood-7-Branch. Grundlage: Schriftwelten 1.1 mit 2.000 Lerneinträgen pro Sprache. Die vollständige Wordwood-Kampagne ist erst nach Lokalisierung und End-to-End-Tests freizugeben.

## Sprachspezifische Didaktik

Mandarin, vereinfachte Schriftzeichen, Pinyin mit Tonzeichen, Radikale, Zeichenkomponenten, Zähleinheitswörter und Satzbau. Töne bleiben bei Lesungsübungen unterscheidbar. Traditionelle Zeichen und akustische Übungen sind nicht Teil des ersten Releases.

Engine-Strategie: `CJK tokenizer/lexical strategy (Entwicklung)`.

## Build

Eine eigenständige Edition wird über `editions.json` registriert. Bis zur Freigabe müssen Provider, Plugins und Browser-Tests vollständig sein.

## Grenzen und Qualität

Linguistische Prüfung durch Muttersprachler steht aus. Keine Zertifizierung als offizieller Sprachkurs. Änderungen an Wortschatz, Grammatik, UI und Befehlen bitte mit Beispielen und reproduzierbaren Tests einreichen. Bei neuen Datenquellen Herkunft und Lizenz dokumentieren.
