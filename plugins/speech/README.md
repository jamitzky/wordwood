# Speech and listening — Wordwood 7.1

The speech adapter uses the browser Web Speech API with an explicit voice whose `localService` is true. It never requests a remote voice or invokes an API endpoint. Voice lists can initially be empty; the `voiceschanged` event updates controls. Install an offline voice in OS accessibility/language settings if no suitable voice exists, then reopen the browser. The browser's localService report is the selection boundary; installed voice behavior and acoustic quality depend on the platform.

All seven target languages: en, fr, es, it, tr, ja, zh (Mandarin). English prefers en-GB, Chinese prefers zh-CN; matching local variants are accepted. Japanese Kanji cards use the authored kana reading when available; Mandarin characters are spoken by the local voice, so polyphonic characters may need a word context.

Settings: enable/disable, preferred voice, speech rate 0.5–1.5, automatic reading of accepted answers and adventure texts (off by default), test and stop. Manual slow playback uses 0.65. Navigation cancels queued audio. Failure or missing voices disables listening tasks; existing game mechanics do not require audio.

The listening plugin creates ten-item rounds from the current course, prioritizing due items using the shared learning engine. It plays an unseen target word/phrase and offers German translations after successful playback. Incorrect or skipped answers schedule review without reward. No pronunciation assessment, microphone, recording, voice files, external dependencies or network. Homophones and polysemy still require pedagogical review.

Tests: `python tests/speech-test.py` uses simulated voice availability and completion/error events; real browser offline launch is covered by `tests/offline-plugin-test.py`. Real speech quality and OS voice availability are not established by mocks. See [MDN localService](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService) and [voiceschanged](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/voiceschanged_event).

[Design manifest](../../DESIGN-MANIFEST.md) · GPL-3.0-only.
