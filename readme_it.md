# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood è un’avventura testuale per l’apprendimento delle lingue, giocabile offline, rivolta a bambini e ragazzi. La distribuzione di ogni lingua di destinazione consiste in **un unico file HTML**. La versione di sviluppo ha invece una struttura modulare. Il tedesco è la lingua di supporto.

## Contratto di architettura

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** è il contratto di architettura vincolante: ogni edizione giocabile deve essere interamente contenuta in **un unico file HTML**, senza risorse esterne né dipendenze di rete. GitHub Pages è soltanto un canale di distribuzione aggiuntivo.

- [editions.json](editions.json): manifesto leggibile automaticamente delle edizioni, dei provider e dei plugin necessari.
- [Plugin API v1](plugins/README.md): pagine, attività di apprendimento, luoghi del mondo, bus degli eventi, dati persistenti dei plugin e statistiche di apprendimento condivise.
- README per lingua: [EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md).

La versione di sviluppo 7.0 viene verificata con test di regressione prima del rilascio. I vecchi file HTML 6.0 restano utilizzabili autonomamente.

## Giocare

Aprire nel browser una delle sette edizioni (`Wordwood-7.1-English.html`, `Wordwood-7.1-French.html`, `Wordwood-7.1-Spanish.html`, `Wordwood-7.1-Italian.html`, `Wordwood-7.1-Turkish.html`, `Wordwood-7.1-Japanese.html`, `Wordwood-7.1-Chinese.html`). Non servono installazione, server o connessione Internet. La campagna attuale comprende 44 luoghi principali, sei mini-avventure con 18 stanze e 14 missioni secondarie ripetibili. Nelle impostazioni si possono configurare indipendentemente la modalità di gioco, l’aumento automatico della difficoltà, la lingua dell’interfaccia e il livello del corso.

## Giocare online (GitHub Pages)

Dopo l’attivazione di GitHub Pages: [Wordwood online](https://jamitzky.github.io/wordwood/). La pagina iniziale offre tutte e sette le lingue per giocare online o scaricare i file offline. L’interfaccia è disponibile in tedesco, inglese, francese, italiano, spagnolo, turco, giapponese e cinese; i corsi continuano a usare il tedesco come lingua di supporto.

Un [workflow GitHub Actions](.github/workflows/pages.yml) genera e verifica tutte e sette le edizioni a ogni push su `main` e pull request. Solo le build riuscite di `main` vengono pubblicate su Pages. Attivare la pubblicazione nel repository tramite **Settings → Pages → Build and deployment → Source → GitHub Actions**; quindi avviare manualmente il workflow in Actions se necessario. Lo ZIP del codice sorgente pubblicato corrisponde al commit compilato.

## Sviluppo

Python 3.9 o successivo è sufficiente per la build (nessun pacchetto Python esterno):

```sh
python build.py
# una sola edizione:
python build.py --language fr
# facoltativo: directory di output
python build.py --output dist
```

I risultati si trovano in `dist/`. L’HTML del gioco **non** richiede Python.

## Struttura

- `world.json`: grafo condiviso delle stanze, prerequisiti, ID degli oggetti collezionabili, azioni e collegamenti dei mini-dungeon. I comandi canonici interni sono identificatori tecnici in inglese; i comandi visibili sono forniti dal provider.
- `en.json`, `fr.json`, `es.json`, `it.json`, `tr.json`, `ja.json`, `zh.json`: dati dei provider (corso, dialoghi, enigmi, liste di parole, traduzioni, avventure localizzate, vocabolario e forme dei comandi). La localizzazione della campagna usa ID stabili delle stanze. Nessuna duplicazione della logica del mondo.
- `shell.html`: layout HTML/CSS condiviso, inclusa la console mobile delle avventure.
- `modules/`: nucleo JavaScript condiviso nell’ordine definito da `module-order.json`.
- `build.py`: combina il grafo del mondo, i dati linguistici, l’interfaccia e i moduli. Verifica gli ID e il numero di lacune.
- `examples/`: due corsi di esempio importabili (8 voci).
- `tests/`: esecuzione automatizzata nel browser (facoltativa per gli sviluppatori; richiede Playwright e Chromium).

## Pattern GoF

- **Abstract Factory:** `LanguageFactory.create(code)` seleziona le strategie delle forme lessicali, delle frasi e dei distrattori.
- **Strategy:** `EnglishLexicon`, `EnglishDistractors`, `FrenchStrategy`, `RomanceStrategy` (ES/IT), `TurkishStrategy` (TR), `CJKStrategy` e `TokenizerStrategy` (JA/ZH), `MixedReviewStrategy`, `DoublingIntervalStrategy`, `PromotionPolicy`.
- **Adapter:** `JsonPackAdapter` converte il JSON del corso nella struttura comune Card/Exercise; la normalizzazione dei comandi traduce i comandi localizzati in forme d’azione interne.
- **Facade:** `Vocabulary`, `Learning`, `Campaign`, `Mini`, `Living`, `WordTiles`.
- **Memento:** `SaveMemento` incapsula il salvataggio; `SaveStore` incapsula la memoria del browser.

Il codice sorgente contiene ancora alcune funzioni storiche non più accessibili dalla navigazione principale. Il riconoscimento dei comandi e delle forme lessicali è volutamente euristico, non si tratta di analizzatori linguistici completi. La campagna esistente, le statistiche di apprendimento e i controlli mobili sono stati mantenuti.

## Mondi della scrittura

Il giapponese e il mandarino (caratteri semplificati) utilizzano la campagna comune e il modulo di apprendimento della scrittura come plugin integrato durante la build. I cinque luoghi di apprendimento provengono da Schriftwelten 1.1: hiragana, katakana, kanji, hanzi e radicali. Ogni corso comprende 2.040 schede (1.867 espressioni combinate) e 44 esercizi di frasi/grammatica; rispettivamente 120 schede di scrittura giapponesi e 40 cinesi. Il progresso nella lettura, nel significato e nel Memory viene gestito separatamente dal motore di apprendimento condiviso. Gli esercizi di frasi CJK possono includere `tokens` didattici espliciti; `Intl.Segmenter` funge da alternativa offline. L’ordine dei tratti, il riconoscimento automatico della scrittura a mano e gli strumenti specifici per audio/toni non sono implementati.

## Altri corsi

Un corso nella stessa lingua di destinazione può essere importato **senza una nuova build** tramite Settings → Language course → Import vocabulary pack oppure Réglages → Cours de langue. In alternativa, esportare un pacchetto esistente come modello e modificarlo con un nuovo `id`. Il formato `wordwood-language-pack/1` contiene:

- `id`, `name`, `target` (`en`, `fr`, `es`, `it`, `tr`, `ja` o `zh`, secondo l’edizione), `support` (`de`).
- `entries`: `topic`, `target`, `translation`, `level` (Pre-A1/A1/A2/B1/B2). Facoltativi: `context`, `targetContext`, `accepted`, `acceptedTranslations`.
- `exercises`: `level`, `kind` (`sentence` o `gap`), `prompt`, `translation`, `answer`, `distractors` facoltativo. Negli esercizi con lacune usare un `___` per ogni token della risposta. L’array facoltativo `tokens` contiene blocchi didattici la cui concatenazione deve produrre la risposta.

Almeno 8 parole/traduzioni distinte, al massimo 10.000 voci e 1.000 esercizi di frasi. La selezione del corso vale per le nuove sessioni di esercizi; le parole fisse delle scene rimangono parte complementare della storia. Se un corso importato non contiene esercizi di frasi adatti, si usano quelli corrispondenti del corso integrato. I livelli QCER sono proposte didattiche, non corsi certificati.

## Test

`python build.py` genera tutte le edizioni definite nel manifesto. `python tests/single-file-audit.py` verifica il contratto del file unico in una directory dist pulita. `python tests/offline-plugin-test.py` apre file HTML isolati tramite file:// con rete disattivata e verifica il progresso dei plugin, Skip, l’archiviazione e Reset. I test esistenti della campagna e dei dispositivi mobili si applicano a tutte le edizioni della campagna.

## Nuove lingue di destinazione

1. Creare un JSON del provider seguendo `en.json` o `fr.json`; aggiungere i dati del corso e scene localizzate per tutti gli ID del grafo del mondo.
2. Implementare le forme lessicali, la normalizzazione, i distrattori, i sinonimi dei comandi e i testi dell’interfaccia specifici della lingua; registrare il provider in `LanguageFactory` e `Language`.
3. Aggiungere l’edizione e i plugin a `editions.json` e verificare con i test nel browser.

Non occorre copiare il motore per ogni lingua. I moduli linguistici non vengono però tradotti automaticamente; inserire soltanto una lista di parole non basta a creare una nuova lingua di destinazione completa. L’importazione a runtime di nuovi provider completi non è ancora implementata.

## Limiti noti

Le edizioni francese, italiana e spagnola utilizzano dati lessicali di base esistenti ed estensioni appena scritte. ES e IT hanno ciascuna 2.040 schede e 69 esercizi di frasi/lacune. Le storie sono localizzazioni riscritte, non traduzioni letterali. La grammatica e le traduzioni non sono state completamente revisionate da madrelingua. Alcuni testi storici dell’interfaccia o degli aiuti possono ancora provenire dal codice base inglese o ripiegare sul tedesco. Le nuove edizioni ES/IT sono state verificate con i test della campagna e per dispositivi mobili. La persistenza effettiva di LocalStorage all’apertura di un HTML locale non è stata verificata in modo conclusivo a causa delle restrizioni di navigazione dell’ambiente di test; la logica di archiviazione è stata provata con memoria del browser simulata. Le mini-avventure sono storie originali ispirate a Zork, non porting dei giochi originali.

## Licenza

Wordwood è distribuito con la GNU General Public License, versione 3 (GPL-3.0-only). Il testo integrale è in [LICENSE](LICENSE). L’utilizzo, la modifica e la redistribuzione sono consentiti alle condizioni della licenza. La redistribuzione di versioni modificate è soggetta in particolare ai requisiti GPLv3 relativi alla disponibilità del codice sorgente corrispondente e al mantenimento della licenza.

## Edizione turca — Kelime Ormanı

Il turco arricchisce il mondo comune con 44 luoghi principali e sei mini-avventure. Il corso contiene 2.130 voci di apprendimento (570 schede di base e avanzate e 1.560 combinazioni tempo/verbo) e 96 esercizi di frasi e lacune. La specifica `TurkishStrategy` mantiene i suffissi uniti alla parola, distingue le categorie grammaticali per i distrattori e applica le regole turche di maiuscole e minuscole. Comandi come `feneri al` e `kuzeye git` vengono associati alle stesse azioni interne. I livelli sono proposte didattiche; resta da effettuare la revisione da parte di madrelingua e alcuni testi dell’interfaccia ripiegano sul tedesco o sull’inglese.

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

Tutte e sette le edizioni includono i plugin facoltativi `speech` e `listening`. I pulsanti con altoparlante e la modalità lenta leggono ad alta voce i testi visibili delle scene, i blocchi di parole selezionati, le soluzioni, le risposte confermate e le schede di scrittura. Nel Bosco dei suoni viene pronunciata una parola e il giocatore ne sceglie il significato in tedesco. La comprensione orale (`listening`) è salvata come abilità separata della scheda. Impostazioni: voce locale, velocità, lettura automatica delle risposte corrette e dei testi delle avventure (entrambe disattivate per impostazione predefinita). Si usano solo voci adatte indicate dal browser come locali. Nessun TTS cloud, microfono, riconoscimento vocale o download nel gioco. Se manca una voce adatta, le funzioni audio sono disattivate; il resto della foresta continua a funzionare offline senza modifiche. La qualità audio dipende dal sistema operativo; per i kanji il modulo di scrittura usa la lettura in kana memorizzata. La pronuncia effettiva degli hanzi e dei singoli caratteri dipende dal contesto.

- [Plugin vocale](plugins/speech/README.md)
- `python tests/speech-test.py`: voci simulate del browser per voci locali, di lingua errata o remote, voci mancanti, errori di sintesi, quiz di ascolto e salvataggio. Nessuna valutazione della qualità acustica.
