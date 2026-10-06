# Kit de la slide 19: proyecto + skill de feedback (Valoración de Empresas)

Material ficticio para reproducir el «Prompt real» de la slide 19 de la sesión 3. La empresa, la rúbrica y la entrega son inventadas.

| Fichero | Dónde va |
|---|---|
| `1-instrucciones-proyecto.md` | Instrucciones del proyecto (se pega el texto) |
| `2-rubrica-valoracion.md` | Archivos del proyecto |
| `3-empresas-aprobadas.md` | Archivos del proyecto |
| `4-feedback-dcf.zip` | Skill: se sube tal cual, sin descomprimir |
| `5-entrega-dcf-noriel.md` | Se pega en el chat, debajo del prompt |

Este LÉEME no se sube al proyecto.

## Montaje (unos 5 minutos, antes de la charla)

1. **Requisito.** En `Configuración > Capacidades`, la opción «Ejecución de código y creación de archivos» tiene que estar activada: sin ella las skills no funcionan.
2. **Proyecto.** Crea un proyecto llamado, por ejemplo, «Valoración de Empresas (demo)». Pega el texto de `1-instrucciones-proyecto.md` en sus instrucciones y sube `2-rubrica-valoracion.md` y `3-empresas-aprobadas.md` a sus archivos.
3. **Skill.** `Personalizar > Habilidades` → botón «+» → «Crear habilidad» → «Cargar una habilidad» → elige `4-feedback-dcf.zip`. Comprueba que `feedback-dcf` queda activada.
4. **Prueba.** Abre un chat nuevo dentro del proyecto. Pulsa «Copiar» en la caja «Prompt real» de la slide 19, pégalo y, debajo, pega el contenido de `5-entrega-dcf-noriel.md`.

Si la skill no salta sola, escribe `/` en la caja de mensaje y elígela. La documentación no dice de forma explícita que una skill se active dentro de un chat de proyecto: pruébalo antes de la charla.

Fuentes: support.claude.com/es/articles/12512180 (activar y cargar skills), support.claude.com/en/articles/9517075 (proyectos: instrucciones y archivos) y claude.com/docs/skills/overview (invocar una skill con `/`), consultadas el 04-10-2026.
