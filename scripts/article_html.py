"""Build a standalone reading page from trusted HTML and the current Article Editor."""
import argparse
from html import escape, unescape
from pathlib import Path
import re

EDITOR = Path(__file__).resolve().parents[1] / 'apps/article-editor/index.html'


def one(pattern, source):
    hits = re.findall(pattern, source, re.S)
    if len(hits) != 1:
        raise ValueError(f'Expected one match for {pattern}, got {len(hits)}')
    return hits[0]


def assets():
    s = EDITOR.read_text(encoding='utf-8')
    def block(tag, start):
        return one('<' + tag + start + r'.*?</' + tag + '>', s)

    styles = [block('style', start) for start in (
        ' data-export="base">', r'>\s*\.hero\{', r'>\s*\.art\{',
        ' data-export="layout">', ' data-export="prose">', ' id="noe-css">')]
    colors = one(r'<style id="article-colors">(.+?)\.site search button,', s)
    poster_css = one(r'\n(\.hero \.poster svg\{[^\n]+)', s)
    styles.append('<style>' + colors + poster_css + '</style>')
    fonts = one(r'(<link rel="preconnect" href="https://fonts.googleapis.com">.*?display=swap"[^>]*>)', s)
    poster = block('figure', ' class="poster"')
    defaults = one(r'\n(const DEF=\{primary:[^\n]+;)', s)
    snap = one(r'\n(function snapSections\(\).*?const snapLater=[^\n]+;)', s)
    # No editor panels, grid overlay or selection handles on a reading page.
    snap = snap.replace('&&!inUI(at)', '').replace('pgRender();drawHL();', '')
    init = """<script>{
%s
const S=DEF,root=document.documentElement,article=document.querySelector('.prose');
%s
root.dataset.mw=S.lay.mw;root.dataset.mal=S.lay.al;
root.style.setProperty('--band',S.primary);root.style.setProperty('--or',S.accent);
root.style.setProperty('--gr',grVal(S.primary));
article.parentElement.style.setProperty('--m',S.lay.m);
article.style.setProperty('--fhm',S.lay.h);
window.swissTypeState=()=>S.lay;
window.swissTypeGrid=v=>{if(S.lay.gridSync)S.pg.B=v.q};
%s
%s
window.swissTypeRefresh=snapLater;
addEventListener('load',snapLater);
}</script>""" % (defaults, one(r'\n(const grVal=[^\n]+;)', s), one(r'\n(const r2=[^\n]+;)', s), snap)
    scripts = [init, block('script', r'>\s*/\* ---------- figures:'),
               block('script', ' data-plugin="table-fit">'),
               block('script', r'>/\* 表：plugins/table-fit'), block('script', ' id="swiss-type">')]
    return fonts + '\n'.join(styles), poster, '\n'.join(scripts)


def page(title, subtitle, body, css=''):
    head, poster, scripts = assets()
    links = []
    for key, heading in re.findall(r'<section id="([^"]+)"[^>]*>\s*<h2[^>]*>(.*?)</h2>', body, re.S):
        label = escape(unescape(re.sub('<[^>]+>', '', heading)))
        links.append(f'<li><a href="#{key}">{label}</a></li>')
    toc = ('<aside class="rail"><nav class="toc" aria-label="目次"><h2>目次</h2><ol>'
           + ''.join(links) + '</ol></nav></aside>') if links else ''
    return f"""<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title>
{head}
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
{scripts}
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
    if args.refresh:
        args.title = unescape(one(r'<title>(.*?)</title>', body))
        args.subtitle = unescape(one(r'</h1><p>(.*?)</p></hgroup>', body))
        css = one(r'<style id="page-css">(.*?)</style>', body)
        body = one(r'<article class="prose" id="article">(.*)</article></main>', body)
    if not args.title:
        parser.error('Provide --title or --refresh')
    args.out.write_text(page(args.title, args.subtitle, body, css), encoding='utf-8')
