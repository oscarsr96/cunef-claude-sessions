"""Monta «Construye tu quiz» (coding-quiz.html): la guía de la sesión 4 es la demo ya hecha de los 5 hitos, en ES y EN.

Fuentes: fuentes/demo.es y fuentes/demo.en, una por idioma, con un NN.md por paso
(mensaje del profe, respuesta de Claude, ficheros) y la carpeta NN/ con el estado
del proyecto tras ese paso (preguntas.js / questions.js e index.html). Lo que no sale
del ensayo (antes de empezar, el recuadro de cada hito, lo que haces tú en cada paso
y el cierre) está en guia_quiz.py.
Salida: coding-quiz.html en la raíz de la web y materiales/sesion4/paso-a-paso/es|en/NN/
con los ficheros de cada paso (el quiz jugable y lo que se descarga si te atascas).
Lo llama construir.py; necesita el paquete mistune de Python (Markdown al estilo CommonMark).
"""
import difflib
import html
import os
import re

import mistune

import guia_quiz as G

MARKDOWN = mistune.create_markdown(escape=True, plugins=["table", "strikethrough"])
BASE = "./materiales/sesion4/paso-a-paso"

IDIOMAS = {
    "es": dict(fuentes="demo.es", marca="marca", banco="preguntas.js", hito="Hito",
               secciones=["Tipo", "Mensaje del profe", "Acción del profe", "Respuesta de Claude", "Ficheros", "Herramientas"],
               nada={"(ninguno)", "(ninguna)", "(sin respuesta)"},
               movimientos=["PIDE", "LEER", "CONSTRUYE", "DEPURA", "VERIFICA"],
               ui=dict(titulo="Construye tu quiz", contexto="Sesión 4 · Construye tu quiz", menu="Volver al menú",
                       indice="Pasos", escribe="Tú escribes", hace="Tú haces", ensayo="Así lo hizo el profe en el ensayo:",
                       despues="Después", responde="Claude responde", cambia="Los ficheros en este paso",
                       quiz="El quiz en este paso", abrir="Abrir en una pestaña nueva", ant="‹ Anterior", sig="Siguiente ›",
                       paso="Paso", de="de", nuevo="nuevo", lineas="líneas", igual="sin cambios en este paso",
                       ver="Ver los cambios", descargar="↓ Descargar", copiar="Copiar", copiado="Copiado",
                       aviso="Ejecución de ensayo del 25-10-2026 con los apuntes de Bases de Datos Relacionales (Tema 1). En directo, el texto de Claude puede variar.",
                       sin_quiz="Todavía no hay quiz: el banco va tomando forma en el fichero de preguntas.")),
    "en": dict(fuentes="demo.en", marca="brand", banco="questions.js", hito="Milestone",
               secciones=["Type", "Lecturer's message", "Lecturer's action", "Claude's reply", "Files", "Tools"],
               nada={"(none)", "(no reply)"},
               movimientos=["ASK", "READ", "BUILD", "DEBUG", "VERIFY"],
               ui=dict(titulo="Build your quiz", contexto="Session 4 · Build your quiz", menu="Back to menu",
                       indice="Steps", escribe="You write", hace="You do", ensayo="What the lecturer did in the rehearsal:",
                       despues="Then", responde="Claude replies", cambia="The files at this step",
                       quiz="The quiz at this step", abrir="Open in a new tab", ant="‹ Previous", sig="Next ›",
                       paso="Step", de="of", nuevo="new", lineas="lines", igual="unchanged in this step",
                       ver="See the changes", descargar="↓ Download", copiar="Copy", copiado="Copied",
                       aviso="Rehearsal run of 25-10-2026 with the Relational Databases notes (Unit 1). Live, Claude's wording may differ.",
                       sin_quiz="No quiz yet: the bank is taking shape in the questions file.")),
}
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


def _enlaces(texto, lang, fines):
    """{fin3} (o {Fin3} a principio de frase) → enlace al último paso del hito 3 en ese idioma."""
    palabra = IDIOMAS[lang]["ui"]["paso"]
    def enlace(m):
        n = fines[int(m.group(2))]
        nombre = palabra if m.group(1) == "F" else palabra.lower()
        return f'<a class="ir-paso" href="#{lang}-{n}">{nombre} {int(n)}</a>'
    return re.sub(r"\{([Ff])in(\d)\}", enlace, texto)


def _boton_copiar(ui):
    return (f'<button type="button" class="copy-btn"><span class="c-idle">{ui["copiar"]}</span>'
            f'<span class="c-done">{ui["copiado"]}</span></button>')


def _hito_html(lang, h, fines):
    datos, et = G.HITOS[lang][h], G.ETIQUETAS[lang]
    filas = "".join(f'<dt{clase}>{et[k]}</dt><dd>{_enlaces(datos[k], lang, fines)}</dd>'
                    for k, clase in (("pasa", ""), ("fallo", ""), ("hecho", ' class="done"'), ("atasco", "")))
    return (f'<div class="hito-box"><p class="hito-titulo">{datos["titulo"]}</p>'
            f'<p class="hito-porque">{datos["porque"]}</p><dl class="ex-facts">{filas}</dl></div>')


def _portada_html(lang):
    a, ui = G.ANTES[lang], IDIOMAS[lang]["ui"]
    meta = '<span class="sep">·</span>'.join(f"<span>{m}</span>" for m in a["meta"])
    pasos = "".join(f'<div class="ex-step"><span class="ex-step-num">{i:02d}</span><span>{t}</span></div>'
                    for i, t in enumerate(a["pasos"], 1))
    return "\n".join([
        f'<section class="paso portada lx" lang="{lang}" id="p-{lang}-00" data-hito="0" data-i="0" data-par="00" hidden>',
        f'<span class="kicker">{a["kicker"]}</span>', f'<h1>{a["h1"]}</h1>', f'<p class="intro">{a["intro"]}</p>',
        f'<div class="meta-row">{meta}</div>',
        f'<div class="bloque como"><h3>{a["como_titulo"]}</h3><p>{a["como"]}</p></div>',
        f'<div class="prep" id="preparar-{lang}"><span class="close-eyebrow">{a["titulo"]}</span>',
        f'<div class="ex-steps">{pasos}</div>',
        f'<a class="prep-dl" href="{a["zip"]}" download>{a["zip_texto"]}</a>',
        f'<p class="prep-note">{a["nota"]}</p></div>',
        "</section>"])


def _paso_html(lang, p, previo, total, fines, primero, ultimo):
    cfg, ui = IDIOMAS[lang], IDIOMAS[lang]["ui"]
    guia = G.PASOS[lang].get(p["n"], {})
    assert guia.get("hito", p["hito"]) == p["hito"], f"guia_quiz.PASOS[{lang}][{p['n']}] es del hito {guia['hito']}, el paso del {p['hito']}"
    partes =[f'<section class="paso lx" lang="{lang}" id="p-{lang}-{p["n"]}" data-hito="{p["hito"]}" data-i="{p["i"]}" data-par="{G.PAREJAS[lang][p["n"]]}" hidden>',
              f'<div class="paso-cab"><span class="mov">{html.escape(cfg["hito"])} {p["hito"]} · {cfg["movimientos"][p["hito"] - 1]}</span>'
              f'<span class="cuenta">{ui["paso"]} {int(p["n"])} {ui["de"]} {total}</span></div>']
    if primero:
        partes.append(_hito_html(lang, p["hito"], fines))
    partes.append(f'<h2>{html.escape(p["titulo"])}</h2>')
    if not primero:
        # El recuadro va en el primer paso del hito; el rescate se repite en los demás.
        atasco = _enlaces(G.HITOS[lang][p["hito"]]["atasco"], lang, fines)
        partes.append(f'<p class="atasco-nota"><strong>{G.ETIQUETAS[lang]["atasco"]}:</strong> {atasco}</p>')
    if guia.get("antes") or guia.get("codigo") or p["accion"]:
        bloque = [f'<div class="bloque accion"><h3>{ui["hace"]}</h3>']
        if guia.get("antes"):
            bloque.append(f'<p>{_enlaces(guia["antes"], lang, fines)}</p>')
        if guia.get("codigo"):
            bloque.append(f'<div class="copiable codigo">{_boton_copiar(ui)}'
                          f'<pre class="ex-code" data-copy="code">{html.escape(G.COMPANERO[lang])}</pre></div>')
        if p["accion"]:
            bloque.append(f'<div class="ensayo"><p class="ensayo-et">{ui["ensayo"]}</p>{MARKDOWN(p["accion"])}</div>')
        partes.append("".join(bloque) + "</div>")
    if p["mensaje"]:
        mensaje = re.sub(r"^> ?", "", p["mensaje"], flags=re.M)
        partes.append(f'<div class="bloque mensaje copiable"><div class="bloque-cab"><h3>{ui["escribe"]}</h3>{_boton_copiar(ui)}</div>'
                      f'<p data-copy="prompt">{html.escape(mensaje)}</p></div>')
    if p["respuesta"]:
        partes.append(f'<div class="bloque respuesta"><h3>{ui["responde"]}</h3>{MARKDOWN(p["respuesta"])}</div>')
    if guia.get("despues"):
        partes.append(f'<div class="bloque accion"><h3>{ui["despues"]}</h3><p>{_enlaces(guia["despues"], lang, fines)}</p></div>')
    if guia.get("prompt"):
        partes.append(f'<div class="bloque mensaje copiable"><div class="bloque-cab"><h3>{ui["escribe"]}</h3>{_boton_copiar(ui)}</div>'
                      f'<p data-copy="prompt">{html.escape(guia["prompt"])}</p></div>')
    ficheros = []
    for f, despues in p["ficheros"].items():
        etiqueta, cuerpo = _diff(previo.get(f), despues, ui)
        cab = (f'<div class="fichero-cab"><code>{f}</code> <span class="et">{etiqueta or ui["igual"]}</span>'
               f'<a class="dl" href="{BASE}/{lang}/{p["n"]}/{f}" download>{ui["descargar"]}</a></div>')
        if cuerpo:
            abierto = " open" if cuerpo.count("<span") <= 80 else ""
            cab += f'<details{abierto}><summary>{ui["ver"]}</summary>{cuerpo}</details>'
        ficheros.append(f'<div class="fichero">{cab}</div>')
    partes.append(f'<div class="bloque ficheros"><h3>{ui["cambia"]}</h3>{"".join(ficheros)}</div>')
    if "index.html" in p["ficheros"]:
        src = f'{BASE}/{lang}/{p["n"]}/index.html'
        partes.append(f'<div class="bloque quiz"><h3>{ui["quiz"]} <a href="{src}" target="_blank" rel="noopener">{ui["abrir"]}</a></h3>'
                      f'<iframe data-src="{src}" title="{ui["quiz"]}" loading="lazy"></iframe></div>')
    else:
        partes.append(f'<div class="bloque quiz"><h3>{ui["quiz"]}</h3><p class="nota">{ui["sin_quiz"]}</p></div>')
    if ultimo:
        d = G.DESPUES[lang]
        partes.append(f'<div class="close"><span class="close-eyebrow">{d["titulo"]}</span><p class="close-text">{d["texto"]}</p></div>')
    partes.append("</section>")
    return "\n".join(partes)


def pagina(fuentes):
    """HTML de coding-quiz.html y, por idioma, la lista de pasos (para copiar sus carpetas)."""
    secciones, menus, datos = [], [], {}
    for lang, cfg in IDIOMAS.items():
        ui = cfg["ui"]
        pasos = leer_pasos(fuentes, lang)
        datos[lang] = pasos
        fines = ultimo_de_cada_hito(pasos)
        sobran = set(G.PASOS[lang]) - {p["n"] for p in pasos}
        assert not sobran, f"guia_quiz.PASOS[{lang}] cita pasos que no existen: {sobran}"
        otro = "en" if lang == "es" else "es"
        assert set(G.PAREJAS[lang]) == {"00"} | {p["n"] for p in pasos}, f"guia_quiz.PAREJAS[{lang}]: faltan o sobran pasos"
        assert set(G.PAREJAS[lang].values()) <= set(G.PAREJAS[otro]), f"guia_quiz.PAREJAS[{lang}] apunta a pasos que no existen"
        menu = [f'<nav class="menu lx" lang="{lang}" aria-label="{ui["indice"]}"><details open><summary>{ui["indice"]}</summary>',
                f'<ol><li><a href="#{lang}-00">{G.ANTES[lang]["titulo"]}</a></li></ol>']
        for h in range(1, 6):
            menu.append(f'<p class="menu-hito">{cfg["hito"]} {h} · {cfg["movimientos"][h - 1]}</p><ol>')
            menu += [f'<li><a href="#{lang}-{p["n"]}">{int(p["n"])}. {html.escape(p["titulo"])}</a></li>' for p in pasos if p["hito"] == h]
            menu.append("</ol>")
        menu.append("</details></nav>")
        menus.append("\n".join(menu))
        secciones.append(_portada_html(lang))
        previo, vistos = {}, {}
        for p in pasos:
            p["i"] = vistos[p["hito"]] = vistos.get(p["hito"], -1) + 1
            secciones.append(_paso_html(lang, p, previo, len(pasos), fines, p["i"] == 0, p is pasos[-1]))
            previo = dict(previo, **p["ficheros"])
    es, en = IDIOMAS["es"]["ui"], IDIOMAS["en"]["ui"]
    pareja = lambda clave: f'<span class="lx" lang="en">{en[clave]}</span><span class="lx" lang="es">{es[clave]}</span>'
    valores = dict(titulo_es=es["titulo"], titulo_en=en["titulo"], contexto=pareja("contexto"), menu=pareja("menu"),
                   aviso=pareja("aviso"), ant=pareja("ant"), sig=pareja("sig"), menus="\n".join(menus), pasos="\n".join(secciones))
    assert set(re.findall(r"@@(\w+)@@", PLANTILLA)) == set(valores), "huecos de la plantilla"
    texto = PLANTILLA
    for clave, valor in valores.items():
        texto = texto.replace(f"@@{clave}@@", valor)
    return texto, datos


# La URL vieja del paso a paso (enlazada en la guía del 25-10) lleva a la guía, con su ancla.
REDIRECCION = """<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>Construye tu quiz · CUNEF</title>
    <script>location.replace("../../../coding-quiz.html" + location.hash);</script>
    <noscript><meta http-equiv="refresh" content="0; url=../../../coding-quiz.html" /></noscript>
  </head>
  <body>
    <p><a href="../../../coding-quiz.html">Construye tu quiz · Build your quiz</a></p>
  </body>
</html>
"""

PLANTILLA = r"""<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <script>
      // El ancla (#es-07) manda sobre el idioma guardado: i18n.js lo lee después.
      (function () {
        var m = location.hash.match(/^#(es|en)-/), l = null;
        try {
          if (m) localStorage.setItem("cunef-lang", m[1]);
          l = localStorage.getItem("cunef-lang");
        } catch (e) {}
        document.documentElement.setAttribute("data-lang", m ? m[1] : l || "en");
      })();
    </script>
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title
      data-en="CUNEF · Code with AI · @@titulo_en@@"
      data-es="CUNEF · Programar con IA · @@titulo_es@@"
    >
      CUNEF · Programar con IA · @@titulo_es@@
    </title>
    <meta
      name="description"
      data-en="Step-by-step guide for session 4: build a quiz for your students from your own notes, with Claude Code in VS Code. The whole demo already done, in five milestones: every prompt to copy, what Claude replies, the files at each step and the quiz ready to play. CUNEF Universidad."
      data-es="Guía paso a paso de la sesión 4: construye un quiz para tus alumnos con tus propios apuntes, con Claude Code en VS Code. La demo entera ya hecha, en cinco hitos: cada prompt para copiar, lo que responde Claude, los ficheros de cada paso y el quiz para jugarlo. CUNEF Universidad."
      content="Guía paso a paso de la sesión 4: construye un quiz para tus alumnos con tus propios apuntes, con Claude Code en VS Code. La demo entera ya hecha, en cinco hitos: cada prompt para copiar, lo que responde Claude, los ficheros de cada paso y el quiz para jugarlo. CUNEF Universidad."
    />
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <!-- Sin bloquear el pintado: con una wifi sin internet (plan B) la guía sale igual, con letra del sistema. -->
    <link
      href="https://fonts.googleapis.com/css2?family=Taviraj:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700&family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
      rel="stylesheet"
      media="print"
      onload="this.media='all'"
    />
    <style>
      :root {
        --ink: #1a1f6c;
        --ink-soft: #3b4080;
        --ink-mute: #5f6491;
        --paper: #ffffff;
        --paper-warm: #f0ebdd;
        --paper-deep: #101340;
        --accent: #ff5700;
        --accent-deep: #c8410f;
        --line: #e2ded0;
        --ok: #0796a3;
        --serif: "Taviraj", Georgia, serif;
        --sans: "Inter Tight", system-ui, -apple-system, sans-serif;
        --mono: "JetBrains Mono", Menlo, Consolas, monospace;
      }
      * { box-sizing: border-box; }
      html { scrollbar-gutter: stable; }
      body {
        margin: 0;
        font-family: var(--sans);
        font-size: 16px;
        line-height: 1.55;
        color: var(--ink);
        background: var(--paper);
        -webkit-font-smoothing: antialiased;
      }
      html[data-lang="en"] .lx[lang="es"],
      html[data-lang="es"] .lx[lang="en"] { display: none !important; }
      code, pre { font-family: var(--mono); font-variant-ligatures: none; }
      code { font-size: 0.9em; }

      /* ---------- Barra superior (la de la web) ---------- */
      .bar {
        position: sticky; top: 0; z-index: 20;
        display: flex; align-items: center; gap: 14px;
        padding: 14px 28px;
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        border-bottom: 1px solid var(--line);
        font-size: 13px;
      }
      .bar a.bar-brand { display: flex; align-items: center; gap: 9px; text-decoration: none; color: inherit; }
      .bar-logo { height: 26px; width: auto; display: block; }
      .bar-sep { color: var(--ink-mute); opacity: 0.5; }
      .bar-context { color: var(--ink-soft); }
      .bar-spacer { flex: 1; }
      .bar-back {
        font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
        color: var(--ink-soft); text-decoration: none; padding: 6px 11px; border: 1px solid var(--line); border-radius: 3px;
      }
      .bar-back:hover { border-color: var(--accent); color: var(--accent); }
      .lang-toggle { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; overflow: hidden; }
      .lang-toggle button {
        appearance: none; border: 0; background: transparent; color: var(--ink-mute);
        font: inherit; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; padding: 5px 12px; line-height: 1; cursor: pointer;
      }
      .lang-toggle button.is-active { background: var(--accent); color: #fff; }

      /* ---------- Marco: índice a la izquierda, un paso a la vista ---------- */
      .marco { display: grid; grid-template-columns: 270px 1fr; gap: 36px; max-width: 1360px; margin: 0 auto; padding: 28px 28px 0; }
      .marco > * { min-width: 0; }
      .menu { position: sticky; top: 76px; align-self: start; max-height: calc(100vh - 96px); overflow: auto; font-size: 15px; }
      .menu summary {
        font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase;
        color: var(--ink-mute); cursor: pointer; padding: 4px 0;
      }
      .menu-hito { margin: 14px 0 4px; font-family: var(--mono); font-weight: 600; color: var(--accent-deep); font-size: 11.5px; letter-spacing: 0.1em; }
      .menu ol { margin: 0; padding: 0; list-style: none; }
      .menu a { display: block; padding: 4px 8px; border-radius: 6px; color: var(--ink); text-decoration: none; line-height: 1.35; }
      .menu a:hover { background: rgba(26, 31, 108, 0.06); }
      .menu a.activo { background: var(--ink); color: #fff; }
      .aviso { margin: 0 0 18px; padding: 8px 14px; border-radius: 8px; background: var(--paper-warm); color: var(--ink-soft); font-size: 16px; }
      body[data-paso="00"] .aviso { display: none; }

      /* ---------- Portada (paso 0) ---------- */
      .kicker {
        display: inline-block; font-size: 11px; font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase;
        color: var(--accent); margin-bottom: 18px; padding-bottom: 6px; border-bottom: 1px solid var(--accent);
      }
      h1 { font-family: var(--serif); font-weight: 400; font-size: clamp(38px, 5.4vw, 72px); line-height: 1; letter-spacing: -0.03em; margin: 0 0 20px; }
      h1 em, .hito-titulo em { font-style: italic; color: var(--accent); }
      .intro { font-size: clamp(16px, 1.6vw, 19px); color: var(--ink-soft); max-width: 62ch; margin: 0 0 8px; }
      .meta-row { display: flex; flex-wrap: wrap; gap: 14px; margin: 18px 0 26px; font-family: var(--mono); font-size: 12px; color: var(--ink-mute); letter-spacing: 0.05em; }
      .meta-row .sep { color: var(--line); }
      .prep { margin: 0 0 32px; padding: 26px 30px; border: 1px dashed var(--accent); border-radius: 10px; background: rgba(255, 87, 0, 0.04); }
      .ex-steps { display: flex; flex-direction: column; gap: 10px; margin: 8px 0 18px; }
      .ex-step { display: grid; grid-template-columns: 22px 1fr; gap: 12px; align-items: baseline; }
      .ex-step-num { font-family: var(--mono); font-size: 11px; font-weight: 700; color: var(--accent); }
      .prep-dl {
        display: inline-block; font-family: var(--mono); font-size: 13px; font-weight: 600; letter-spacing: 0.06em;
        color: var(--accent-deep); border: 1px solid var(--accent); border-radius: 999px; padding: 9px 18px; text-decoration: none; background: #fff;
      }
      .prep-dl:hover, .prep-dl:focus-visible { background: rgba(255, 87, 0, 0.08); }
      .prep-note { margin: 14px 0 0; color: var(--ink-soft); }
      .close-eyebrow { display: block; font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: var(--accent); margin-bottom: 10px; }

      /* ---------- Un paso ---------- */
      .paso-cab { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }
      .mov { font-family: var(--mono); font-size: 12px; font-weight: 700; letter-spacing: 0.1em; color: #fff; background: var(--ink); padding: 4px 10px; border-radius: 3px; }
      .cuenta { font-family: var(--mono); font-size: 12px; color: var(--ink-mute); letter-spacing: 0.05em; }
      .paso h2 { font-family: var(--serif); font-weight: 500; font-size: clamp(24px, 2.6vw, 32px); line-height: 1.15; letter-spacing: -0.02em; margin: 6px 0 18px; }
      .hito-box { margin: 0 0 26px; padding: 22px 26px; border: 1.5px solid var(--line); border-radius: 14px; background: #fbfaf6; }
      .hito-titulo { font-family: var(--serif); font-size: clamp(26px, 3vw, 36px); line-height: 1.1; letter-spacing: -0.02em; margin: 0 0 10px; }
      .hito-porque { margin: 0 0 14px; color: var(--ink-soft); max-width: 70ch; }
      .ex-facts { display: grid; grid-template-columns: max-content 1fr; gap: 10px 18px; margin: 0; }
      .ex-facts dt { font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); padding-top: 4px; }
      .ex-facts dt.done { color: var(--ok); }
      .ex-facts dd { margin: 0; }
      .ir-paso { color: var(--accent-deep); font-weight: 600; }
      .atasco-nota { margin: -6px 0 18px; color: var(--ink-soft); }
      .bloque { margin: 0 0 18px; padding: 16px 20px; border-radius: 10px; background: #f7f5ef; }
      .bloque h3 { margin: 0 0 8px; font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-mute); }
      .bloque h3 a { text-transform: none; letter-spacing: 0; font-weight: 500; margin-left: 10px; color: var(--ink); font-size: 13px; }
      .bloque p { margin: 0 0 8px; }
      .bloque p:last-child { margin-bottom: 0; }
      .bloque-cab { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
      .bloque-cab h3 { margin: 0; }
      .accion { border-left: 3px solid var(--ink); }
      .ensayo { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--line); color: var(--ink-soft); }
      .ensayo-et { font-style: italic; }
      .mensaje { background: rgba(26, 31, 108, 0.04); border-left: 3px solid var(--accent); }
      .mensaje p { font-family: var(--mono); font-size: 16px; line-height: 1.65; white-space: pre-wrap; }
      .respuesta { background: #fff; border: 1px solid var(--line); overflow-x: auto; }
      .respuesta table { border-collapse: collapse; margin: 8px 0; }
      .respuesta th, .respuesta td { border: 1px solid var(--line); padding: 4px 8px; text-align: left; vertical-align: top; }
      .respuesta pre, .diff, .ex-code { font-size: 14px; background: var(--paper-deep); color: #e9eaf6; padding: 12px 14px; border-radius: 8px; overflow-x: auto; }
      .codigo { position: relative; margin: 10px 0 0; }
      .codigo .copy-btn { position: absolute; top: 8px; right: 8px; }
      .ex-code { margin: 0; white-space: pre; line-height: 1.6; padding-top: 44px; }
      .diff { white-space: pre; line-height: 1.45; margin: 8px 0 0; }
      .diff span { display: block; }
      .d-add { background: rgba(46, 139, 87, 0.35); }
      .d-del { background: rgba(192, 57, 43, 0.4); }
      .d-hunk { color: #8d92c4; }
      .fichero { margin: 6px 0 12px; }
      .fichero-cab { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; }
      .fichero .et { color: var(--ink-mute); font-size: 14px; }
      .fichero summary { cursor: pointer; margin-top: 4px; font-size: 14px; color: var(--ink-soft); }
      .dl, .copy-btn {
        flex: none; font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: 0.08em; color: var(--accent-deep);
        background: #fff; border: 1px solid var(--accent); border-radius: 999px; padding: 5px 12px; cursor: pointer; text-decoration: none;
      }
      .dl:hover, .dl:focus-visible, .copy-btn:hover, .copy-btn:focus-visible { background: #fff1e8; }
      .copy-btn .c-done, .copy-btn.is-copied .c-idle { display: none; }
      .copy-btn.is-copied .c-done { display: inline; }
      .nota { margin: 0; color: var(--ink-mute); }
      .quiz iframe { width: 100%; height: 680px; border: 1px solid var(--line); border-radius: 8px; background: #fff; }
      .close { margin: 26px 0 0; padding: 24px 28px; border: 1px dashed var(--accent); border-radius: 10px; background: rgba(255, 87, 0, 0.04); }
      .close-text { font-family: var(--serif); font-style: italic; font-size: 19px; line-height: 1.45; margin: 0; }
      .close-text code { font-style: normal; }
      .nav { display: flex; justify-content: space-between; gap: 12px; margin: 10px 0 40px; }
      .nav button { font: inherit; font-weight: 600; padding: 11px 20px; border: 0; border-radius: 8px; background: var(--ink); color: #fff; cursor: pointer; }
      .nav button:disabled { opacity: 0.3; cursor: default; }
      footer { text-align: center; padding: 0 28px 32px; font-size: 12px; color: var(--ink-mute); font-family: var(--mono); letter-spacing: 0.04em; }

      @media (max-width: 860px) {
        .marco { grid-template-columns: 1fr; gap: 18px; padding: 18px 16px 0; }
        .menu { position: static; max-height: none; border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; }
        .bar { padding: 12px 16px; gap: 10px; }
        .bar-back { display: none; }
        .prep, .hito-box, .close { padding: 20px 18px; }
        .bloque { padding: 14px 14px; }
        .ex-facts { grid-template-columns: 1fr; gap: 2px; }
        .ex-facts dd { margin-bottom: 10px; }
        .quiz iframe { height: 600px; }
      }
      @media (max-width: 520px) {
        .bar-sep, .bar-context { display: none; }
      }
      @media (pointer: coarse) {
        .lang-toggle button, .copy-btn, .dl, .prep-dl { padding: 11px 14px; min-height: 44px; }
        .menu summary, .menu a { display: flex; align-items: center; min-height: 44px; }
      }
    </style>
  </head>
  <body>
    <header class="bar">
      <a class="bar-brand" href="./index.html" data-en-title="Back to home" data-es-title="Volver al inicio" title="Volver al inicio">
        <img class="bar-logo" src="./assets/cunef-logo.png" alt="CUNEF" />
        <span class="bar-sep">·</span>
        <span class="bar-context">@@contexto@@</span>
      </a>
      <div class="bar-spacer"></div>
      <a class="bar-back" href="./index.html">@@menu@@</a>
      <div class="lang-toggle" id="langToggle" role="group" aria-label="Language / Idioma">
        <button type="button" data-lang="en" aria-pressed="true">EN</button>
        <button type="button" data-lang="es" aria-pressed="false">ES</button>
      </div>
    </header>
    <div class="marco">
      @@menus@@
      <main>
        <p class="aviso">@@aviso@@</p>
        @@pasos@@
        <div class="nav"><button type="button" id="ant">@@ant@@</button><button type="button" id="sig">@@sig@@</button></div>
      </main>
    </div>
    <footer>CUNEF Universidad · cunef.edu</footer>
    <script src="./i18n.js" defer></script>
    <script>
      // Un paso a la vista; el ancla (#es-07) dice cuál y #es-00 es «Antes de empezar». El id del
      // paso es p-es-07, distinto del ancla, para que el navegador no desplace la página al abrirla.
      // Al cambiar de idioma se va al paso equivalente, data-par (los pasos no coinciden entre idiomas).
      (function () {
        var raiz = document.documentElement, actual = null;
        var movil = window.matchMedia("(max-width: 860px)");
        function idioma() { return raiz.getAttribute("data-lang") === "es" ? "es" : "en"; }
        function pasos() { return Array.prototype.slice.call(document.querySelectorAll('.paso[lang="' + idioma() + '"]')); }
        function ancla(p) { return p.id.slice(2); }
        function mostrar(id) {
          var lista = pasos(), nuevo = document.getElementById("p-" + id);
          if (!nuevo || nuevo.getAttribute("lang") !== idioma()) nuevo = lista[0];
          document.querySelectorAll(".paso").forEach(function (p) { p.hidden = p !== nuevo; });
          var marco = nuevo.querySelector("iframe[data-src]");
          if (marco && !marco.src) marco.src = marco.getAttribute("data-src");
          document.querySelectorAll(".menu a").forEach(function (a) { a.classList.toggle("activo", a.getAttribute("href") === "#" + ancla(nuevo)); });
          var i = lista.indexOf(nuevo);
          document.getElementById("ant").disabled = i === 0;
          document.getElementById("sig").disabled = i === lista.length - 1;
          document.body.setAttribute("data-paso", ancla(nuevo).slice(3));
          if (location.hash !== "#" + ancla(nuevo)) history.replaceState(null, "", "#" + ancla(nuevo));
          if (actual && actual !== nuevo) window.scrollTo(0, 0);
          actual = nuevo;
        }
        function mover(d) {
          var lista = pasos(), i = lista.indexOf(actual);
          mostrar(ancla(lista[Math.max(0, Math.min(lista.length - 1, i + d))]));
        }
        document.addEventListener("langchange", function () {
          if (actual.getAttribute("lang") !== idioma()) mostrar(idioma() + "-" + actual.getAttribute("data-par"));
        });
        document.getElementById("ant").addEventListener("click", function () { mover(-1); });
        document.getElementById("sig").addEventListener("click", function () { mover(1); });
        document.addEventListener("keydown", function (e) {
          if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          if (e.key === "ArrowRight") mover(1);
          if (e.key === "ArrowLeft") mover(-1);
        });
        window.addEventListener("hashchange", function () { mostrar(location.hash.slice(1)); });
        // En el móvil el índice va plegado encima del paso, y se pliega al elegir uno.
        document.querySelectorAll(".menu details").forEach(function (d) {
          if (movil.matches) d.open = false;
          d.addEventListener("click", function (e) { if (e.target.closest("a") && movil.matches) d.open = false; });
        });
        mostrar(location.hash.slice(1));
      })();

      // Copiar: el prompt en una sola línea (el texto puede venir partido en varias); el bloque
      // de código, tal cual, con sus saltos de línea. Sin portapapeles se selecciona el texto.
      (function () {
        function copiarAMano(texto) {
          var ta = document.createElement("textarea");
          ta.value = texto;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-1000px";
          document.body.appendChild(ta);
          ta.select();
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (e) { ok = false; } finally { document.body.removeChild(ta); }
          return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
        }
        function copiar(texto) {
          if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(texto).catch(function () { return copiarAMano(texto); });
          }
          return copiarAMano(texto);
        }
        document.querySelectorAll(".copy-btn").forEach(function (btn) {
          var reset = null;
          btn.addEventListener("click", function () {
            var fuente = btn.closest(".copiable").querySelector("[data-copy]");
            var texto = fuente.getAttribute("data-copy") === "code"
              ? fuente.textContent.replace(/\s+$/, "")
              : fuente.textContent.replace(/\s+/g, " ").trim();
            copiar(texto).then(
              function () {
                btn.classList.add("is-copied");
                clearTimeout(reset);
                reset = setTimeout(function () { btn.classList.remove("is-copied"); }, 1800);
              },
              function () {
                btn.classList.remove("is-copied");
                var sel = window.getSelection(), rango = document.createRange();
                rango.selectNodeContents(fuente);
                sel.removeAllRanges();
                sel.addRange(rango);
              },
            );
          });
        });
      })();
    </script>
  </body>
</html>
"""
