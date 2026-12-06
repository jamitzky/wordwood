# Wordwood Design Manifest / Architekturvertrag

**Version 1.0 – verbindliche Leitlinien für Wordwood 7 und spätere Editionen.**

Wordwood ist ein freies, offline spielbares Lernabenteuer. Der Wald wächst mit dem Wissen der Lernenden, nicht mit der Menge technischer Abhängigkeiten.

## MUST – nicht verhandelbar

1. **ONE HTML FILE.** Jede spielbare Edition muss als exakt eine eigenständige HTML-Datei ausgeliefert werden können. Kopieren, im Browser öffnen, spielen. Der gesamte zur Laufzeit benötigte Code, die Kursdaten, Abenteuer, Styles und Medien sind darin enthalten.
2. **Offline first.** Alle Lern- und Adventure-Funktionen funktionieren per `file://` ohne Netzwerk, Backend, CDN, API-Schlüssel, Service Worker, Installation oder Anmeldung. GitHub Pages ist nur ein zusätzlicher Vertriebsweg. Der Build darf Entwicklungswerkzeuge verwenden; der Spieler braucht sie nicht.
3. **Eine Engine, viele Editionen.** Kein Kopieren des Spielkerns pro Sprache. Sprache, Kurs, Welt, Schwierigkeit und Darstellung sind getrennte Verantwortlichkeiten. Lokale Varianten werden über Provider und Strategies eingebunden.
4. **Komposition statt Verzweigungswüste.** Zusätzliche Lernorte, Spiele und Seiten registrieren sich über die versionierte Plugin API. Die Engine besitzt Navigation, Lifecycle, Lernstatistik, Speicher und Belohnungen. Plugins benutzen dokumentierte Dienste, keine privaten Controller-Variablen.
5. **Daten sind keine Programme.** Importierte Wortschatz- und Abenteuerpakete sind validierte, versionierte Daten. Keine Ausführung importierten JavaScripts, HTMLs oder von Code-Strings. Ausführbare Plugins sind ausschließlich geprüfter, beim Build integrierter Quellcode. Die Plugin API ist eine Architekturgrenze, keine Sicherheits-Sandbox.
6. **Lernen durch Handeln.** Bedeutung, Lesung, Satzbau, Produktion und optional Schreiben sind unterscheidbare Fähigkeiten. Aufgaben sollen sprachlich sinnvolle Alternativen anbieten; keine künstliche Buchstabensuppe. Hint verrät nicht die Lösung. Skip zeigt sie, bringt keine Erfolgspunkte und legt die Aufgabe zur Wiederholung vor.
7. **Sprache ernst nehmen.** Unicode, Wortgrenzen, Satzbau, Flexion, alternative gültige Antworten und Schreibrichtung sind sprachabhängig. Zeichen, Lesungen und Wörter haben stabile IDs; gleiche Zeichen in verschiedenen Sprachen teilen keinen Lernstand. Für JA/ZH bevorzugen wir didaktisch kuratierte Tokens, nicht Leerzeichen als universelle Wortgrenze.
8. **Mobile first und barrierearm.** Kleine, gut lesbare Ansichten; ausreichender Kontrast; bedienbar mit Touch und Tastatur; kein ungewolltes Scrollen bei Adventure-Befehlen. Keine zwingende Ton-, Kamera- oder Spracherkennung. Deutsche Stützsprache und Zielsprache bleiben umschaltbar.
9. **Lokale Datenhoheit.** Spielstände bleiben lokal; kein Tracking. Ein Reset ist ausdrücklich bestätigt und auf die Edition begrenzt. Versionierte Zustände, Migrationen und Export/Import dürfen bestehende Lernfortschritte nicht stillschweigend zerstören. Bei gesperrtem Browserspeicher muss das Spiel mit Sitzungsspeicher weiterlaufen.
10. **Offen und reproduzierbar.** GPL-3.0-only; nachvollziehbare Herkunft und kompatible Lizenz aller eingebetteten Materialien. Der Build ist aus dem Quellcode reproduzierbar. Datenpakete werden nicht als zertifizierte GER-, JLPT- oder HSK-Kurse ausgegeben, solange sie nicht fachlich validiert sind.

## Optionaler Medienvertrag (ab 7.1)

Sprachausgabe ist eine optionale, lokale Gerätefähigkeit, kein Laufzeit-Download. Ausschließlich explizit ausgewählte Stimmen mit `localService === true` und passender Zielsprache sind erlaubt. Keine automatische Cloud-Stimme, kein Netzwerk-Fallback, keine Audio- oder Mikrofonpflicht. Das Betriebssystem stellt die Stimmen bereit; die HTML-Datei enthält keine Stimmmodelle. Bei fehlender Stimme oder Synthesefehler bleiben sämtliche bestehenden Lern- und Adventure-Funktionen nutzbar. Audioabhängige Zusatzaufgaben werden deaktiviert. Sprachpräferenzen bleiben lokal. Die tatsächliche Offlinefähigkeit und Aussprache hängen vom Browser und den installierten Systemstimmen ab. Hörverständnis ist eine separate Lernfähigkeit; eine fehlgeschlagene Wiedergabe darf keinen Lernerfolg erzeugen.

## SHOULD – technische Umsetzung

- Abstract Factory und Strategy für Sprachprovider, Normalisierung und Distraktoren.
- Registry / Dependency Injection / Mediator für Erweiterungen.
- Observer für Lernergebnisse; Command für kanonische Adventure-Aktionen.
- State und Memento für Runden, Navigation, lokale Speicherung; Composite für Lernorte und Zeichenkomponenten.
- Build-time Builder: nur deklarierte Plugins und Daten einer Edition in das HTML bündeln.
- Native DOM/SVG/CSS und die Python-Standardbibliothek bevorzugen; zusätzliche Build- und Testabhängigkeiten klein halten.
- Versionen der Plugin API und Datenformate dokumentieren. Rückwärtskompatibilität testen, vor inkompatiblen Änderungen eine Migration vorsehen.

## Definition of Done / Release-Gate

- Der Build erstellt für jede freigegebene Edition genau eine HTML-Datei. Sie funktioniert allein in einem leeren Verzeichnis, ohne Netzwerk.
- Ein automatischer HTML-Audit prüft externe Ressourcen und ausführbare Abhängigkeiten; ein Browser-Test öffnet die Datei per `file://` bei gesperrtem Netz und verfolgt unerlaubte Netzversuche.
- Alle fünf vorhandenen Kampagnen und Mini-Adventures bleiben Regressionstests. Neue Kampagnen müssen dieselben Tests bestehen; experimentelle Trainer-Profile werden ausdrücklich anders gekennzeichnet.
- Plugin-Seiten lassen sich öffnen, verlassen und wieder öffnen. Ergebnisse werden pro Sprache, Plugin, Item und Skill gespeichert; Reset und Skip werden getestet.
- Smartphone- und Desktop-Ansichten, GUI-Wechsel, Sprachpaket-Import und Wiederherstellung lokaler Zustände werden geprüft.
- Jede Sprache hat ein eigenes README mit Status, Lernumfang, Sprachbesonderheiten, Build-Anleitung und bekannten Grenzen. Neue Features ohne abgeschlossene Tests werden nicht als fertig veröffentlicht.

**Im Zweifel gilt die Ein-Datei-Prämisse vor Komfort für die Entwicklung.**
