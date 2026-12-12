"""palettes.json・duo-variations.json（正本）から見本の index.html・duo.html を作る。コントラストが足りない案があれば止まる。
  python projects/noe-shiftica-redesign/specs/palettes/_src/build.py          作る
  python projects/noe-shiftica-redesign/specs/palettes/_src/build.py --check  ずれていたら 1 で終わる
"""
import json, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
NEED = {'body': 4.5, 'large': 3.0, 'none': 0}


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def cr(a, b):
    x, y = lum(a), lum(b)
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)


def check(d):
    errs = []
    for p in d['palettes']:
        for m in ('light', 'dark'):
            t = p[m]
            for name, v, need in [('墨/紙', cr(t['ink'], t['paper']), 4.5), ('主色の上の字', cr(t['onPrimary'], t['primary']), 4.5),
                                  ('墨/面の淡色', cr(t['ink'], t['tertiary']), 4.5), ('主色/紙', cr(t['primary'], t['paper']), NEED[p['primaryText']])]:
                if v < need:
                    errs.append(f"{p['no']} {p['name']} {m} {name} {v:.2f} < {need}")
    return errs


# 正本の JSON → 作る HTML
PAGES = [('palettes.json', 'index.html'), ('duo-variations.json', 'duo.html')]


def build(src, dst):
    d = json.loads((ROOT / src).read_text(encoding='utf-8'))
    errs = check(d)
    if errs:
        print(f'{src}：コントラストが足りない:\n  ' + '\n  '.join(errs))
        sys.exit(1)
    data = json.dumps(d, ensure_ascii=False).replace('</', '<\\/')
    html = (HERE / 'template.html').read_text(encoding='utf-8').replace('/*DATA*/', data)
    out = ROOT / dst
    if '--check' in sys.argv:
        if not out.exists() or out.read_text(encoding='utf-8') != html:
            print(f'{dst} が {src} とずれている。build.py を流す')
            sys.exit(1)
        print(f'{dst} は {src} と一致・コントラスト OK')
        return
    out.write_text(html, encoding='utf-8')
    print('作った:', out.relative_to(ROOT.parents[3]), f"（{len(d['palettes'])} 案・コントラスト OK）")


for src, dst in PAGES:
    build(src, dst)
