"""Génère rules.js (écran « Règles » de l'appli) à partir de REGLES.md et REGOLE.md.

Usage, depuis la racine du projet :  python tools/build-rules.py
Nécessite le module Markdown :        pip install markdown
"""
import json, pathlib, re
import markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = {"fr": "REGLES.md", "it": "REGOLE.md"}
PDF = {"fr": "Regles du jeu - Secret Satan.pdf", "it": "Regole del gioco - Secret Satan.pdf"}


def slug(text, used):
    s = re.sub(r"[^a-z0-9]+", "-", text.lower().translate(str.maketrans("àâäéèêëîïôöùûüç", "aaaeeeeiioouuuc"))).strip("-") or "section"
    base, n = s, 2
    while s in used:
        s, n = f"{base}-{n}", n + 1
    used.add(s)
    return s


def build(lang):
    text = (ROOT / SOURCES[lang]).read_text(encoding="utf-8")
    title = re.search(r"^# (.+)$", text, re.M).group(1).strip()
    body = re.sub(r"^# .+\n", "", text, count=1, flags=re.M)
    sections, used = [], set()
    for chunk in re.split(r"^## ", body, flags=re.M)[1:]:
        head, _, rest = chunk.partition("\n")
        html = markdown.markdown(rest.strip(), extensions=["tables", "sane_lists"])
        html = html.replace("<table>", '<div class="tablewrap"><table>').replace("</table>", "</table></div>")
        sections.append({"id": slug(head, used), "title": head.strip(), "html": html})
    return {"title": title, "pdf": PDF[lang], "sections": sections}


data = {lang: build(lang) for lang in SOURCES}
js = ("// Fichier généré par tools/build-rules.py à partir de REGLES.md et REGOLE.md : ne pas modifier à la main.\n"
      "export const RULES = " + json.dumps(data, ensure_ascii=False, indent=1).replace("</", "<\\/") + ";\n")
(ROOT / "rules.js").write_text(js, encoding="utf-8")
print("rules.js généré :", {k: len(v["sections"]) for k, v in data.items()}, "sections")
