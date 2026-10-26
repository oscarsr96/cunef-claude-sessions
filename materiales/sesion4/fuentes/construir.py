"""Construye el proyecto del taller de la sesión 4 (VS Code) en materiales/sesion4/.

- Un ZIP por idioma con la carpeta del proyecto como raíz.
- Ejecuta cada archivo con Python y R y comprueba la salida que citan el LÉEME
  y el deck: los fallos sembrados se reproducen y el arreglo de una línea los
  quita. Si una salida cambia, el script falla antes de publicar nada.
- «Construye tu quiz» (ES y EN): carpeta de partida con apuntes/ vacía y logo.
- La guía (coding-quiz.html, en la raíz de la web) es la demo ya hecha de los
  5 hitos (ES y EN), montada por paso_a_paso.py; los ficheros de cada paso van
  en paso-a-paso/es|en/NN/. Valida el banco al acabar los hitos 1 y 5
  (4 apartados × 2/2/1, correcta entera 0-3).
- Sin em dash en ningún fichero. Finales de línea LF. ZIP deterministas.
Uso (desde la raíz del repo): PYTHONIOENCODING=utf-8 python materiales/sesion4/fuentes/construir.py
Necesita Python con el paquete mistune, R y node.
"""
import glob
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile

sys.dont_write_bytecode = True  # sin __pycache__ al importar paso_a_paso

FUENTES = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.dirname(FUENTES)
FECHA = (2026, 10, 21, 0, 0, 0)

PROYECTOS = [
    # (zip publicado, carpeta raíz, fuentes)
    ("taller-claude-vscode.es.zip", "taller-claude-vscode", "taller.es"),
    ("claude-vscode-workshop.en.zip", "claude-vscode-workshop", "taller.en"),
]

LOGO = os.path.join(SALIDA, "..", "..", "assets", "cunef-logo.png")
QUIZ = [
    dict(lang="es", zip="construye-tu-quiz.es.zip", raiz="construye-tu-quiz", fuentes="quiz.es", leeme="LEEME.md",
         apuntes="apuntes", marca="marca", banco="preguntas.js", var="PREGUNTAS",
         tema="tema", dif="dificultad", opciones="opciones", buena="correcta", fuente="fuente",
         difs=("fácil", "media", "difícil")),
    dict(lang="en", zip="build-your-quiz.en.zip", raiz="build-your-quiz", fuentes="quiz.en", leeme="README.md",
         apuntes="notes", marca="brand", banco="questions.js", var="QUESTIONS",
         tema="topic", dif="difficulty", opciones="options", buena="correct", fuente="source",
         difs=("easy", "medium", "hard")),
]

PRIMO = """
def es_primo(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True
"""
NOTAS_PRIMO = "1 False\n2 True\n9 False\n13 True\n21 False\n29 True\n"
FALLOS_MEDIA = """
for caso in ([], [7, "NP", 9]):
    try:
        media(caso)
    except Exception as e:
        print(type(e).__name__)
"""

# (archivo, salida tal cual, [(sustituir, por, salida tras el cambio) | (None, código añadido, salida)])
COMPROBACIONES = {
    "taller.es": [
        ("python/1_pide_primo.py", "1 None\n2 None\n9 None\n13 None\n21 None\n29 None\n",
         [("def es_primo(n):\n    pass  # aquí va tu código\n", PRIMO, NOTAS_PRIMO)]),
        ("python/2_lee_notas.py", "[10, 5]\n2\n", []),
        ("python/3_paso_montecarlo.py", "", []),
        ("python/4_depura_busqueda.py", "12 -> 3\n2 -> -1\n38 -> -1\n7 -> -1\n",
         [("while izq < der:", "while izq <= der:", "12 -> 3\n2 -> 0\n38 -> 6\n7 -> -1\n")]),
        ("python/5_verifica_media.py", "5.0\n",
         [(None, FALLOS_MEDIA, "5.0\nZeroDivisionError\nTypeError\n")]),
        ("r/1_pide_varianza.R", "NULL\n[1] 4.571429\n",
         [(None, "print(sum((x - mean(x))^2) / length(x))\n", "NULL\n[1] 4.571429\n[1] 4\n")]),
        ("r/2_lee_notas.R", '[1] 10  5\n[1] 2\n[1] "NT" "SS" "SB" "AP" "SB" "SS"\n', []),
        ("r/3_paso_montecarlo.R", "", []),
        ("r/4_depura_suma.R", "numeric(0)\n",
         [("for (i in 0:length(x))", "for (i in seq_along(x))", "[1] 10\n")]),
        ("r/5_verifica_media.R", "[1] 5\n",
         [(None, "print(media(c()))\nprint(media(c(7, NA, 9)))\n", "[1] 5\nnumeric(0)\n[1] NA\n")]),
    ],
    "taller.en": [
        ("python/1_ask_prime.py", "1 None\n2 None\n9 None\n13 None\n21 None\n29 None\n",
         [("def is_prime(n):\n    pass  # your code goes here\n", PRIMO.replace("es_primo", "is_prime"), NOTAS_PRIMO)]),
        ("python/2_read_grades.py", "[10, 5]\n2\n", []),
        ("python/3_step_montecarlo.py", "", []),
        ("python/4_debug_search.py", "12 -> 3\n2 -> -1\n38 -> -1\n7 -> -1\n",
         [("while low < high:", "while low <= high:", "12 -> 3\n2 -> 0\n38 -> 6\n7 -> -1\n")]),
        ("python/5_verify_average.py", "5.0\n",
         [(None, FALLOS_MEDIA.replace("media", "average").replace('"NP"', '"NS"'), "5.0\nZeroDivisionError\nTypeError\n")]),
        ("r/1_ask_variance.R", "NULL\n[1] 4.571429\n",
         [(None, "print(sum((x - mean(x))^2) / length(x))\n", "NULL\n[1] 4.571429\n[1] 4\n")]),
        ("r/2_read_grades.R", '[1] 10  5\n[1] 2\n[1] "B" "F" "A" "C" "A" "F"\n', []),
        ("r/3_step_montecarlo.R", "", []),
        ("r/4_debug_sum.R", "numeric(0)\n",
         [("for (i in 0:length(x))", "for (i in seq_along(x))", "[1] 10\n")]),
        ("r/5_verify_average.R", "[1] 5\n",
         [(None, "print(average(c()))\nprint(average(c(7, NA, 9)))\n", "[1] 5\nnumeric(0)\n[1] NA\n")]),
    ],
}


def leer(ruta):
    with open(ruta, "rb") as f:
        # Con core.autocrlf=true el checkout trae CRLF: se normaliza para que
        # los ZIP salgan iguales en cualquier clon.
        return f.read().replace(b"\r\n", b"\n")


def rscript():
    ruta = shutil.which("Rscript") or next(iter(sorted(glob.glob("C:/Program Files/R/R-*/bin/Rscript.exe"))), None)
    assert ruta, "no encuentro Rscript"
    return ruta


def ejecutar(codigo, extension):
    with tempfile.TemporaryDirectory() as tmp:
        ruta = os.path.join(tmp, "prueba" + extension)
        with open(ruta, "w", encoding="utf-8", newline="\n") as f:
            f.write(codigo)
        orden = [sys.executable, ruta] if extension == ".py" else [rscript(), ruta]
        r = subprocess.run(orden, capture_output=True, text=True, encoding="utf-8", cwd=tmp)
        assert r.returncode == 0, f"falla al ejecutar:\n{r.stderr}"
        return r.stdout.replace("\r\n", "\n")


def comprobar(carpeta):
    for archivo, esperado, variantes in COMPROBACIONES[carpeta]:
        codigo = leer(os.path.join(FUENTES, carpeta, archivo)).decode("utf-8")
        ext = os.path.splitext(archivo)[1]
        salida = ejecutar(codigo, ext)
        assert salida == esperado, f"{carpeta}/{archivo}: salida {salida!r}, esperaba {esperado!r}"
        for viejo, nuevo, esperado2 in variantes:
            if viejo is None:
                cambiado = codigo + nuevo
            else:
                assert codigo.count(viejo) == 1, f"{carpeta}/{archivo}: {viejo!r} no aparece una sola vez"
                cambiado = codigo.replace(viejo, nuevo)
            salida2 = ejecutar(cambiado, ext)
            assert salida2 == esperado2, f"{carpeta}/{archivo} (cambio): salida {salida2!r}, esperaba {esperado2!r}"
        print(f"  {carpeta}/{archivo}: salida ok" + (f", {len(variantes)} variante(s) ok" if variantes else ""))
    ficheros = sorted(os.path.relpath(os.path.join(r, f), os.path.join(FUENTES, carpeta)).replace(os.sep, "/")
                      for r, _, fs in os.walk(os.path.join(FUENTES, carpeta)) for f in fs)
    codigo = sorted(f for f in ficheros if f.endswith((".py", ".R")))
    assert codigo == sorted(a for a, _, _ in COMPROBACIONES[carpeta]), f"{carpeta}: archivos sin comprobar"


def sin_em_dash():
    malos = [os.path.relpath(os.path.join(r, f), SALIDA)
             for r, _, fs in os.walk(FUENTES) for f in fs
             if f.endswith((".md", ".py", ".R", ".js", ".html")) and chr(0x2014) in leer(os.path.join(r, f)).decode("utf-8")]
    assert not malos, f"em dash en: {malos}"
    print("em dash: 0")


def zip_determinista(entradas):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for ruta, datos in sorted(entradas):
            info = zipfile.ZipInfo(ruta, FECHA)
            info.compress_type = zipfile.ZIP_DEFLATED
            # Una ruta acabada en / es una carpeta vacía (la de los apuntes).
            info.external_attr = (0o40755 << 16) | 0x10 if ruta.endswith("/") else 0o644 << 16
            z.writestr(info, datos)
    return buf.getvalue()


def construir(destino, raiz, carpeta):
    base = os.path.join(FUENTES, carpeta)
    entradas = []
    for r, _, fs in os.walk(base):
        for f in fs:
            p = os.path.join(r, f)
            entradas.append((f"{raiz}/" + os.path.relpath(p, base).replace(os.sep, "/"), leer(p)))
    datos = zip_determinista(entradas)
    nombres = zipfile.ZipFile(io.BytesIO(datos)).namelist()
    assert all(n.startswith(f"{raiz}/") for n in nombres) and f"{raiz}/CLAUDE.md" in nombres, nombres
    with open(os.path.join(SALIDA, destino), "wb") as f:
        f.write(datos)
    print(f"{destino}: {len(nombres)} ficheros")


def banco(q, ruta):
    codigo = f"eval(require('fs').readFileSync({ruta!r}, 'utf8') + ';console.log(JSON.stringify({q['var']}))')"
    r = subprocess.run(["node", "-e", codigo], capture_output=True, text=True, encoding="utf-8")
    assert r.returncode == 0, f"{ruta}: no se puede leer el banco\n{r.stderr}"
    return json.loads(r.stdout)


def comprobar_banco(q, preguntas, nombre):
    temas = sorted({p[q["tema"]] for p in preguntas})
    assert len(preguntas) == 20 and len(temas) == 4, f"{nombre}: {len(preguntas)} preguntas en {len(temas)} apartados"
    for t in temas:
        reparto = [sum(1 for p in preguntas if p[q["tema"]] == t and p[q["dif"]] == d) for d in q["difs"]]
        assert reparto == [2, 2, 1], f"{nombre}: {t} tiene {reparto}"
    for p in preguntas:
        assert type(p[q["buena"]]) is int and 0 <= p[q["buena"]] <= 3, f"{nombre}: correcta {p[q['buena']]!r}"
        assert len(p[q["opciones"]]) == 4 and len(set(p[q["opciones"]])) == 4 and p[q["fuente"]].strip(), f"{nombre}: {p}"
    posiciones = [sum(1 for p in preguntas if p[q["buena"]] == i) for i in range(4)]
    assert min(posiciones) >= 3, f"{nombre}: la correcta no se reparte {posiciones}"


def construir_quiz(q):
    raiz, base = q["raiz"], os.path.join(FUENTES, q["fuentes"])
    with open(LOGO, "rb") as f:
        logo = f.read()
    entradas = [(f"{raiz}/CLAUDE.md", leer(os.path.join(base, "CLAUDE.md"))), (f"{raiz}/{q['marca']}/cunef-logo.png", logo),
                (f"{raiz}/{q['leeme']}", leer(os.path.join(base, q["leeme"]))), (f"{raiz}/{q['apuntes']}/", b"")]
    datos = zip_determinista(entradas)
    nombres = zipfile.ZipFile(io.BytesIO(datos)).namelist()
    assert all(n.startswith(f"{raiz}/") for n in nombres) and f"{raiz}/{q['apuntes']}/" in nombres, nombres
    with open(os.path.join(SALIDA, q["zip"]), "wb") as f:
        f.write(datos)
    print(f"{q['zip']}: {len(nombres)} entradas")


def construir_paso_a_paso():
    """La guía coding-quiz.html (ES y EN) y los ficheros de cada paso en paso-a-paso/."""
    import paso_a_paso
    with open(LOGO, "rb") as f:
        logo = f.read()
    pagina, pasos = paso_a_paso.pagina(FUENTES)
    assert chr(0x2014) not in pagina, "em dash en coding-quiz.html"
    # La URL vieja del paso a paso redirige a la guía.
    entradas = [("index.html", paso_a_paso.REDIRECCION.encode("utf-8"))]
    for q in QUIZ:
        lang = q["lang"]
        ultimos = paso_a_paso.ultimo_de_cada_hito(pasos[lang])
        for p in pasos[lang]:
            for f, texto in p["ficheros"].items():
                entradas.append((f"{lang}/{p['n']}/{f}", texto.encode("utf-8")))
            if "index.html" in p["ficheros"]:
                entradas.append((f"{lang}/{p['n']}/{q['marca']}/cunef-logo.png", logo))
        # El banco al acabar los hitos 1 y 5 cumple CLAUDE.md; el del hito 4 lleva la de prueba arreglada.
        with tempfile.TemporaryDirectory() as tmp:
            def banco_del_paso(n):
                ruta = os.path.join(tmp, f"{n}.js")
                with open(ruta, "w", encoding="utf-8", newline="\n") as f:
                    f.write(next(p for p in pasos[lang] if p["n"] == n)["ficheros"][q["banco"]])
                return banco(q, ruta)
            for h in (1, 5):
                comprobar_banco(q, banco_del_paso(ultimos[h]), f"{lang} paso {ultimos[h]} (fin del hito {h})")
            con_prueba = banco_del_paso(ultimos[4])
            assert len(con_prueba) == 21 and con_prueba[-1][q["buena"]] == 2, f"{lang}: hito 4 sin la de prueba arreglada"
        print(f"  paso a paso {lang}: {len(pasos[lang])} pasos, fin de hito en {ultimos}")
    destino = os.path.join(SALIDA, "paso-a-paso")
    shutil.rmtree(destino, ignore_errors=True)
    for ruta, datos in entradas:
        completa = os.path.join(destino, *ruta.split("/"))
        os.makedirs(os.path.dirname(completa), exist_ok=True)
        with open(completa, "wb") as f:
            f.write(datos)
    with open(os.path.join(SALIDA, "..", "..", "coding-quiz.html"), "wb") as f:
        f.write(pagina.encode("utf-8"))
    print(f"coding-quiz.html y paso-a-paso/: {len(entradas)} ficheros")


if __name__ == "__main__":
    sin_em_dash()
    for _, _, carpeta in PROYECTOS:
        comprobar(carpeta)
    for proyecto in PROYECTOS:
        construir(*proyecto)
    for q in QUIZ:
        construir_quiz(q)
    construir_paso_a_paso()
