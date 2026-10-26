# Vídeos de la sesión 4 (Coding): un vídeo por movimiento

Cinco vídeos de unos 60 s, en ES y EN, que se reproducen en la slide divisoria de cada bloque de `coding.html`. Cada uno enseña la trampa y la técnica del movimiento en una maqueta de VS Code con el panel de Claude Code (escena `cc/ide`, hecha a medida para el curso).

| # | Movimiento | id | ES | EN | Slide |
|---|---|---|---|---|---|
| 01 | PIDE / ASK | `s4-01-pide` | 62 s | 54 s | coding.html#9 |
| 02 | LEER / READ | `s4-02-leer` | 67 s | 58 s | coding.html#15 |
| 03 | CONSTRUYE / BUILD | `s4-03-construye` | 71 s | 59 s | coding.html#21 |
| 04 | DEPURA / DEBUG | `s4-04-depura` | 63 s | 57 s | coding.html#27 |
| 05 | VERIFICA / VERIFY | `s4-05-verifica` | 70 s | 60 s | coding.html#33 |

- Fuente: los bloques del deck (`coding.html`) y la verificación de producto `docs/verificacion-producto-2026-10-21-vscode.md`. Revisión adversarial del 26-10-2026 (19 hallazgos aplicados; el código, las salidas y los errores que salen en pantalla están ejecutados con Python).
- Cada carpeta lleva `storyboard.json` (el guion, ES y EN), `<id>-es.mp4`, `<id>-en.mp4` y su póster JPG. Subtítulos quemados en la imagen.
- Se regeneran con la skill `generar-video-concepto` (perfil `cc`): `python engine/scripts/tts.py <carpeta>` y `node engine/scripts/render.mjs <carpeta>`. Lo que deja el motor (audio, caché, fotogramas, tiempos) no se versiona (`.gitignore`).
