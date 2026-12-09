# -*- coding: utf-8 -*-
"""アプリの組み立ての道具（クラやん・2026-12-10）。設計：spec/ai/modular-apps.md の 2。

正本はいつも「ふつうに開けて動く HTML」。プラグインは、正本の中の印の間をこの道具が埋める。
  <script data-plugin="名前">/*<plugin:名前>*/ …ここを埋める… /*</plugin:名前>*/</script>

  python scripts/build_apps.py          1. 各アプリの印を plugins/ の正本で埋め直す
                                        2. apps/editorial-studio/index.html を組み立てる
  python scripts/build_apps.py --check  書き換えずに比べる。違いがあれば 1 で終わる

印の中と apps/editorial-studio/index.html は手で直さない（流すと消える）。
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

PLUGIN_FILES = {
    'table-fit': 'plugins/table-fit/table-fit.js',
    'texture-kit': 'plugins/texture-kit/texture.js',
    'poster-kit': 'plugins/poster-kit/poster.js',
}
# どのアプリの正本に、どのプラグインを埋めるか（この順に並んでいる前提はない）
APPS = {
    'apps/article-editor/index.html': ['table-fit'],
    'apps/color-studio/index.html': ['texture-kit', 'poster-kit'],
}

def read(rel):
    with open(P(rel), encoding='utf-8') as f:
        return f.read()

def plugin_code(name):
    code = read(PLUGIN_FILES[name])
    if '</script' in code.lower():
        sys.exit(f'{name} に </script が入っているので埋め込めない')
    return code

def marker_re(name):
    n = re.escape(name)
    return re.compile(r'<script data-plugin="' + n + r'">/\*<plugin:' + n + r'>\*/.*?/\*</plugin:' + n + r'>\*/</script>', re.S)

def fill(s, rel, names):
    found = set(re.findall(r'<script data-plugin="([^"]+)">', s))
    extra = found - set(names)
    if extra:
        sys.exit(f'{rel}: 知らないプラグインの印がある：{sorted(extra)}')
    for name in names:
        rx = marker_re(name)
        if len(rx.findall(s)) != 1:
            sys.exit(f'{rel}: プラグイン {name} の印がちょうど1つではない')
        block = f'<script data-plugin="{name}">/*<plugin:{name}>*/\n{plugin_code(name)}\n/*</plugin:{name}>*/</script>'
        s = rx.sub(lambda m: block, s, count=1)
    return s

def build_editorial(apps):
    """apps/editorial-studio/index.html を組み立てる。段6で中身を足す。無ければ作らない"""
    return None

def main():
    check = '--check' in sys.argv[1:]
    out = {}
    for rel, names in APPS.items():
        out[rel] = fill(read(rel), rel, names)
    ed = build_editorial(out)
    if ed is not None:
        out['apps/editorial-studio/index.html'] = ed
    bad = []
    for rel, s in out.items():
        cur = read(rel) if os.path.exists(P(rel)) else None
        if cur == s:
            print('同じ', rel)
            continue
        if check:
            bad.append(rel)
            print('違う', rel)
        else:
            with open(P(rel), 'w', encoding='utf-8', newline='') as f:
                f.write(s)
            print('書いた', rel, len(s.encode('utf-8')), 'bytes')
    if bad:
        sys.exit('組み立て直しが要る（python scripts/build_apps.py を流す）：' + ', '.join(bad))

if __name__ == '__main__':
    main()
