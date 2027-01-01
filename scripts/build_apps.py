# -*- coding: utf-8 -*-
"""アプリの組み立ての道具（クラやん・2026-12-10）。設計：spec/ai/modular-apps.md の 2。

正本はいつも「ふつうに開けて動く HTML」。プラグインは、正本の中の印の間をこの道具が埋める。
  <script data-plugin="名前">/*<plugin:名前>*/ …ここを埋める… /*</plugin:名前>*/</script>

  python scripts/build_apps.py          1. 各アプリの印を plugins/ の正本で埋め直す
                                        2. apps/editorial-studio/index.html を組み立てる
                                        3. Swiss Default の土台（design-systems/visual-design/swiss-design/default/）を
                                           Article Editor から書き出す（scripts/swiss_default.py）
                                        4. Design Library（spec/human/library/）を台帳から作る（scripts/build_library.py）
  python scripts/build_apps.py --check  書き換えずに比べる。違いがあれば 1 で終わる

印の中と apps/editorial-studio/index.html は手で直さない（流すと消える）。
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

PLUGIN_FILES = {
    'neu': 'plugins/neu-kit/neu.css',
    'neu-palettes': 'plugins/neu-kit/palettes.css',
    'neu-shadow': 'plugins/neu-kit/shadow.css',
    'neu-parts': 'plugins/neu-kit/parts.css',
    'neu-soft': 'plugins/neu-kit/soft.css',
    'neu-soft-js': 'plugins/neu-kit/soft.js',
    'neu-kit': 'plugins/neu-kit/neu-kit.js',
    'neu-tap-ring': 'plugins/neu-kit/tap-ring.js',
    'neu-relief': 'plugins/neu-kit/relief.css',
    'neu-relief-js': 'plugins/neu-kit/relief.js',
    'neu-tabs-css': 'plugins/neu-kit/tabs.css',
    'neu-tabs': 'plugins/neu-kit/tabs.js',
    'atlas-grid': 'plugins/atlas-grid/atlas-grid.js',
    'placement-core': 'plugins/placement/placement-core.js',
    'placement': 'plugins/placement/placement.js',
    'placement-css': 'plugins/placement/placement.css',
    'state-json-css': 'plugins/state-json/state-json.css',
    'state-json': 'plugins/state-json/state-json.js',
    'zen-text': 'plugins/zen-text/zen-text.js',
    'mixed-type': 'plugins/mixed-type/mixed-type.js',
    'table-fit': 'plugins/table-fit/table-fit.js',
    'texture-kit': 'plugins/texture-kit/texture.js',
    'poster-kit': 'plugins/poster-kit/poster.js',
    'color-area': 'plugins/color-kit/core/area-editor.js',
    'typography-kit': 'plugins/typography-kit/typography-kit.js',
    'color-core': 'plugins/color-kit/core/cs-core.js',
    'color-engine': 'plugins/color-kit/core/engine.js',
    'color-distribution': 'plugins/color-kit/core/distribution.js',
    'form-kit': 'plugins/form-kit/form-kit.js',
    'color-swiss-preview': 'plugins/color-kit/swiss/preview.js',
    'color-swiss-sets': 'plugins/color-kit/swiss/sets/sets.js',
    'color-swiss-embed': 'plugins/color-kit/swiss/embed.js',
    'motif-kit': 'plugins/motif-kit/motif-kit.js',
    'movable-panel-css': 'plugins/movable-panel/movable-panel.css',
    'movable-panel': 'plugins/movable-panel/movable-panel.js',
    'focus-view-css': 'plugins/focus-view/focus-view.css',
    'focus-view': 'plugins/focus-view/focus-view.js',
    'page-nav-css': 'plugins/page-nav/page-nav.css',
    'page-nav': 'plugins/page-nav/page-nav.js',
    'page-moves': 'plugins/page-nav/page-moves.js',
    'adjust-guide-css': 'plugins/adjust-guide/adjust-guide.css',
    'adjust-guide': 'plugins/adjust-guide/adjust-guide.js',
    'picker-css': 'plugins/picker/picker.css',
    'picker': 'plugins/picker/picker.js',
    'search-filter-css': 'plugins/search-filter/search-filter.css',
    'search-filter': 'plugins/search-filter/search-filter.js',
    # JSON の正本は、名前を付けて window.KitData に入れる
    'data-swiss-chosen': 'plugins/color-kit/swiss/style.json',
    'data-azuma-defaults': 'spec/ai/azuma-defaults.json',
    'data-swiss-model': 'plugins/color-kit/swiss/model.json',
    'data-type-tokens': 'plugins/mixed-type/tokens.json',
    'data-noe-indigo': 'projects/noe-shiftica-redesign/specs/palettes/indigo-yellow-duo.sgcs-presets.json',
    'data-noe-duo': 'projects/noe-shiftica-redesign/specs/palettes/noe-duo.sgcs-presets.json',
}
# あずまのデフォルト（2026-12-30）：柔らかいニューモーフィズム・動かせる調整パネル・タブ・中身だけにする・状態の JSON
DEFAULTS = ['neu-soft', 'neu-soft-js', 'neu-relief', 'neu-relief-js', 'movable-panel-css', 'movable-panel', 'focus-view-css', 'focus-view', 'neu-tabs-css', 'neu-tabs', 'state-json-css', 'state-json']
# どのアプリの正本に、どのプラグインを埋めるか（この順に並んでいる前提はない）
APPS = {
    'apps/article-editor/index.html': ['neu', 'neu-tap-ring', 'mixed-type', 'zen-text', 'table-fit', 'atlas-grid', 'placement-core', 'placement-css', 'placement'],
    'apps/color-studio/index.html': ['neu', 'neu-parts', 'neu-kit', 'neu-soft', 'neu-soft-js', 'neu-relief', 'neu-relief-js', 'neu-tabs-css', 'neu-tabs', 'state-json-css', 'state-json', 'texture-kit', 'poster-kit', 'color-area', 'color-core', 'color-engine', 'color-distribution', 'form-kit', 'color-swiss-preview', 'color-swiss-sets', 'color-swiss-embed'],
    'apps/typography-studio/index.html': ['neu', 'neu-shadow', 'neu-parts', 'neu-kit', 'search-filter', 'picker-css', 'picker', 'typography-kit', *DEFAULTS],
    'templates/neu-swiss-app/index.html': ['neu', 'neu-palettes', 'neu-shadow', 'neu-parts', 'neu-kit', 'movable-panel-css', 'movable-panel', 'focus-view-css', 'focus-view', 'neu-tabs-css', 'neu-tabs', 'state-json-css', 'state-json', 'neu-soft', 'neu-soft-js', 'neu-relief', 'neu-relief-js', 'data-swiss-chosen'],
    'spec/human/azuma-defaults.html': ['neu', 'neu-palettes', 'neu-shadow', 'neu-parts', 'neu-soft', 'neu-relief', 'neu-kit', 'neu-soft-js', 'neu-relief-js', 'data-azuma-defaults', 'data-swiss-chosen'],
    'apps/flow-studio/index.html': ['neu', 'neu-palettes', 'neu-shadow', 'neu-parts', 'neu-kit', *DEFAULTS],
    'apps/website-studio/index.html': ['neu', 'neu-palettes', 'neu-shadow', 'neu-parts', 'neu-kit', *DEFAULTS, 'color-core', 'color-engine', 'data-swiss-model', 'data-type-tokens', 'data-noe-indigo', 'data-noe-duo', 'motif-kit'],
}

GENERATED = {}  # この実行で作った部品（まだ書いていないものも埋め込めるように）

def read(rel):
    if rel in GENERATED:
        return GENERATED[rel]
    with open(P(rel), encoding='utf-8') as f:
        return f.read()

def plugin_code(name):
    code = read(PLUGIN_FILES[name])
    if PLUGIN_FILES[name].endswith('.json'):
        code = f'(window.KitData=window.KitData||{{}})[{json.dumps(name[5:])}]=' + json.dumps(json.loads(code), ensure_ascii=False, separators=(',', ':')) + ';'
    if tag_of(name) == 'style' and '</style' in code.lower():
        sys.exit(f'{name} に </style が入っているので埋め込めない')
    if '</script' in code.lower():
        sys.exit(f'{name} に </script が入っているので埋め込めない')
    return code

def tag_of(name):
    """CSS の部品は <style>、それ以外は <script> の印に入れる"""
    return 'style' if PLUGIN_FILES[name].endswith('.css') else 'script'

def marker_re(name):
    n, t = re.escape(name), tag_of(name)
    return re.compile(r'<' + t + r' data-plugin="' + n + r'">/\*<plugin:' + n + r'>\*/.*?/\*</plugin:' + n + r'>\*/</' + t + '>', re.S)

def fill(s, rel, names):
    found = set(re.findall(r'<(?:script|style) data-plugin="([^"]+)">', s))
    extra = found - set(names)
    if extra:
        sys.exit(f'{rel}: 知らないプラグインの印がある：{sorted(extra)}')
    for name in names:
        rx = marker_re(name)
        if len(rx.findall(s)) != 1:
            sys.exit(f'{rel}: プラグイン {name} の印がちょうど1つではない')
        t = tag_of(name)
        block = f'<{t} data-plugin="{name}">/*<plugin:{name}>*/\n{plugin_code(name)}\n/*</plugin:{name}>*/</{t}>'
        s = rx.sub(lambda m: block, s, count=1)
    return s

# Editorial Studio：Color Studio＋記事エディター（iframe の srcdoc）＋つなぎ。設計：spec/ai/modular-apps.md の 2〜4
ED = 'apps/editorial-studio'
EDITOR_CONFIG = {'embedded': True, 'outerTop': 58, 'heroPhotoPanel': False, 'startPanels': 'closed', 'typeface': 'roboto-zen', 'splitView': True}

def neu(css, what):
    """ニューモーフィズムの色・影の正本（neu.css）を、見本の CSS の印へ入れる"""
    once(css, '/*@neu*/', what)
    return css.replace('/*@neu*/', read('plugins/neu-kit/neu.css').rstrip('\n'))

def noe_posts_json():
    """data/noe-posts.json の記事に、data/noe-hero/<slug>.jpg を data URL（hero.data）で足して、埋め込める JSON にする"""
    import base64
    posts = json.loads(read(f'{ED}/data/noe-posts.json'))['posts']
    for q in posts:
        f = P(ED, 'data', 'noe-hero', q['slug'] + '.jpg')
        if os.path.exists(f):
            with open(f, 'rb') as fh:
                q['hero']['data'] = 'data:image/jpeg;base64,' + base64.b64encode(fh.read()).decode()
    return json.dumps(posts, ensure_ascii=False).replace('</', '<\\/')

def once(s, needle, what):
    if s.count(needle) != 1:
        sys.exit(f'{what}：{needle!r} がちょうど1つではない')
    return s.index(needle)

def script_ok(code, what):
    if '</script' in code.lower():
        sys.exit(f'{what} に </script が入っているので埋め込めない')
    return code

def article_doc(editor):
    """記事エディターの正本に、統合版の設定（head の最初）とつなぎ（最後）を足す"""
    cfg = '<script>window.ARTICLE_EDITOR_CONFIG=' + json.dumps(EDITOR_CONFIG, separators=(',', ':')) + '</script>'
    i = once(editor, '<head>', '記事エディター') + len('<head>')
    doc = editor[:i] + '\n' + cfg + editor[i:]
    tail = ('<style id="editor-link-css">' + read(f'{ED}/src/editor-link.css') + '</style>\n'
            '<script id="editor-link">' + script_ok(read(f'{ED}/src/editor-link.js'), 'editor-link.js') + '</script>\n')
    j = once(doc, '</body>', '記事エディター')
    return doc[:j] + tail + doc[j:]

def srcdoc(doc):
    """iframe の srcdoc に入れるため、& < > " だけを文字参照にする（前の写しと同じ形）"""
    return doc.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def build_editorial(apps):
    """apps/editorial-studio/index.html を組み立てる"""
    # <!--solo…--> は Color Studio を単体で開くときだけの塊（柔らかい見た目・設定のタブ・状態の JSON）
    studio = re.sub(r'<!--solo.*?<!--/solo-->\n?', '', strip_editor(apps['apps/color-studio/index.html']), flags=re.S).replace(' data-neu="soft"', '', 1)
    doc = srcdoc(article_doc(apps['apps/article-editor/index.html']))
    # 1. 画面の部品を Color Studio の差し込み口へ
    parts = dict(re.findall(r'<template data-for="([\w-]+)">(.*?)</template>', read(f'{ED}/src/host-link.html'), re.S))
    slots = re.findall(r'<div data-slot="([\w-]+)"></div>', studio)
    if sorted(parts) != sorted(slots) or len(set(slots)) != len(slots):
        sys.exit(f'差し込み口が合わない：Color Studio {sorted(slots)} / host-link.html {sorted(parts)}')
    for name, html_part in parts.items():
        if name == 'views':
            once(html_part, '{{article-editor}}', 'host-link.html')
            html_part = html_part.replace('{{article-editor}}', doc)
        studio = studio.replace(f'<div data-slot="{name}"></div>', f'<div data-slot="{name}">{html_part}</div>', 1)
    # 2. 見た目：host-link.css の塊を、Color Studio の CSS の印 /*<host-css:N>*/ の所へ（規則の順番を元のままに）
    chunks = dict(re.findall(r'/\*<host-css:(\d+)>\*/\n?(.*?)\n?/\*</host-css:\1>\*/', read(f'{ED}/src/host-link.css'), re.S))
    marks = re.findall(r'/\*<host-css:(\d+)>\*/', studio)
    if sorted(marks) != sorted(chunks) or len(set(marks)) != len(marks):
        sys.exit(f'CSS の印が合わない：Color Studio {sorted(marks)} / host-link.css {sorted(chunks)}')
    for n, t in chunks.items():
        studio = studio.replace(f'/*<host-css:{n}>*/', t, 1)
    # 3. 記事のデータとつなぎ：最後
    tail = ('<script type="application/json" id="noe-posts">' + noe_posts_json() + '</script>'
            '<script id="host-link">' + script_ok(read(f'{ED}/src/host-link.js'), 'host-link.js') + '</script>'
            '<script data-plugin="neu-tap-ring">' + plugin_code('neu-tap-ring') + '</script>\n')
    j = studio.rindex('</body>')
    studio = studio[:j] + tail + studio[j:]
    # 4. 生成物の注記
    note = ('\n<!-- 生成物：scripts/build_apps.py が作る。直さない（流すと消える）。正本は apps/color-studio/index.html・'
            'apps/article-editor/index.html・apps/editorial-studio/src/・apps/editorial-studio/data/ -->')
    if not studio.lower().startswith('<!doctype html>'):
        sys.exit('Color Studio が <!doctype html> で始まっていない')
    k = len('<!doctype html>')
    return studio[:k] + note + studio[k:]

def editor_tools(out):
    """Attach the shared inspector after composition. Keep the flagship free of recursion."""
    targets = {'templates/neu-swiss-app/index.html'}
    import glob
    targets.update(glob.glob('apps/*-studio/index.html'))
    targets.update(glob.glob('templates/neu-swiss-pages/**/*.html', recursive=True))
    targets.update(p for p in out if p.startswith(('spec/ai/library/bench/', 'spec/human/library/index.html')) and p.endswith('.html'))
    for path in sorted(targets):
        path = path.replace(os.sep, '/')
        if path == 'apps/editorial-studio/index.html':
            continue
        doc = out[path] if path in out else read(path)
        doc = strip_editor(doc)
        url = os.path.relpath('plugins/editorial-controls/editor.js', os.path.dirname(path)).replace(os.sep, '/')
        end = doc.lower().rindex('</body>')
        out[path] = doc[:end] + f'<script data-dc-editor src="{url}"></script>' + doc[end:]

def strip_editor(doc):
    return re.sub(r'<script data-dc-editor src="[^"]+"></script>', '', doc)

def main():
    os.chdir(ROOT)
    from html_pages import pages
    from swiss_default import exports
    check = '--check' in sys.argv[1:]
    out = pages()
    # 選んだ6配色 → ニューモーフィズムの色。ほかの部品に埋めるので最初に書く
    sys.dont_write_bytecode = True
    sys.path.insert(0, P('plugins/neu-kit'))
    import palette
    rel = PLUGIN_FILES['neu-palettes']
    GENERATED[rel] = out[rel] = palette.css(json.loads(read('plugins/color-kit/swiss/style.json')))
    for rel, names in APPS.items():
        out[rel] = fill(read(rel), rel, names)
    ed = build_editorial(out)
    if ed is not None:
        out['apps/editorial-studio/index.html'] = ed
    out['design-systems/visual-design/neumorphism/button-states-claude-2026-12-23.html'] = neu(read(f'{ED}/src/neu-sample.html'), 'neu-sample.html')
    out.update(exports(out))
    from build_library import build as library
    out.update(library(out))
    editor_tools(out)
    bad = []
    for rel, s in out.items():
        cur = open(P(rel), encoding='utf-8').read() if os.path.exists(P(rel)) else None
        if cur == s:
            print('同じ', rel)
            continue
        if check:
            bad.append(rel)
            print('違う', rel)
        else:
            os.makedirs(os.path.dirname(P(rel)), exist_ok=True)
            with open(P(rel), 'w', encoding='utf-8', newline='') as f:
                f.write(s)
            print('書いた', rel, len(s.encode('utf-8')), 'bytes')
    if bad:
        sys.exit('組み立て直しが要る（python scripts/build_apps.py を流す）：' + ', '.join(bad))

if __name__ == '__main__':
    main()
