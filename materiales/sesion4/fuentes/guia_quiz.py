"""Textos de la guía «Construye tu quiz» que no salen del ensayo: antes de empezar, el recuadro
de cada hito, lo que haces tú en cada paso y el cierre. Los usa paso_a_paso.py para montar
coding-quiz.html. HTML en línea, sin em dash. {fin1} … {fin5} se cambian por un enlace al
último paso de ese hito (los pasos no coinciden entre idiomas).
"""

ANTES = {
    "es": dict(
        kicker="CUNEF Universidad · Programar con IA",
        h1="Construye tu<br /><em>quiz</em>.",
        intro="En esta sesión construyes, con Claude Code en VS Code, un quiz para que tus alumnos repasen tu "
              "asignatura, hecho con tus propios apuntes. Cinco hitos, uno por movimiento, y cada uno acaba con "
              "algo que funciona.",
        meta=["5 hitos", "20 preguntas de tus apuntes", "Claude Code + VS Code"],
        como_titulo="Cómo se sigue esta guía",
        como="Cada paso es la demo ya hecha, con unos apuntes de ejemplo (Bases de Datos Relacionales): lo que "
             "escribes, con un botón para copiarlo; lo que respondió Claude en el ensayo; qué cambia en los "
             "ficheros, con un botón para descargarlos, y el quiz tal como queda, para jugarlo. Pasa de paso con "
             "los botones o con las flechas del teclado. Si te atascas, el recuadro de cada hito te dice qué fichero "
             "descargar y de qué paso.",
        titulo="Antes de empezar",
        pasos=[
            "Trae tus apuntes en PDF, <strong>un tema</strong> mejor que la asignatura entera: Claude lo lee entero, "
            "y un PDF largo llena la conversación. Para mirar una página suelta de un PDF de más de 10 páginas (lo "
            "harás en el hito 5) necesita poppler, un programa gratuito que Windows no trae. Si te falta, Claude te "
            "ofrecerá instalarlo: acepta y, cuando termine, cierra VS Code del todo y vuelve a abrirlo.",
            "Descarga la carpeta de partida, descomprímela (por ejemplo, en el Escritorio) y copia tu PDF en "
            "<code>apuntes/</code>.",
            "Abre en VS Code la carpeta <code>construye-tu-quiz</code> (Archivo &gt; Abrir carpeta, o File &gt; Open "
            "Folder): la que tiene dentro <code>CLAUDE.md</code>, <code>apuntes/</code> y <code>marca/</code>. Cuando "
            "pregunte si confías en los autores, responde que sí. Su <code>CLAUDE.md</code> guarda las instrucciones "
            "que Claude tiene presentes siempre: el formato del banco, la imagen de CUNEF y su papel de tutor.",
            "Abre cualquier archivo, pulsa la chispa arriba a la derecha del editor e inicia sesión con tu cuenta de "
            "Claude de CUNEF.",
            "En el indicador de modo, bajo la caja, elige <strong>Manual</strong>: Claude te pedirá permiso antes de "
            "editar un archivo y antes de la mayoría de comandos. Cuando lo pida, nunca elijas una opción que diga "
            "<em>auto mode</em>.",
        ],
        zip="./materiales/sesion4/construye-tu-quiz.es.zip",
        zip_texto="↓ Carpeta de partida (.zip)",
        nota="La carpeta de partida trae <code>CLAUDE.md</code>, <code>apuntes/</code> (vacía, para tu PDF) y "
             "<code>marca/</code> (el logo de CUNEF). Es lo único que descargas: la guía se sigue aquí.",
    ),
    "en": dict(
        kicker="CUNEF Universidad · Code with AI",
        h1="Build your<br /><em>quiz</em>.",
        intro="In this session you build, with Claude Code in VS Code, a quiz your students can use to revise your "
              "subject, made from your own notes. Five milestones, one per move, and each one ends with something "
              "that works.",
        meta=["5 milestones", "20 questions from your notes", "Claude Code + VS Code"],
        como_titulo="How to follow this guide",
        como="Each step is the demo already done, with sample notes (Relational Databases): what you write, with a "
             "button to copy it; what Claude replied in the rehearsal; what changes in the files, with a button to "
             "download them; and the quiz as it stands, ready to play. Move between steps with the buttons or the "
             "arrow keys. If you get stuck, the box at the start of each milestone tells you which file to download, and "
             "from which step.",
        titulo="Before you start",
        pasos=[
            "Bring your notes as a PDF, <strong>one unit</strong> rather than the whole subject: Claude reads it "
            "whole, and a long PDF fills up the conversation. To look at a single page of a PDF longer than 10 pages "
            "(you'll do it in milestone 5), it needs poppler, a free tool that Windows doesn't include. If it's "
            "missing, Claude will offer to install it: say yes and, when it finishes, quit VS Code completely and "
            "open it again.",
            "Download the starting folder, unzip it (on the Desktop, for example) and copy your PDF into "
            "<code>notes/</code>.",
            "Open the <code>build-your-quiz</code> folder in VS Code (File &gt; Open Folder): the one with "
            "<code>CLAUDE.md</code>, <code>notes/</code> and <code>brand/</code> inside. When it asks whether you "
            "trust the authors, say yes. Its <code>CLAUDE.md</code> holds the instructions Claude keeps in mind "
            "every time: the bank format, the CUNEF look and its tutor role.",
            "Open any file, click the spark at the top right of the editor and sign in with your CUNEF Claude "
            "account.",
            "In the mode indicator, under the prompt box, choose <strong>Manual</strong>: Claude will ask before "
            "editing a file and before most commands. When it asks for permission, never pick an option that says "
            "<em>auto mode</em>.",
        ],
        zip="./materiales/sesion4/build-your-quiz.en.zip",
        zip_texto="↓ Starting folder (.zip)",
        nota="The starting folder holds <code>CLAUDE.md</code>, <code>notes/</code> (empty, for your PDF) and "
             "<code>brand/</code> (the CUNEF logo). It is the only thing you download: you follow the guide here.",
    ),
}

ETIQUETAS = {
    "es": dict(pasa="Qué debería pasar", fallo="Fallo típico", hecho="Hecho cuando", atasco="Si te atascas"),
    "en": dict(pasa="What should happen", fallo="Typical slip", hecho="Done when", atasco="If you get stuck"),
}

HITOS = {
    "es": {
        1: dict(titulo="Pide tu <em>banco</em>.",
                porque="Claude te explica el formato del banco, te deja escribir a ti la primera pregunta y genera el "
                       "resto desde tus apuntes. Entiendes lo que hay dentro antes de que haya código.",
                pasa="Claude lee tus apuntes, revisa tu pregunta sin cambiarla y añade 19 más, cada una con su página. "
                     "Cuando pida permiso para editar el fichero, acéptalo.",
                fallo="Dar por bueno su recuento. Pregúntale cuántas hay por apartado y dificultad, y compruébalo tú "
                      "en el fichero.",
                hecho="<code>preguntas.js</code> tiene 20 preguntas, 5 por apartado (2 fáciles, 2 medias y 1 "
                      "difícil), y tu pregunta sigue intacta.",
                atasco="En el {fin1}, descarga <code>preguntas.js</code> (un banco de ejemplo de Bases de Datos "
                       "Relacionales), ponlo en tu carpeta y sigue en el hito 2."),
        2: dict(titulo="Lee antes de <em>abrir</em>.",
                porque="Claude escribe la página que enseña la primera pregunta. Antes de abrirla en el navegador, "
                       "predices qué hará y le pides que te explique el código línea a línea.",
                pasa="La página sale ya con el logo y los colores de CUNEF (los pide CLAUDE.md). La predicción falla a "
                     "propósito: el programa cuenta desde 0, así que la segunda opción es la número 1.",
                fallo="Abrirlo antes de predecir: sin predicción no sabes si lo entiendes. Si sale sin la imagen de "
                      "CUNEF, pide: «Aplica la imagen de CUNEF Universidad que pide CLAUDE.md.»",
                hecho="Sabes explicar la línea que compara tu respuesta con la correcta y por qué falló tu "
                      "predicción.",
                atasco="En el {fin2}, descarga <code>index.html</code> y ponlo en tu carpeta: funciona con tu "
                       "<code>preguntas.js</code>."),
        3: dict(titulo="Constrúyelo por <em>pasos</em>.",
                porque="Pides el quiz entero, pero en modo Plan: Claude propone pasos pequeños y no toca nada hasta "
                       "que apruebes. Haces un paso, lo miras en el navegador y sigues.",
                pasa="Un plan de varios pasos pequeños. En la sesión hacemos uno o dos en directo; el resto lo "
                     "terminas a tu ritmo.",
                fallo="Pedir todos los pasos de golpe. Si algo se rompe, no sabrás en cuál.",
                hecho="El quiz se juega de principio a fin: eliges apartado, respondes sus 5 preguntas y ves tu "
                      "puntuación y las falladas, con su página.",
                atasco="En el {fin3}, descarga <code>index.html</code> y ponlo en tu carpeta."),
        4: dict(titulo="Depura un fallo <em>real</em>.",
                porque="Un compañero te pasa una pregunta y el quiz la corrige mal. Antes de pedir el arreglo, haces "
                       "que el fallo se vea y entiendes la causa.",
                pasa='La causa: <code>"2"</code> va entre comillas, así que es texto y no un número, y la comparación '
                     "exige también el mismo tipo. El arreglo es quitar las comillas. Enlaza con el hito 2.",
                fallo="Olvidar la coma al pegar: la página sale en blanco. También es un fallo que depurar (F12, "
                      "pestaña Consola).",
                hecho="DEPURA sale en verde y sabes por qué fallaba.",
                atasco='Quita tú las comillas del <code>"2"</code>. Si la página sale en blanco, revisa la coma tras '
                       "la última <code>}</code>, o borra la pregunta pegada y vuelve a pegarla."),
        5: dict(titulo="Contrástalo con tus <em>apuntes</em>.",
                porque="Las preguntas las escribió Claude y suenan bien, pero sonar bien no es estar bien. Contrastas "
                       "tres con tus apuntes y repasas el banco entero contra las reglas.",
                pasa="Respalda las 3 preguntas con una frase exacta cada una y, en el repaso, señala la pregunta de "
                     "prueba: su fuente no son tus apuntes y no es de ninguno de los 4 apartados.",
                fallo="Fiarte del verificador. Quien verifica también se equivoca: en nuestro ensayo, Claude dio por "
                      "ausentes dos datos que estaban en otras páginas de los apuntes.",
                hecho="3 preguntas comprobadas con su frase, ningún cambio sin respaldo y el banco otra vez en 20, sin "
                      "la de prueba.",
                atasco="El {fin5} trae el banco de ejemplo ya revisado (sin la pregunta de prueba) y un "
                       "<code>index.html</code> que avisa de las preguntas mal escritas."),
    },
    "en": {
        1: dict(titulo="Ask for your <em>bank</em>.",
                porque="Claude explains the bank format, lets you write the first question yourself and generates the "
                       "rest from your notes. You understand what is inside before there is any code.",
                pasa="Claude reads your notes, checks your question without changing it and adds 19 more, each with "
                     "its page. When it asks for permission to edit the file, accept it.",
                fallo="Taking its count on trust. Ask it how many questions there are per section and difficulty, and "
                      "check the file yourself.",
                hecho="<code>questions.js</code> has 20 questions, 5 per section (2 easy, 2 medium, 1 hard), and your "
                      "question is untouched.",
                atasco="In {fin1}, download <code>questions.js</code> (a sample Relational Databases bank), put it in "
                       "your folder and go on to milestone 2."),
        2: dict(titulo="Read before you <em>open</em>.",
                porque="Claude writes the page that shows the first question. Before you open it in the browser, you "
                       "predict what it will do and ask Claude to explain the code line by line.",
                pasa="The page already carries the CUNEF logo and colours (CLAUDE.md asks for them). The prediction is "
                     "wrong on purpose: the program counts from 0, so the second option is number 1.",
                fallo="Opening it before predicting. Without a prediction you can't tell whether you understand it. If "
                      'it comes out without the CUNEF look, ask: "Apply the CUNEF Universidad look that CLAUDE.md '
                      'asks for."',
                hecho="You can explain the line that compares your answer with the correct one, and why your "
                      "prediction failed.",
                atasco="In {fin2}, download <code>index.html</code> and put it in your folder: it works with your "
                       "<code>questions.js</code>."),
        3: dict(titulo="Build it in <em>steps</em>.",
                porque="You ask for the whole quiz, but in Plan mode: Claude proposes small steps and touches nothing "
                       "until you approve. You do one step, look at it in the browser and carry on.",
                pasa="A plan of several small steps. In the session we do one or two live; you finish the rest at your "
                     "own pace.",
                fallo="Asking for every step at once. If something breaks, you won't know which step did it.",
                hecho="The quiz plays from start to finish: you choose a section, answer its 5 questions and see your "
                      "score and the ones you missed, with their page.",
                atasco="In {fin3}, download <code>index.html</code> and put it in your folder."),
        4: dict(titulo="Debug a real <em>bug</em>.",
                porque="A colleague sends you a question and the quiz marks it wrong. Before asking for the fix, you "
                       "make the bug show and understand its cause.",
                pasa='The cause: <code>"2"</code> is in quotes, so it is text and not a number, and the comparison '
                     "also requires the same type. The fix is to remove the quotes. It ties back to milestone 2.",
                fallo="Forgetting the comma when pasting: the page goes blank. That is a bug to debug too (F12, "
                      "Console tab).",
                hecho="DEBUG turns green and you know why it was failing.",
                atasco='Remove the quotes around the <code>"2"</code> yourself. If the page goes blank, check the '
                       "comma after the last <code>}</code>, or delete the pasted question and paste it again."),
        5: dict(titulo="Check it against your <em>notes</em>.",
                porque="Claude wrote the questions and they sound good, but sounding good is not being right. You "
                       "check three against your notes and review the whole bank against the rules.",
                pasa="It backs up the 3 questions with an exact sentence each, and in the review it points out the "
                     "test question: its source is not your notes and it doesn't belong to any of the 4 sections.",
                fallo="Trusting the checker. Whoever checks can be wrong too: in our rehearsal Claude declared missing "
                      "two facts that were on other pages of the notes.",
                hecho="3 questions checked with their sentence, no change without support, and the bank back to 20 "
                      "questions without the test one.",
                atasco="{Fin5} has the sample bank already checked (without the test question) and an "
                       "<code>index.html</code> that warns about badly written questions."),
    },
}

# La pregunta del compañero (hito 4): el fallo va en los datos, «correcta» entre comillas.
COMPANERO = {
    "es": """  {
    tema: "Pregunta de prueba",
    dificultad: "fácil",
    enunciado: "¿Qué movimiento te pide reproducir un fallo antes de tocar el código?",
    opciones: ["PIDE", "LEER", "DEPURA", "VERIFICA"],
    correcta: "2",
    explicacion: "DEPURA: primero haz que el fallo se vea; solo entonces pide la causa y el arreglo.",
    fuente: "Sesión 4 · bloque DEPURA"
  }""",
    "en": """  {
    topic: "Test question",
    difficulty: "easy",
    question: "Which move asks you to reproduce a failure before touching the code?",
    options: ["ASK", "READ", "DEBUG", "VERIFY"],
    correct: "2",
    explanation: "DEBUG: first make the failure visible; only then ask for the cause and the fix.",
    source: "Session 4 · DEBUG block"
  }""",
}

# Lo que haces tú en cada paso del ensayo: «antes» va delante del prompt; «despues», tras la respuesta.
_RECARGA = {"es": "Recarga la página, comprueba el paso anterior y solo entonces envía:",
            "en": "Reload the page, check the previous step and only then send:"}
PASOS = {
    "es": {
        "01": dict(hito=1, antes="Activa el estilo <strong>Learning</strong>: escribe <code>/</code> en la caja, elige "
                                 "<strong>Output styles</strong> y luego Learning. Con él, Claude deja huecos marcados "
                                 "con <code>TODO(human)</code> para que los escribas tú. Después envía:"),
        "02": dict(hito=1, antes="Escribe tu pregunta en el hueco <code>TODO(human)</code> de <code>preguntas.js</code>, "
                                 "con el mismo formato y la correcta en tercer lugar (<code>correcta: 2</code>; en el "
                                 "hito 2 verás por qué), y guarda."),
        "04": dict(hito=2, antes="Vuelve al estilo <strong>Default</strong>: <code>/</code>, Output styles, Default. "
                                 "Después envía:"),
        "05": dict(hito=2, antes="Abre <code>index.html</code> en VS Code (clic en el Explorador de la izquierda), pulsa "
                                 "Ctrl+F (macOS: Cmd+F), busca <code>correcta</code> y selecciona la función donde "
                                 "aparece: Claude ve lo que tengas seleccionado. Después envía:",
                   despues="Ahora abre <code>index.html</code> con doble clic desde el Explorador de archivos (o el "
                           "Finder), no desde VS Code, pulsa la segunda opción y comprueba tu predicción."),
        "06": dict(hito=3, antes="En el indicador de modo, elige <strong>Plan</strong>. Después envía:"),
        "07": dict(hito=3, antes="Lee el plan y contesta lo que te pregunte (por ejemplo, en qué orden van las "
                                 "preguntas). Apruébalo con la opción que aprueba los cambios a mano (<em>Yes, manually "
                                 "approve edits</em>), nunca con la que dice <em>auto mode</em>. Después, un paso cada "
                                 "vez:"),
        "08": dict(hito=3, antes=_RECARGA["es"]),
        "09": dict(hito=3, antes=_RECARGA["es"]),
        "10": dict(hito=3, antes=_RECARGA["es"]),
        "11": dict(hito=3, antes=_RECARGA["es"]),
        "12": dict(hito=4, antes="Necesitas el quiz del hito 3 funcionando: si no lo terminaste, descarga el "
                                 "<code>index.html</code> del {fin3} y ponlo en tu carpeta. Abre <code>preguntas.js</code>, "
                                 "pon una coma tras la última <code>}</code> y pega esto justo antes del <code>];</code> "
                                 "final:", codigo=True),
        "13": dict(hito=4, antes="Guarda, recarga el quiz, elige el apartado «Pregunta de prueba» y pulsa DEPURA: dice "
                                 "«Incorrecto.» y nada sale en verde. Después envía:"),
        "14": dict(hito=4, antes="Reprodúcelo como te diga y, si te sale igual, responde:"),
        "16": dict(hito=5, antes="Si dice que algo no está en la página citada, antes de que cambie nada:"),
        "17": dict(hito=5, antes="Si el retoque que propone está respaldado por los apuntes:"),
        "19": dict(hito=5, antes="Cuando señale la pregunta de prueba:"),
        "20": dict(hito=5, antes="Extra, si te sobra tiempo: pídele una comprobación que, al abrir la página, te avise "
                                 "en pantalla de cualquier pregunta mal escrita."),
    },
    "en": {
        "01": dict(hito=1, antes="Switch on the <strong>Learning</strong> style: type <code>/</code> in the prompt box, "
                                 "choose <strong>Output styles</strong> and then Learning. With it, Claude leaves gaps "
                                 "marked <code>TODO(human)</code> for you to fill in. Then send:"),
        "02": dict(hito=1, antes="Write your question in the <code>TODO(human)</code> gap in <code>questions.js</code>, "
                                 "in the same format, with the correct answer in third place (<code>correct: 2</code>; "
                                 "you'll see why in milestone 2), and save."),
        "04": dict(hito=2, antes="Go back to the <strong>Default</strong> style: <code>/</code>, Output styles, "
                                 "Default. Then send:"),
        "05": dict(hito=2, antes="Open <code>index.html</code> in VS Code (click it in the Explorer on the left), press "
                                 "Ctrl+F (macOS: Cmd+F), search for <code>correct</code> and select the function where "
                                 "it appears: Claude sees whatever you have selected. Then send:",
                   despues="Now open <code>index.html</code> with a double click from your file explorer (or Finder), "
                           "not from VS Code, click the second option and test your prediction."),
        "06": dict(hito=3, antes="In the mode indicator, choose <strong>Plan</strong>. Then send:"),
        "07": dict(hito=3, antes="Read the plan and answer any question it asks you (for example, what order the "
                                 "questions go in). Approve it with the option that approves edits by hand (<em>Yes, "
                                 "manually approve edits</em>), never with the one that says <em>auto mode</em>. Then, "
                                 "one step at a time:"),
        "08": dict(hito=3, antes=_RECARGA["en"]),
        "09": dict(hito=3, antes=_RECARGA["en"]),
        "10": dict(hito=3, antes=_RECARGA["en"]),
        "11": dict(hito=3, antes=_RECARGA["en"]),
        "12": dict(hito=3, antes=_RECARGA["en"]),
        "13": dict(hito=4, antes="You need the milestone 3 quiz working: if you didn't finish it, download the "
                                 "<code>index.html</code> from {fin3} and put it in your folder. Open "
                                 "<code>questions.js</code>, put a comma after the last <code>}</code> and paste this "
                                 "just before the <code>];</code> at the end:", codigo=True),
        "14": dict(hito=4, antes='Save, reload the quiz, choose the section "Test question" and click DEBUG: it says '
                                 '"Incorrect." and nothing turns green. Then send:'),
        "15": dict(hito=4, antes="Reproduce it the way it tells you and, if you get the same, answer:"),
        "16": dict(hito=5, despues="If it says something is not on the cited page, before it changes anything send:",
                   prompt="Before changing anything: not being on the cited page doesn't mean it isn't in the notes. "
                          "Search the rest of the PDF for what you say is missing and tell me which pages it is on. "
                          "Then decide what change is really needed."),
        "18": dict(hito=5, antes="When it points out the test question:"),
        "19": dict(hito=5, antes="Extra, if you have time: ask it for a check that, when the page opens, warns you on "
                                 "screen about any badly written question."),
    },
}

DESPUES = {
    "es": dict(titulo="Y después",
               texto="Tu quiz es la carpeta: <code>index.html</code>, <code>preguntas.js</code> y <code>marca/</code>. "
                     "Comprímela y compártela con tus alumnos; se abre con doble clic, sin internet ni instalaciones. "
                     "Para otro tema, cambia el PDF de <code>apuntes/</code> y pide un banco nuevo con los prompts del "
                     "hito 1."),
    "en": dict(titulo="And afterwards",
               texto="Your quiz is the folder: <code>index.html</code>, <code>questions.js</code> and "
                     "<code>brand/</code>. Zip it and share it with your students; it opens with a double click, with "
                     "no internet and nothing to install. For another unit, replace the PDF in <code>notes/</code> and "
                     "ask for a new bank with the milestone 1 prompts."),
}

# Paso equivalente en el otro idioma, para no perder el sitio al cambiar (el plan del hito 3 salió en
# 5 pasos en ES y en 6 en EN; el ensayo EN no necesitó «busca en el resto» ni «hazlo» en el hito 5).
_IGUALES = {f"{i:02d}": f"{i:02d}" for i in range(0, 12)}
PAREJAS = {
    "es": dict(_IGUALES, **{"12": "13", "13": "14", "14": "15", "15": "16", "16": "16", "17": "16",
                            "18": "17", "19": "18", "20": "19"}),
    "en": dict(_IGUALES, **{"12": "11", "13": "12", "14": "13", "15": "14", "16": "15", "17": "18",
                            "18": "19", "19": "20"}),
}
