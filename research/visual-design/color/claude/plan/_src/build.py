# -*- coding: utf-8 -*-
"""色のエンジンと編集パネル：実装の方向性（案）の AI 用 ai.md と人間用 human.html を作る。
図の12段は、案の式（紙に対する目標の比から OKLCH の明るさを解く）で実際に計算した試作。"""
import os, re, sys, html, math
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
esc = lambda s: html.escape(str(s), quote=True)

# ---- 色の計算（OKLCH ⇄ sRGB、相対輝度、WCAG 2 の比）----
def s2l(c): c /= 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def l2s(c): c = 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055; return c
def hex2rgb(h): h = h.lstrip("#"); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def lum(h): r, g, b = (s2l(v) for v in hex2rgb(h)); return 0.2126 * r + 0.7152 * g + 0.0722 * b
def ratio(a, b): x, y = sorted((lum(a), lum(b)), reverse=True); return (x + 0.05) / (y + 0.05)
def oklab_to_lin(L, a, b):
    l_ = L + 0.3963377774 * a + 0.2158037573 * b; m_ = L - 0.1055613458 * a - 0.0638541728 * b; s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
def hex2oklch(h):
    r, g, b = (s2l(v) for v in hex2rgb(h))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b; m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b; s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (math.copysign(abs(v) ** (1 / 3), v) for v in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s; A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s; B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360
def oklch2hex(L, C, H):
    while True:  # 表示できる範囲に入るまで彩度を落とす
        a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
        rgb = oklab_to_lin(L, a, b)
        if all(-1e-4 <= v <= 1 + 1e-4 for v in rgb) or C < 1e-4: break
        C *= 0.97
    return "#%02X%02X%02X" % tuple(round(min(1, max(0, l2s(min(1, max(0, v))))) * 255) for v in rgb)

PAPER, INKC = "#FBFAF7", "#111111"
R_TARGET = [1.05, 1.10, 1.18, 1.28, 1.45, 1.70, 2.2, 3.0, 4.6, 5.8, 8.0, 13]
def ramp(key, paper=PAPER):
    Lk, Ck, Hk = hex2oklch(key)
    def col(L):
        hill = 4 * L * (1 - L) / max(1e-6, 4 * Lk * (1 - Lk))  # 真ん中で最大の山形
        return oklch2hex(L, Ck * min(1.0, hill), Hk + 5 * (L - Lk))  # 明るいほど色相をわずかにずらす
    out = []
    for r in R_TARGET:
        lo, hi = 0.0, hex2oklch(paper)[0]
        for _ in range(40):
            mid = (lo + hi) / 2
            if ratio(paper, col(mid)) > r: lo = mid
            else: hi = mid
        out.append(col((lo + hi) / 2))
    rk = ratio(paper, key); ki = min(range(12), key=lambda i: abs(math.log(R_TARGET[i] / rk)))
    out[ki] = key.upper()  # 元の色はいちばん近い段にそのまま置く
    return out, ki

# ---- 図 ----
INK = "var(--ink,#16232A)"; MUTED = "var(--muted,#53626A)"; EDGE = "var(--edge,#6F7E84)"; ACC = "var(--accent,#075056)"
def t(x, y, s, size=13, w=400, col=INK, anchor="start"):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" text-anchor="{anchor}" style="fill:{col}">{esc(s)}</text>'
def rect(x, y, w, h, hot=False, rx=10):
    c = ACC if hot else EDGE; f = f"fill:{c};fill-opacity:.10" if hot else "fill:none"
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" style="{f};stroke:{c};stroke-width:{2 if hot else 1.25}"/>'
def line(x1, y1, x2, y2):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" style="stroke:{MUTED};stroke-width:1.25" marker-end="url(#ah)"/>'
DEFS = f'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:{MUTED}"/></marker></defs>'
def svg(w, h, label, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(label)}" width="{w}" height="{h}" style="font-family:inherit;width:100%;height:auto">{DEFS}{"".join(body)}</svg>'

# 流れ
nodes = [("入力", "パレット・色の数", "紙とインクの選択"), ("紙とインク", "白（地）と黒（文字）", "ダークも同じ組から"), ("12段", "中立1本＋各色", "紙との比で明るさ"),
         ("役割", "部品ごとに段を選ぶ", "目標の比に最も近い段"), ("確かめる", "WCAG・APCA・面積", "割れたら段を動かす")]
b = [t(24, 32, "パレットから部品の色まで（左から右へ）", 15, 600)]
for i, (a, s1, s2) in enumerate(nodes):
    x = 24 + i * 152
    b += [rect(x, 56, 136, 92, hot=(i in (1, 3))), t(x + 12, 84, a, 14, 700), t(x + 12, 108, s1, 11, 400, MUTED), t(x + 12, 126, s2, 11, 400, MUTED)]
    if i < 4: b.append(line(x + 137, 102, x + 151, 102))
b.append(t(24, 180, "色付きの箱（紙とインク・役割）が、あずまの決めごとが入るところ", 11.5, 400, MUTED))
SVG_PIPE = svg(800, 196, "パレットから部品の色までの流れ", b)

# 紙とインク
pairs = [("純", "#FFFFFF", "#000000"), ("紙", "#FBFAF7", "#111111"), ("静", "#F7F7F5", "#161616"), ("ダーク（案）", "#121212", "#E6E6E6")]
b = [t(24, 32, "白と黒の候補（同じ物差しで比べる）", 15, 600)]
for i, (nm, p, k) in enumerate(pairs):
    x = 24 + i * 190; Lp = hex2oklch(p)[0]; Lk = hex2oklch(k)[0]
    b += [f'<rect x="{x}" y="52" width="176" height="120" rx="12" style="fill:{p};stroke:var(--edge,#6F7E84);stroke-width:1"/>',
          f'<text x="{x+16}" y="96" font-size="26" font-weight="700" style="fill:{k}">本文 Aa</text>',
          f'<text x="{x+16}" y="124" font-size="12" style="fill:{k}">{esc(p)} ／ {esc(k)}</text>',
          f'<text x="{x+16}" y="152" font-size="12" font-weight="600" style="fill:{k}">比 {ratio(p, k):.1f}</text>',
          t(x, 196, nm, 13, 700), t(x, 214, f"L {Lp:.3f} ／ {Lk:.3f}", 11, 400, MUTED)]
b.append(t(24, 246, "L は OKLCH の明るさ（0＝黒、1＝白）。ダークの文字は少し落とした白（にじみを抑える）", 11.5, 400, MUTED))
SVG_PAPER = svg(800, 262, "白と黒の候補の比較", b)

# 12段（試作：Deep Sea Green）
KEY = "#075056"; steps, ki = ramp(KEY)
roles = {1: "地", 2: "面", 3: "強い面", 6: "区切り線", 8: "輪郭", 9: "塗り", 11: "文字"}
b = [t(24, 32, f"Deep Sea Green {KEY} を、紙 {PAPER} に対する比で12段にした試作", 13.5, 600)]
for i, c in enumerate(steps):
    x = 24 + i * 62
    b += [f'<rect x="{x}" y="52" width="56" height="64" rx="8" style="fill:{c};stroke:{ACC if i == ki else "var(--edge,#6F7E84)"};stroke-width:{2.5 if i == ki else .75}"/>',
          t(x + 28, 136, str(i + 1), 12, 700, INK, "middle"), t(x + 28, 152, f"{ratio(PAPER, c):.2f}", 10.5, 400, MUTED, "middle"),
          f'<text x="{x+28}" y="168" font-size="9.5" text-anchor="middle" style="fill:{MUTED}">{esc(c)}</text>']
    if i + 1 in roles:
        b += [line(x + 28, 178, x + 28, 196), t(x + 28, 212, roles[i + 1], 11.5, 600, ACC, "middle")]
b.append(t(24, 244, f"上の数字は紙との比。太枠が元の色（{ki+1}段目に置く）。下は役割の初期値（05 の表）", 11.5, 400, MUTED))
SVG_RAMP = svg(800, 260, "1色を12段にして役割に割り当てる図", b)

def svgblock(s, title): return f"**再現用 SVG（{title}）：**\n\n```html\n{s}\n```"
FIGS = [("PIPE", SVG_PIPE, "VIS-plan-pipeline"), ("PAPER", SVG_PAPER, "VIS-plan-paper-ink"), ("RAMP", SVG_RAMP, "VIS-plan-ramp-roles")]
src = open(os.path.join(HERE, "plan.src.md"), encoding="utf-8").read()
for k, s, cap in FIGS: src = src.replace("{{SVG_" + k + "}}", svgblock(s, cap))
src = src.replace("{{RAMP_TABLE}}", "")
assert "{{" not in src, re.findall(r"\{\{\w+\}\}", src)
open(os.path.join(OUT, "ai.md"), "w", encoding="utf-8").write(src)

sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "..", "..", "..", "scripts"))
from research_html import build as rh_build
doc = rh_build(src, "色のエンジンと編集パネル：実装の方向性（案）｜クラやん", {cap: s for k, s, cap in FIGS})
open(os.path.join(OUT, "human.html"), "w", encoding="utf-8").write(doc)
print(len(src), len(doc), ki + 1, steps)
