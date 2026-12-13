"""Build a standalone reading page from trusted HTML and the Swiss Default base (exported from Article Editor)."""
import argparse
from html import escape, unescape
from pathlib import Path
import re

# 土台は Swiss Default の書き出し（正本は apps/article-editor/index.html。scripts/build_apps.py が書き出す）
DEFAULT = Path(__file__).resolve().parents[1] / 'design-systems/visual-design/swiss-design/default'


def one(pattern, source):
    hits = re.findall(pattern, source, re.S)
    if len(hits) != 1:
        raise ValueError(f'Expected one match for {pattern}, got {len(hits)}')
    return hits[0]


def assets():
    """head.html（フォント＋CSS＋JS）と、記事の型の冒頭の図"""
    head = (DEFAULT / 'head.html').read_text(encoding='utf-8')
    poster = (DEFAULT / 'hero-poster.html').read_text(encoding='utf-8').strip()
    return head.strip(), poster


def page(title, subtitle, body, css='', *, palette='', diagram=''):
    head, poster = assets()
    palette_meta = f'<meta name="swiss:palette" content="{escape(palette)}">\n' if palette else ''
    if diagram:
        poster = f'<figure class="poster" data-diagram>{diagram}</figure>'
    links = []
    for key, heading in re.findall(r'<section id="([^"]+)"[^>]*>\s*<h2[^>]*>(.*?)</h2>', body, re.S):
        label = escape(unescape(re.sub('<[^>]+>', '', heading)))
        links.append(f'<li><a href="#{key}">{label}</a></li>')
    toc = ('<aside class="rail"><nav class="toc" aria-label="目次"><h2>目次</h2><ol>'
           + ''.join(links) + '</ol></nav></aside>') if links else ''
    return f"""<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title>
{palette_meta}{head}
<style>
@media(min-width:901px){{.hero .poster{{grid-row:1/2}}}}
@media(max-width:900px){{.hero .poster svg{{height:100%}}}}
.hero h1,.prose,.toc{{overflow-wrap:anywhere}}
.toc li{{break-inside:avoid}}
@media print{{.rail,.poster{{display:none}}.hero,.hero hgroup p{{background:white;color:black}}.prose{{grid-column:1/-1}}tr,h2,h3{{break-inside:avoid}}}}
</style>
<style id="page-css">{css}</style></head>
<body><header class="hero" id="top"><div class="wrap g12">
<hgroup><h1>{escape(title)}<span>.</span></h1><p>{escape(subtitle)}</p></hgroup>{poster}</div></header>
<main class="wrap g12 art" id="main">{toc}
<article class="prose" id="article">{body}</article></main>
<script>{{
const links=[...document.querySelectorAll('.toc a')];
function mark(){{
 const active=links.filter(a=>document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<=innerHeight*.3).pop();
 for(const a of links){{a.classList.toggle('on',a===active);
 if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
}}
addEventListener('scroll',mark,{{passive:true}});addEventListener('resize',mark);mark();
}}</script></body></html>
"""


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('--title')
    parser.add_argument('--subtitle', default='')
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--refresh', action='store_true', help='Reuse the body and scoped CSS of a generated page')
    args = parser.parse_args()
    body = args.source.read_text(encoding='utf-8')
    css = ''
    palette = diagram = ''
    if args.refresh:
        # Preserve page-specific artwork and its rationale, not the stock poster.
        if '<meta name="swiss:palette"' in body:
            palette = unescape(one(r'<meta name="swiss:palette" content="([^"]*)">', body))
        if '<figure class="poster" data-diagram>' in body:
            diagram = one(r'<figure class="poster" data-diagram>(.*?)</figure>', body)
        args.title = unescape(one(r'<title>(.*?)</title>', body))
        args.subtitle = unescape(one(r'</h1><p>(.*?)</p></hgroup>', body))
        css = one(r'<style id="page-css">(.*?)</style>', body)
        body = one(r'<article class="prose" id="article">(.*)</article></main>', body)
    if not args.title:
        parser.error('Provide --title or --refresh')
    args.out.write_text(page(args.title, args.subtitle, body, css, palette=palette, diagram=diagram), encoding='utf-8')
