# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood, çocuklar ve gençler için çevrimdışı oynanabilen, dil öğrenmeye yönelik bir metin macerasıdır. Her hedef dilin dağıtımı **tek bir HTML dosyasından** oluşur. Geliştirme sürümü ise modüler bir yapıya sahiptir. Destek dili Almancadır.

## Mimari sözleşme

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** bağlayıcı mimari sözleşmedir: oynanabilir her sürüm, harici kaynak veya ağ bağımlılığı olmadan tamamen **tek bir HTML dosyası** içinde yer almalıdır. GitHub Pages yalnızca ek bir dağıtım kanalıdır.

- [editions.json](editions.json): sürümlerin, sağlayıcıların ve gerekli eklentilerin makine tarafından okunabilen manifestosu.
- [Plugin API v1](plugins/README.md): sayfalar, öğrenme etkinlikleri, oyun dünyasındaki yerler, olay veri yolu, kalıcı eklenti verileri ve ortak öğrenme istatistikleri.
- Dillere özel README dosyaları: [EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md).

7.0 geliştirme sürümü yayımlanmadan önce regresyon testleriyle doğrulanır. Eski 6.0 HTML dosyaları bağımsız olarak kullanılmaya devam edilebilir.

## Oynama

Yedi sürümden birini (`Wordwood-7.1-English.html`, `Wordwood-7.1-French.html`, `Wordwood-7.1-Spanish.html`, `Wordwood-7.1-Italian.html`, `Wordwood-7.1-Turkish.html`, `Wordwood-7.1-Japanese.html`, `Wordwood-7.1-Chinese.html`) tarayıcıda açın. Kurulum, sunucu veya internet bağlantısı gerekmez. Mevcut ana macera 44 ana mekân, toplam 18 odalı altı mini macera ve tekrarlanabilir 14 yan görev içerir. Ayarlardan oyun modu, otomatik zorluk artışı, arayüz dili ve kurs seviyesi birbirinden bağımsız olarak belirlenebilir.

## Çevrimiçi oynama (GitHub Pages)

GitHub Pages etkinleştirildikten sonra: [Wordwood çevrimiçi](https://jamitzky.github.io/wordwood/). Ana sayfa, yedi dilin tamamını çevrimiçi oynama ve çevrimdışı indirme seçenekleriyle sunar. Ana sayfanın arayüzü Almanca, İngilizce, Fransızca, İtalyanca, İspanyolca, Türkçe, Japonca ve Çince olarak kullanılabilir; kursların destek dili Almanca olmaya devam eder.

Bir [GitHub Actions iş akışı](.github/workflows/pages.yml), `main` dalına yapılan push işlemlerinde ve pull request'lerde yedi sürümü de derler ve test eder. Yalnızca `main` dalındaki başarılı derlemeler Pages üzerinde yayımlanır. Depoda **Settings → Pages → Build and deployment → Source → GitHub Actions** seçeneğiyle yayını etkinleştirin; gerekirse Actions üzerinden iş akışını elle başlatın. Yayımlanan kaynak kodu ZIP dosyası derlenen commit ile eşleşir.

## Geliştirme

Derleme için Python 3.9 veya daha yeni bir sürüm yeterlidir (harici Python paketi gerekmez):

```sh
python build.py
# yalnızca bir sürüm:
python build.py --language fr
# isteğe bağlı: çıktı dizini
python build.py --output dist
```

Sonuçlar `dist/` dizinindedir. Oyunun HTML dosyası Python **gerektirmez**.

## Yapı

- `world.json`: ortak oda grafiği, ön koşullar, toplanabilir nesne kimlikleri, mini zindan eylemleri ve bağlantıları. İç kanonik mini komutlar İngilizce adlandırılmış teknik kimliklerdir; görünen komutlar sağlayıcıdan gelir.
- `en.json`, `fr.json`, `es.json`, `it.json`, `tr.json`, `ja.json`, `zh.json`: sağlayıcı verileri (kurs, diyaloglar, bulmacalar, kelime listeleri, çeviriler, yerelleştirilmiş maceralar, komut sözlüğü ve komut biçimleri). Ana maceranın yerelleştirilmesi sabit oda kimliklerini kullanır. Dünya mantığı çoğaltılmaz.
- `shell.html`: mobil macera konsolu dâhil ortak HTML/CSS düzeni.
- `modules/`: `module-order.json` dosyasındaki sıraya göre ortak JavaScript çekirdeği.
- `build.py`: dünya grafiğini, dil verilerini, arayüzü ve modülleri birleştirir. Kimlikleri ve boşluk sayısını denetler.
- `examples/`: içe aktarılabilen iki örnek kurs (8 girdi).
- `tests/`: otomatik tarayıcı testleri (geliştiriciler için isteğe bağlı; Playwright ve Chromium gerektirir).

## GoF tasarım kalıpları

- **Abstract Factory:** `LanguageFactory.create(code)` kelime biçimi, cümle ve çeldirici stratejilerini seçer.
- **Strategy:** `EnglishLexicon`, `EnglishDistractors`, `FrenchStrategy`, `RomanceStrategy` (ES/IT), `TurkishStrategy` (TR), `CJKStrategy` ve `TokenizerStrategy` (JA/ZH), `MixedReviewStrategy`, `DoublingIntervalStrategy`, `PromotionPolicy`.
- **Adapter:** `JsonPackAdapter` kurs JSON verisini ortak Card/Exercise yapısına dönüştürür; komut normalleştirmesi yerelleştirilmiş komutları iç eylem biçimlerine çevirir.
- **Facade:** `Vocabulary`, `Learning`, `Campaign`, `Mini`, `Living`, `WordTiles`.
- **Memento:** `SaveMemento` oyun kaydını, `SaveStore` tarayıcı depolamasını kapsüller.

Kaynak kodda hâlâ ana gezinme menüsünden erişilemeyen bazı eski işlevler vardır. Komut ve kelime biçimi tanıma bilinçli olarak sezgisel yöntemlere dayanır; eksiksiz dil çözümleyicileri değildir. Mevcut ana macera, öğrenme istatistikleri ve mobil kontroller korunmuştur.

## Yazı dünyaları

Japonca ve Mandarin Çincesi (basitleştirilmiş karakterler), ortak ana macerayı ve derleme sırasında eklenen yazı eğitmeni eklentisini kullanır. Beş öğrenme mekânı Schriftwelten 1.1 sürümünden gelir: hiragana, katakana, kanji, hanzi ve radikaller. Her kursta 2.040 kart (1.867 birleşik ifade) ve 44 cümle/dil bilgisi alıştırması vardır; ayrıca sırasıyla 120 Japonca ve 40 Çince yazı kartı bulunur. Okuma, anlam ve eşleştirme oyunundaki ilerleme ortak öğrenme motoru tarafından ayrı ayrı takip edilir. CJK cümle alıştırmaları açıkça tanımlanmış öğretici `tokens` içerebilir; `Intl.Segmenter` çevrimdışı yedek yöntemdir. Çizgi sırası, otomatik el yazısı tanıma ve özel ses/ton eğitmenleri henüz uygulanmamıştır.

## Diğer kurslar

Aynı hedef dilde bir kurs **yeniden derleme yapmadan** Settings → Language course → Import vocabulary pack veya Réglages → Cours de langue üzerinden içe aktarılabilir. Alternatif olarak mevcut bir paketi şablon olarak dışa aktarın ve yeni bir `id` ile değiştirin. `wordwood-language-pack/1` biçimi şunları içerir:

- `id`, `name`, `target` (sürüme uygun `en`, `fr`, `es`, `it`, `tr`, `ja` veya `zh`), `support` (`de`).
- `entries`: `topic`, `target`, `translation`, `level` (Pre-A1/A1/A2/B1/B2). İsteğe bağlı: `context`, `targetContext`, `accepted`, `acceptedTranslations`.
- `exercises`: `level`, `kind` (`sentence` veya `gap`), `prompt`, `translation`, `answer`, isteğe bağlı `distractors`. Boşluk doldurma alıştırmalarında her cevap tokeni için bir `___` kullanılır. İsteğe bağlı `tokens` dizisi, birleştirildiğinde cevabı oluşturan öğretici yapı taşlarını içerir.

En az 8 farklı kelime/çeviri, en fazla 10.000 girdi ve 1.000 cümle alıştırması. Kurs seçimi yeni alıştırma turları için geçerlidir; sahnelerin sabit kelimeleri hikâyenin tamamlayıcı parçaları olarak kalır. İçe aktarılan kursta uygun cümle alıştırmaları yoksa yerleşik kurstaki ilgili alıştırmalar kullanılır. CEFR seviyeleri pedagojik önerilerdir, sertifikalı dil kursları değildir.

## Testler

`python build.py` manifestoda tanımlanan tüm sürümleri derler. `python tests/single-file-audit.py` temiz bir dist dizininde tek dosya sözleşmesini denetler. `python tests/offline-plugin-test.py` ağ kapalıyken yalıtılmış HTML dosyalarını file:// üzerinden açar ve eklenti öğrenme ilerlemesini, Skip, depolama ve Reset işlevlerini test eder. Mevcut ana macera ve mobil testler tüm ana macera sürümlerinde çalışır.

## Yeni hedef diller

1. `en.json` veya `fr.json` örneğine göre sağlayıcı JSON dosyası oluşturun; dünya grafiğindeki tüm kimlikler için kurs verilerini ve yerelleştirilmiş sahneleri ekleyin.
2. Dile özgü kelime biçimlerini, normalleştirmeyi, çeldiricileri, komut eş anlamlılarını ve arayüz metinlerini uygulayın; sağlayıcıyı `LanguageFactory` ve `Language` içinde kaydedin.
3. Sürümü ve eklentileri `editions.json` dosyasına ekleyip tarayıcı testleriyle doğrulayın.

Motoru her dil için kopyalamak gerekmez. Ancak dil modülleri otomatik olarak çevrilmez; yalnızca bir kelime listesi eklemek eksiksiz bir yeni hedef dil oluşturmaz. Çalışma zamanında eksiksiz yeni sağlayıcıları içe aktarma henüz uygulanmamıştır.

## Bilinen sınırlamalar

Fransızca, İtalyanca ve İspanyolca sürümleri mevcut temel kelime verilerini ve yeni yazılmış ek içerikleri kullanır. ES ve IT sürümlerinin her biri 2.040 kurs kartı ve 69 cümle/boşluk alıştırması içerir. Hikâyeler yeniden yazılmış yerelleştirmelerdir, birebir çeviriler değildir. Dil bilgisi ve çeviriler ana dili konuşan kişiler tarafından tamamen incelenmemiştir. Bazı eski arayüz ve yardım metinleri hâlâ İngilizce temel koddan gelebilir veya Almancaya dönebilir. Yeni ES/IT sürümleri ana macera ve mobil testlerle doğrulanmıştır. Yerel HTML dosyası açıldığında LocalStorage verilerinin gerçekten kalıcı olması, test ortamının gezinme sınırlamaları nedeniyle kesin olarak doğrulanmamıştır; depolama mantığı simüle edilmiş tarayıcı depolamasıyla test edilmiştir. Mini maceralar Zork'tan esinlenen özgün hikâyelerdir, özgün oyunların portları değildir.

## Lisans

Wordwood, GNU General Public License sürüm 3 (GPL-3.0-only) ile lisanslanmıştır. Lisansın tam metni [LICENSE](LICENSE) dosyasındadır. Lisans koşullarına uygun olarak kullanma, değiştirme ve yeniden dağıtma serbesttir. Değiştirilmiş sürümlerin yeniden dağıtımında özellikle ilgili kaynak kodun sağlanması ve lisansın korunmasına ilişkin GPLv3 koşulları geçerlidir.

## Türkçe sürüm — Kelime Ormanı

Türkçe, ortak dünyayı 44 ana mekân ve altı mini macerayla tamamlar. Kurs 2.130 öğrenme girdisi (570 temel ve ileri düzey kart ile 1.560 zaman/fiil birleşimi) ve 96 cümle/boşluk alıştırması içerir. Kendine özgü `TurkishStrategy` ekleri kelimeye bağlı tutar, çeldiriciler için sözcük türlerini ayırt eder ve Türkçe büyük/küçük harf kurallarını kullanır. `feneri al` ve `kuzeye git` gibi komutlar aynı iç eylemlerle eşleştirilir. Seviyeler pedagojik önerilerdir; ana dili konuşan kişilerin incelemesi henüz tamamlanmamıştır ve bazı arayüz metinleri Almanca veya İngilizceye döner.

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

Yedi sürümün tamamı isteğe bağlı `speech` ve `listening` eklentilerini içerir. Hoparlör düğmeleri ve yavaş mod; görünen sahne metinlerini, seçilen kelime parçalarını, çözümleri, doğrulanan cevapları ve yazı kartlarını seslendirir. Dinleme Ormanı'nda bir kelime seslendirilir ve oyuncu Almanca anlamını seçer. Dinlediğini anlama (`listening`) kurs kartının ayrı bir becerisi olarak kaydedilir. Ayarlar: yerel ses, hız, doğru cevapları ve macera metinlerini otomatik seslendirme (ikisi de varsayılan olarak kapalı). Yalnızca tarayıcının yerel olarak bildirdiği uygun sesler kullanılır. Bulut TTS, mikrofon, konuşma tanıma veya oyun içi indirme yoktur. Uygun ses bulunmadığında ses işlevleri devre dışı kalır; ormanın geri kalanı çevrimdışı ve değişmeden çalışır. Ses kalitesi işletim sistemine bağlıdır; kanji kartlarında yazı eğitmeni kayıtlı kana okunuşunu kullanır. Hanzi ve tekil karakterlerin gerçek telaffuzu bağlama bağlıdır.

- [Seslendirme eklentisi](plugins/speech/README.md)
- `python tests/speech-test.py`: yerel, yanlış dildeki ve uzak sesler, eksik sesler, sentez hataları, dinleme testleri ve depolama için simüle edilmiş tarayıcı sesleri. Akustik kalite değerlendirmesi yapılmaz.
