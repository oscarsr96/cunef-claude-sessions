"""Construye los adjuntos de los «Prompt real» de la sesión 3 en materiales/sesion3/.

- PDF del capítulo de tesis (slide 15): fuentes/*.html -> ../*.pdf con pdf.mjs.
- Kit de la slide 19: skill en su ZIP (carpeta como raíz) dentro del ZIP del kit.
Valida cada skill (name = carpeta, description <= 200, <name>/SKILL.md como raíz)
y que ningún fichero publicado lleve em dash. ZIP deterministas: reconstruir no cambia bytes.
Uso (desde la raíz del repo): PYTHONIOENCODING=utf-8 python materiales/sesion3/fuentes/construir.py
"""
import io
import os
import re
import subprocess
import sys
import zipfile

FUENTES = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.dirname(FUENTES)
FECHA = (2026, 10, 6, 0, 0, 0)

KITS = [
    # (zip publicado, carpeta raíz del kit, fuentes del kit, skill, nombre del zip de la skill en el kit)
    ("s19-kit-valoracion.es.zip", "kit-valoracion", "s19-kit.es", "feedback-dcf", "4-feedback-dcf.zip"),
    ("s19-valuation-kit.en.zip", "valuation-kit", "s19-kit.en", "dcf-feedback", "4-dcf-feedback.zip"),
]


def zip_determinista(entradas):
    """entradas: lista de (ruta dentro del zip, bytes). Devuelve los bytes del zip."""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for ruta, datos in sorted(entradas):
            info = zipfile.ZipInfo(ruta, FECHA)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, datos)
    return buf.getvalue()


def leer(ruta):
    with open(ruta, "rb") as f:
        datos = f.read()
    # Con core.autocrlf=true el checkout trae CRLF: se normaliza para que el
    # frontmatter se lea y los ZIP salgan iguales en cualquier clon.
    return datos.replace(b"\r\n", b"\n") if ruta.endswith(".md") else datos


def validar_skill(skill):
    texto = leer(os.path.join(FUENTES, "skills", skill, "SKILL.md")).decode("utf-8")
    m = re.match(r"---\n(.*?)\n---\n", texto, re.S)
    assert m, f"{skill}: SKILL.md sin frontmatter"
    campos = dict(l.split(": ", 1) for l in m.group(1).splitlines())
    assert campos.get("name") == skill, f"{skill}: name = {campos.get('name')!r}, no coincide con la carpeta"
    assert len(campos["description"]) <= 200, f"{skill}: description de {len(campos['description'])} caracteres (> 200)"
    print(f"  skill {skill}: name ok, description {len(campos['description'])} car.")


def zip_skill(skill):
    validar_skill(skill)
    base = os.path.join(FUENTES, "skills", skill)
    entradas = []
    for raiz, _, archivos in os.walk(base):
        for f in archivos:
            p = os.path.join(raiz, f)
            entradas.append((f"{skill}/" + os.path.relpath(p, base).replace(os.sep, "/"), leer(p)))
    datos = zip_determinista(entradas)
    nombres = zipfile.ZipFile(io.BytesIO(datos)).namelist()
    assert f"{skill}/SKILL.md" in nombres and all(n.startswith(f"{skill}/") for n in nombres), nombres
    return datos


def construir_kit(destino, raiz, carpeta, skill, zip_en_kit):
    base = os.path.join(FUENTES, carpeta)
    entradas = [(f"{raiz}/{f}", leer(os.path.join(base, f))) for f in sorted(os.listdir(base))]
    entradas.append((f"{raiz}/{zip_en_kit}", zip_skill(skill)))
    with open(os.path.join(SALIDA, destino), "wb") as f:
        f.write(zip_determinista(entradas))
    print(f"{destino}: {', '.join(n for n, _ in sorted(entradas))}")


def sin_em_dash():
    malos = []
    for raiz, _, archivos in os.walk(SALIDA):
        for f in archivos:
            if f.endswith((".md", ".html", ".py", ".mjs")):
                p = os.path.join(raiz, f)
                if chr(0x2014) in leer(p).decode("utf-8"):
                    malos.append(os.path.relpath(p, SALIDA))
    assert not malos, f"em dash en: {malos}"
    print("em dash: 0")


if __name__ == "__main__":
    sin_em_dash()
    subprocess.run(["node", os.path.join(FUENTES, "pdf.mjs")], check=True, shell=sys.platform == "win32")
    for kit in KITS:
        construir_kit(*kit)
