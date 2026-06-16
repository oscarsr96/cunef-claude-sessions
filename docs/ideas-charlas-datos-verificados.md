# Ideas de las 3 charlas (2026-06-15): datos verificados

Fuente de modelos: skill `claude-api` (catálogo canónico). Resto: investigación web con fuentes oficiales de Anthropic, docs de Moodle/Canvas y benchmarks, consultadas el 15-06-2026. Marcado lo que es **inferencia** o **no publicado**.

---

## 1) Cuándo usar cada modelo + nivel de esfuerzo

Marco para profesores (app claude.ai, no API):

| Modelo | Para qué | Velocidad | Ventana de contexto (app) |
|---|---|---|---|
| **Opus 4.8** | Lo más difícil: razonamiento complejo, trabajo largo, agéntico | Más lento | 500K tokens |
| **Sonnet 4.6** | El día a día: mejor equilibrio velocidad/calidad | Rápido | 500K tokens |
| **Haiku 4.5** | Tareas simples y rápidas (formato, resúmenes cortos) | Más rápido | 200K tokens |
| **Fable 5** | El más capaz de todos; razonamiento y trabajo autónomo extremos | El más lento | 1M tokens |

- El máximo de Opus/Sonnet es 1M de tokens vía API/Claude Code; la app surfacea 500K.
- **Esfuerzo (effort) / "pensar más"**: controla cuánto razona el modelo antes de responder. Más esfuerzo = mejor en problemas difíciles, pero más lento y consume más rápido el límite de uso. Para clase basta con "normal" vs "pensar más (extended thinking)". A nivel API los niveles son low/medium/high/xhigh/max (defecto high).
- Regla práctica para docencia: Sonnet por defecto; Opus/Fable para lo realmente complejo; Haiku para lo trivial; sube el esfuerzo solo cuando la respuesta lo merezca.
- Precios API (referencia, no relevante para suscripción): Opus 4.8 $5/$25, Sonnet 4.6 $3/$15, Haiku 4.5 $1/$5, Fable 5 $10/$50 por MTok (entrada/salida).

## 4) Artifact vs AI-powered artifact (re-verificado 15-06-2026)

- **Artifact**: resultado que Claude genera y muestra al lado del chat (documento, código, gráfico, web estática). Se ve, edita y descarga. GA desde ago-2024.
- **AI-powered artifact / AI-powered app**: artifact que **llama a Claude desde dentro del propio artifact** vía API, así que sigue siendo interactivo (genera, explica, se adapta). Sin API keys, sin despliegue: se construye y se aloja dentro de Claude.
- **Mecánica de consumo (corregida)**: cada usuario que abre el artifact compartido **inicia sesión con su PROPIA cuenta de Claude** y su uso cuenta **contra el plan de cada usuario, NO contra el del creador** ("you pay nothing for their usage"). Compartir es gratis y escala a miles. Requiere cuenta de Claude (cualquier plan) para interactuar.
- Frase para slide: "Un Artifact es el resultado de Claude; un AI-powered artifact es una mini-app que sigue usando la IA por sí sola, cada usuario con su cuenta."
- **Etiqueta**: el nombre oficial de Anthropic es **"artifacts" / "AI-powered apps"**. **"Live Artifact" NO es término oficial**, no usarlo en slide. La documentación de soporte se ha movido a `claude.com/resources/tutorials/...`.
- Fuentes (consultadas 15-06-2026): anthropic.com/news/build-artifacts; anthropic.com/news/claude-powered-artifacts; claude.com/resources/tutorials/prototype-ai-powered-apps-with-claude-artifacts; support.claude.com/en/articles/9547008 (publishing-and-sharing-artifacts).

## 11) Claude Cowork (re-verificado 16-06-2026)

- Nombre oficial: **Claude Cowork** (abreviado **Cowork**). IA agéntica para "knowledge work": le describes un resultado, te vas y vuelves con el trabajo terminado (documentos formateados, archivos organizados, investigación sintetizada). No es chat: ejecuta. Trae al Desktop la capacidad agéntica de Claude Code para trabajo no-código.
- **Ya es GA** (no "próximamente"): macOS y Windows, solo en la app de escritorio (no web ni móvil). **Planes de pago** (Pro, Max, Team, Enterprise); **no** Free. Incluido en el plan, no es un producto con precio aparte.
- Corre **local**: los comandos/código que escribe Claude se ejecutan en una **VM aislada** separada de tu SO; acceso directo a las carpetas que le autorices; conectores **MCP**; tareas programadas y plugins.
- **Cautela**: la documentación oficial **no menciona educación**. Los casos de uso docentes (preparar clases, corregir, organizar archivos, procesar feedback) son **inferencia** propia; presentarlos como "vistazo adelante", no como uso oficial.
- Fuentes (consultadas 16-06-2026): anthropic.com/product/claude-cowork; claude.com/product/cowork; support.claude.com/en/articles/13345190 (get-started-with-claude-cowork).

## 6) "Tokens de la licencia educativa" (aclaración conceptual)

Mezcla dos conceptos distintos:
- **(a) Ventana de contexto** = cuánto cabe en una conversación. Education: hasta **500K tokens** con Opus/Sonnet (≈ cientos de páginas). No es un límite del plan, es la capacidad del modelo.
- **(b) Límite de uso** = cuánto puedes usar por periodo. Depende de longitud/complejidad del mensaje, archivos adjuntos, modelo y nivel de esfuerzo. Se reinicia cada ~5 horas y se comparte entre claude.ai, Desktop y Code.
- Anthropic **no publica** una cifra fija de mensajes/tokens por sesión para ningún plan. Education = "límites de uso aumentados"; la cifra exacta se negocia con la institución.
- Fuentes: support.claude.com art. 8606394 (ventana), 11647753 (límites de uso), 11139144 (FAQ Education).

## 7) Ahorro de tokens (buenas prácticas)

- Conversaciones nuevas para temas nuevos (no arrastrar contexto largo).
- Subir solo lo necesario; PDFs grandes consumen mucho (ver punto 8).
- Usar Proyectos con conocimiento base en vez de repegar el mismo material.
- Elegir el modelo y el esfuerzo adecuados a la tarea (no usar máximo esfuerzo para todo).
- Resumir/recortar material antes de pegarlo.

## 8) PDF a markdown para ahorrar tokens

- Convertir PDF a markdown reduce tokens y mejora la lectura del modelo (quita maquetación, imágenes redundantes, OCR ruidoso).
- Es un ejercicio de práctica natural: el profesor convierte sus apuntes/artículos a `.md` antes de subirlos.

## 9) GDPR / privacidad (universidad UE)

- **No entrenamiento con datos de Team/Enterprise/Education** (confirmado, exclusión automática). Free/Pro individual **sí** pueden usarse salvo desactivación en ajustes.
- **Retención**: datos del cliente eliminados ~30 días tras borrar la conversación o finalizar contrato.
- **Residencia UE**: no hay servidores en la UE por defecto; transferencias a EE.UU. cubiertas por **Cláusulas Contractuales Estándar (SCCs)**. Entidad responsable para el EEE: **Anthropic Ireland, Ltd** (Dublín).
- **DPA** disponible y firmable; Anthropic como encargado, la universidad como responsable; notificación de brechas en 48 h; lista de subprocesadores publicada.
- **Certificaciones**: SOC 2 Tipo II, ISO 27001:2022, ISO 42001:2023 (gestión de IA).
- Mensaje para profesores: aun con esto, no subir datos personales de alumnos sin base legal; anonimizar cuando sea posible.
- Fuentes: anthropic.com/legal/commercial-terms, /data-processing-addendum, /privacy; anthropic.com/news/advancing-claude-for-education; trust.anthropic.com.

## 10) En qué destaca Claude frente a ChatGPT (junio 2026)

**Claude mejor en**: contexto largo y documentos extensos (revisión de literatura, 30+ artículos a la vez), redacción académica estructurada, seguimiento de instrucciones, honestidad epistémica (rehúsa antes que inventar), seguridad evaluada externamente, programación multi-archivo, Projects.

**ChatGPT mejor en**: generación de imágenes, voz nativa, búsqueda web integrada, ecosistema de GPTs, multimodalidad completa (audio/vídeo), fidelidad en resumen de documentos medianos.

- **Cautela**: el espacio cambia rápido; muchas comparativas de terceros son de calidad variable; en uso cotidiano las diferencias son marginales y dependen del modelo concreto. Mantener el tono honesto, no propaganda. Re-verificar antes de cada edición de slide.

## 2) Conectar con Moodle/Canvas (cuestionarios)

No hay integración nativa "sube el test desde Claude". Lo robusto: **generar el quiz en el formato que cada plataforma importa**.

- **Moodle**: importa GIFT, Aiken, Moodle XML.
  - **GIFT** (texto plano): lo más práctico para pedírselo a Claude; cubre opción múltiple, V/F, respuesta corta, emparejar, numérica, ensayo. Guardar en UTF-8.
  - **Moodle XML**: el más completo (feedback por opción, cloze) pero menos legible.
  - Importar: Banco de preguntas > Importar > elegir formato.
- **Canvas**: importa paquetes **QTI 1.2 (.zip)**. Distingue New Quizzes vs Classic.
  - Herramienta **text2qti** (Python) convierte texto plano a QTI; existe interfaz gráfica para no técnicos.
- Recomendación: para Moodle pedir a Claude formato **GIFT**; para Canvas, texto para **text2qti** y subir el .zip.
- Fuentes: docs.moodle.org (GIFT, Moodle XML, Aiken), community.canvaslms.com (QTI), github.com/gpoore/text2qti.

## 3) Quizzes tipo Kahoot con QR multiusuario

- Los `repaso*.html` actuales son client-side, de un usuario, sin backend. Un quiz en vivo multiusuario con QR necesita estado compartido y tiempo real (backend).
- Opciones: (a) Claude genera las preguntas y se llevan a Kahoot/Quizizz/Wooclap; (b) construir un quiz-live propio (bastante más trabajo). Es decisión de producto, no contenido de slide.

## 5) Calidad de traducciones y cómo medirla

- Métodos (metodología estable, no requiere datos frescos):
  - **Back-translation**: traducir de vuelta y comparar con el original.
  - **LLM como juez**: rúbrica (fidelidad, fluidez, terminología) puntuada por otro modelo.
  - **Revisión humana** con muestra y rúbrica.
  - Métricas automáticas (COMET, chrF) para volumen grande.
- Encaja en sesión 3 (evaluación de outputs de IA). El curso ya es bilingüe, es un caso real propio.
