const PREGUNTAS = [
  {
    tema: "Definiciones fundamentales",
    dificultad: "fácil",
    enunciado: "Pagas la matrícula online y se va la luz justo después del cargo y antes de asignarte la plaza. ¿Qué propiedad garantiza que no pierdes el dinero?",
    opciones: ["Consistencia", "Durabilidad", "Atomicidad", "Aislamiento"],
    correcta: 2,
    explicacion: "Atomicidad: todas las operaciones de la transacción se ejecutan, o no se ejecuta ninguna. Si falla la segunda, la primera se revierte.",
    fuente: "pág. 37"
  },
  {
    tema: "Definiciones fundamentales",
    dificultad: "fácil",
    enunciado: "El número 25 y la palabra «Madrid», sueltos y sin ningún contexto, ¿qué son según los apuntes?",
    opciones: ["Información completa", "Datos", "Una base de datos", "Un sistema de información"],
    correcta: 1,
    explicacion: "Un dato es la representación de un hecho, concepto, observación o medida que, por sí solo, tiene un significado limitado. Con contexto (alumno, edad, ciudad) pasan a ser información.",
    fuente: "pág. 5"
  },
  {
    tema: "Definiciones fundamentales",
    dificultad: "media",
    enunciado: "Una universidad quiere simular el efecto de subir un 5 % las tasas de matrícula. ¿En qué nivel de la pirámide del sistema de información trabaja esa herramienta?",
    opciones: ["DSS (nivel táctico)", "TPS / OLTP (nivel operativo)", "MIS (nivel de conocimiento)", "EIS / ESS (nivel estratégico)"],
    correcta: 0,
    explicacion: "El DSS es el nivel táctico: analiza datos y simula escenarios para decidir. Su ejemplo en los apuntes es justo simular el efecto de subir un 5 % las tasas de matrícula.",
    fuente: "pág. 11"
  },
  {
    tema: "Definiciones fundamentales",
    dificultad: "media",
    enunciado: "¿Qué es PostgreSQL según los apuntes?",
    opciones: ["Una base de datos", "Una aplicación de usuario", "Un sistema de información", "Un SGBD: el programa que gestiona las bases de datos"],
    correcta: 3,
    explicacion: "PostgreSQL no es una base de datos: es el programa que gestiona las tuyas. La base de datos es la biblioteca y el SGBD es el bibliotecario.",
    fuente: "pág. 33"
  },
  {
    tema: "Definiciones fundamentales",
    dificultad: "difícil",
    enunciado: "Un empleado cambia por error el precio de una cuota mensual a un valor negativo y la base de datos rechaza la operación. ¿Qué propiedad ACID está actuando?",
    opciones: ["Atomicidad", "Consistencia", "Aislamiento", "Durabilidad"],
    correcta: 1,
    explicacion: "Consistencia: la base de datos rechaza la operación para mantener las reglas del negocio. Es el caso 4 de los ocho casos ACID: modificar el precio de una cuota a un valor negativo.",
    fuente: "pág. 43"
  },
  {
    tema: "Niveles de abstracción",
    dificultad: "fácil",
    enunciado: "¿Cuáles son las tres capas de la arquitectura ANSI/SPARC?",
    opciones: ["Externo, conceptual e interno", "Datos, aplicaciones y usuarios", "Lógico, físico y de red", "Entidad, relación y atributo"],
    correcta: 0,
    explicacion: "La arquitectura ANSI/SPARC tiene tres capas, del usuario al disco: nivel externo (vista de los usuarios), conceptual (vista lógica global) e interno (vista física).",
    fuente: "pág. 48"
  },
  {
    tema: "Niveles de abstracción",
    dificultad: "fácil",
    enunciado: "¿Qué nivel muestra a cada usuario o aplicación solo la parte de la base de datos que necesita?",
    opciones: ["Interno", "Conceptual", "Ninguno: todos ven toda la base de datos", "Externo"],
    correcta: 3,
    explicacion: "El nivel externo ofrece vistas parciales de la base de datos: cada usuario o aplicación ve solo lo que necesita.",
    fuente: "pág. 48"
  },
  {
    tema: "Niveles de abstracción",
    dificultad: "media",
    enunciado: "Según el reparto de responsabilidades, ¿quién crea el esquema interno?",
    opciones: ["El usuario final", "La programadora", "El DBA", "El analista"],
    correcta: 2,
    explicacion: "El DBA crea el esquema interno con el SGBD y la herramienta CASE. El analista crea el conceptual y la programadora los esquemas externos.",
    fuente: "pág. 51"
  },
  {
    tema: "Niveles de abstracción",
    dificultad: "media",
    enunciado: "«La tabla Alumnos se guarda en un fichero con un índice B+Tree por id_alumno.» ¿A qué nivel de abstracción pertenece esa descripción?",
    opciones: ["Externo", "Interno", "Conceptual", "A ninguno: es un dato, no un nivel"],
    correcta: 1,
    explicacion: "El nivel interno es la vista física: especifica qué, cómo y dónde se almacenan los datos (ficheros, índices y rutas en el disco). Ese es justo su ejemplo.",
    fuente: "pág. 50"
  },
  {
    tema: "Niveles de abstracción",
    dificultad: "difícil",
    enunciado: "En el esquema de las tres capas, ¿qué independencia separa el nivel conceptual del nivel interno?",
    opciones: ["Independencia física", "Independencia lógica", "Independencia de las aplicaciones", "Independencia de los usuarios"],
    correcta: 0,
    explicacion: "Entre el nivel conceptual y el interno está la independencia física; entre el externo y el conceptual, la independencia lógica. Así cambias cómo se guardan los datos sin tocar a quién los usa.",
    fuente: "pág. 48"
  },
  {
    tema: "Esquema interno y organización de ficheros",
    dificultad: "fácil",
    enunciado: "¿Cuántos bits tiene un byte?",
    opciones: ["4", "8", "16", "32"],
    correcta: 1,
    explicacion: "Un byte son 8 bits (ocho 0/1) y guarda, por ejemplo, una letra. Cada campo de un registro ocupa varios bytes.",
    fuente: "pág. 55"
  },
  {
    tema: "Esquema interno y organización de ficheros",
    dificultad: "fácil",
    enunciado: "¿Qué organización de ficheros usa una función que calcula en qué bloque va cada registro a partir de su clave?",
    opciones: ["Heap", "Sequential", "B+ Tree", "Hash"],
    correcta: 3,
    explicacion: "En la organización Hash, una función hash calcula la dirección del bloque (bucket address) a partir de la clave del registro, en tiempo constante.",
    fuente: "pág. 66"
  },
  {
    tema: "Esquema interno y organización de ficheros",
    dificultad: "media",
    enunciado: "En un disco magnético (HDD), con la fórmula T = α + β · b, ¿qué parte domina el tiempo de leer un bloque?",
    opciones: ["La transferencia (β)", "El tamaño del bloque (b)", "La búsqueda (α)", "Ninguna: el tiempo se reparte a partes iguales"],
    correcta: 2,
    explicacion: "En el HDD el tiempo lo domina la búsqueda (α), no la transferencia. α es lo que tarda en encontrar el dato (mover el cabezal hasta él); β, lo que tarda en leerlo una vez encontrado.",
    fuente: "pág. 59"
  },
  {
    tema: "Esquema interno y organización de ficheros",
    dificultad: "media",
    enunciado: "Tu aplicación cruza con frecuencia dos tablas relacionadas 1:N (JOIN). ¿Qué organización de ficheros encaja mejor?",
    opciones: ["Clustered", "Heap", "Hash", "Sequential"],
    correcta: 0,
    explicacion: "Clustered combina dos o más tablas en un mismo bloque, así que es excelente en JOINs. Se recomienda para relaciones 1:N en las que el JOIN es frecuente.",
    fuente: "pág. 68"
  },
  {
    tema: "Esquema interno y organización de ficheros",
    dificultad: "difícil",
    enunciado: "Un HDD (α = 10 ms) atiende 100.000 consultas aleatorias en una hora, cada una de un registro de 2 KB. Aproximadamente, ¿cuántos segundos de disco ocupa?",
    opciones: ["10 s", "100 s", "1.000 s", "3.600 s"],
    correcta: 2,
    explicacion: "Cada consulta tarda unos 10 ms, y 100.000 × 10 ms = 1.000.000 ms = 1.000 s: usa 1.000 de los 3.600 s de la hora (28 %), así que es viable.",
    fuente: "pág. 62"
  },
  {
    tema: "Ciclo de vida del modelado de datos",
    dificultad: "fácil",
    enunciado: "Según la tabla de las fases del ciclo, ¿qué entregable deja la fase de Requisitos?",
    opciones: ["Documento de especificación de requisitos y glosario de términos", "El diagrama entidad-relación", "Un script SQL listo para ejecutar", "La base de datos en marcha"],
    correcta: 0,
    explicacion: "La fase 1, Requisitos, responde a «¿qué necesita el negocio?» y deja como entregable un documento de especificación de requisitos y un glosario de términos.",
    fuente: "pág. 79"
  },
  {
    tema: "Ciclo de vida del modelado de datos",
    dificultad: "fácil",
    enunciado: "¿En qué fase del ciclo se obtiene el diagrama entidad-relación (DER)?",
    opciones: ["Requisitos", "Diseño conceptual", "Diseño físico", "Monitorización"],
    correcta: 1,
    explicacion: "En el diseño conceptual se identifican las entidades y cómo se conectan, sin pensar en la tecnología. Su entregable es el DER o un diagrama de clases UML.",
    fuente: "pág. 79"
  },
  {
    tema: "Ciclo de vida del modelado de datos",
    dificultad: "media",
    enunciado: "¿Qué se decide en el diseño físico?",
    opciones: ["Qué entidades y relaciones tiene el negocio", "Qué preguntas hacer en las entrevistas", "Qué indicadores (KPIs) vigilar", "Los tipos de datos exactos, los índices y la organización de ficheros en un SGBD concreto"],
    correcta: 3,
    explicacion: "El diseño físico adapta el modelo al SGBD concreto: tipos de datos exactos (VARCHAR, INT), índices para el rendimiento y organización de ficheros. Su entregable es el script SQL (DDL).",
    fuente: "pág. 79"
  },
  {
    tema: "Ciclo de vida del modelado de datos",
    dificultad: "media",
    enunciado: "Al bajar «de la realidad al disco», ¿qué viene justo después del diseño conceptual?",
    opciones: ["El diseño físico", "Los requisitos", "El diseño lógico", "La implementación"],
    correcta: 2,
    explicacion: "El orden es: realidad, requisitos, diseño conceptual, diseño lógico (tablas, claves y restricciones del modelo relacional) y diseño físico. Cada nivel produce un esquema que es la entrada del siguiente.",
    fuente: "pág. 78"
  },
  {
    tema: "Ciclo de vida del modelado de datos",
    dificultad: "difícil",
    enunciado: "En la tabla de las cinco fases del ciclo no aparece el diseño lógico. ¿Por qué?",
    opciones: ["Porque no hace falta en las bases de datos relacionales", "Porque va embebido en la fase 3: se parte de él para adaptarlo al SGBD", "Porque se hace después de la implementación", "Porque lo hace el director, no el equipo"],
    correcta: 1,
    explicacion: "El diseño lógico no aparece como fase propia porque va embebido en la fase 3 (diseño físico): se parte de él para adaptarlo al SGBD.",
    fuente: "pág. 79"
  },
  {
    tema: "Pregunta de prueba",
    dificultad: "fácil",
    enunciado: "¿Qué movimiento te pide reproducir un fallo antes de tocar el código?",
    opciones: ["PIDE", "LEER", "DEPURA", "VERIFICA"],
    correcta: 2,
    explicacion: "DEPURA: primero haz que el fallo se vea; solo entonces pide la causa y el arreglo.",
    fuente: "Sesión 4 · bloque DEPURA"
  }
];
