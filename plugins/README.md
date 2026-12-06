# Wordwood Plugin API v1

Read [DESIGN-MANIFEST.md](../DESIGN-MANIFEST.md). Plugins are trusted, build-time JavaScript plus optional language-specific JSON. They are NOT dynamically installed from a downloaded course. Register via `PluginHost.register({id,apiVersion:1,install(api){...}})`. The builder only includes plugins selected by the edition manifest. Plugins must not access private controllers, global save state, external resources or use eval.

## Services

- `api.language`, `api.locale()`, `api.text({de:...,ja:...})`, `api.data` (copy of embedded plugin data).
- `api.pages.register(id,{mount(root,context){ ...; return cleanup }})`, `api.pages.open(id,params)`, `api.pages.back()`. Host owns page lifecycle. Use DOM textContent for data; dispose timers/listeners outside your root in cleanup.
- `api.world.registerLocation(id,{title,icon,page,params})` creates a learning-place entry in home/map. All plugin places are initially accessible; conditional quest gating is future work.
- `api.activities.register(id, factory)` and `api.activities.create(id,args)` construct a plugin-owned activity; host does not prescribe its state machine yet.
- `api.learning.get/due/priority(itemId,skill)`, `api.learning.record({itemId,skill,correct})` reuse the common spaced repetition policy, language-scoped records, leaves and rewards. Stable item IDs cannot contain the skill delimiter `|`. Skills use lowercase identifiers. A skipped item is recorded as incorrect; no reward.
- `api.storage.get()/set(object)` for namespaced preferences or plugin-specific state (plain JSON only); core owns persistence and reset.
- `api.events.on(type, listener)` subscribes to `learning:result`, `navigation:open`, `navigation:close`; returns unsubscribe. Event observers receive data copies. Runtime errors in observers are logged.

Registration IDs are lowercase kebab-case; page/activity IDs are namespaced automatically. No plugin code in importable JSON. API v1 is a mediation boundary, not a capability/security sandbox: only reviewed code belongs in the build. API compatibility changes require a version bump.

## Optionale Medien- und Kursdienste (7.1, abwärtskompatibel)

- `api.settings.register(id, mount)` ergänzt die Einstellungen um einen eigenen DOM-Abschnitt.
- `api.audio.register(adapter)` registriert genau einen Audio-Adapter. `api.audio.available()`, `speak(text,{slow,rate})` (Promise<boolean>, true erst nach abgeschlossener Wiedergabe), `stop()`, `busy()`, `subscribe(fn)` (liefert unsubscribe), `button(text,{slow})` (DOM-Button oder null) und `accepted(text)` stehen optional zur Verfügung. Ohne Adapter liefern Abfragen false, Buttons null und speak ein mit false erfülltes Promise. Keine Antworttexte vor ihrer Freigabe übergeben.
- `api.course.cards()` kopiert Karten des aktiven Kurses, `api.course.priority(id,skill)` und `api.course.record(id,skill,correct)` verwenden die gemeinsame Lernstatistik einer vorhandenen Kurskarte. Skill `listening` bleibt von Produktion/Erkennung getrennt. Nur echte, abgeschlossene Höraufgaben bewerten.

Der Speech-Adapter verwendet lokale Web-Speech-Stimmen; siehe [speech/README.md](speech/README.md). Andere Plugins greifen nicht direkt auf die Browser-Sprachsynthese zu.
