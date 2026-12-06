# -*- coding: utf-8 -*-
"""Color Studio（SGCS v2）の分析の AI 用 ai.md と人間用 human.html を作る。
段の比べの図は、Studio と同じ式（明るさの固定値）と、クラやんの案の式（紙との比）で実際に計算する。"""
import os, re, sys, html, math
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
esc = lambda s: html.escape(str(s), quote=True)

def s2l(c): c /= 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def l2s(c): return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
def hex2rgb(h): h = h.lstrip("#"); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def lum(h): r, g, b = (s2l(v) for v in hex2rgb(h)); return 0.2126 * r + 0.7152 * g + 0.0722 * b
def ratio(a, b): x, y = sorted((lum(a), lum(b)), reverse=True); return (x + 0.05) / (y + 0.05)
def lin_of(L, a, b):
    l_ = L + 0.3963377774 * a + 0.2158037573 * b; m_ = L - 0.1055613458 * a - 0.0638541728 * b; s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
def oklch(h):
    r, g, b = (s2l(v) for v in hex2rgb(h))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b; m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b; s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (math.copysign(abs(v) ** (1 / 3), v) for v in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s; A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s; B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360
def ok(L, C, H): return all(-1e-7 <= v <= 1.0000001 for v in lin_of(L, C * math.cos(math.radians(H)), C * math.sin(math.radians(H))))
def tohex(L, C, H):  # Studio と同じ：彩度だけ二分探索で落とす
    L = min(1, max(0, L)); C = max(0, C)
    if not ok(L, C, H):
        lo, hi = 0, C
        for _ in range(22):
            m = (lo + hi) / 2
            if ok(L, m, H): lo = m
            else: hi = m
        C = lo
    rgb = lin_of(L, C * math.cos(math.radians(H)), C * math.sin(math.radians(H)))
    return "#%02X%02X%02X" % tuple(round(min(1, max(0, l2s(min(1, max(0, v))))) * 255) for v in rgb)

KEY, PAPER = "#37308E", "#F9F8FA"   # Indigo と、そのときの Soft の地
Lk, Ck, Hk = oklch(KEY)
LEVELS = [.98, .94, .88, .79, .69, .59, .50, .41, .31, .20]
studio = [tohex(L, min(.4, Ck * (.25 + .85 * math.sin(math.pi * L))), Hk) for L in LEVELS]
R = [1.05, 1.10, 1.18, 1.28, 1.45, 1.70, 2.2, 3.0, 4.6, 5.8, 8.0, 13]
def col(L):
    hill = 4 * L * (1 - L) / max(1e-6, 4 * Lk * (1 - Lk))
    return tohex(L, Ck * min(1.0, hill), Hk + 5 * (L - Lk))
plan = []
for r in R:
    lo, hi = 0.0, oklch(PAPER)[0]
    for _ in range(40):
        mid = (lo + hi) / 2
        if ratio(PAPER, col(mid)) > r: lo = mid
        else: hi = mid
    plan.append(col((lo + hi) / 2))
rk = ratio(PAPER, KEY); ki = min(range(12), key=lambda i: abs(math.log(R[i] / rk))); plan[ki] = KEY

INK = "var(--ink,#16232A)"; MUTED = "var(--muted,#53626A)"; ACC = "var(--accent,#075056)"
def t(x, y, s, size=13, w=400, c=INK, a="start"): return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" text-anchor="{a}" style="fill:{c}">{esc(s)}</text>'
def box(x, y, w, h, hot=False):
    c = ACC if hot else "var(--edge,#6F7E84)"; f = f"fill:{c};fill-opacity:.10" if hot else "fill:none"
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" style="{f};stroke:{c};stroke-width:{2 if hot else 1.25}"/>'
def arrow(x1, y, x2): return f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" style="stroke:{MUTED};stroke-width:1.25" marker-end="url(#ah)"/>'
DEFS = f'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:{MUTED}"/></marker></defs>'
def svg(w, h, label, body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(label)}" width="{w}" height="{h}" style="font-family:inherit;width:100%;height:auto">{DEFS}{"".join(body)}</svg>'

nodes = [("種の色", "Primary・Secondary", "（自動で選ぶ）"), ("地と文字", "Pure・Soft・Warm・Cool", "種の色相を少し"), ("10段", "明るさの固定値", "彩度は山形"),
         ("役割", "混ぜる割合で", "Tertiary・Fourth"), ("補正", "足りなければ", "明るさを動かす")]
b = [t(24, 32, "generate() の流れ（左から右へ）", 15, 600)]
for i, (a, s1, s2) in enumerate(nodes):
    x = 24 + i * 152
    b += [box(x, 56, 136, 92, hot=(i in (2, 3))), t(x + 12, 84, a, 14, 700), t(x + 12, 108, s1, 11, 400, MUTED), t(x + 12, 126, s2, 11, 400, MUTED)]
    if i < 4: b.append(arrow(x + 137, 102, x + 151))
b.append(t(24, 180, "色付きの箱（10段・役割）が、クラやんの案といちばん違うところ", 11.5, 400, MUTED))
SVG_FLOW = svg(800, 196, "Color Studio の色の計算の流れ", b)

b = [t(24, 30, f"Indigo {KEY}・地 {PAPER}（Soft）で比べる。下の数字は地との比", 13.5, 600)]
def row(y, cols, w, gap, label, mark=None):
    o = [t(24, y - 10, label, 12.5, 700)]
    for i, c in enumerate(cols):
        x = 24 + i * (w + gap)
        o += [f'<rect x="{x}" y="{y}" width="{w}" height="46" rx="6" style="fill:{c};stroke:{ACC if i == mark else "var(--edge,#6F7E84)"};stroke-width:{2.5 if i == mark else .75}"/>',
              t(x + w / 2, y + 62, f"{ratio(PAPER, c):.2f}", 10.5, 400, MUTED, "middle")]
    return o
b += row(64, studio, 68, 7, "Studio：明るさの固定値で10段（1段目は地と同じ比 1.00）")
b += row(176, plan, 56, 6, "比で決める12段：比を先に決め、元の色をそのまま置く（太枠）", ki)
b.append(t(24, 268, "上は地より少し濃い段（比1.05〜1.3）が1つだけ。下は5つあり、どのパレットでも同じ比の並びになる", 11.5, 400, MUTED))
SVG_SCALE = svg(800, 284, "Studio の10段と、比で決める12段の比べ", b)

def svgblock(s, title): return f"**再現用 SVG（{title}）：**\n\n```html\n{s}\n```"
FIGS = [("FLOW", SVG_FLOW, "VIS-cs-flow"), ("SCALE", SVG_SCALE, "VIS-cs-scale-compare")]
src = open(os.path.join(HERE, "review.src.md"), encoding="utf-8").read()
for k, s, cap in FIGS: src = src.replace("{{SVG_" + k + "}}", svgblock(s, cap))
assert "{{" not in src, re.findall(r"\{\{\w+\}\}", src)
open(os.path.join(OUT, "ai.md"), "w", encoding="utf-8").write(src)
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "..", "..", "scripts"))
from research_html import build as rh_build
doc = rh_build(src, "Color Studio（SGCS v2）の分析｜クラやん", {cap: s for k, s, cap in FIGS})
open(os.path.join(OUT, "human.html"), "w", encoding="utf-8").write(doc)
print(len(src), len(doc)); print("studio", studio, [round(ratio(PAPER, c), 2) for c in studio]); print("plan", ki + 1, [round(ratio(PAPER, c), 2) for c in plan])
