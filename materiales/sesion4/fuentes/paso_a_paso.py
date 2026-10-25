"""Monta «Construye tu quiz · Paso a paso»: la demo ya hecha de los 5 hitos, en ES y EN.

Fuentes: fuentes/demo.es y fuentes/demo.en, una por idioma, con un NN.md por paso
(mensaje del profe, respuesta de Claude, ficheros) y la carpeta NN/ con el estado
del proyecto tras ese paso (preguntas.js / questions.js e index.html).
Salida: materiales/sesion4/paso-a-paso/ (index.html + es/NN/ + en/NN/), que se abre
con doble clic sin internet, y el mismo contenido en quiz-paso-a-paso.zip.
Lo llama construir.py; necesita el paquete mistune de Python (Markdown al estilo CommonMark).
"""
import difflib
import html
import os
import re

import mistune

MARKDOWN = mistune.create_markdown(escape=True, plugins=["table", "strikethrough"])

IDIOMAS = {
    "es": dict(fuentes="demo.es", marca="marca", banco="preguntas.js", hito="Hito",
               secciones=["Tipo", "Mensaje del profe", "Acción del profe", "Respuesta de Claude", "Ficheros", "Herramientas"],
               nada={"(ninguno)", "(ninguna)", "(sin respuesta)"},
               movimientos=["PIDE", "LEER", "CONSTRUYE", "DEPURA", "VERIFICA"],
               ui=dict(titulo="Construye tu quiz · Paso a paso", escribe="El profe escribe", hace="El profe hace",
                       responde="Claude responde", cambia="Qué cambia en los ficheros", quiz="El quiz en este paso",
                       abrir="Abrir en una pestaña nueva", ant="‹ Anterior", sig="Siguiente ›", paso="Paso",
                       de="de", nuevo="nuevo", lineas="líneas", ver="Ver los cambios", sin_cambios="Este paso no cambia ningún fichero.",
                       aviso="Ejecución de ensayo del 25-10-2026 con los apuntes de Bases de Datos Relacionales (Tema 1). En directo, el texto de Claude puede variar.",
                       guia="Volver a la guía", sin_quiz="Todavía no hay quiz: el banco va tomando forma en el fichero de preguntas.")),
    "en": dict(fuentes="demo.en", marca="brand", banco="questions.js", hito="Milestone",
               secciones=["Type", "Lecturer's message", "Lecturer's action", "Claude's reply", "Files", "Tools"],
               nada={"(none)", "(no reply)"},
               movimientos=["ASK", "READ", "BUILD", "DEBUG", "VERIFY"],
               ui=dict(titulo="Build your quiz · Step by step", escribe="The lecturer writes", hace="The lecturer does",
                       responde="Claude replies", cambia="What changes in the files", quiz="The quiz at this step",
                       abrir="Open in a new tab", ant="‹ Previous", sig="Next ›", paso="Step",
                       de="of", nuevo="new", lineas="lines", ver="See the changes", sin_cambios="This step doesn't change any file.",
                       aviso="Rehearsal run of 25-10-2026 with the Relational Databases notes (Unit 1). Live, Claude's wording may differ.",
                       guia="Back to the guide", sin_quiz="No quiz yet: the bank is taking shape in the questions file.")),
}
GUIA = "https://cunef-claude-sessions.vercel.app/coding-quiz.html"
TEXTO = (".js", ".html", ".md")


def _leer_texto(ruta):
    with open(ruta, "rb") as f:
        return f.read().decode("utf-8").replace("\r\n", "\n")


def leer_pasos(fuentes, lang):
    """Lista de pasos de un idioma, en orden, con sus secciones y sus ficheros."""
    cfg = IDIOMAS[lang]
    base = os.path.join(fuentes, cfg["fuentes"])
    pasos = []
    for nombre in sorted(f for f in os.listdir(base) if re.fullmatch(r"\d\d\.md", f)):
        texto = _leer_texto(os.path.join(base, nombre))
        cabecera = re.match(r"# (\d\d) · \w+ (\d) · (.+)\n", texto)
        assert cabecera, f"{lang}/{nombre}: cabecera"
        # Se corta solo por los títulos conocidos: la respuesta de Claude puede traer sus propios «##».
        patron = "|".join(re.escape(s) for s in cfg["secciones"])
        trozos = re.split(rf"^## ({patron})\n", texto, flags=re.M)
        secciones = {trozos[i]: trozos[i + 1].strip() for i in range(1, len(trozos), 2)}
        assert list(secciones) == cfg["secciones"], f"{lang}/{nombre}: secciones {list(secciones)}"
        n = cabecera.group(1)
        carpeta = os.path.join(base, n)
        ficheros = {}
        for f in (cfg["banco"], "index.html"):
            if os.path.exists(os.path.join(carpeta, f)):
                ficheros[f] = _leer_texto(os.path.join(carpeta, f))
        valor = lambda clave: "" if secciones[clave] in cfg["nada"] else secciones[clave]
        s = cfg["secciones"]
        pasos.append(dict(n=n, hito=int(cabecera.group(2)), titulo=cabecera.group(3).strip(),
                          mensaje=valor(s[1]), accion=valor(s[2]), respuesta=valor(s[3]), ficheros=ficheros))
    assert [p["n"] for p in pasos] == [f"{i:02d}" for i in range(1, len(pasos) + 1)], f"{lang}: pasos no consecutivos"
    return pasos


def ultimo_de_cada_hito(pasos):
    return {h: max(p["n"] for p in pasos if p["hito"] == h) for h in range(1, 6)}


def _diff(antes, despues, ui):
    if antes is None:
        lineas = [("add", l) for l in despues.split("\n")]
        etiqueta = f'{ui["nuevo"]} · {len(lineas)} {ui["lineas"]}'
    else:
        lineas = []
        for l in list(difflib.unified_diff(antes.split("\n"), despues.split("\n"), lineterm="", n=2))[2:]:
            tipo = "hunk" if l.startswith("@@") else "add" if l.startswith("+") else "del" if l.startswith("-") else "ctx"
            lineas.append((tipo, l if tipo == "hunk" else l[1:]))
        cambios = sum(1 for t, _ in lineas if t in ("add", "del"))
        etiqueta = f'+{sum(1 for t, _ in lineas if t == "add")} −{sum(1 for t, _ in lineas if t == "del")}'
        if not cambios:
            return None, None
    cuerpo = "".join(f'<span class="d-{t}">{html.escape(l) or " "}</span>' for t, l in lineas)
    return etiqueta, f'<pre class="diff">{cuerpo}</pre>'


def _paso_html(lang, p, previo, total):
    cfg, ui = IDIOMAS[lang], IDIOMAS[lang]["ui"]
    partes = [f'<section class="paso lx" lang="{lang}" id="p-{lang}-{p["n"]}" data-n="{p["n"]}" hidden>',
              f'<div class="paso-cab"><span class="mov">{html.escape(cfg["hito"])} {p["hito"]} · {cfg["movimientos"][p["hito"] - 1]}</span>'
              f'<span class="cuenta">{ui["paso"]} {int(p["n"])} {ui["de"]} {total}</span></div>',
              f'<h2>{html.escape(p["titulo"])}</h2>']
    if p["accion"]:
        partes.append(f'<div class="bloque accion"><h3>{ui["hace"]}</h3><p>{html.escape(p["accion"])}</p></div>')
    if p["mensaje"]:
        mensaje = re.sub(r"^> ?", "", p["mensaje"], flags=re.M)
        partes.append(f'<div class="bloque mensaje"><h3>{ui["escribe"]}</h3><p>{html.escape(mensaje)}</p></div>')
    if p["respuesta"]:
        cuerpo = MARKDOWN(p["respuesta"])
        partes.append(f'<div class="bloque respuesta"><h3>{ui["responde"]}</h3>{cuerpo}</div>')
    cambios = []
    for f, despues in p["ficheros"].items():
        etiqueta, cuerpo = _diff(previo.get(f), despues, ui)
        if cuerpo:
            abierto = " open" if cuerpo.count("<span") <= 80 else ""
            cambios.append(f'<details class="fichero"{abierto}><summary><code>{f}</code> <span class="et">{etiqueta}</span></summary>{cuerpo}</details>')
    partes.append(f'<div class="bloque ficheros"><h3>{ui["cambia"]}</h3>' + ("".join(cambios) or f'<p class="nota">{ui["sin_cambios"]}</p>') + "</div>")
    if "index.html" in p["ficheros"]:
        src = f'{lang}/{p["n"]}/index.html'
        partes.append(f'<div class="bloque quiz"><h3>{ui["quiz"]} <a href="{src}" target="_blank" rel="noopener">{ui["abrir"]}</a></h3>'
                      f'<iframe data-src="{src}" title="{ui["quiz"]}" loading="lazy"></iframe></div>')
    else:
        partes.append(f'<div class="bloque quiz"><h3>{ui["quiz"]}</h3><p class="nota">{ui["sin_quiz"]}</p></div>')
    partes.append("</section>")
    return "\n".join(partes)


def pagina(fuentes):
    """HTML de la página y, por idioma, la lista de pasos (para copiar sus carpetas)."""
    secciones, menus, datos = [], [], {}
    for lang, cfg in IDIOMAS.items():
        pasos = leer_pasos(fuentes, lang)
        datos[lang] = pasos
        previo = {}
        menu = [f'<nav class="menu lx" lang="{lang}" aria-label="{cfg["ui"]["titulo"]}">']
        for h in range(1, 6):
            menu.append(f'<p class="menu-hito">{cfg["hito"]} {h} · {cfg["movimientos"][h - 1]}</p><ol>')
            menu += [f'<li><a href="#{lang}-{p["n"]}">{int(p["n"])}. {html.escape(p["titulo"])}</a></li>' for p in pasos if p["hito"] == h]
            menu.append("</ol>")
        menu.append("</nav>")
        menus.append("\n".join(menu))
        for p in pasos:
            secciones.append(_paso_html(lang, p, previo, len(pasos)))
            previo = dict(previo, **p["ficheros"])
    es, en = IDIOMAS["es"]["ui"], IDIOMAS["en"]["ui"]
    pareja = lambda clave: f'<span class="lx" lang="en">{en[clave]}</span><span class="lx" lang="es">{es[clave]}</span>'
    return PLANTILLA.format(
        titulo_es=es["titulo"], titulo_en=en["titulo"], guia=GUIA, volver=pareja("guia"), aviso=pareja("aviso"),
        cabecera=pareja("titulo"), ant=pareja("ant"), sig=pareja("sig"), menus="\n".join(menus), pasos="\n".join(secciones),
    ), datos


PLANTILLA = """<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>{titulo_es} · CUNEF</title>
    <style>
      :root {{ --azul: #1a1f6c; --naranja: #ff5700; --beige: #f0ece8; --borde: #d6d1c4; --gris: #5f6491; }}
      * {{ box-sizing: border-box; }}
      body {{ margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.55; color: #000; background: #fff; }}
      html[data-lang="en"] .lx[lang="es"], html[data-lang="es"] .lx[lang="en"] {{ display: none !important; }}
      header {{ position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 14px; padding: 10px 20px; background: #fff; border-bottom: 3px solid var(--naranja); }}
      header img {{ height: 34px; width: auto; display: block; }}
      header h1 {{ font-size: 18px; margin: 0; color: var(--azul); flex: 1; }}
      header .volver {{ color: var(--azul); font-size: 14px; }}
      .idioma {{ display: inline-flex; border: 1px solid var(--borde); border-radius: 999px; overflow: hidden; }}
      .idioma button {{ border: 0; background: transparent; padding: 6px 12px; font: inherit; font-size: 13px; font-weight: bold; color: var(--gris); cursor: pointer; }}
      .idioma button.activo {{ background: var(--naranja); color: #fff; }}
      .aviso {{ margin: 0; padding: 8px 20px; background: var(--beige); color: var(--gris); font-size: 14px; }}
      .marco {{ display: grid; grid-template-columns: 280px 1fr; gap: 28px; max-width: 1400px; margin: 0 auto; padding: 20px; }}
      .marco > * {{ min-width: 0; }}
      .menu {{ position: sticky; top: 76px; align-self: start; max-height: calc(100vh - 96px); overflow: auto; font-size: 14px; }}
      .menu-hito {{ margin: 14px 0 4px; font-weight: bold; color: var(--azul); font-size: 13px; letter-spacing: 0.04em; }}
      .menu ol {{ margin: 0; padding-left: 0; list-style: none; }}
      .menu a {{ display: block; padding: 4px 8px; border-radius: 6px; color: #000; text-decoration: none; }}
      .menu a.activo {{ background: var(--azul); color: #fff; }}
      .paso-cab {{ display: flex; justify-content: space-between; align-items: center; gap: 12px; }}
      .mov {{ font-size: 13px; font-weight: bold; letter-spacing: 0.06em; color: #fff; background: var(--azul); padding: 4px 10px; border-radius: 4px; }}
      .cuenta {{ font-size: 14px; color: var(--gris); }}
      .paso h2 {{ color: var(--azul); font-size: 26px; margin: 12px 0 18px; }}
      .bloque {{ margin: 0 0 18px; padding: 14px 18px; border-radius: 8px; background: var(--beige); }}
      .bloque h3 {{ margin: 0 0 8px; font-size: 13px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--gris); }}
      .bloque h3 a {{ text-transform: none; letter-spacing: 0; font-weight: normal; margin-left: 10px; color: var(--azul); }}
      .mensaje {{ border-left: 4px solid var(--naranja); }}
      .mensaje p {{ margin: 0; font-size: 17px; white-space: pre-wrap; }}
      .respuesta {{ background: #fff; border: 1px solid var(--borde); overflow-x: auto; }}
      .respuesta table {{ border-collapse: collapse; margin: 8px 0; }}
      .respuesta th, .respuesta td {{ border: 1px solid var(--borde); padding: 4px 8px; text-align: left; vertical-align: top; }}
      .respuesta pre, .diff {{ font-family: Consolas, "Courier New", monospace; font-size: 14px; font-variant-ligatures: none; background: #101340; color: #e9eaf6; padding: 12px 14px; border-radius: 6px; overflow-x: auto; }}
      .respuesta code {{ font-family: Consolas, "Courier New", monospace; font-size: 0.95em; }}
      .diff {{ white-space: pre; line-height: 1.45; }}
      .diff span {{ display: block; }}
      .d-add {{ background: rgba(46, 139, 87, 0.35); }}
      .d-del {{ background: rgba(192, 57, 43, 0.4); }}
      .d-hunk {{ color: #8d92c4; }}
      .fichero summary {{ cursor: pointer; margin: 4px 0; }}
      .fichero .et {{ color: var(--gris); font-size: 14px; margin-left: 6px; }}
      .nota {{ margin: 0; color: var(--gris); }}
      .quiz iframe {{ width: 100%; height: 680px; border: 1px solid var(--borde); border-radius: 8px; background: #fff; }}
      .nav {{ display: flex; justify-content: space-between; margin: 8px 0 40px; }}
      .nav button {{ font: inherit; font-weight: bold; padding: 10px 18px; border: 0; border-radius: 6px; background: var(--azul); color: #fff; cursor: pointer; }}
      .nav button:disabled {{ opacity: 0.35; cursor: default; }}
      @media (max-width: 860px) {{
        .marco {{ grid-template-columns: 1fr; }}
        .menu {{ position: static; max-height: none; }}
        header h1 {{ font-size: 15px; }}
        header .volver {{ display: none; }}
      }}
    </style>
  </head>
  <body>
    <header>
      <a href="{guia}"><img src="logo/cunef-logo.png" alt="CUNEF Universidad" /></a>
      <h1>{cabecera}</h1>
      <a class="volver" href="{guia}">{volver}</a>
      <div class="idioma" role="group" aria-label="Language / Idioma">
        <button type="button" data-lang="en">EN</button><button type="button" data-lang="es">ES</button>
      </div>
    </header>
    <p class="aviso">{aviso}</p>
    <div class="marco">
      {menus}
      <main>
        {pasos}
        <div class="nav"><button type="button" id="ant">{ant}</button><button type="button" id="sig">{sig}</button></div>
      </main>
    </div>
    <script>
      // Un paso a la vista; el ancla (#es-07) dice cuál. El id del paso es p-es-07, distinto del ancla,
      // para que el navegador no desplace la página al abrirla. Flechas del teclado para pasar.
      (function () {{
        var raiz = document.documentElement;
        function idioma() {{ return raiz.getAttribute("data-lang"); }}
        function pasos() {{ return Array.prototype.slice.call(document.querySelectorAll('.paso[lang="' + idioma() + '"]')); }}
        function mostrar(id) {{
          var lista = pasos();
          var actual = document.getElementById("p-" + id) || lista[0];
          if (actual.getAttribute("lang") !== idioma()) actual = lista[0];
          lista.forEach(function (p) {{ p.hidden = p !== actual; }});
          var marco = actual.querySelector("iframe[data-src]");
          if (marco && !marco.src) marco.src = marco.getAttribute("data-src");
          document.querySelectorAll(".menu a").forEach(function (a) {{ a.classList.toggle("activo", a.getAttribute("href") === "#" + actual.id.slice(2)); }});
          var i = lista.indexOf(actual);
          document.getElementById("ant").disabled = i === 0;
          document.getElementById("sig").disabled = i === lista.length - 1;
          if (location.hash !== "#" + actual.id.slice(2)) history.replaceState(null, "", "#" + actual.id.slice(2));
          window.scrollTo(0, 0);
          return actual;
        }}
        function mover(d) {{
          var lista = pasos(), i = lista.indexOf(document.querySelector('.paso[lang="' + idioma() + '"]:not([hidden])'));
          var nuevo = lista[Math.max(0, Math.min(lista.length - 1, i + d))];
          mostrar(nuevo.id.slice(2));
        }}
        function ponerIdioma(lang) {{
          var n = (location.hash.match(/-(\\d\\d)$/) || [])[1];
          raiz.setAttribute("data-lang", lang); raiz.setAttribute("lang", lang);
          document.title = lang === "es" ? "{titulo_es} · CUNEF" : "{titulo_en} · CUNEF";
          document.querySelectorAll(".idioma button").forEach(function (b) {{ b.classList.toggle("activo", b.getAttribute("data-lang") === lang); }});
          try {{ localStorage.setItem("cunef-lang", lang); }} catch (e) {{}}
          mostrar(lang + "-" + (n || "01"));
        }}
        document.querySelectorAll(".idioma button").forEach(function (b) {{ b.addEventListener("click", function () {{ ponerIdioma(b.getAttribute("data-lang")); }}); }});
        document.getElementById("ant").addEventListener("click", function () {{ mover(-1); }});
        document.getElementById("sig").addEventListener("click", function () {{ mover(1); }});
        document.addEventListener("keydown", function (e) {{
          if (e.key === "ArrowRight") mover(1);
          if (e.key === "ArrowLeft") mover(-1);
        }});
        window.addEventListener("hashchange", function () {{ mostrar(location.hash.slice(1)); }});
        var desdeAncla = (location.hash.match(/^#(es|en)-/) || [])[1];
        var guardado = null;
        try {{ guardado = localStorage.getItem("cunef-lang"); }} catch (e) {{}}
        ponerIdioma(desdeAncla || (guardado === "en" ? "en" : "es"));
      }})();
    </script>
  </body>
</html>
"""
