# Wordwood 7.1 — The Speaking Forest

**[Deutsch](README.md) · [English](readme_en.md) · [Français](readme_fr.md) · [Español](readme_es.md) · [Italiano](readme_it.md) · [Türkçe](readme_tr.md) · [日本語](readme_ja.md) · [中文](readme_zh.md)**

Wordwood es una aventura textual de aprendizaje de idiomas para niños y adolescentes que se puede jugar sin conexión. La distribución de cada idioma de destino consta de **un solo archivo HTML**. La versión de desarrollo, en cambio, tiene una estructura modular. El alemán es el idioma de apoyo.

## Contrato de arquitectura

**[DESIGN-MANIFEST.md](DESIGN-MANIFEST.md)** es el contrato de arquitectura vinculante: cada edición jugable debe estar contenida por completo en **un solo archivo HTML**, sin recursos externos ni dependencias de red. GitHub Pages es únicamente un canal de distribución adicional.

- [editions.json](editions.json): manifiesto legible por máquina de las ediciones, los proveedores y los plugins necesarios.
- [Plugin API v1](plugins/README.md): páginas, actividades de aprendizaje, lugares del mundo, bus de eventos, datos persistentes de los plugins y estadísticas de aprendizaje compartidas.
- README específicos de cada idioma: [EN](languages/en/README.md) · [FR](languages/fr/README.md) · [ES](languages/es/README.md) · [IT](languages/it/README.md) · [TR](languages/tr/README.md) · [JA](languages/ja/README.md) · [ZH](languages/zh/README.md).

La versión de desarrollo 7.0 se comprueba mediante pruebas de regresión antes de su publicación. Los archivos HTML antiguos de la versión 6.0 siguen siendo utilizables de forma independiente.

## Jugar

Abre en un navegador una de las siete ediciones (`Wordwood-7.1-English.html`, `Wordwood-7.1-French.html`, `Wordwood-7.1-Spanish.html`, `Wordwood-7.1-Italian.html`, `Wordwood-7.1-Turkish.html`, `Wordwood-7.1-Japanese.html`, `Wordwood-7.1-Chinese.html`). No se requiere instalación, servidor ni conexión a Internet. La campaña actual incluye 44 lugares principales, seis miniaventuras con 18 salas y 14 misiones secundarias repetibles. En los ajustes se pueden configurar de forma independiente el modo de juego, el aumento automático de dificultad, el idioma de la interfaz y el nivel del curso.

## Jugar en línea (GitHub Pages)

Tras activar GitHub Pages: [Wordwood en línea](https://jamitzky.github.io/wordwood/). La página de inicio ofrece los siete idiomas para jugar en línea o descargar los archivos para jugar sin conexión. Su interfaz está disponible en alemán, inglés, francés, italiano, español, turco, japonés y chino; los cursos siguen utilizando el alemán como idioma de apoyo.

Un [workflow de GitHub Actions](.github/workflows/pages.yml) genera y prueba las siete ediciones con cada push a `main` y cada pull request. Solo se publican en Pages las compilaciones correctas de `main`. Activa la publicación en el repositorio mediante **Settings → Pages → Build and deployment → Source → GitHub Actions**; después, inicia manualmente el workflow en Actions si es necesario. El archivo ZIP de código fuente publicado corresponde al commit compilado.

## Desarrollo

Python 3.9 o posterior es suficiente para el proceso de compilación (sin paquetes externos de Python):

```sh
python build.py
# una sola edición:
python build.py --language fr
# opcional: directorio de salida
python build.py --output dist
```

Los resultados se encuentran en `dist/`. El HTML del juego **no** requiere Python.

## Estructura

- `world.json`: grafo compartido de salas, requisitos previos, identificadores de objetos coleccionables, acciones y conexiones de las minimazmorras. Los comandos canónicos internos son identificadores técnicos en inglés; el proveedor suministra los comandos visibles.
- `en.json`, `fr.json`, `es.json`, `it.json`, `tr.json`, `ja.json`, `zh.json`: datos de los proveedores (curso, diálogos, acertijos, listas de palabras, traducciones, aventuras localizadas, vocabulario y formas de comandos). La localización de la campaña utiliza identificadores estables de salas. No se duplica la lógica del mundo.
- `shell.html`: diseño HTML/CSS compartido, incluida la consola móvil de aventuras.
- `modules/`: núcleo JavaScript compartido en el orden establecido en `module-order.json`.
- `build.py`: combina el grafo del mundo, los datos lingüísticos, la interfaz y los módulos. Comprueba los identificadores y el número de huecos.
- `examples/`: dos cursos de ejemplo importables (8 entradas).
- `tests/`: recorridos automatizados en el navegador (opcionales para desarrolladores; requieren Playwright y Chromium).

## Patrones GoF

- **Abstract Factory:** `LanguageFactory.create(code)` selecciona las estrategias de formas léxicas, oraciones y distractores.
- **Strategy:** `EnglishLexicon`, `EnglishDistractors`, `FrenchStrategy`, `RomanceStrategy` (ES/IT), `TurkishStrategy` (TR), `CJKStrategy` y `TokenizerStrategy` (JA/ZH), `MixedReviewStrategy`, `DoublingIntervalStrategy`, `PromotionPolicy`.
- **Adapter:** `JsonPackAdapter` convierte el JSON del curso a la estructura común Card/Exercise; la normalización transforma los comandos localizados en formas de acción internas.
- **Facade:** `Vocabulary`, `Learning`, `Campaign`, `Mini`, `Living`, `WordTiles`.
- **Memento:** `SaveMemento` encapsula la partida guardada; `SaveStore` encapsula el almacenamiento del navegador.

El código fuente todavía contiene algunas funciones históricas que ya no son accesibles desde la navegación principal. El reconocimiento de comandos y formas léxicas es deliberadamente heurístico; no son analizadores lingüísticos completos. Se han conservado la campaña existente, las estadísticas de aprendizaje y los controles móviles.

## Mundos de la escritura

El japonés y el mandarín (caracteres simplificados) utilizan la campaña compartida y el entrenador de escritura como plugin integrado durante la compilación. Los cinco lugares de aprendizaje proceden de Schriftwelten 1.1: hiragana, katakana, kanji, hanzi y radicales. Cada curso tiene 2.040 tarjetas (1.867 expresiones combinadas) y 44 ejercicios de oraciones y gramática, con 120 tarjetas de escritura japonesas y 40 chinas, respectivamente. El progreso de lectura, significado y Memory se registra por separado mediante el motor de aprendizaje compartido. Los ejercicios de oraciones CJK pueden incluir `tokens` didácticos explícitos; `Intl.Segmenter` sirve de alternativa sin conexión. El orden de los trazos, el reconocimiento automático de escritura manuscrita y los entrenadores específicos de audio/tonos no están implementados.

## Otros cursos

Se puede importar un curso del mismo idioma de destino **sin volver a compilar** mediante Settings → Language course → Import vocabulary pack o Réglages → Cours de langue. También se puede exportar un paquete existente como plantilla y modificarlo con un nuevo `id`. El formato `wordwood-language-pack/1` contiene:

- `id`, `name`, `target` (`en`, `fr`, `es`, `it`, `tr`, `ja` o `zh`, según la edición), `support` (`de`).
- `entries`: `topic`, `target`, `translation`, `level` (Pre-A1/A1/A2/B1/B2). Opcionales: `context`, `targetContext`, `accepted`, `acceptedTranslations`.
- `exercises`: `level`, `kind` (`sentence` o `gap`), `prompt`, `translation`, `answer`, `distractors` opcional. En los ejercicios de huecos se utiliza un `___` por token de respuesta. El array opcional `tokens` contiene bloques didácticos cuya concatenación debe formar la respuesta.

Al menos 8 palabras/traducciones distintas, como máximo 10.000 entradas y 1.000 ejercicios de oraciones. La selección de curso se aplica a nuevas rondas de práctica; las palabras fijas de las escenas siguen formando parte complementaria de la historia. Si un curso importado no contiene ejercicios de oraciones adecuados, se utilizan los correspondientes del curso integrado. Los niveles del MCER son propuestas didácticas, no cursos certificados.

## Pruebas

`python build.py` genera todas las ediciones definidas en el manifiesto. `python tests/single-file-audit.py` comprueba el contrato de archivo único en un directorio dist limpio. `python tests/offline-plugin-test.py` abre archivos HTML aislados mediante file:// con la red desactivada y prueba el progreso de los plugins, Skip, el almacenamiento y Reset. Las pruebas existentes de campaña y de dispositivos móviles abarcan todas las ediciones de campaña.

## Nuevos idiomas de destino

1. Crear un JSON de proveedor siguiendo `en.json` o `fr.json`; añadir los datos del curso y escenas localizadas para todos los identificadores del grafo del mundo.
2. Implementar las formas léxicas, la normalización, los distractores, los sinónimos de comandos y los textos de interfaz específicos del idioma; registrar el proveedor en `LanguageFactory` y `Language`.
3. Añadir la edición y los plugins a `editions.json` y comprobarlos mediante las pruebas de navegador.

No es necesario copiar el motor para cada idioma. Sin embargo, los módulos lingüísticos no se traducen automáticamente; insertar una lista de palabras no basta para crear un idioma de destino completo. La importación en tiempo de ejecución de proveedores nuevos completos aún no está implementada.

## Limitaciones conocidas

Las ediciones francesa, italiana y española utilizan datos básicos de vocabulario existentes y ampliaciones recién redactadas. ES e IT tienen cada una 2.040 tarjetas y 69 ejercicios de oraciones/huecos. Las historias son localizaciones nuevas, no traducciones literales. La gramática y las traducciones no han sido revisadas completamente por hablantes nativos. Algunos textos antiguos de interfaz o ayuda pueden proceder todavía del código base inglés o recurrir al alemán. Las nuevas ediciones ES/IT se comprobaron mediante las pruebas de campaña y móviles. La persistencia real de LocalStorage al abrir un HTML local no se comprobó de forma concluyente debido a las restricciones de navegación del entorno de pruebas; la lógica de almacenamiento se probó con almacenamiento de navegador simulado. Las miniaventuras son historias originales inspiradas en Zork, no adaptaciones directas de los juegos originales.

## Licencia

Wordwood se distribuye bajo la GNU General Public License, versión 3 (GPL-3.0-only). El texto completo está en [LICENSE](LICENSE). Se permite el uso, la modificación y la redistribución según sus condiciones. La redistribución de versiones modificadas está sujeta especialmente a los requisitos de GPLv3 relativos al código fuente correspondiente y a la conservación de la licencia.

## Edición turca — Kelime Ormanı

El turco amplía el mundo compartido con 44 lugares principales y seis miniaventuras. El curso contiene 2.130 entradas de aprendizaje (570 tarjetas básicas y avanzadas y 1.560 combinaciones de tiempo/verbo) y 96 ejercicios de oraciones y huecos. Su propia `TurkishStrategy` conserva los sufijos unidos a la palabra, distingue las categorías gramaticales para los distractores y aplica las reglas turcas de mayúsculas y minúsculas. Comandos como `feneri al` y `kuzeye git` se asignan a las mismas acciones internas. Los niveles son propuestas didácticas; falta una revisión por hablantes nativos y algunos textos de interfaz recurren al alemán o al inglés.

```sh
python build.py --language tr
```

## The Speaking Forest (7.1)

Las siete ediciones incluyen los plugins opcionales `speech` y `listening`. Los botones de altavoz y el modo lento leen en voz alta los textos visibles de las escenas, los bloques de palabras seleccionados, las soluciones, las respuestas confirmadas y las tarjetas de escritura. En el Bosque de sonidos se pronuncia una palabra y el jugador elige su significado en alemán. La comprensión auditiva (`listening`) se guarda como una habilidad independiente de la tarjeta. Ajustes: voz local, velocidad, lectura automática de respuestas correctas y textos de aventura (ambas desactivadas por defecto). Solo se utilizan voces adecuadas que el navegador identifica como locales. Sin TTS en la nube, micrófono, reconocimiento de voz ni descargas dentro del juego. Si no hay una voz adecuada, las funciones de audio quedan desactivadas; el resto del bosque sigue funcionando sin conexión. La calidad del audio depende del sistema operativo; para los kanji, el entrenador de escritura utiliza la lectura en kana almacenada. La pronunciación real de los hanzi y de los caracteres aislados depende del contexto.

- [Plugin de voz](plugins/speech/README.md)
- `python tests/speech-test.py`: voces de navegador simuladas para voces locales, de idioma incorrecto o remotas, voces ausentes, errores de síntesis, ejercicios auditivos y almacenamiento. No se evalúa la calidad acústica.
