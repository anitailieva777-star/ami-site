"""Генерира блокове за ConvertBuilder (Custom HTML/JS елемент) от страниците на фунията.

Изход: cb/<страница>.html (за поставяне в CB) и cb/index.html (страница с бутони „Копирай“).
Стартиране от папка wintervital:  python3 tools/build_cb.py
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "cb"

# Страница -> адрес на стъпката в CB. Промени адресите САМО тук и стартирай скрипта отново,
# или редактирай блока WV_ROUTES в началото на всеки готов код.
PAGES = [
    ("landing", "Landing (продажбена страница)", "/"),
    ("checkout", "Checkout + Order Bump", "/checkout"),
    ("upsell", "Upsell — WinterVital 360 Plus™", "/upsell"),
    ("downsell", "Downsell — WinterVital 360 Essential™", "/downsell"),
    ("thank-you", "Thank You (благодарствена)", "/thank-you"),
    ("lead-magnet", "Lead Magnet", "/lead-magnet"),
    ("lead-magnet-thank-you", "Lead Magnet Thank You", "/lead-magnet-thank-you"),
    ("club", "Recurring — WinterVital 360 Club™", "/club"),
    ("legal", "Правна информация (заместители)", "/legal"),
]
ROUTES = {name: slug for name, _, slug in PAGES}
IMG_BASE = "https://ЗАМЕНИ-С-URL-ОТ-CB-MEDIA/"


def fix_links(text: str) -> str:
    # Вътрешният проектен изглед не се качва в CB
    text = text.replace(' · <a href="project-presentation.html">Проектен изглед</a>', '')
    text = text.replace('<p class="small" style="margin-top:14px"><a href="project-presentation.html">Виж проектния изглед: имейли, реклами и KPI →</a></p>', '')
    assert "project-presentation.html" not in text, "остана линк към проектния изглед"
    # Линковете X.html остават; app.js ги пренасочва по WV_ROUTES при зареждане (едно място за промяна)
    return re.sub(r"assets/([\w.-]+\.webp)", IMG_BASE + r"\1", text)


def scope_selector(sel: str) -> str:
    sel = sel.strip()
    if not sel or sel.startswith((":root", "html", "from", "to")) or re.match(r"^\d+%$", sel):
        return sel
    if sel == "body":
        return ".wv-root"
    if sel.startswith("body"):
        return ".wv-root" + sel[4:]
    return ".wv-root " + sel


def scope_css(css: str) -> str:
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out = []
    # Прост парсер: обхожда блоковете и добавя префикс към селекторите (вкл. в @media)
    tokens = re.split(r"([{}])", css)
    depth_stack = []
    for idx, tok in enumerate(tokens):
        if tok == "{":
            sel = out.pop() if out else ""
            if sel.strip().startswith("@"):
                out.append(sel + "{")
                depth_stack.append("at")
            else:
                out.append(",".join(scope_selector(s) for s in sel.split(",")) + "{")
                depth_stack.append("rule")
        elif tok == "}":
            out.append("}")
            if depth_stack:
                depth_stack.pop()
        else:
            out.append(tok)  # декларации или следващ селектор
    return "".join(out)


def body_inner(page_html: str) -> str:
    body = re.search(r"<body[^>]*>(.*)</body>", page_html, re.S).group(1)
    return re.sub(r"<script[^>]*src=\"app\.js\"[^>]*></script>", "", body).strip()


def main():
    OUT.mkdir(exist_ok=True)
    css = scope_css((ROOT / "styles.css").read_text(encoding="utf-8"))
    js = (ROOT / "app.js").read_text(encoding="utf-8")
    blocks = []
    for name, label, slug in PAGES:
        src = (ROOT / f"{name}.html").read_text(encoding="utf-8")
        page = re.search(r'data-page="([^"]+)"', src).group(1)
        title = re.search(r"<title>(.*?)</title>", src).group(1)
        routes = ", ".join(f"'{k}': '{v}'" for k, v in ROUTES.items())
        snippet = (
            f"<!-- WinterVital 360™ · CB блок: {label} · адрес на стъпката в CB: {slug} -->\n"
            f"<!-- Постави в елемент Custom HTML/JS, в секция на цяла ширина без вътрешни отстъпи. -->\n"
            f"<!-- НАСТРОЙКИ: адреси на стъпките (смени ги, ако в CB са различни). Изображения: замени {IMG_BASE} -->\n"
            f"<script>window.WV_ROUTES = {{{routes}}};</script>\n"
            f"<style>{css}</style>\n"
            f'<div class="wv-root" data-page="{page}">\n{fix_links(body_inner(src))}\n</div>\n'
            f"<script>{fix_links(js)}</script>\n"
        )
        (OUT / f"{name}.html").write_text(snippet, encoding="utf-8")
        blocks.append((name, label, slug, title, snippet))
    build_viewer(blocks)
    print("OK:", ", ".join(b[0] for b in blocks))


def build_viewer(blocks):
    rows = []
    for i, (name, label, slug, title, snippet) in enumerate(blocks, 1):
        rows.append(f"""
<article class="blk" id="b-{name}">
  <header><div><h2>{i}. {html.escape(label)}</h2>
  <p>Адрес на стъпката в CB: <b>{slug}</b> · Заглавие на страницата: {html.escape(title)} · {len(snippet)//1024} KB</p></div>
  <button type="button" data-copy="c-{name}">Копирай кода</button></header>
  <textarea id="c-{name}" readonly spellcheck="false" aria-label="Код за {html.escape(label)}">{html.escape(snippet)}</textarea>
</article>""")
    nav = "".join(f'<a href="#b-{b[0]}">{html.escape(b[1].split(" ")[0])}</a>' for b in blocks)
    page = f"""<!DOCTYPE html>
<html lang="bg">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>WinterVital 360™ — код за ConvertBuilder</title>
<meta name="claude:search" content="Страница с готови за копиране кодови блокове за всяка стъпка от продажбената фуния WinterVital 360 за ConvertBuilder. Всеки блок има бутон Копирай и адрес на стъпката. Тъмнозелен и златист дизайн с инструкции стъпка по стъпка.">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#F6F4EE,#12201b);--card:light-dark(#fff,#1a2b25);--ink:light-dark(#26332F,#e8efe9);--g:#234B40;--gold:#C49A60;--line:light-dark(#dfe5e0,#2c3f38)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:clip}}
.top{{background:var(--g);color:#eef3ef;padding:40px 16px 34px}}
.wrap{{max-width:1100px;margin:0 auto;padding:0 16px}}
h1{{font:600 clamp(28px,4vw,42px)/1.1 Georgia,serif;margin:0 0 10px;color:#fff}}
h2{{font:600 20px/1.2 Georgia,serif;margin:0 0 4px}}
.top p{{max-width:70ch;margin:0}}
ol.how{{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px 22px 22px 44px;margin:28px 0}}
ol.how li{{margin:6px 0}}
.warn{{border-left:4px solid var(--gold);background:var(--card);padding:14px 18px;border-radius:0 12px 12px 0;margin:0 0 24px}}
nav{{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px}}
nav a{{color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:8px 14px;text-decoration:none;background:var(--card)}}
.blk{{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;margin:0 0 20px}}
.blk header{{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;margin-bottom:12px}}
.blk p{{margin:0;font-size:14px;opacity:.8}}
button{{background:var(--g);color:#fff;border:0;border-radius:99px;padding:12px 22px;font:700 15px system-ui,sans-serif;min-height:44px;cursor:pointer}}
button.ok{{background:var(--gold);color:#1a2b25}}
button:focus-visible,a:focus-visible{{outline:3px solid var(--gold);outline-offset:2px}}
textarea{{width:100%;height:180px;font:13px/1.4 ui-monospace,Menlo,Consolas,monospace;border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--bg);color:var(--ink);resize:vertical}}
a{{color:inherit}}
</style>
</head>
<body>
<div class="top"><div class="wrap">
<h1>WinterVital 360™: код за ConvertBuilder</h1>
<p>Девет блока: осемте стъпки на фунията и правната страница. Всеки съдържа стиловете, съдържанието и логиката на страницата. Плащанията остават в тестов режим.</p>
</div></div>
<main class="wrap">
<ol class="how">
<li>В CB създай фуния със стъпки, чиито адреси съвпадат с показаните тук: <b>/</b>, <b>/checkout</b>, <b>/upsell</b>, <b>/downsell</b>, <b>/thank-you</b>, <b>/lead-magnet</b>, <b>/lead-magnet-thank-you</b>, <b>/club</b>, <b>/legal</b>. Ако адресите са различни, смени ги в реда <b>window.WV_ROUTES</b> в началото на всеки блок.</li>
<li>Качи всички 16 изображения от папка <b>assets/</b> (.webp) в медийната библиотека на CB.</li>
<li>Във всяка страница добави секция на цяла ширина без отстъпи, а в нея елемент <b>Custom HTML/JS</b>.</li>
<li>Натисни „Копирай кода“ за съответната стъпка и го постави в елемента.</li>
<li>В кода замени <b>https://ЗАМЕНИ-С-URL-ОТ-CB-MEDIA/</b> с началото на адреса на файловете в CB (ако всички са в една папка — с една операция „Намери и замени“). </li>
<li>Мини през цялата фуния в режим Preview. За реални плащания замени демо формата в Checkout с вградения Checkout на CB (виж README).</li>
</ol>
<p class="warn">Преди да започнеш, провери дали твоят CB план позволява Custom HTML/JS елемент със скриптове. Ако адресите на стъпките ти са различни, кажи ми ги и ще генерирам кода наново с тях.</p>
<nav aria-label="Блокове">{nav}</nav>
{''.join(rows)}
</main>
<script>
{{
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {{
    const t = document.getElementById(b.dataset.copy);
    try {{ await navigator.clipboard.writeText(t.value); }}
    catch (e) {{ t.focus(); t.select(); try {{ document.execCommand('copy'); }} catch (_) {{}} }}
    const old = b.textContent; b.textContent = 'Копирано ✓'; b.classList.add('ok');
    setTimeout(() => {{ b.textContent = old; b.classList.remove('ok'); }}, 1800);
  }}));
}}
</script>
</body>
</html>
"""
    (OUT / "index.html").write_text(page, encoding="utf-8")


if __name__ == "__main__":
    main()
