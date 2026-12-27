# -*- coding: utf-8 -*-
"""スイスの配色から、ニューモーフィズムの地・影・文字・アクセントを作る（クラやん 2026-12-27）。標準の Python だけで動く。

  python scripts/build_apps.py                     選んだ6配色（plugins/color-kit/swiss/style.json の chosen）から palettes.css を作る
  python plugins/neu-kit/palette.py --id 名前 --paper '#F4F1EA' --ink '#2F4472' --accent '#F15060'
                                                   6配色が合わないとき：配色エンジンで作った色から、同じ形の CSS を出す

式（OKLCH）：
  地     紙の色相のまま、明るさ 0.935（ダークは墨の色相で 0.295）。部品と地は同じ色
  光と影 地の明るさから上下に離す（ライト 1.0／0.79、ダーク 0.375／0.195）
  文字   墨の色。地との明暗差が 7 以上（補助の文字は 4.5 以上）になるまで明るさだけ動かす
  アクセント  強い色。文字にも使うので、4.5 以上になるまで明るさだけ動かす。元の色は --neu-pop に残す（面・図形用。文字には使わない）
"""
import argparse, json, math

HEAD = '/* 生成物：plugins/neu-kit/palette.py（scripts/build_apps.py が流す）。手で直さない。正本は plugins/color-kit/swiss/style.json の chosen。\n   使い方：<html data-palette="riso-federal">。書かなければ、Studio と同じ中立の色（neu.css） */\n'


def lch(h):
    r, g, b = (((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5))
    l, m, s = (v ** (1 / 3) for v in (.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b))
    a, b = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s
    return .2104542553 * l + .793617785 * m - .0040720468 * s, math.hypot(a, b), math.atan2(b, a)


def hexof(L, C, H):
    """sRGB に入るまで彩度だけ下げる"""
    while True:
        a, b = C * math.cos(H), C * math.sin(H)
        l, m, s = (L + .3963377774 * a + .2158037573 * b) ** 3, (L - .1055613458 * a - .0638541728 * b) ** 3, (L - .0894841775 * a - 1.291485548 * b) ** 3
        rgb = (4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s)
        if all(-1e-4 <= v <= 1.0001 for v in rgb) or C < 1e-4:
            v = [min(1, max(0, x)) for x in rgb]
            return '#' + ''.join(f'{round(255 * (12.92 * x if x <= .0031308 else 1.055 * x ** (1 / 2.4) - .055)):02X}' for x in v)
        C -= .002


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = (x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
    return .2126 * r + .7152 * g + .0722 * b


def ratio(a, b):
    x, y = sorted((lum(a), lum(b)))
    return (y + .05) / (x + .05)


def reach(color, bg, want, step):
    L, C, H = color
    while ratio(hexof(L, C, H), bg) < want and 0 < L < 1:
        L += step
    return hexof(min(1, max(0, L)), C, H)


def tokens(paper, ink, accents, dark):
    p, i = lch(paper), lch(ink)
    pc = min(.014, p[1] * 1.3)
    if dark:
        bg = hexof(.295, min(.018, i[1] * .3), i[2])
        hi, lo = hexof(.375, min(.02, i[1] * .3), i[2]), hexof(.195, min(.014, i[1] * .3), i[2])
        text, mute = hexof(.925, pc, p[2]), reach((.7, .02, i[2]), bg, 5.2, .01)
        acc = max((reach(lch(a), bg, 5.2, .01) for a in accents), key=lambda h: lch(h)[1])
        return dict(bg=bg, hi=hi, lo=lo, ink=text, mute=mute, acc=acc, edge=hexof(.39, min(.02, i[1] * .3), i[2]))
    bg = hexof(.935, pc, p[2])
    acc = min(((abs(lch(h)[0] - lch(a)[0]), h) for a in accents for h in [reach(lch(a), bg, 4.6, -.01)]))[1]
    return dict(bg=bg, hi='#FFFFFF', lo=hexof(.79, pc * 1.4, p[2]), ink=reach(i, bg, 7.2, -.01), mute=reach((.5, min(.04, i[1]), i[2]), bg, 5, -.01), acc=acc, edge='#FFFFFF')


def arrow(color):
    return ("url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23"
            + color[1:] + "' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")")


def block(pid, paper, ink, accents):
    def body(dark):
        t = tokens(paper, ink, accents, dark)
        return ';'.join(f'--neu-{k}:{v}' for k, v in t.items()) + ';--neu-arrow:' + arrow(t['mute'])
    s = f':root[data-palette={pid}]'
    i = lch(ink)
    fixed = f'--neu-pop:{accents[0]};--neu-paper:{paper};--neu-text:{ink};--neu-paper-d:{hexof(.24, min(.016, i[1] * .3), i[2])};--neu-text-d:{hexof(.94, .008, lch(paper)[2])}'
    return (f'{s}{{{fixed};{body(False)}}}\n{s}[data-theme=dark]{{{body(True)}}}\n'
            f'@media(prefers-color-scheme:dark){{{s}:not([data-theme]){{{body(True)}}}}}\n')


def css(style):
    return HEAD + ''.join(f"/* {c['title']} */\n" + block(c['id'], c['paper'], c['ink'], c['accents']) for c in style['chosen'])


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--id', required=True)
    ap.add_argument('--paper', required=True)
    ap.add_argument('--ink', required=True)
    ap.add_argument('--accent', required=True, nargs='+')
    a = ap.parse_args()
    print(block(a.id, a.paper, a.ink, a.accent), end='')
