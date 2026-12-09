# -*- coding: utf-8 -*-
"""Texture Kit と Poster Kit を Color Studio の index.html に埋め込む（クラやん・2026-12-06）。

正本は templates/texture-kit/texture.js と templates/poster-kit/poster.js。
直したらこれを流す：python templates/color-studio/tools/embed_kits.py
index.html の <script id="sgcs-kits"> の中身だけを書き換える（無ければメインのスクリプトの前に足す）。
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.join(HERE, '..', 'index.html')
KITS = [os.path.join(HERE, '..', '..', '..', 'plugins', 'texture-kit', 'texture.js'), os.path.join(HERE, '..', '..', '..', 'plugins', 'poster-kit', 'poster.js')]

def main():
    s = open(STUDIO, encoding='utf-8').read()
    code = '\n'.join(open(p, encoding='utf-8').read() for p in KITS)
    if '</script' in code.lower():
        sys.exit('kits に </script が入っているので埋め込めない')
    block = '<script id="sgcs-kits">/*<kits>*/\n' + code + '\n/*</kits>*/</script>'
    if '<script id="sgcs-kits">' in s:
        s = re.sub(r'<script id="sgcs-kits">/\*<kits>\*/.*?/\*</kits>\*/</script>', lambda m: block, s, count=1, flags=re.S)
    else:
        anchor = "<script>(()=>{'use strict';"
        assert s.count(anchor) == 1, 'メインのスクリプトの位置が見つからない'
        s = s.replace(anchor, block + anchor, 1)
    open(STUDIO, 'w', encoding='utf-8').write(s)
    print('embedded', sum(len(open(p, encoding='utf-8').read()) for p in KITS), 'chars')

if __name__ == '__main__':
    main()
