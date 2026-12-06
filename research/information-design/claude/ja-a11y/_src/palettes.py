# -*- coding: utf-8 -*-
"""色のプリセット（6つのパレット）。正本はこのファイル。build.py が4つのモードの色を計算する。

決め方（あずま 2026-12-06 16:07）
- 白は3段階（白・弱い白2つ）、黒は3段階（黒・弱い黒2つ）
- その他の色は 2色・3色・4色 の3通り。2色の組には白と黒を入れない
- 2色＝主＋印、3色＝＋副、4色＝＋第4（順番に足す。2色の組はそのまま3色・4色の頭になる）
- パレットに色が足りない所は、パレットの色から作った淡色で埋める（derived=True）
"""
import sys
sys.dont_write_bytecode = True
from contrast import ratio

def _rgb(h): h = h.lstrip('#'); return [int(h[i:i+2], 16) for i in (0, 2, 4)]
def _hex(c): return '#' + ''.join(f'{max(0, min(255, round(v))):02X}' for v in c)
def mix(a, b, t):
    """a に b を t の割合で混ぜる（sRGB。CSS の color-mix(in srgb) と同じ考え方）"""
    A, B = _rgb(a), _rgb(b); return _hex([A[i] * (1 - t) + B[i] * t for i in range(3)])

WHITE, BLACK = '#FFFFFF', '#000000'

# light／dark＝パレットの中の白っぽい色・黒っぽい色（無ければ None）
# chroma＝その他の色を、主・印・副・第4の順に。None は前の色の淡色で作る
PALETTES = [
    {"id": "primary-base", "name": "Primary Base",
     "colors": [("Mirage", "#16232A"), ("Blaze Orange", "#FF5B04"), ("Deep Sea Green", "#075056"), ("Wild Sand", "#E4EEF0")],
     "light": ("Wild Sand", "#E4EEF0"), "dark": ("Mirage", "#16232A"),
     "chroma": [("Deep Sea Green", "#075056"), ("Blaze Orange", "#FF5B04"), None, None],
     "why": "緑を主（文字にも使える 9.2:1）、橙を印。色が2つなので、3色・4色は緑と橙の淡色で足す"},
    {"id": "kate-safonova-1", "name": "Kate Safonova 1",
     "colors": [("Electric Mint", "#A8F0D4"), ("Hot Tangerine", "#FF6B35"), ("Ultra Violet", "#5B2C8E"), ("Carbon", "#1A1A2E")],
     "light": None, "dark": ("Carbon", "#1A1A2E"),
     "chroma": [("Ultra Violet", "#5B2C8E"), ("Hot Tangerine", "#FF6B35"), ("Electric Mint", "#A8F0D4"), None],
     "why": "紫を主（9.6:1）、橙を印、ミントを副。ミントは白地で1.3:1なので面の色にだけ使う。白っぽい色が無いので、弱い白は Carbon を薄めて作る"},
    {"id": "kate-safonova-2", "name": "Kate Safonova 2",
     "colors": [("Strawberry Shock", "#FF1744"), ("Electric Blue", "#2979FF"), ("Mango Flash", "#FFAB00"), ("Void Black", "#0D0D0D")],
     "light": None, "dark": ("Void Black", "#0D0D0D"),
     "chroma": [("Electric Blue", "#2979FF"), ("Mango Flash", "#FFAB00"), ("Strawberry Shock", "#FF1744"), None],
     "why": "青を主（白地で4.0:1なので文字用に少し濃くする）、マンゴーを印。赤はエラーの赤と取り違えやすいので印にせず副に回した"},
    {"id": "blue-green", "name": "Blue · Green",
     "colors": [("Blue", "#136CFC"), ("Dark Blue", "#152641"), ("Green", "#C3F84A"), ("Light Blue", "#E8F4FC")],
     "light": ("Light Blue", "#E8F4FC"), "dark": ("Dark Blue", "#152641"),
     "chroma": [("Blue", "#136CFC"), ("Green", "#C3F84A"), None, None],
     "why": "青を主（4.6:1）、黄緑を印。黄緑は白地で1.3:1なので、ライトでは印を濃くし、面の色として使う"},
    {"id": "mehdi-graphicus", "name": "Mehdi Graphicus",
     "colors": [("Cool White", "#D7E8FA"), ("Charcoal", "#292B3A"), ("Lime Green", "#5DF9C0"), ("Ocean Blue", "#3B1EFF")],
     "light": ("Cool White", "#D7E8FA"), "dark": ("Charcoal", "#292B3A"),
     "chroma": [("Ocean Blue", "#3B1EFF"), ("Lime Green", "#5DF9C0"), None, None],
     "why": "青を主（7.5:1）、ライムを印。ライムは白地で1.3:1なので、ライトでは印を濃くする"},
    {"id": "mp088-alex-cristache", "name": "MP088 · Alex Cristache",
     "colors": [("Hēi Sè Black", "#142030"), ("Siesta Tan", "#E9D8C8"), ("Pico Eggplant", "#732553"), ("Stellar Strawberry", "#FF5C8D"), ("Blue Whale", "#1E3442"), ("Grauzone", "#85A3B2")],
     "light": ("Siesta Tan", "#E9D8C8"), "dark": ("Hēi Sè Black", "#142030"),
     "chroma": [("Pico Eggplant", "#732553"), ("Stellar Strawberry", "#FF5C8D"), ("Grauzone", "#85A3B2"), ("Blue Whale", "#1E3442")],
     "why": "茄子色を主（9.9:1）、ピンクを印、グラウツォーネを副、ブルーホエールを第4。6色そろっているので淡色は作らない"},
]
DEFAULT_PALETTE = "primary-base"
ROLES = ["primary", "accent", "secondary", "tertiary"]
ROLE_JA = {"primary": "主", "accent": "印", "secondary": "副", "tertiary": "第4"}

# 基準（文字・部品）。more は「コントラストを上げる」のとき
TH = {"light": (4.6, 3.1), "dark": (4.6, 3.1), "light-more": (7.0, 4.5), "dark-more": (7.0, 4.5)}

import colorsys
def _light(c, dl):
    """色相と彩度を保ったまま、明るさ（HLS の L）だけ dl 動かす"""
    r, g, b = [v / 255 for v in _rgb(c)]
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if dl > 0: s = s * (1 - 0.8 * dl)   # 明るくするときは彩度を少し落とす（蛍光色にしない）
    l = max(0.0, min(1.0, l + dl))
    return _hex([v * 255 for v in colorsys.hls_to_rgb(h, l, s)])

def _until(c, toward, against, need, step=0.01):
    """c の明るさだけを toward の側（WHITE＝明るく、BLACK＝暗く）へ動かし、against に対して need 以上になる最初の色"""
    sign = 1 if toward == WHITE else -1
    d = 0.0
    while d <= 1.0001:
        x = _light(c, sign * d)
        if all(ratio(x, a) >= need for a in against): return x
        d += step
    return toward

def _furthest(src, toward, against, need, step=0.02):
    """src から toward へ混ぜていき、need を保てる一番遠い色（補足の文字・枠のように「薄くしたい」もの）"""
    best, t = src, 0.0
    while t <= 1.0001:
        x = mix(src, toward, t)
        if all(ratio(x, a) >= need for a in against): best = x
        else: break
        t += step
    return best

def chroma_list(p):
    out, prev = [], []
    for i, c in enumerate(p["chroma"]):
        if c is None:
            base = out[i - 2] if i >= 2 else out[0]  # 3つ目は主の淡色、4つ目は印の淡色
            out.append({"name": f"{base['name']}（淡色）", "hex": mix(base["hex"], WHITE, 0.5), "derived": True, "role": ROLES[i]})
        else:
            out.append({"name": c[0], "hex": c[1], "derived": False, "role": ROLES[i]})
    return out

def ramps(p):
    D = p["dark"][1]
    L = p["light"][1] if p["light"] else mix(WHITE, D, 0.07)
    whites = [{"name": "白", "hex": WHITE}, {"name": "弱い白 1", "hex": mix(WHITE, L, 0.5)}, {"name": "弱い白 2" + ("" if p["light"] else "（黒を薄めて作った）"), "hex": L}]
    if p["light"]: whites[2]["name"] = f"弱い白 2（{p['light'][0]}）"
    blacks = [{"name": f"黒（{p['dark'][0]}）", "hex": D}, {"name": "弱い黒 1", "hex": mix(D, WHITE, 0.07)}, {"name": "弱い黒 2", "hex": mix(D, WHITE, 0.14)}]
    return whites, blacks

def compute(p):
    """4つのモードの色の役割を計算して返す"""
    whites, blacks = ramps(p)
    W0, W1, W2 = [w["hex"] for w in whites]
    K0, K1, K2 = [b["hex"] for b in blacks]
    ch = chroma_list(p)
    modes = {}
    for mode, (tn, un) in TH.items():
        dark = mode.startswith("dark"); more = mode.endswith("more")
        if not dark:
            bg, soft, surface = W0, W1, W2
            ink = mix(K0, BLACK, 0.5) if more else K0
            far, near = WHITE, BLACK
        else:
            bg = mix(K0, BLACK, 0.4) if more else K0
            soft, surface = (K0, K1) if more else (K1, K2)
            ink = WHITE if more else (W2 if ratio(W2, K2) >= 10 else W1)
            far, near = K0, WHITE
        surfaces = [bg, soft, surface]
        c = {"bg": bg, "surface-soft": soft, "surface": surface, "ink": ink}
        c["ink-muted"] = _furthest(ink, far, surfaces, tn)
        c["border-control"] = _furthest(ink, far, surfaces, un)
        c["border-subtle"] = mix(bg, ink, 0.30 if more else 0.16)
        for x in ch:
            role = x["role"]
            # 文字にも使える色（リンク・主ボタン・フォーカス）。足りなければ黒（ダークは白）へ寄せる
            txt = _until(x["hex"], near if not dark else near, surfaces, tn)
            if role == "accent":
                c["accent"] = _until(x["hex"], near, [bg], un)     # 印：地の上で 3:1
                c["accent-fill"] = x["hex"]                         # 面に塗るときの元の色
            else:
                c[role] = txt
                c[f"{role}-fill"] = x["hex"]
        for role in ("accent", "secondary", "tertiary"):
            f = c.get(f"{role}-fill")
            if f: c[f"on-{role}"] = max([WHITE, BLACK], key=lambda z: ratio(z, f))
        p0 = c["primary"]
        c["on-primary"] = max([W0, K0, WHITE, BLACK], key=lambda z: ratio(z, p0))
        c["focus"] = p0
        c["info-surface"] = mix(bg, p0, 0.10 if not dark else 0.20)
        modes[mode] = c
    return {"whites": whites, "blacks": blacks, "chroma": ch, "modes": modes}

def status(base, modes):
    """固定の状態の色を、パレットごとの面でも基準を満たすように直す"""
    out = {}
    for mode, c in modes.items():
        tn, un = TH[mode]; dark = mode.startswith("dark")
        surf = [c["bg"], c["surface-soft"], c["surface"]]
        s = {}
        for k in ("danger", "warning", "success"):
            s[k] = _until(base[k][mode], WHITE if dark else BLACK, surf, un)
        s["on-danger"] = max([c["bg"], c["ink"], WHITE, BLACK], key=lambda z: ratio(z, s["danger"]))
        for k in ("danger-surface", "warning-surface", "success-surface"):
            s[k] = base[k][mode]
        out[mode] = s
    return out
