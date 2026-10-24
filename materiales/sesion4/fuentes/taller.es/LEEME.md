# Taller · Claude como tutor en VS Code

Proyecto de la sesión 4, «Aprende a programar con IA» (CUNEF Universidad). Hay cinco archivos por lenguaje, uno por movimiento: PIDE, LEER, PASO, TEST y VERIFICA. Están en `python/` (ejemplos de Ingeniería Informática) y en `r/` (ejemplos de Ingeniería Matemática). Los programas son pequeños a propósito, y algunos traen fallos sembrados para que los encuentres.

`CLAUDE.md` contiene las instrucciones que Claude lee al abrir esta carpeta: le pide que haga de tutor (que explique antes de escribir, que haga un cambio cada vez y que te pida predecir la salida). Ábrelo y cámbialo a tu gusto.

## Antes de la sesión (15 minutos)

1. **VS Code** 1.98 o posterior (code.visualstudio.com).
2. **La extensión de Claude**: en VS Code pulsa `Ctrl+Mayús+X` (macOS: `Cmd+Mayús+X`), busca «Claude Code», la de Anthropic, e instálala.
3. **Python 3** (python.org). Comprueba en una terminal que `python --version` responde (en macOS, `python3 --version`). Para el gráfico del bloque 3: `python -m pip install matplotlib` (en macOS, `python3 -m pip install matplotlib`). Si en Windows `python` abre la Microsoft Store o no se encuentra, busca «alias de ejecución» en Inicio (en Windows en inglés, «Manage app execution aliases») y activa los de Python.
4. **R**, opcional, solo para la carpeta `r/` (cran.r-project.org). Si en Windows `Rscript --version` no responde en la terminal, no pasa nada: el `CLAUDE.md` le explica a Claude dónde buscarlo.
5. Descomprime este ZIP. En VS Code: Archivo > Abrir carpeta (con VS Code en inglés, File > Open Folder) > `taller-claude-vscode`. Cuando te pregunte si confías en los autores, responde que sí (en modo restringido la extensión no funciona).
6. Abre cualquier archivo y pulsa el icono de Claude (la chispa), arriba a la derecha del editor: solo aparece con un archivo abierto. Inicia sesión con tu cuenta de Claude de CUNEF: la autorización se hace en el navegador.
7. Debajo de la caja de texto está el **indicador de modo**. Elige **Manual**: así Claude te enseña cada cambio en un diff y te pide permiso antes de editar archivos o ejecutar programas. Las conversaciones nuevas recuerdan esta elección. Cuando te pida permiso, acepta con **Yes**; nunca elijas la opción que dice *auto mode*, porque te saca de Manual.

¿Algo no responde? Pregúntaselo a Claude en el propio panel, por ejemplo: «Ayúdame a comprobar que Python está bien instalado».

Si no tienes VS Code, puedes seguir la demo en claude.ai: pega debajo del prompt el contenido del archivo. Lo que es propio de VS Code (la selección, el modo Plan, el rewind, el `TODO(human)`) lo verás solo en la pantalla del profesor.

## Cómo se usa cada bloque

Abre el archivo del bloque: Claude ve el archivo que tienes abierto y las líneas que selecciones. Copia el prompt y lee cada diff antes de aceptarlo. Para deshacer, pasa el ratón por encima de un mensaje y pulsa el botón de rewind.

### 1 · PIDE · `python/1_pide_primo.py` o `r/1_pide_varianza.R`

Antes de nada, escribe `/` en la caja de Claude y elige Output styles > **Learning**.

> Estoy aprendiendo a programar y quiero escribir yo la función de este archivo. No me la des hecha: explícame la idea en tres pasos y déjame a mí la parte clave. Cuando la escriba, ejecuta el archivo y dime si acerté y por qué.

- **Qué verás:** la explicación y un hueco marcado con `TODO(human)` en el archivo. Claude se para y espera a que lo escribas.
- **Resultado correcto:** Python imprime `1 False`, `2 True`, `9 False`, `13 True`, `21 False`, `29 True`. En R, `varianza(x)` da `4.571429`, igual que `var(x)`: es la varianza muestral, que divide entre n - 1. Si te sale 4, has dividido entre n.
- **Fallo típico:** te escribe la función entera. Comprueba que el estilo es Learning o dile «bórralo y déjame el hueco a mí».
- **Hecho cuando** el código lo has escrito tú y sabes explicar por qué el 1 y el 9 no son primos.

### 2 · LEER · `python/2_lee_notas.py` o `r/2_lee_notas.R`

Primero vuelve al estilo normal: `/` > Output styles > **Default** (el estilo Learning se queda guardado en el proyecto). Escribe tu predicción en los comentarios del archivo y selecciona las líneas que no entiendas.

> Soy principiante. No me digas todavía qué imprime: mi predicción está en los comentarios del archivo. Explícame las líneas seleccionadas una a una y sin jerga; si usas un término técnico, defínelo en una frase. Después ejecuta el archivo y compara la salida con mi predicción.

- **Salida real:** Python imprime `[10, 5]` y `2`. R imprime `[1] 10  5`, `[1] 2` y `[1] "NT" "SS" "SB" "AP" "SB" "SS"`.
- **Fallo típico:** te da la salida antes de que predigas o usa jerga sin definirla («slicing», «vectorización»). Pídele la definición en una frase.
- **Hecho cuando** sabes explicar por qué `sum(notas < 5)` cuenta suspensos, o qué hace `[::-1]`.

### 3 · PASO · `python/3_paso_montecarlo.py` o `r/3_paso_montecarlo.R`

Cambia el indicador de modo a **Plan** (o escribe `/plan`). El plan se abre como documento y puedes comentarlo antes de aprobarlo. Apruébalo con **Yes, manually approve edits** (revisar cada cambio a mano), no con la opción de *auto mode*: con esa, Claude escribiría y ejecutaría el paso 1 sin enseñarte el diff.

> Lee la spec de este archivo. Antes de escribir código, propón un plan en tres pasos, uno por cada paso de la spec. Cuando lo apruebe, haz SOLO el paso 1, ejecútalo y dime qué líneas has añadido.

Después: «Ahora SOLO el paso 2». Y al final: «Ahora SOLO el paso 3 y dime dónde se ha guardado el gráfico».

- **Qué verás:** un diff pequeño en cada paso y una estimación de pi que se acerca a 3,14 al subir n. El gráfico `montecarlo.png` aparece en la carpeta y puedes abrirlo en el propio VS Code.
- **Fallo típico:** escribe los tres pasos de golpe. Rechaza el diff y repite «SOLO el paso 1».
- **Hecho cuando** cada línea del archivo la has visto entrar en un diff y sabes qué hace.

### 4 · TEST · `python/4_depura_busqueda.py` o `r/4_depura_suma.R`

> Este archivo no devuelve lo esperado (está en el comentario). No lo arregles todavía. Primero ejecútalo para reproducir el fallo y explícame la causa. Después propón el arreglo más pequeño posible, de una línea.

- **Reproducción:** Python imprime `2 -> -1` y `38 -> -1`, aunque los dos números están en la lista. R imprime `numeric(0)` en vez de 10, y sin dar error.
- **Causa y arreglo:** en Python, `while izq < der` sale del bucle cuando queda un solo candidato y no llega a mirarlo (por eso también fallarían el 8 y el 16): se arregla con `while izq <= der`. En R los índices empiezan en 1; `x[0]` es un vector vacío y `total + x[0]` deja `total` vacío para siempre: se arregla con `for (i in seq_along(x))`.
- **Prueba el rewind:** pasa el ratón por tu primer mensaje del bloque, pulsa rewind y elige **Rewind code to here**: vuelves al código roto. Ahora intenta tu propio arreglo.
- **Fallo típico:** lo arregla sin ejecutarlo antes, o reescribe la función entera. Rechaza el diff.
- **Hecho cuando** las cuatro búsquedas dan lo esperado (o R da 10) y sabes decir la causa en una frase.

### 5 · VERIFICA · `python/5_verifica_media.py` o `r/5_verifica_media.R`

> No me digas si está bien. Lista las entradas con las que esta función puede fallar, teniendo en cuenta la spec del comentario. Añade esas pruebas al final del archivo, ejecútalo y enséñame la salida. No arregles nada todavía.

- **Qué debería encontrar:** en Python, la lista vacía (`ZeroDivisionError: division by zero`) y el «NP» (`TypeError`). En R, el vector vacío devuelve `numeric(0)` sin error, porque `1:length(x)` recorre 1 y 0, y un `NA` lo convierte todo en `NA`.
- **La decisión es tuya:** la spec no dice qué hacer con quien no se presentó. ¿Lo excluyes de la media o paras con un error claro? Decídelo tú y luego pide el arreglo más pequeño que lo resuelva. Vuelve a ejecutar el archivo: las mismas pruebas te dicen si ya pasa.
- **Fallo típico:** te dice que está bien o lo arregla sin enseñarte la salida. Exígele que lo ejecute.
- **Hecho cuando** has visto con tus propios ojos fallar cada caso y después pasar con el arreglo.
