# -*- coding: utf-8 -*-
"""調査まとめ・仕様書の Markdown（AI 用）から、報告書と同じ情報デザイン・視覚デザインの人間用 HTML を作る。

決まり（あずま 2026-12-06）：調査まとめも報告の情報デザイン・視覚デザインに従う。具体的な部分は状況で変えてよい。
- 見た目の正本は ai-brains の skills/answer-style/answer.css（ここには写しを scripts/assets/answer.css に置く）
- 1列（最大744px）、番号つきの見出し、見出しのすぐ後の段落を前置きにする、表は横線だけ、図・コードは箱
- 上に見出しのタブ（「すべて」＋各見出し）。← → キーと左右スワイプで切り替え
- ライト／ダークは OS に合わせ、ボタンで切り替えて覚える

使い方（他のスクリプトから）：
    from research_html import build
    build(md_text, title, figures={"再現用 SVG の id": "<svg…>"})  # → HTML 文字列
"""
import os, re, html
import markdown
from bs4 import BeautifulSoup

HERE = os.path.dirname(os.path.abspath(__file__))
ANSWER_CSS = os.path.join(HERE, "assets", "answer.css")

EXTRA_CSS = """
[data-ans-theme="dark"]{--ink:var(--ans-fg);--muted:var(--ans-muted);--edge:var(--ans-faint);--accent:var(--ans-teal);--danger:var(--ans-red)}
[data-ans-theme="light"]{--ink:var(--ans-fg);--muted:var(--ans-muted);--edge:var(--ans-faint);--accent:var(--ans-teal);--danger:var(--ans-red)}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--ans-bg);line-break:strict}
.rh-top{position:sticky;top:0;z-index:10;background:var(--ans-bg);border-bottom:1px solid var(--ans-line)}
.rh-top-in{max-width:744px;margin:0 auto;padding:8px 24px;display:flex;gap:8px;align-items:center}
@media (max-width:520px){.rh-top-in{padding:8px 16px}}
.ans-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;flex:1;padding:2px 0}
.ans-tabs::-webkit-scrollbar{display:none}
.ans-tab{flex:none;min-height:36px;padding:0 14px;border-radius:999px;border:0;background:transparent;color:var(--ans-muted);font:inherit;font-size:var(--ans-text-subhead);cursor:pointer;white-space:nowrap}
.ans-tab[aria-selected="true"]{background:var(--ans-chip);color:var(--ans-fg);font-weight:600}
.ans-tab:focus-visible,.rh-theme:focus-visible{outline:2px solid var(--ans-fg);outline-offset:2px}
.rh-theme{flex:none;width:36px;height:36px;border-radius:999px;border:1px solid var(--ans-border);background:transparent;color:var(--ans-fg);cursor:pointer;font-size:16px}
.ans-page h1.ans-h1{word-break:auto-phrase;text-wrap:balance}
.rh-meta{margin-top:10px}
.ans-section h2.ans-h2,.ans-section h3{word-break:auto-phrase;text-wrap:balance}
.ans-section h3{font-size:var(--ans-text-title3);line-height:1.35;font-weight:700;margin:32px 0 0}
.ans-body > h3:first-child{margin-top:0}
.ans-body p,.ans-body li{line-height:1.6}
.ans-body ul,.ans-body ol{padding-left:1.3em;margin:0}
.ans-body li+li{margin-top:6px}
.ans-body a{color:var(--ans-fg);text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px;overflow-wrap:anywhere}
.ans-body code{font-family:var(--ans-mono);font-size:.88em;background:var(--ans-chip);padding:1px 5px;border-radius:5px}
.ans-body pre code{background:none;padding:0}
.ans-body figure.ans-card{margin:0}
.ans-body figure.ans-card figcaption{margin-top:12px}
.ans-body figure.ans-card svg{display:block}
@media (orientation:portrait){.ans-body figure.ans-card{margin-inline:-16px;border-radius:0}}
.ans-table td,.ans-table th{font-size:var(--ans-text-callout)}
.ans-table td strong{white-space:nowrap}
li.task{list-style:none;margin-left:-1.3em}li.task input{margin-right:8px}
.ans-details pre{margin-top:12px}
.rh-one .ans-section{margin-top:32px}
"""

SCRIPT = """
(function(){
  var root=document.documentElement;
  function sys(){return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
  var saved=null;try{saved=localStorage.getItem('rh-theme')}catch(e){}
  root.setAttribute('data-ans-theme',saved||sys());
  var tb=document.querySelector('.rh-theme');
  function label(){var d=root.getAttribute('data-ans-theme')==='dark';tb.textContent=d?'☀':'☾';tb.setAttribute('aria-label',d?'ライトにする':'ダークにする')}
  label();
  tb.addEventListener('click',function(){var n=root.getAttribute('data-ans-theme')==='dark'?'light':'dark';root.setAttribute('data-ans-theme',n);try{localStorage.setItem('rh-theme',n)}catch(e){}label()});
  var bar=document.querySelector('.ans-tabs'),body=document.querySelector('.rh-sections'),secs=[].slice.call(body.children);
  var tabs=[].slice.call(bar.querySelectorAll('.ans-tab')),cur=0;
  function show(i){cur=Math.max(0,Math.min(tabs.length-1,i));var id=tabs[cur].getAttribute('data-tab');
    tabs.forEach(function(b,k){b.setAttribute('aria-selected',String(k===cur));b.tabIndex=k===cur?0:-1});
    secs.forEach(function(s,k){s.hidden=id!=='all'&&String(k)!==id});
    body.classList.toggle('rh-one',id!=='all');tabs[cur].scrollIntoView({block:'nearest',inline:'nearest'});}
  bar.addEventListener('click',function(e){var b=e.target.closest('.ans-tab');if(b){show(tabs.indexOf(b));window.scrollTo({top:0})}});
  document.addEventListener('keydown',function(e){var t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;
    if(e.key==='ArrowRight'){show(cur+1);if(t.classList&&t.classList.contains('ans-tab'))tabs[cur].focus()}
    else if(e.key==='ArrowLeft'){show(cur-1);if(t.classList&&t.classList.contains('ans-tab'))tabs[cur].focus()}});
  var sx=0,sy=0,ok=false;
  document.addEventListener('touchstart',function(e){var t=e.touches[0];ok=!e.target.closest('.ans-table-wrap,pre,.ans-tabs,figure')&&t.clientX>20&&t.clientX<innerWidth-20;sx=t.clientX;sy=t.clientY},{passive:true});
  document.addEventListener('touchend',function(e){if(!ok)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5&&!(getSelection()+'')){show(cur+(dx<0?1:-1));window.scrollTo({top:0})}},{passive:true});
  show(0);
})();
"""

def _short(text):
    t = re.sub(r"^\s*\d+[｜|]\s*", "", text)
    t = re.split(r"[：（(]", t)[0]
    return t.strip()[:14] or text[:14]

def build(md, title, figures=None):
    """md：Markdown（front matter 付きでもよい）。figures：{図の id: svg}。再現用 SVG のコードブロックを図に置き換える"""
    md = re.sub(r"^---\n.*?\n---\n", "", md, flags=re.S)
    figs = {}
    for i, (fid, svg) in enumerate((figures or {}).items()):
        blk = f"**再現用 SVG（{fid}）：**\n\n```html\n{svg}\n```"
        if blk in md:
            md = md.replace(blk, f"@@FIG{i}@@")
            figs[f"@@FIG{i}@@"] = f'<figure class="ans-card">{svg}<figcaption class="ans-caption">{html.escape(fid)}</figcaption></figure>'
    def det(m):
        lab = {"mermaid": "AI 用：Mermaid", "json": "AI 用：構造化データ（JSON）", "css": "CSS", "ts": "型（TypeScript）", "text": "テキスト"}.get(m.group(1), m.group(1))
        return f'\n<details class="ans-details"><summary>{lab}</summary><pre class="ans-code"><code>{html.escape(m.group(2))}</code></pre></details>\n'
    md = re.sub(r"```(mermaid|json|css|ts|text)\n(.*?)\n```", det, md, flags=re.S)
    md = re.sub(r"^\*\*構造化データ（JSON）：\*\*\s*$", "", md, flags=re.M)
    raw = markdown.markdown(md, extensions=["tables", "sane_lists"])
    for k, v in figs.items():
        raw = raw.replace(f"<p>{k}</p>", v).replace(k, v)
    raw = raw.replace("<li>[ ] ", '<li class="task"><input type="checkbox" aria-label="チェック"> ')
    raw = re.sub(r'(?<![="\'>/])(https?://[^\s<）"]+)', lambda m: f'<a href="{m.group(1)}">{m.group(1)}</a>', raw)
    soup = BeautifulSoup(raw, "html.parser")
    head, sections, cur = [], [], None
    for el in list(soup.contents):
        if getattr(el, "name", None) == "h2":
            cur = {"h2": el, "items": []}; sections.append(cur)
        elif cur is None:
            head.append(el)
        else:
            cur["items"].append(el)
    def wrap_tables(node_html):
        s = BeautifulSoup(node_html, "html.parser")
        for tb in s.find_all("table"):
            tb["class"] = "ans-table"
            w = s.new_tag("div", attrs={"class": "ans-table-wrap", "tabindex": "0", "role": "region", "aria-label": "表（横にスクロールできます）"})
            tb.wrap(w)
        return str(s)
    hh = ""
    for el in head:
        if getattr(el, "name", None) == "h1":
            el["class"] = "ans-h1"; hh += str(el)
        elif getattr(el, "name", None) == "p" and "ans-h1" in hh and "rh-meta" not in hh:
            hh += f'<p class="ans-caption rh-meta">{el.decode_contents()}</p>'
        elif str(el).strip():
            hh += str(el)
    secs_html, tabs = [], ['<button type="button" role="tab" class="ans-tab" data-tab="all">すべて</button>']
    for i, s in enumerate(sections):
        items = [x for x in s["items"] if str(x).strip()]
        intro = ""
        if items and getattr(items[0], "name", None) == "p" and "@@" not in str(items[0]) and not items[0].find("figure"):
            intro = f'<p class="ans-intro">{items[0].decode_contents()}</p>'; items = items[1:]
        bodyh = wrap_tables("".join(str(x) for x in items))
        h2t = s["h2"].get_text()
        secs_html.append(f'<section class="ans-section" aria-labelledby="s{i}"><h2 class="ans-h2" id="s{i}">{s["h2"].decode_contents()}</h2>{intro}<div class="ans-body">{bodyh}</div></section>')
        tabs.append(f'<button type="button" role="tab" class="ans-tab" data-tab="{i}" title="{html.escape(h2t)}">{html.escape(_short(h2t))}</button>')
    css = open(ANSWER_CSS, encoding="utf-8").read() + EXTRA_CSS
    return (f'<!doctype html><html lang="ja" data-ans-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{html.escape(title)}</title><style>{css}</style></head><body class="ans">'
            f'<div class="rh-top"><div class="rh-top-in"><div class="ans-tabs" role="tablist" aria-label="見出し">{"".join(tabs)}</div>'
            f'<button type="button" class="rh-theme" aria-label="テーマを切り替える">☾</button></div></div>'
            f'<main class="ans-page"><header>{hh}</header><div class="rh-sections">{"".join(secs_html)}</div></main>'
            f'<script>{SCRIPT}</script></body></html>')
