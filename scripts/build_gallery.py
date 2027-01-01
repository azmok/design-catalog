# -*- coding: utf-8 -*-
"""Design Gallery の組み立て（クラやん claude-code・2026-12-31、ai-brains DC#022）。

人が見る入口（spec/human/library/index.html）を作る。何をどの機能に並べるかの正本は spec/ai/library/gallery.json、
見本の HTML の正本は台帳（entries/・fixtures/）と実物のページ。ここにも gallery.json にも、見本の写しは書かない。
書くのは scripts/build_apps.py。高さの元（gallery-sizes.json）は scripts/library_heights.py が測る。

- 1機能＝1枚のカード。種類は、見本の中の要素を道（pick＝子の番号の並び）で取り出す。親の要素は残すので、並びの CSS はそのまま効く
- 種類ごとに id・for・name などへ前置きを付ける。同じページに並べても、ほかの種類とぶつからない
- 画面の枠（名前・道具・案内）は英語。見本の中身は日本語のまま（lang="ja"）。英語の名前は gallery.json の en（DC#023・claude-chat 2027-01-01）
- 見本の配色は、画面と別にできる。明るさはいつも画面と同じ。色の変数の規則だけを正本の CSS から写して、見本の面（.gx-ex）に掛け直す（gallery-theme.css）
"""
import json, re
from html import escape as esc
from html.parser import HTMLParser

import build_library as lib

HOME = f'{lib.HUMAN}/index.html'
MAP, SIZES = f'{lib.AI}/gallery.json', f'{lib.AI}/gallery-sizes.json'
ASSETS = f'{lib.HUMAN}/assets'
NOTE = '生成物：scripts/build_gallery.py が spec/ai/library/gallery.json と台帳から作る。手で直さない'
PALETTE = ('riso-federal', '配色を決め打ちしない見本の置き場なので、強く出過ぎない紺と赤。見本の配色は別に選べる')
LEVELS = ['Categories', 'Overview', 'Compact', 'Standard', 'Large', 'Context']  # 大きさの段 0〜5。5 は、使う場面の見本（context）がある種類だけ。無ければ 4 の見せ方
EMBED = [8, 10, 16, 22]             # 実物のページを開く窓の高さ（本文の行の数）。中が自分で縦に送れるので、測らない
MIN = 250                       # 1つの種類に要る幅（px）。押す物・絵などの小さい物は、gallery.json の min で決める
VOID = {'area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'use'}


# ---------- 見本から1つを取り出す
class Node:
    def __init__(self, head='', tag=''):
        self.head, self.tag, self.kids = head, tag, []

    def html(self, path=None):
        """path＝残す子の番号の並び。None なら全部"""
        kids = self.kids
        if path:
            real = [k for k in kids if isinstance(k, Node)]
            kids = [real[path[0]]]
        inside = ''.join(k if isinstance(k, str) else k.html(path[1:] if path else None) for k in kids)
        return self.head + inside + (f'</{self.tag}>' if self.tag and self.tag not in VOID else '')


class Tree(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=False)
        self.root = Node()
        self.stack = [self.root]
        self.feed(text)
        self.close()
        if len(self.stack) != 1:
            raise SystemExit(f'見本の HTML が閉じていない：{self.stack[-1].tag}')

    def handle_starttag(self, tag, attrs):
        n = Node(self.get_starttag_text(), tag)
        self.stack[-1].kids.append(n)
        if tag not in VOID:
            self.stack.append(n)

    def handle_startendtag(self, tag, attrs):
        n = Node(self.get_starttag_text())
        self.stack[-1].kids.append(n)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if self.stack[-1].tag != tag:
            raise SystemExit(f'見本の HTML の入れ子が合わない：{tag}')
        self.stack.pop()

    def text(self, s):
        self.stack[-1].kids.append(s)

    handle_data = text

    def handle_entityref(self, name):
        self.text(f'&{name};')

    def handle_charref(self, name):
        self.text(f'&#{name};')

    def handle_comment(self, data):
        pass


def pick(html, paths):
    root = Tree(html).root
    if not paths:
        return root.html()
    out = []
    for p in paths:
        try:
            out.append(root.html([int(x) for x in p.split('.')]).strip())
        except IndexError:
            raise SystemExit(f'見本に {p} 番目の要素が無い')
    return '\n'.join(out)


def isolate(html, pre):
    """id と、id を指す属性・name・ページの中の道に、種類ごとの前置きを付ける"""
    ids = set(re.findall(r'\sid="([^"]+)"', html))
    swap = lambda m: f'{m[1]}="' + ' '.join(f'{pre}-{x}' if x in ids else x for x in m[2].split(' ')) + '"'
    html = re.sub(r'(\s(?:id|for|list|form|popovertarget|aria-labelledby|aria-describedby|aria-controls|aria-owns|headers))="([^"]*)"', swap, html)
    html = re.sub(r'(\sname)="([^"]+)"', lambda m: f'{m[1]}="{pre}-{m[2]}"', html)
    html = re.sub(r'(\s(?:data-\w+))="#([^"]+)"', lambda m: f'{m[1]}="#{pre}-{m[2]}"' if m[2] in ids else m[0], html)
    html = re.sub(r"getElementById\((['\"])([^'\"]+)\1\)", lambda m: f'getElementById({m[1]}{pre}-{m[2]}{m[1]})' if m[2] in ids else m[0], html)
    return re.sub(r'(\shref)="#([^"]*)"', lambda m: f'{m[1]}="#{pre}-{m[2]}"', html)


# ---------- 対応表を開く
def load(src, entries):
    """gallery.json を読んで、決まった形にする。おかしければ止める"""
    g, by = json.loads(src(MAP)), {e['id']: e for e in entries}
    bad = problems(g, by, src)
    if bad:
        raise SystemExit('ギャラリーの対応表：\n' + '\n'.join(bad))
    names = {}
    icons = re.findall(r"^ (\w+):'(<.*?)'(?:,|$)", src(lib.NK + 'neu-kit.js'), re.M)
    out = []
    for f in g['functions']:
        styles = {}
        for s, vs in f['styles'].items():
            if vs[0]['id'] == '*':  # 絵は、Neu Kit にある物を全部
                vs = [dict(vs[0], id=n, name=f['names'].get(n, n), en=f['names_en'].get(n, n.capitalize()), pick=[str(i)], has='<svg') for i, (n, _) in enumerate(icons)]
            styles[s] = [dict(v) for v in vs]
        froms = list(dict.fromkeys(v['from'] for vs in styles.values() for v in vs if v.get('from') and not v.get('missing')))
        native = [i for i in froms if by[i].get('compare') and by[i].get('fixtures')]
        if native:
            styles['native'] = [dict(id='standard' if len(native) == 1 else i.split('.')[1], name='標準' if len(native) == 1 else by[i]['name'], en='Standard' if len(native) == 1 else g['native_en'][i], native=True, **{'from': i}) for i in native]
        used = [u['file'] for i in froms for u in by[i].get('used_by', [])] + [v['page'] for vs in styles.values() for v in vs if v.get('page')]
        proj = list(dict.fromkeys(f.get('projects', []) + [p['id'] for p in g['projects'] if any(x.startswith(tuple(p['paths'])) for x in used)]))
        whole = all(v.get('missing') for vs in styles.values() for v in vs)
        coll = f.get('collection') or ('flagship' if any(u.startswith(FLAGSHIP) for u in used) else 'adopted')
        out.append(dict(f, styles=styles, projects=proj, collection='' if whole else coll, missing=whole, sources=froms))
    return dict(g, functions=out)


JA = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')
FLAGSHIP = ('apps/editorial-studio/', 'apps/article-editor/')  # フラッグシップ＝Editorial Studio・Article Editor で実際に使っている物


def problems(g, by, src):
    bad, seen = [], {}
    cats, styles = [c['id'] for c in g['categories']], [s['id'] for s in g['styles']]
    colls, projs = [c['id'] for c in g['collections']], [p['id'] for p in g['projects']]
    ids = [f['id'] for f in g['functions']]
    grouped = [c for x in g['groups'] for c in x['categories']]
    if grouped != cats:
        bad.append('4つの見出し（groups）の中身が、分類の並びと違う')
    named = [(x['id'], x) for k in ('categories', 'groups', 'styles', 'collections', 'projects', 'functions') for x in g[k]] + [(f"{f['id']}/{s}/{v['id']}", v) for f in g['functions'] for s, vs in f['styles'].items() for v in vs if v['id'] != '*']
    bad += [f'{i}：英語の名前（en）が無い・日本語が混ざる' for i, x in named if not x.get('en') or JA.search(x['en'])]
    bad += [f'ui_en の「{k}」の英語がおかしい' for k, v in g['ui_en'].items() if not v or JA.search(v)]
    bad += [f'機能の id が重複：{i}' for i in sorted({i for i in ids if ids.count(i) > 1})]
    for f in g['functions']:
        i = f['id']
        if not re.fullmatch(r'[a-z][a-z0-9-]*', i):
            bad.append(f'{i}：id に使えない字')
        bad += [f'{i}：知らない分類 {c}' for c in f['categories'] if c not in cats] + [f'{i}：知らない見た目 {s}' for s in f['styles'] if s not in styles or s == 'native']
        bad += [f'{i}：知らないプロジェクト {p}' for p in f.get('projects', []) if p not in projs]
        if f.get('collection', colls[0]) not in colls:
            bad.append(f"{i}：知らない集まり {f['collection']}")
        for s, vs in f['styles'].items():
            vids = [v['id'] for v in vs]
            bad += [f'{i}/{s}：種類の id が重複 {v}' for v in sorted({v for v in vids if vids.count(v) > 1})]
            for v in vs:
                at, e = f"{i}/{s}/{v['id']}", by.get(v.get('from'))
                if v.get('context'):
                    x, c = v['context'], by.get(v['context']['from'])
                    if not c or x.get('kind', 'default') not in c.get('fixtures', {}) or v.get('missing'):
                        bad.append(f'{at}：使う場面の見本が無い')
                    elif not re.search(('' if x['mark'][0] == '<' else r'<\w[^>]*') + re.escape(x['mark']), pick(src(f"{lib.AI}/{c['fixtures'][x.get('kind', 'default')]}"), x.get('pick'))):
                        bad.append(f"{at}：使う場面の見本に {x['mark']!r} が無い")
                if v.get('from'):
                    seen.setdefault(v['from'], []).append(at)
                    if not e:
                        bad.append(f"{at}：台帳に {v['from']} が無い")
                        continue
                if v.get('page'):
                    if not src.exists(v['page']):
                        bad.append(f"{at}：{v['page']} が無い")
                elif not e:
                    bad.append(f'{at}：元（from か page）が無い')
                elif v.get('missing'):
                    if not e.get('gap'):
                        bad.append(f"{at}：未実装と書いたのに、台帳の {v['from']} に足りない所が無い")
                elif e['implementation'] == 'planned':
                    bad.append(f"{at}：{v['from']} はまだ無い。missing を付ける")
                elif v.get('kind', 'default') != 'demo':
                    if v.get('kind', 'default') not in e.get('fixtures', {}):
                        bad.append(f"{at}：{v['from']} に {v.get('kind', 'default')} の見本が無い")
                        continue
                    html = pick(src(f"{lib.AI}/{e['fixtures'][v.get('kind', 'default')]}"), v.get('pick'))
                    if v.get('has') and v['has'] not in html:
                        bad.append(f"{at}：取り出した所に {v['has']!r} が無い。見本の並びが変わった")
    rest = {x['id']: x['why'] for x in g['no_exhibit']}
    bad += [f'{i}：対応表に無い。functions か no_exhibit に入れる' for i in by if i not in seen and i not in rest]
    bad += [f'{i}：no_exhibit にあるのに、見本でも使っている' for i in rest if i in seen]
    bad += [f'no_exhibit の {i} が台帳に無い' for i in rest if i not in by]
    bad += [f"{i}：まだ無い物なのに、未実装の枠が無い" for i, e in by.items() if e['implementation'] == 'planned' and i in seen and not all(v.get('missing') for f in g['functions'] for vs in f['styles'].values() for v in vs if v.get('from') == i)]
    where = {f"{f['id']}/{s}/{v['id']}" for f in g['functions'] for s, vs in f['styles'].items() for v in vs}
    bad += [f"分類 {c['id']} の代表 {c['sample']} が無い" for c in g['categories'] if c['sample'] not in where and not c['sample'].startswith('icon/')]
    return bad


# ---------- 種類1つ
def specimen(p, f, s, v, by, demos, where=''):
    """見本の中身（面の中に置く HTML）と、面のクラス・属性"""
    src, e, pre = p.src, by.get(v.get('from')), f"{where}{f['id']}-{s}-{v['id']}"
    name = f"{f['en']}: {v['en']}"
    if v.get('page'):
        return (f'<iframe class="gx-embed" data-grid-ignore loading="lazy" title="{esc(name)}" data-src="{esc(p.to(v["page"]))}"></iframe>'
                f'<button type="button" class="gx-shield" lang="en" aria-label="Interact with {esc(name)} in full screen"><span class="neu-app"><b class="neu-btn">Interact</b></span></button>'), 'gx-window', ''
    if v.get('native'):
        html = isolate(lib.fixture(src, e, p=p), pre)
        frame = re.search(r'<iframe.*</iframe>', lib.native(e, html), re.S)[0].replace('class="native"', 'class="gx-native"', 1)
        return re.sub(r'title="[^"]*"', f'title="{esc(name)}"', frame, count=1), 'gx-os', ''
    if v.get('kind') == 'demo':
        html = pick(demos[v['from']], [f'0.{x}' for x in v['pick']] if v.get('pick') else None)
        return isolate(re.sub(r'(</span>|</svg>)[^<]+', r'\1', html), pre), 'gx-demo', ''  # 名前は上の見出しにある
    html = isolate(pick(lib.fixture(src, e, v.get('kind', 'default'), p), v.get('pick')), pre)
    return html, 'ui neu-app' if e['surface'] == 'neu' else 'prose', ' inert' if e.get('static') and v.get('kind') != 'context' else ''


def context(p, f, s, v, by):
    """使う場面：その部品が入っている、台帳の別の見本。どれがその種類かに印（data-here）を付ける。無ければ空"""
    x = v.get('context')
    if not x:
        return ''
    e, mark = by[x['from']], x['mark']
    html = pick(lib.fixture(p.src, e, x.get('kind', 'default'), p), x.get('pick'))
    n = iter(range(10 ** 6))
    html = re.sub(r'<li data-sf-item.*?</li>\s*', lambda m: m[0] if next(n) < 4 else '', html, flags=re.S)  # 一覧の項目は4つまで。場面が分かればよい
    html = html.replace(mark, re.sub(r'^<\w+', r'\g<0> data-here', mark), 1) if mark[0] == '<' else re.sub(r'(<\w+)([^>]*' + re.escape(mark) + ')', r'\1 data-here\2', html, count=1)
    cls = 'ui neu-app' if e['surface'] == 'neu' else 'prose'
    return f'<div class="stage gx-stage gx-ctx {cls}" lang="ja" data-page-nav-skip>\n{isolate(html, f"ctx-{f["id"]}-{s}-{v["id"]}")}\n</div>'


def variant(p, f, s, v, i, by, demos):
    key, star = f"{f['id']}/{s}/{v['id']}", ''
    where = f'<span class="gx-in"> in {esc(v["context"]["en"])}</span>' if v.get('context') else ''
    cap = f'<figcaption class="gx-cap" data-swiss-role="caption"><span>{esc(v["en"])}{where}</span>%s</figcaption>'
    if v.get('missing'):
        return f'<figure class="gx-v gx-none" data-v="{key}" data-gap>{cap % ""}<div class="gx-stage"><p data-swiss-role="caption">× Not implemented</p></div></figure>'
    html, cls, extra = specimen(p, f, s, v, by, demos)
    star = f'<button type="button" class="gx-star" data-fav="{key}" aria-pressed="false" aria-label="Favorite {esc(f["en"])}: {esc(v["en"])}">{STAR}</button>'
    return f'<figure class="gx-v" data-v="{key}"{" data-ctx" if where else ""}>{cap % star}<div class="stage gx-stage {cls}" lang="ja" data-page-nav-skip{extra}>\n{html}\n</div>{context(p, f, s, v, by)}</figure>'


STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>'


def card(p, g, f, by, demos):
    names, i = {s['id']: s for s in g['styles']}, f['id']
    order = [s['id'] for s in g['styles'] if s['id'] in f['styles']]
    # 最初に見せる見た目：実物がある物を先に
    order.sort(key=lambda s: all(v.get('missing') for v in f['styles'][s]))
    first = order[0]
    slots = ''.join(f'<div class="gx-ex" data-style="{s}"{"" if s == first else " hidden"}>\n' + '\n'.join(variant(p, f, s, v, n, by, demos) for n, v in enumerate(f['styles'][s])) + '\n</div>' for s in order)
    pickers = chip = ''
    if len(order) > 1:
        chip = f'<button type="button" class="gx-style" aria-expanded="false" aria-controls="look-{i}"><span class="lib-sr">{esc(f["en"])} style: </span><span data-style-name>{names[first]["en_short"]}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>'
        pickers = (f'<div class="gx-look ui neu-app" id="look-{i}" hidden><div class="neu-opts" role="group" aria-label="' + esc(f['en']) + ' style">'
                   + ''.join(f'<button type="button" class="neu-btn" data-look="{s}" aria-pressed="{"true" if s == first else "false"}" title="{names[s]["en"]}">{names[s]["en_short"]}</button>' for s in order)
                   + f'</div><button type="button" class="neu-btn gx-back" data-look="" data-icon="undo" aria-label="Use gallery style" title="Use gallery style" disabled></button></div>')
    alias = ''.join(f'<span class="gx-alias" id="{a}"></span>' for a in f['anchors'])
    words = ' '.join([f['name'], f['en'], i, f['words'], *(f"{names[s]['name']} {names[s]['en']}" for s in order), *(f"{v['name']} {v['en']}" for vs in f['styles'].values() for v in vs), *(by[x]['semantic'] for x in f['sources'])])
    return (f'<article class="gx-card" id="fn-{i}" data-fn="{i}" data-size="{f["size"]}" data-min="{f.get("min", MIN)}" data-cats="{" ".join(f["categories"])}" data-coll="{f["collection"]}" data-proj="{" ".join(f["projects"])}" data-lv="3" data-k="{i}-{first}-3" data-words="{esc(words)}" aria-labelledby="fn-{i}-t">{alias}'
            f'<header class="gx-head"><h3 id="fn-{i}-t">{esc(f["en"])}</h3><span class="gx-n" data-swiss-role="caption" data-n></span>{chip}'
            f'<button type="button" class="gx-star" data-fav="{i}" aria-pressed="false" aria-label="Favorite {esc(f["en"])}">{STAR}</button></header>{pickers}{slots}</article>')


def tile(p, g, c, by, demos, n):
    fid, s, vid = c['sample'].split('/')
    f = next(x for x in g['functions'] if x['id'] == fid)
    v = next(x for x in f['styles'][s] if x['id'] == vid)
    html, cls, extra = specimen(p, f, s, v, by, demos, 'cat-')
    return (f'<article class="gx-tile" data-lv="3" data-k="cat-{c["id"]}-3" data-size="{"l" if f["size"] == "l" else "m"}" data-cat="{c["id"]}" aria-labelledby="cat-{c["id"]}-t">'
            f'<header class="gx-head"><h3 id="cat-{c["id"]}-t"><button type="button" class="gx-go" data-go="{c["id"]}">{esc(c["en"])}</button></h3><span class="gx-n" data-swiss-role="caption" data-n>{n}</span></header>'
            f'<div class="gx-ex"><div class="gx-v"><div class="stage gx-stage {cls}" lang="ja" data-page-nav-skip{extra}>\n{html}\n</div></div></div></article>')


# ---------- 前からのリンク（#component-button など）が着く先
def anchors(g, entries):
    """{前の節の id: 機能の id}。1つの台帳の項目が何枚にも分かれるときは、名前がいちばん近い1枚"""
    out = {}
    for e in entries:
        homes = [(f, s) for f in g['functions'] for s, vs in f['styles'].items() if any(v.get('from') == e['id'] for v in vs)]
        if homes:
            main = lambda h: (h[0]['id'] != e['id'].split('.')[1], [f['id'] for f in g['functions']].index(h[0]['id']))
            f, s = min(homes, key=main)
            out[lib.anchor(e)] = [f['id'], next((x for x in ('neu', 'swiss', 'other') if x == s), s)]
    return out


GROUPS = {'group-text': 'typography', 'group-lists': 'data', 'group-quote-code': 'typography', 'group-tables': 'data', 'group-media': 'media', 'group-forms': 'form',
          'group-actions': 'button', 'group-input': 'form', 'group-containers': 'card', 'group-overlay': 'overlay', 'group-navigation': 'navigation', 'group-content': 'section', 'types': 'page',
          'foundation-layout': 'layout', 'foundation-shape': 'material', 'foundation-interaction': 'button', 'foundation-responsive': 'layout', 'element-sectioning': 'section', 'component-panel-toggle': 'card'}
OLD = {'foundations/index.html': 'typography', 'elements/index.html': '', 'components/index.html': '', 'compositions/index.html': 'section',
       'elements/text.html': 'typography', 'elements/lists.html': 'data', 'elements/quote-code.html': 'typography', 'elements/tables.html': 'data', 'elements/media.html': 'media', 'elements/forms.html': 'form',
       'components/actions.html': 'button', 'components/input.html': 'form', 'components/containers.html': 'card', 'components/overlay.html': 'overlay', 'components/navigation.html': 'navigation', 'components/content.html': 'section'}


def stub(rel, cat):
    """前のページの場所。ギャラリーの同じ見本へ送る。節（#…）も引き継ぐ"""
    to = '../index.html' + (f'#cat-{cat}' if cat else '')
    return f"""<!doctype html>
<!-- {NOTE} -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Go to Design Gallery</title>
<script>location.replace('../index.html'+(location.hash.length>1?location.hash:{json.dumps(f'#cat-{cat}' if cat else '')}))</script>
<noscript><meta http-equiv="refresh" content="0;url={to}"></noscript></head>
<body><p><a href="{to}">Open Design Gallery</a></p></body></html>
"""


# ---------- CSS
KEEP = re.compile(r'--(?:B|b|G|pad|cols|cw|fs|fz[\d_]+|ls|u|first|h[23]-[\w-]+|jp|lat|mono|m|neu-font|neu-gap|neu-move|rl-grain|rl-line[\w-]*|rl-shade|rl-blur|rl-lip-a|measure|fhm|H|W|lib-[\w-]*)$')


def declarations(body):
    out, depth, cur, quote = [], 0, '', ''
    for c in body:
        quote = '' if quote == c else quote or (c if c in '"\'' else '')
        depth += (c == '(') - (c == ')')
        if c == ';' and depth <= 0 and not quote:
            out.append(cur.strip())
            cur = ''
        else:
            cur += c
    return [x for x in out + [cur.strip()] if x]


def theme_css(src):
    """色の変数の規則だけを、見本の面へ掛け直す。端末の設定での場合分けは要らない（いつも明るさを名指しする）"""
    out = [f'/* {NOTE}。見本の面だけに掛ける色。明るさはいつも画面と同じ、配色は見本だけ変えられる。:root の data-ex-theme・data-ex-palette で決まる */',
           '.gx-ex,.gx-scope{color-scheme:light}:root[data-ex-theme=dark] :is(.gx-ex,.gx-scope){color-scheme:dark}']
    for f in (lib.SD + 'swiss-default.css', *(lib.NK + x for x in ('neu.css', 'palettes.css', 'shadow.css', 'parts.css', 'soft.css', 'relief.css')), f'{ASSETS}/library.css'):
        rules = []
        for at, sel, body in lib.rules(src(f)):
            if at and 'prefers-contrast' not in at:
                continue
            vars_ = [d for d in declarations(body) if d.startswith('--') and not KEEP.match(d.split(':')[0].strip())]
            for one in lib.split_selectors(sel):
                if not vars_ or not re.fullmatch(r'(:root|\[data-[\w-]+(=[\w-]+)?\])+', one) or 'data-link' in one or 'data-motion' in one:
                    continue
                head = one.replace('[data-theme', '[data-ex-theme').replace('[data-palette', '[data-ex-palette')
                rule = f"{'' if head == ':root' else head + ' '}:is(.gx-ex,.gx-scope){{{';'.join(vars_)}}}"
                rules.append(f'{at}{{{rule}}}' if at else rule)
        out += [f'/* {f} */', *rules]
    colors = {c['id']: c for c in json.loads(src(lib.SD + 'tokens.json'))['color']['palettes']}
    out += ['/* 帯と点の色 */', *(f':root[data-ex-palette={i}] :is(.gx-ex,.gx-scope){{--band:{c["primary"]};--or:{c["accent"]}}}' for i, c in colors.items())]
    return '\n'.join(out) + '\n'


# 測る幅の段。side＝左に目次の列があるとき（見本の列が 9 段）
BANDS = [('', b) for b in lib.BANDS] + [('side', b) for b in (901, 1101, 1260)]


def sizes_css(src):
    data = json.loads(src(SIZES))['sizes'] if src.exists(SIZES) else {}
    out = [f'/* {NOTE}。カードの大きさの元。--sh＝見本1つの高さ（本文の行の数）、--vc＝横に並ぶ数、--sel＝見た目を選ぶ列の高さ。元は {SIZES}＝scripts/library_heights.py が測った値 */']
    was = {}
    for n, (nav, start) in enumerate(BANDS):
        if nav and not BANDS[n - 1][0]:
            was = {}  # 目次の列があるときは、最初の段で全部書く
        by = {}
        for k, v in data.items():
            row = (*v[n], data[k[:-1] + '4'][n][0] if k.endswith('-5') else 0)  # --shp＝使う場面の見本が無い種類の高さ（4段と同じ）
            if row != was.get(k):
                by.setdefault(row, []).append(k)
                was[k] = row
        pre = ':root[data-nav=side] ' if nav else ''
        rules = '\n'.join(','.join(f'{pre}[data-k={k}]' for k in ks) + f'{{--sh:{sh};--vc:{vc};--sel:{sel}{f";--shp:{low}" if low else ""}}}' for (sh, vc, sel, low), ks in sorted(by.items()))
        out.append(rules if n == 0 else f'@media(min-width:{start}px){{\n{rules}\n}}')
    return '\n'.join(out) + '\n'


def english(html, words):
    """共通の部品が出した日本語（文字と読み上げの名前）を、この画面だけ英語にする。辞書に無ければ止める"""
    def one(t):
        k = re.sub(r'\s+', ' ', t).strip()
        if not JA.search(k):
            return t
        if k not in words:
            raise SystemExit(f'gallery.json の ui_en に無い言葉：{k}')
        return t.replace(t.strip(), esc(words[k]))
    html = re.sub(r'(?<=>)[^<>]+(?=<)', lambda m: one(m[0]), html)
    return re.sub(r'(\s(?:aria-label|title|placeholder)=")([^"]*)"', lambda m: f'{m[1]}{one(m[2])}"', html)


# ---------- ページ
def page(src, entries, g):
    by = {e['id']: e for e in entries}
    p = lib.Page(src, 'index.html')
    p.path, p.dir = HOME, lib.HUMAN
    demos = {k: re.sub(r'<small>(\S+) [^<]*</small>', r'<small>\1</small>', v) for k, v in lib.foundations(p, entries).items()}  # 見本に、クラスや要素の名前は出さない
    fns = g['functions']
    cats = [c for c in g['categories'] if any(c['id'] in f['categories'] for f in fns)]
    member = lambda c: [f for f in fns if c in f['categories']]
    own = lambda c: [f for f in fns if f['categories'][0] == c]
    secs = ''.join(f'<section class="gx-sec" id="cat-{c["id"]}" data-sec="{c["id"]}" aria-labelledby="sec-{c["id"]}">'
                   f'<h2 class="gx-h" id="sec-{c["id"]}">{esc(c["en"])}<span class="gx-n" data-swiss-role="caption" data-n>{len(own(c["id"]))}</span></h2>\n'
                   + '\n'.join(card(p, g, f, by, demos) for f in own(c['id'])) + '\n</section>\n' for c in cats)
    # 4つの見出し：名前だけで、押す段は増やさない。中身が同じ名前の1つだけのとき（Motion）は、名前を重ねずに間だけ空ける
    groups = [(x, [c for c in cats if c['id'] in x['categories']]) for x in g['groups']]
    groups = [(x, cs, not (len(cs) == 1 and cs[0]['en'] == x['en'])) for x, cs in groups if cs]
    tiles = ''.join((f'<h2 class="gx-h gx-gh" data-group="{" ".join(c["id"] for c in cs)}">{esc(x["en"])}</h2>\n' if head else f'<div class="gx-gh" role="presentation" data-group="{cs[0]["id"]}"></div>\n')
                    + ''.join(tile(p, g, c, by, demos, len(member(c['id']))) + '\n' for c in cs) for x, cs, head in groups)
    item = lambda k, n, now='': f'<li><button type="button" data-jump="{k}"{now}><span>{esc(n)}</span><span class="gx-n" data-n></span></button></li>'
    nav = item('', 'All', ' aria-current="true"') + ''.join((f'<li class="gx-ng"><span class="gx-nh" id="ng-{x["id"]}">{esc(x["en"])}</span><ol aria-labelledby="ng-{x["id"]}">' if head else '<li class="gx-ng"><ol>')
                                                          + ''.join(item(c['id'], c['en']) for c in cs) + '</ol></li>' for x, cs, head in groups)
    opts = lambda n, label, pairs: lib.opts(n, label, pairs, 'data-gx')
    own_icon = {'star': STAR, 'filter': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
                'sections': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h9M4 9h16M4 15h9M4 19h16"/></svg>', 'categories': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z"/></svg>', 'all': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h2v2H5zM11 5h2v2h-2zM17 5h2v2h-2zM5 11h2v2H5zM11 11h2v2h-2zM17 11h2v2h-2zM5 17h2v2H5zM11 17h2v2h-2zM17 17h2v2h-2z"/></svg>'}
    btn = lambda n, icon, label, extra='': f'<button type="button" class="neu-btn" data-act="{n}"' + ('' if icon in own_icon else f' data-icon="{icon}"') + f' aria-label="{label}" title="{label}"{extra}>{own_icon.get(icon, "")}</button>'
    find = ('<div class="gx-filters"><label class="neu-label" for="gx-cat">Category</label><div><select data-picker id="gx-cat" data-gx-select="cat"><option value="">All</option>' + ''.join(f'<option value="{c["id"]}" data-search="{esc(c["name"])}">{esc(c["en"])}</option>' for c in cats) + '</select></div></div>'
            + opts('style', 'Available style', [('', 'All')] + [(s['id'], s['en']) for s in g['styles']])
            + opts('coll', 'Collection', [('', 'All')] + [(c['id'], c['en']) for c in g['collections'] if any(f['collection'] == c['id'] for f in fns)])
            + opts('proj', 'Project', [('', 'All')] + [(x['id'], x['en']) for x in g['projects'] if any(x['id'] in f['projects'] for f in fns)])
            + '<div class="neu-row"><button type="button" class="neu-btn" data-act="clear" data-icon="reset">Clear filters</button></div>')
    colors = p.colors()
    swatch = lambda c: f'<i class="lib-sw" style="--a:{c["primary"]};--b:{c["accent"]}"></i>'
    show = (opts('look', '全体の見た目', [('', 'それぞれ')] + [(s['id'], s['name']) for s in g['styles'] if s['id'] != 'other'])
            + opts('gaps', '未実装の枠', [('', '見せる'), ('hide', '隠す')])
            + lib.opts('pal', '見本の配色', [('', '画面と同じ')] + [(i, swatch(c) + esc(re.sub('（.*', '', c['name']))) for i, c in colors.items()], 'data-gx')
            + opts('nav', '目次の置き方', [('', '自動'), ('side', '横の列'), ('tabs', '上のタブ'), ('float', '浮かせる')])
            + opts('pinch', '2本指で段を変える', [('', 'する'), ('off', 'しない')])
            + '<div class="neu-row"><button type="button" class="neu-btn" data-act="reset" data-icon="reset">展示の設定を初期値に</button></div>')
    panel = english(p.panel([('show', '展示', show, '')], HOME + '#component-link', theme=False), g['ui_en'])
    imports = [f for e in entries for f in e['imports']]
    css = list(dict.fromkeys(f for f in imports if f.endswith('.css') and f != lib.SD + 'swiss-default.css' and not f.startswith(lib.NK)))
    js = list(dict.fromkeys(f for f in imports if f.endswith('.js') and f not in (lib.SD + 'swiss-default.js', lib.NK + 'neu-kit.js', 'plugins/table-fit/table-fit.js')))
    # page-nav の目次は、この画面では使わない（目次は1つ）
    css = [f for f in css if not f.startswith(lib.PN)]
    js = [f for f in js if not f.startswith(lib.PN)]
    sheets = [f for f in p.sheets(css) if not f.startswith(lib.PN)] + [f'{ASSETS}/{x}' for x in ('library-type.css', 'library.css', 'library-palettes.css', 'gallery.css', 'gallery-theme.css', 'gallery-sizes.css')]
    scripts = [f for f in p.scripts(js, nav=()) if not f.endswith('/library.js')] + [f'{ASSETS}/gallery.js', f'{ASSETS}/library.js']
    links = '\n'.join(f'<link rel="stylesheet" href="{p.to(f)}">' for f in sheets)
    data = dict(cats=[c['id'] for c in cats], anchors=anchors(g, entries), groups=GROUPS, levels=LEVELS, styles={s['id']: s['en_short'] for s in g['styles']}, words=g['ui_en'])
    views = [('sections', 'Sections'), ('categories', 'Categories'), ('all', 'All')]
    return f"""<!doctype html>
<!-- {NOTE} -->
<html lang="en" data-palette="{PALETTE[0]}" data-neu="soft" data-nav="tabs" data-ex-theme="light" data-ex-palette="{PALETTE[0]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Design Gallery</title>
<meta name="swiss:palette" content="{PALETTE[0]} {esc(PALETTE[1])}">
<meta name="swiss:layout" content="P06 実物を見比べて選ぶページなので、段のそろった並び">
{p.fonts()}
{links}
<style>:root{{--band:{colors[PALETTE[0]]['primary']};--or:{colors[PALETTE[0]]['accent']}}}</style>
<link rel="expect" href="#lib-end" blocking="render">
<script>window.PAGE_NAV={{root:'./',pages:['index.html']}};window.LIBRARY_KEYS=['design-gallery','movable-panel:gallery-find']</script>
<script src="{p.to(ASSETS + '/library-view.js')}"></script>
<script src="{p.to(ASSETS + '/gallery-view.js')}"></script>
<script type="application/json" id="gx-data">{json.dumps(data, ensure_ascii=False, separators=(',', ':'))}</script>
{''.join(f'<script defer blocking="render" src="{p.to(f)}"></script>' + chr(10) for f in scripts)}</head>
<body>
<header class="ui neu-app gx-bar" data-focus-hide><div class="gx-bar-in">
<div class="neu-opts gx-views" role="group" aria-label="View">{''.join(f'<button type="button" class="neu-btn" data-set-view="{i}" aria-pressed="{"true" if i == "sections" else "false"}" aria-label="{n}" title="{n}">{own_icon[i]}<span>{n}</span></button>' for i, n in views)}</div>
<div class="gx-tools"><div class="gx-zoom" role="group" aria-label="Zoom">{btn('out', 'minus', 'Zoom out')}<output class="neu-label" data-level aria-live="polite">{LEVELS[3]}</output>{btn('in', 'plus', 'Zoom in')}</div>
{btn('fav', 'star', 'Favorites only', ' aria-pressed="false"')}{btn('find', 'filter', 'Filters', ' aria-controls="find" aria-expanded="false"')}{english(lib.THEME, g['ui_en'])}<button type="button" class="neu-btn" id="view-open" data-icon="settings" aria-label="Settings" aria-controls="view" aria-expanded="false"></button></div></div></header>
<aside class="ui neu-app neu-panel lib-panel" id="view" aria-label="Settings" data-movable="library-view" data-guide data-focus-hide data-editorial="library" hidden>{panel}</aside>
<aside class="ui neu-app neu-panel lib-panel gx-find" id="find" aria-label="Filters" data-movable="gallery-find" data-focus-hide hidden>{find}</aside>
<div class="hero lib-hero gx-hero"><div class="wrap g12"><hgroup><h1 data-page-title><b class="neu-press">Design Gallery</b><span>.</span></h1></hgroup>
<search class="ui neu-app gx-search" aria-label="Search components"><label class="neu-field" data-icon="search"><span class="lib-sr">Search components</span><input class="neu-input" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="Button, form, color…" data-q></label></search></div></div>
<main class="wrap g12 art lib-art gx-main">
<nav class="gx-nav" aria-label="Categories" data-focus-hide><button type="button" class="gx-navbtn" aria-expanded="false" aria-controls="gx-list">Contents</button><ol id="gx-list">{nav}</ol></nav>
<div class="lib gx-lib">
<div class="gx-status" data-swiss-role="caption"><p aria-live="polite" data-status><span><b data-total>{len(fns)}</b><span data-unit> Components</span></span><span data-terms></span></p><button type="button" class="gx-clear" data-act="clear" hidden>Clear</button><button type="button" class="gx-clear gx-edit" data-act="edit" aria-label="Edit Favorites">Edit<span> Favorites</span></button></div>
<div class="gx gx-tiles" hidden>
{tiles}</div>
<div class="gx gx-grid">
{secs}</div>
<div class="gx-empty" hidden><p>No components match.</p><div class="ui neu-app"><button type="button" class="neu-btn" data-act="clear" data-icon="reset">Clear filters</button></div></div>
</div>
<footer class="lib-foot" id="lib-end" data-swiss-role="caption">Claude (claude-code, claude-chat) · 2027-01-01</footer>
</main>
</body></html>
"""


def build(src, entries):
    """{相対パス: 中身}"""
    g = load(src, entries)
    to = anchors(g, entries)
    for f in g['functions']:
        f['anchors'] = [a for a, (i, _) in to.items() if i == f['id']]
    out = {HOME: page(src, entries, g), f'{ASSETS}/gallery-theme.css': theme_css(src), f'{ASSETS}/gallery-sizes.css': sizes_css(src)}
    out.update({f'{lib.HUMAN}/{rel}': stub(rel, cat) for rel, cat in OLD.items()})
    return out
