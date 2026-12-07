# Vokabelwald — Deutsch als Fremdsprache / German as a foreign language

[Hauptprojekt](../../README.md) · [Design-Manifest](../../DESIGN-MANIFEST.md) · [Spielen](https://jamitzky.github.io/wordwood/Wordwood-7.1-German.html) (nach Deployment)

Die Deutsch-Edition verwendet **Englisch als Stützsprache**. Die Oberfläche lässt sich zwischen Deutsch und Englisch umschalten. 2.173 Kurskarten aus den umgekehrten EN–DE-Paaren mit ergänzten bestimmten Artikeln, darunter kombinierte Ausdrücke; 112 Satz- und Lückenübungen. Die zusätzlichen deutschen Übungen behandeln Genus, Akkusativ, Dativ, Verbformen, trennbare Verben, Perfekt, Nebensatzstellung, Konjunktiv und Genitiv. Die Kursstufen Pre-A1–B2 sind didaktische Vorschläge, keine zertifizierten Kurse.

44 Hauptorte, sechs Mini-Abenteuer mit deutschen Befehlen, Nebenaufträge, Memory, lokale Sprachausgabe und Hörwald. Die deutschen Antworten und Geschichten stammen aus den bilingualen Daten bzw. eigens erstellten deutschen Aufgaben; sprachliche und didaktische Prüfung bleibt erforderlich. Die Engine verwendet weiterhin das historische Feld `Card.de` für die Stützsprache, hier Englisch.

## Build

```sh
python build.py --language de
```

Ergebnis: `dist/Wordwood-7.1-German.html` — vollständig offline, ohne Server oder Installation. Für Audio muss eine lokale deutsche Systemstimme verfügbar sein. Eigene JSON-Kurspakete verwenden `target: "de"` und `support: "en"`.

## English

Learn German with English support, using the same forest adventure as the other Wordwood editions. Switch the interface between English and German. The course includes German vocabulary, articles, cases, sentence and gap exercises, and German interactive-fiction commands. Listening and text-to-speech require a compatible local German voice; the rest of the game works offline without audio. Course levels and translations still need pedagogical review.

GPL-3.0-only.
