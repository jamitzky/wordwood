# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood は、子どもや青少年向けの、オフラインで遊べる語学学習テキストアドベンチャーです。各学習対象言語の配布版は **1 つの HTML ファイル**で構成されています。一方、開発版はモジュール構造になっています。学習の補助言語はドイツ語です。

## アーキテクチャ契約

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** は遵守すべきアーキテクチャ契約です。すべてのプレイ可能なエディションは、外部リソースやネットワークに依存せず、完全に **1 つの HTML ファイル**に収まっていなければなりません。GitHub Pages は追加の配布手段にすぎません。

- [editions.json](editions.json)：エディション、プロバイダー、必要なプラグインを定義する機械可読のマニフェスト。
- [Plugin API v1](plugins/README.md)：ページ、学習活動、世界内の場所、イベントバス、永続的なプラグインデータ、共通の学習統計。
- 言語別 README：[EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md)。

開発版 7.0 はリリース前に回帰テストで検証されます。旧バージョン 6.0 の HTML ファイルも引き続き単独で利用できます。

## 遊び方

7 つのエディション（`Wordwood-7.1-English.html`、`Wordwood-7.1-French.html`、`Wordwood-7.1-Spanish.html`、`Wordwood-7.1-Italian.html`、`Wordwood-7.1-Turkish.html`、`Wordwood-7.1-Japanese.html`、`Wordwood-7.1-Chinese.html`）のいずれかをブラウザーで開きます。インストール、サーバー、インターネット接続は不要です。現在のキャンペーンには主要な場所が 44 か所、合計 18 部屋からなる 6 つのミニアドベンチャー、繰り返し遊べる 14 のサイドクエストが含まれます。設定画面からゲームモード、難易度の自動昇格、UI 言語、コースレベルを個別に設定できます。

## オンラインで遊ぶ（GitHub Pages）

GitHub Pages を有効にした後：[Wordwood オンライン](https://jamitzky.github.io/wordwood/)。トップページでは 7 言語すべてをオンラインで遊んだり、オフライン用にダウンロードしたりできます。トップページの UI はドイツ語、英語、フランス語、イタリア語、スペイン語、トルコ語、日本語、中国語に対応しています。各コースの補助言語は引き続きドイツ語です。

[GitHub Actions ワークフロー](.github/workflows/pages.yml) は、`main` への push と pull request の際に 7 つのエディションすべてをビルドし、テストします。`main` の成功したビルドのみ Pages に公開されます。リポジトリの **Settings → Pages → Build and deployment → Source → GitHub Actions** で公開を有効にし、必要に応じて Actions からワークフローを手動実行します。公開されるソースコードの ZIP はビルド対象のコミットに対応しています。

## 開発

ビルドには Python 3.9 以降があれば十分です（外部 Python パッケージは不要）。

```sh
python build.py
# 1 エディションのみ：
python build.py --language fr
# 任意：出力ディレクトリ
python build.py --output dist
```

生成物は `dist/` にあります。ゲームの HTML を実行するために Python は **不要**です。

## 構成

- `world.json`：共通の部屋グラフ、前提条件、収集アイテム ID、ミニダンジョンのアクションと接続関係。内部の標準ミニコマンドは英語名の技術的 ID であり、表示されるコマンドはプロバイダーが提供します。
- `en.json`、`fr.json`、`es.json`、`it.json`、`tr.json`、`ja.json`、`zh.json`：プロバイダーデータ（コース、会話、パズル、単語リスト、翻訳、ローカライズされた冒険、コマンド語彙と形式）。キャンペーンのローカライズには安定した部屋 ID を使用します。世界のロジックを重複させません。
- `shell.html`：モバイル用アドベンチャーコンソールを含む共通の HTML/CSS レイアウト。
- `modules/`：`module-order.json` で指定された順序の共通 JavaScript コア。
- `build.py`：世界グラフ、言語データ、UI、モジュールを統合し、ID と空欄数を検証します。
- `examples/`：インポート可能な 2 つのサンプルコース（8 項目）。
- `tests/`：自動ブラウザーテスト（開発者向けのオプション。Playwright と Chromium が必要）。

## GoF デザインパターン

- **Abstract Factory：** `LanguageFactory.create(code)` が語形、文、誤答選択肢のストラテジーを選択します。
- **Strategy：** `EnglishLexicon`、`EnglishDistractors`、`FrenchStrategy`、`RomanceStrategy` (ES/IT)、`TurkishStrategy` (TR)、`CJKStrategy` と `TokenizerStrategy` (JA/ZH)、`MixedReviewStrategy`、`DoublingIntervalStrategy`、`PromotionPolicy`。
- **Adapter：** `JsonPackAdapter` がコース JSON を共通の Card/Exercise 構造に変換します。コマンド正規化はローカライズされたコマンドを内部アクション形式に変換します。
- **Facade：** `Vocabulary`、`Learning`、`Campaign`、`Mini`、`Living`、`WordTiles`。
- **Memento：** `SaveMemento` がセーブデータを、`SaveStore` がブラウザーのストレージをカプセル化します。

ソースコードには、メインのナビゲーションからはアクセスできなくなった旧来の機能も一部残っています。コマンドや語形の認識は意図的にヒューリスティックな方式を採用しており、完全な言語パーサーではありません。従来のキャンペーン、学習統計、モバイル操作は維持されています。

## 文字の世界

日本語と標準中国語（簡体字）は、共通キャンペーンとビルド時に組み込む文字学習プラグインを使用します。5 つの学習場所は Schriftwelten 1.1 に由来します：ひらがな、カタカナ、漢字、中国語の漢字、部首。各コースには 2,040 枚の学習カード（組み合わせ表現 1,867 件）と 44 の文・文法練習があり、日本語には 120 枚、中国語には 40 枚の文字カードがあります。読み方、意味、神経衰弱の進捗は共通の Learning Engine で別々に管理します。CJK の文練習では学習用の明示的な `tokens` を指定できます。`Intl.Segmenter` はオフラインでの代替手段です。筆順、自動手書き文字認識、専用の音声・声調トレーナーは未実装です。

## その他のコース

同じ学習対象言語のコースは、Settings → Language course → Import vocabulary pack または Réglages → Cours de langue から **再ビルドせずに** インポートできます。既存のパックをテンプレートとしてエクスポートし、新しい `id` で編集することもできます。`wordwood-language-pack/1` 形式には以下が含まれます。

- `id`、`name`、`target`（エディションに対応する `en`、`fr`、`es`、`it`、`tr`、`ja` または `zh`）、`support`（`de`）。
- `entries`：`topic`、`target`、`translation`、`level`（Pre-A1/A1/A2/B1/B2）。任意項目：`context`、`targetContext`、`accepted`、`acceptedTranslations`。
- `exercises`：`level`、`kind`（`sentence` または `gap`）、`prompt`、`translation`、`answer`、任意の `distractors`。穴埋め問題では回答トークン 1 個につき `___` を 1 つ指定します。任意の配列 `tokens` は、連結すると回答になる学習用の構成要素です。

異なる単語・訳語が最低 8 件、最大 10,000 項目、文練習は最大 1,000 件です。コースの選択は新しい練習ラウンドに適用されます。場面固有の単語は補足として物語に残ります。インポートしたコースに適切な文練習がない場合は、組み込みコースの該当する練習を使用します。CEFR のレベルは教育上の目安であり、認定された語学コースではありません。

## テスト

`python build.py` はマニフェストに定義されたすべてのエディションをビルドします。`python tests/single-file-audit.py` はクリーンな dist ディレクトリで単一ファイル契約を検証します。`python tests/offline-plugin-test.py` はネットワークを無効にして独立した HTML ファイルを file:// で開き、プラグインの学習進捗、Skip、ストレージ、Reset をテストします。既存のキャンペーンテストとモバイルテストはすべてのキャンペーンエディションを対象とします。

## 新しい学習対象言語

1. `en.json` または `fr.json` を参考にプロバイダー JSON を作成し、世界グラフ内のすべての ID に対応するコースデータとローカライズされた場面を追加します。
2. 言語固有の語形、正規化、誤答選択肢、コマンドの同義語、UI テキストを実装し、プロバイダーを `LanguageFactory` と `Language` に登録します。
3. エディションとプラグインを `editions.json` に追加し、ブラウザーテストで検証します。

言語ごとにエンジンをコピーする必要はありません。ただし、言語モジュールは自動翻訳されるわけではなく、単語リストを追加するだけでは完全な新言語にはなりません。実行時に完全な新規プロバイダーをインポートする機能は未実装です。

## 既知の制限

フランス語、イタリア語、スペイン語のエディションは既存の基本語彙データと新規作成した拡張データを使用しています。ES と IT はそれぞれ 2,040 枚のコースカードと 69 の文・穴埋め練習を含みます。物語は新たに書き直されたローカライズであり、逐語訳ではありません。文法や翻訳はまだ母語話者による全面的な確認を受けていません。一部の旧来の UI やヒントは英語の基盤コードに由来するか、ドイツ語にフォールバックすることがあります。新しい ES/IT エディションはキャンペーンテストとモバイルテストで検証されています。ローカル HTML を開いた際の実際の LocalStorage の永続性は、テスト環境のナビゲーション制限により最終的な確認ができていません。ストレージのロジックは模擬ブラウザーストレージでテストされています。ミニアドベンチャーは Zork に着想を得た独自の物語であり、原作ゲームの移植ではありません。

## ライセンス

Wordwood は GNU General Public License バージョン 3（GPL-3.0-only）の下で提供されます。ライセンス全文は [LICENSE](LICENSE) にあります。ライセンスの条件に従って使用、改変、再配布できます。改変版を配布する際は、特に対応するソースコードの提供とライセンスの維持に関する GPLv3 の条件が適用されます。

## トルコ語版 — Kelime Ormanı

トルコ語版は共通の世界を 44 の主要な場所と 6 つのミニアドベンチャーで拡張します。コースには 2,130 の学習項目（基礎・発展カード 570 枚、時・動詞の組み合わせ 1,560 件）と 96 の文・穴埋め練習があります。独自の `TurkishStrategy` は接尾辞を語に付けたまま扱い、誤答選択肢の品詞を区別し、トルコ語の大文字・小文字規則を使用します。`feneri al` や `kuzeye git` などのコマンドは共通の内部アクションに対応します。レベルは教育上の目安であり、母語話者による確認は今後の課題です。一部の UI テキストはドイツ語または英語にフォールバックします。

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

7 つのエディションすべてにオプションの `speech` と `listening` プラグインが含まれます。スピーカーボタンと低速モードで、表示されている場面の文章、選択した単語タイル、解答、確定した回答、文字カードを読み上げます。聞き取りの森では単語を聞いて、ドイツ語の意味を選択します。聞き取り能力（`listening`）はコースカードの独立したスキルとして保存されます。設定項目は端末の音声、速度、正解と冒険の文章の自動読み上げ（いずれも既定では無効）です。ブラウザーがローカルと報告した適切な音声のみを使用します。クラウド TTS、マイク、音声認識、ゲーム内ダウンロードはありません。適切な音声がない場合は音声機能が無効になり、残りの機能は従来どおりオフラインで動作します。音質は OS に依存します。漢字カードでは登録されたかなの読みを使います。中国語の漢字や単独の文字の実際の発音は文脈によって異なります。

- [読み上げプラグイン](plugins/speech/README.md)
- `python tests/speech-test.py`：ローカル音声、誤った言語の音声、リモート音声、音声がない場合、合成エラー、聞き取りクイズ、ストレージを模擬ブラウザー音声でテストします。音響品質の評価は行いません。
