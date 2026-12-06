# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood 是一款面向儿童和青少年的离线语言学习文字冒险游戏。每种目标语言的发行版均由 **单个 HTML 文件**组成，而开发版本采用模块化结构。德语是学习辅助语言。

## 架构契约

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** 是具有约束力的架构契约：每个可玩的版本必须完整包含在 **单个 HTML 文件**中，不依赖外部资源或网络。GitHub Pages 仅作为额外的分发渠道。

- [editions.json](editions.json)：机器可读的版本、语言提供器和所需插件清单。
- [Plugin API v1](plugins/README.md)：页面、学习活动、游戏地点、事件总线、持久化插件数据和共享学习统计。
- 各语言专用 README：[EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md)。

开发版 7.0 在发布前通过回归测试进行验证。旧版 6.0 的 HTML 文件仍可独立使用。

## 开始游戏

在浏览器中打开七个版本之一（`Wordwood-7.1-English.html`、`Wordwood-7.1-French.html`、`Wordwood-7.1-Spanish.html`、`Wordwood-7.1-Italian.html`、`Wordwood-7.1-Turkish.html`、`Wordwood-7.1-Japanese.html`、`Wordwood-7.1-Chinese.html`）。无需安装、服务器或互联网连接。当前主线包含 44 个主要地点、共 18 个房间的六个迷你冒险，以及 14 个可重复完成的支线任务。在设置中可以独立调整游戏模式、难度自动提升、界面语言和课程级别。

## 在线游戏（GitHub Pages）

启用 GitHub Pages 后：[在线体验 Wordwood](https://jamitzky.github.io/wordwood/)。首页提供全部七种语言的在线游戏和离线下载。首页界面支持德语、英语、法语、意大利语、西班牙语、土耳其语、日语和中文；课程仍以德语为辅助语言。

[GitHub Actions 工作流](.github/workflows/pages.yml) 在向 `main` 分支推送或提交 pull request 时构建并测试全部七个版本。只有 `main` 分支的成功构建才会发布到 Pages。在仓库的 **Settings → Pages → Build and deployment → Source → GitHub Actions** 中启用发布；必要时在 Actions 中手动启动工作流。发布的源代码 ZIP 压缩包与构建所用的提交相对应。

## 开发

构建仅需 Python 3.9 或更新版本（无需外部 Python 软件包）：

```sh
python build.py
# 仅构建一个版本：
python build.py --language fr
# 可选：输出目录
python build.py --output dist
```

构建结果位于 `dist/`。运行游戏 HTML 文件 **不需要** Python。

## 项目结构

- `world.json`：共享房间图、前置条件、可收集物品 ID、迷你地牢的动作与连接关系。内部规范化迷你指令采用英语命名的技术 ID；玩家可见的指令由语言提供器提供。
- `en.json`、`fr.json`、`es.json`、`it.json`、`tr.json`、`ja.json`、`zh.json`：语言提供器数据（课程、对话、谜题、词汇表、翻译、本地化冒险、指令词汇及形式）。主线本地化使用稳定的房间 ID，不重复实现游戏世界逻辑。
- `shell.html`：共享 HTML/CSS 布局，包括移动端冒险控制台。
- `modules/`：共享 JavaScript 核心，按 `module-order.json` 中指定的顺序加载。
- `build.py`：整合世界图、语言数据、用户界面和模块，检查 ID 和填空数量。
- `examples/`：两个可导入的示例课程（8 个条目）。
- `tests/`：自动化浏览器测试（开发者可选；需要 Playwright 和 Chromium）。

## GoF 设计模式

- **Abstract Factory（抽象工厂）：** `LanguageFactory.create(code)` 选择词形、句子和干扰项策略。
- **Strategy（策略）：** `EnglishLexicon`、`EnglishDistractors`、`FrenchStrategy`、`RomanceStrategy`（ES/IT）、`TurkishStrategy`（TR）、`CJKStrategy` 和 `TokenizerStrategy`（JA/ZH）、`MixedReviewStrategy`、`DoublingIntervalStrategy`、`PromotionPolicy`。
- **Adapter（适配器）：** `JsonPackAdapter` 将课程 JSON 转换为统一的 Card/Exercise 结构；指令规范化将本地化指令转换为内部动作形式。
- **Facade（外观）：** `Vocabulary`、`Learning`、`Campaign`、`Mini`、`Living`、`WordTiles`。
- **Memento（备忘录）：** `SaveMemento` 封装游戏存档；`SaveStore` 封装浏览器存储。

源代码中仍保留一些无法通过主导航访问的历史功能。指令和词形识别有意采用启发式方法，并非完整的语言解析器。原有主线、学习统计及移动端控制方式均得以保留。

## 文字世界

日语和普通话（简体字）使用共享主线及构建时集成的文字学习插件。五个学习地点源自 Schriftwelten 1.1：平假名、片假名、日语汉字、中文汉字和部首。每门课程包含 2,040 张学习卡（其中 1,867 个组合表达）和 44 道句子/语法练习；日语另有 120 张文字卡，中文另有 40 张文字卡。读音、含义和记忆配对游戏的学习进度由共享学习引擎分别管理。中日韩（CJK）句子练习可以显式提供教学用 `tokens`；`Intl.Segmenter` 作为离线备用方案。笔顺、自动手写识别和专用音频/声调训练器尚未实现。

## 其他课程

同一目标语言的课程可以通过 Settings → Language course → Import vocabulary pack 或 Réglages → Cours de langue 导入，**无需重新构建**。也可以导出现有课程包作为模板，使用新的 `id` 进行修改。`wordwood-language-pack/1` 格式包含：

- `id`、`name`、`target`（与版本匹配的 `en`、`fr`、`es`、`it`、`tr`、`ja` 或 `zh`）、`support`（`de`）。
- `entries`：`topic`、`target`、`translation`、`level`（Pre-A1/A1/A2/B1/B2）。可选字段：`context`、`targetContext`、`accepted`、`acceptedTranslations`。
- `exercises`：`level`、`kind`（`sentence` 或 `gap`）、`prompt`、`translation`、`answer`，可选 `distractors`。填空题中每个答案 token 对应一个 `___`。可选的 `tokens` 数组包含教学用构成单元，拼接后必须得到答案。

至少包含 8 个不同的词语/译文，最多 10,000 个条目和 1,000 道句子练习。课程选择适用于新的练习轮次；固定的场景词汇仍作为故事的补充内容保留。如果导入的课程没有合适的句子练习，则使用内置课程中的相应练习。CEFR 级别是教学建议，并非经过认证的语言课程。

## 测试

`python build.py` 构建清单中定义的所有版本。`python tests/single-file-audit.py` 在干净的 dist 目录中验证单文件契约。`python tests/offline-plugin-test.py` 在禁用网络的条件下通过 file:// 打开独立的 HTML 文件，并测试插件学习进度、Skip、存储和 Reset。现有的主线和移动端测试覆盖所有主线版本。

## 添加新的目标语言

1. 参照 `en.json` 或 `fr.json` 创建语言提供器 JSON；为世界图中的所有 ID 添加课程数据和本地化场景。
2. 实现语言专用的词形、规范化、干扰项、指令同义词和 UI 文本，并在 `LanguageFactory` 和 `Language` 中注册提供器。
3. 在 `editions.json` 中添加版本和插件，并通过浏览器测试验证。

不需要为每种语言复制游戏引擎。但语言模块不会自动翻译；仅添加词汇表不足以实现完整的新目标语言。运行时导入完整的新语言提供器的功能尚未实现。

## 已知限制

法语、意大利语和西班牙语版本使用现有基础词汇数据和新编写的扩展内容。ES 和 IT 各有 2,040 张课程卡及 69 道句子/填空练习。故事是重新编写的本地化版本，并非逐字翻译。语法和译文尚未经过母语者全面审核。部分历史界面或提示文本可能仍来自英语基础代码，或回退到德语。新的 ES/IT 版本已通过主线和移动端测试。由于测试环境的导航限制，打开本地 HTML 文件时 LocalStorage 的实际持久性尚未得到最终验证；存储逻辑已通过模拟浏览器存储进行测试。迷你冒险是受 Zork 启发的原创故事，并非原版游戏的移植。

## 许可证

Wordwood 采用 GNU General Public License 第 3 版（GPL-3.0-only）授权。完整许可证文本位于 [LICENSE](LICENSE)。允许根据许可证条款使用、修改和重新分发。重新分发修改后的版本时，尤其需要遵守 GPLv3 关于提供相应源代码及保留许可证的规定。

## 土耳其语版 — Kelime Ormanı

土耳其语版在共享世界中提供 44 个主要地点及六个迷你冒险。课程包含 2,130 个学习条目（570 张基础及进阶卡片，1,560 个时间/动词组合）和 96 道句子及填空练习。专用的 `TurkishStrategy` 保留词语上的后缀，根据词类选择干扰项，并采用土耳其语的大小写规则。`feneri al`、`kuzeye git` 等指令映射到相同的内部动作。级别仅为教学建议；母语者审核尚未完成，部分 UI 文本可能回退到德语或英语。

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

全部七个版本均包含可选的 `speech` 和 `listening` 插件。扬声器按钮和慢速模式可以朗读可见的场景文本、选中的单词块、解答、已确认的答案和文字卡。在听力森林中，系统朗读一个词语，玩家选择其德语含义。听力理解（`listening`）作为课程卡的独立技能保存。设置包括本地语音、语速、正确答案及冒险文本的自动朗读（后两项默认关闭）。仅使用浏览器报告为本地的合适语音。不使用云端 TTS、麦克风、语音识别或游戏内下载。没有合适语音时，音频功能禁用，其余游戏功能仍正常离线运行。音频质量取决于操作系统；对于日语汉字，文字训练器使用已存储的假名读音。中文汉字和单个字符的实际发音取决于上下文。

- [朗读插件](plugins/speech/README.md)
- `python tests/speech-test.py`：模拟浏览器语音，测试本地语音、语言不匹配的语音、远程语音、缺失语音、合成错误、听力测验和存储。不评估实际声音质量。
