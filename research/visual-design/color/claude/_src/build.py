# -*- coding: utf-8 -*-
"""色の調査のまとめを作る。python3 research/visual-design/color/claude/_src/build.py（要 markdown）
入力：_src/ai.src.md・この中の SOURCES。出力：../ai.md・../human.html"""
import os, re, sys, html, colorsys
sys.dont_write_bytecode = True
import markdown

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
CSS = os.path.join(HERE, "..", "..", "..", "..", "information-design", "claude", "ja-a11y", "_src", "page.css")
esc = html.escape

SOURCES = [
    ("SN1", "スイス国立図書館「The International style 1950-1970」", "https://www.nb.admin.ch/snl/en/home/publications-research/dossiers/swiss-poster/international-style.html", "一次（公的機関）"),
    ("SN2", "スイス国立図書館「The international style 1950-1970」（Hofmann）", "https://www.nb.admin.ch/en/the-international-style-1950-1970", "一次（公的機関）"),
    ("SD1", "Big Human「Guide to Swiss design style」", "https://bighuman.com/blog/guide-to-swiss-design-style", "二次"),
    ("SW1", "スキル swiss-design（あずまの claude.ai スキル。P9 抑制色・P12 プログラム）", "https://claude.ai/customize/skills", "あずまの基準"),
    ("SL1", "Haus Konstruktiv「Richard Paul Lohse」", "https://www.hauskonstruktiv.ch/en/artists/richard-paul-lohse", "一次（美術館）"),
    ("SL2", "Centre Pompidou「Sechs horizontale Bänder…」（Lohse）", "https://www.centrepompidou.fr/en/ressources/oeuvre/cqGpj5R", "一次（美術館）"),
    ("SL3", "blue News「Ticino art museum shows Richard Paul Lohse」", "https://www.bluewin.ch/en/people/ticino-art-museum-shows-richard-paul-lohses-geometric-art-li.2857070", "二次（報道）"),
    ("SG1", "Rune Madsen「Karl Gerstner - The Forms of Color」（書評）", "https://runemadsen.com/blog/karl-gerstner-the-forms-of-color", "二次（原典は MIT Press 1986、未読）"),
    ("AL1", "The Marginalian「Interaction of Color（Albers）」", "https://www.themarginalian.org/2013/08/16/interaction-of-color-josef-albers-50th-anniversary/", "二次（原典の引用あり）"),
    ("IT1", "Getty Research Institute「Bauhaus：Form and Color（Itten）」", "https://www.getty.edu/research/exhibitions_events/exhibitions/bauhaus/new_artist/form_color/color/", "一次（研究機関）"),
    ("IT2", "MIT CSAIL「Contrast of proportion（Goethe の明るさの比）」", "https://people.csail.mit.edu/fredo/ArtAndScienceOfDepiction/ScottColorTalk/page31.html", "二次（講義資料）"),
    ("IT3", "Wikipedia「Johannes Itten」", "https://www.wikipedia.com/wiki/Johannes_Itten", "二次"),
    ("IT4", "NPTEL「Order in brilliance（黄：紫＝1：3）」", "https://archive.nptel.ac.in/content/storage2/courses/107103002/module10/lec3_slide3.htm", "二次（講義資料）"),
    ("IT5", "Itten の7つの対比の講義スライド（面積比を崩すと表現が強くなる）", "https://de.slideshare.net/rachelchayes/johannes-itten-37964981", "二次"),
    ("US1", "USWDS「Design tokens：Color」", "https://designsystem.digital.gov/design-tokens/color/overview/", "一次"),
    ("M3a", "Android Developers「Color（Material 3・HCT）」", "https://developer.android.com/design/ui/mobile/guides/styles/color", "一次"),
    ("M3b", "Dubai Design System「Colors」（Material 3 のトーン差の説明を引用）", "https://designsystem.dubai.ae/foundations/colors", "二次（Material の要約）"),
    ("RX1", "Radix Colors「Understanding the scale」", "https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale", "一次"),
    ("RX2", "radix_colors（pub.dev。Radix の説明の転載：9番は白い文字の前提）", "https://pub.dev/documentation/radix_colors/1.0.3/radix_colors/radix_colors-library.html", "二次（転載）"),
    ("LE1", "Adobe「Leonardo」（GitHub）", "https://github.com/adobe/leonardo", "一次"),
    ("ST1", "Matt Ström-Awn「How to generate color palettes for design systems」（2024）", "https://mattstromawn.com/writing/generating-color-palettes/", "一次（著者本人）"),
    ("SP1", "Stripe「Designing accessible color systems」", "https://stripe.com/en-ch/blog/accessible-color-systems", "一次"),
    ("OK1", "Evil Martians「OKLCH in CSS: why we moved from RGB and HSL」", "https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl", "一次（著者本人）"),
    ("OK2", "UX Collective「Stop using OKLCH lightness for your color scale」", "https://uxdesign.cc/stop-using-oklch-lightness-for-your-color-scale-02025deca49d", "二次"),
    ("MD1", "Material Design（M2）「Dark theme」", "https://m2.material.io/design/color/dark-theme", "一次"),
    ("MD2", "Google Codelabs「Design a dark theme with Material and Figma」", "https://codelabs.developers.google.com/codelabs/design-material-darktheme/index.html", "一次"),
    ("MD3", "Google Design「Into the Dark」", "https://goo.gle/35ufDGq", "一次"),
    ("AP1", "W3C Silver「APCA model」（Myndex）", "https://www.w3.org/WAI/GL/task-forces/silver/wiki/Visual_Contrast_of_Text_Subgroup/APCA_model", "一次（作者本人）"),
    ("AP2", "Myndex「Flip for color」（gist）", "https://gist.github.com/Myndex/e1025706436736166561d339fd667493", "一次（作者本人）"),
    ("AP3", "Myndex「SAPC-APCA Discussion #111」（ダークの最大コントラスト・紙の読書体験）", "https://www.github.com/Myndex/SAPC-APCA/discussions/111", "一次（作者本人、実験中の案）"),
    ("AP4", "Myndex「apca-introduction」", "https://github.com/myndex/apca-introduction", "一次（作者本人）"),
    ("CC1", "WebKit「How to have the browser pick a contrasting color in CSS」", "https://webkit.org/blog/16929/contrast-colo=", "一次（ブラウザの開発元）"),
    ("PO1", "PubMed 28166901「Effects of ambient illumination, contrast polarity, and letter size…」", "https://pubmed.ncbi.nlm.nih.gov/28166901/", "一次（論文）"),
    ("PO2", "NASA NTRS「Scharff & Ahumada」", "https://ntrs.nasa.gov/citations/20060020677", "一次（論文）"),
    ("HA1", "Level Access「Accessibility for people with astigmatism」", "https://www.levelaccess.com/blog/accessibility-for-people-with-astigmatism/", "二次"),
    ("PB1", "UX Movement「Why you should never use pure black」", "https://uxmovement.com/content/why-you-should-never-use-pure-black-for-text-or-backgrounds/comment-page-1/", "二次"),
    ("OW1", "ColorFYI「Off-white colors guide」", "https://colorfyi.com/ar/blog/off-white-colors-guide", "二次"),
    ("RU1", "Homes & Gardens「The 60-30-10 rule」", "https://www.homesandgardens.com/uk/advice/60-30-10-rule", "二次（室内装飾の経験則）"),
    ("DU1", "Speckyboy「Duo-toned color schemes in web design」", "https://speckyboy.com/duo-toned-color-schemes-web-design/", "二次"),
    ("DU2", "SitePoint「Duotones and gradient maps」", "https://www.sitepoint.com/fit-great-design-work-within-print-budget-constraints-using-duotones-and-gradient-maps", "二次"),
    ("AH1", "Apple HIG「Color」（2025-12-16 更新）", "https://developer.apple.com/design/human-interface-guidelines/color", "一次"),
]

INK = "var(--ink,#16232A)"; MUTED = "var(--muted,#53626A)"; EDGE = "var(--edge,#6F7E84)"; ACC = "var(--accent,#075056)"
def t(x, y, s, size=13, w=400, col=INK, anchor="start"):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" text-anchor="{anchor}" style="fill:{col}">{esc(s)}</text>'
def rect(x, y, w, h, hot=False, dash=False, rx=10):
    c = ACC if hot else EDGE
    f = f"fill:{c};fill-opacity:.10" if hot else "fill:none"
    d = ";stroke-dasharray:5 4" if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" style="{f};stroke:{c};stroke-width:{2 if hot else 1.25}{d}"/>'
def line(x1, y1, x2, y2):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" style="stroke:{MUTED};stroke-width:1.25" marker-end="url(#ah)"/>'
DEFS = f'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:{MUTED}"/></marker></defs>'
def svg(w, h, label, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(label)}" width="{w}" height="{h}" style="font-family:inherit;width:100%;height:auto">{DEFS}{"".join(body)}</svg>'

# ladder
rows = [("L1", "世界観", "色は少なく、役割で使う・色は周りで変わる", "スイス・Albers・Apple"), ("L2", "原則", "7つの対比・面積は明るさの逆数・色だけに頼らない", "Itten・Apple"),
        ("L3", "モデル", "明るさの段・段ごとの役割・知覚の色空間", "USWDS・Material・Radix・OKLCH"), ("L4", "規則", "段の差で比を保証・目標の比から逆算・白か黒か", "USWDS・Leonardo・Ström・APCA"),
        ("L5", "具体値", "#121212・Y＜0.36 で白・黄9 紫3・Lc60≒4.5:1", "Material・APCA・Goethe")]
b = [t(24, 32, "色の考え方を抽象度の段で並べる", 15, 600)]
for i, (lv, nm, d, src) in enumerate(rows):
    y = 52 + i * 62
    b += [rect(24, y, 96, 50, hot=(i in (2, 3))), t(72, y + 22, lv, 13, 600, INK, "middle"), t(72, y + 40, nm, 11, 400, MUTED, "middle"),
          rect(132, y, 640, 50), t(148, y + 22, d, 13, 600), t(148, y + 40, src, 11, 400, MUTED)]
b.append(t(24, 372, "色付きの段（L3・L4）が、あずまの原理を数式にするときの中心になる", 11.5, 400, MUTED))
SVG_LADDER = svg(800, 388, "色の考え方の抽象度の段", b)

# scale
def hls_hex(h, l, s):
    r, g, bb = colorsys.hls_to_rgb(h, l, s); return "#%02X%02X%02X" % tuple(round(v * 255) for v in (r, g, bb))
base_h = colorsys.rgb_to_hls(7 / 255, 80 / 255, 86 / 255)[0]
Ls = [0.98, 0.95, 0.91, 0.87, 0.82, 0.75, 0.66, 0.56, 0.33, 0.28, 0.24, 0.14]
Ss = [0.30, 0.35, 0.40, 0.42, 0.45, 0.45, 0.45, 0.45, 0.85, 0.85, 0.75, 0.6]
roles = ["背景", "控えめな背景", "部品の地", "重ねた地", "押した地", "細い枠", "枠", "強い枠", "塗り", "重ねた塗り", "弱い文字", "強い文字"]
b = [t(24, 32, "1色を12段にして、段ごとに用途を決める（Radix の考え方。色は Deep Sea Green の色相で試作）", 13.5, 600)]
for i in range(12):
    x = 24 + i * 62; c = hls_hex(base_h, Ls[i], Ss[i])
    b += [f'<rect x="{x}" y="52" width="56" height="64" rx="8" style="fill:{c};stroke:var(--edge,#6F7E84);stroke-width:.75"/>', t(x + 28, 138, str(i + 1), 12, 600, INK, "middle")]
    b.append(f'<text x="{x+28}" y="156" font-size="10.5" text-anchor="middle" style="fill:{MUTED}">{esc(roles[i])}</text>')
for (a, z, lab) in [(0, 1, "背景"), (2, 4, "部品の地"), (5, 7, "枠"), (8, 9, "塗り"), (10, 11, "文字")]:
    x1, x2 = 24 + a * 62, 24 + z * 62 + 56
    b += [f'<line x1="{x1}" y1="176" x2="{x2}" y2="176" style="stroke:{ACC};stroke-width:2"/>', t((x1 + x2) / 2, 196, lab, 12, 600, ACC, "middle")]
b.append(t(24, 226, "9番は白い文字が乗る前提。11・12番は同じ色の2番の上で強いコントラストになるよう作られている（RX1・RX2）", 11.5, 400, MUTED))
SVG_SCALE = svg(800, 242, "1色を12段にして段ごとに用途を決める図", b)

# magic numbers
b = [t(24, 32, "段の差でコントラストが決まる（USWDS のグレード、Material のトーンも同じ考え方）", 13.5, 600)]
x0, x1 = 60, 740
def gx(g): return x0 + (x1 - x0) * g / 100
for g in range(0, 100, 10):
    v = round(255 * (1 - (g + 5) / 100) ** 1.15); c = "#%02X%02X%02X" % (v, v, v)
    b.append(f'<rect x="{gx(g):.1f}" y="56" width="{(x1-x0)/10:.1f}" height="30" style="fill:{c}"/>')
b.append(f'<rect x="{x0}" y="56" width="{x1-x0}" height="30" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1"/>')
for g in range(0, 101, 10): b.append(t(gx(g), 104, str(g), 11, 400, MUTED, "middle"))
b += [t(x0, 120, "白＝0", 11, 600, INK, "middle"), t(x1, 120, "黒＝100", 11, 600, INK, "middle")]
for i, (d, r, y) in enumerate([(40, "3:1（大きい文字・部品）", 150), (50, "4.5:1（本文）", 186), (70, "7:1（強い強調）", 222)]):
    a, z = 10, 10 + d
    b += [f'<line x1="{gx(a)}" y1="{y}" x2="{gx(z)}" y2="{y}" style="stroke:{ACC};stroke-width:2.5"/>', f'<circle cx="{gx(a)}" cy="{y}" r="4" style="fill:{ACC}"/>', f'<circle cx="{gx(z)}" cy="{y}" r="4" style="fill:{ACC}"/>',
          t(gx(z) + 12, y + 4, f"差 {d} 以上 → {r}", 12, 600)]
b.append(t(24, 256, "グレード50の色は、白にも黒にも 4.5:1 になる（US1）", 11.5, 400, MUTED))
SVG_MAGIC = svg(800, 272, "段の差とコントラスト比の関係", b)

# flip flow
b = [t(24, 32, "色地に乗せる文字を決める（調査で分かった範囲）", 15, 600)]
nodes = [(24, 56, 150, "背景の色", "パレットの色・段"), (196, 56, 150, "輝度 Y を出す", "相対輝度"), (368, 56, 190, "Y＜0.36 なら白", "それ以外は黒（AP2）"), (580, 56, 196, "比と APCA を確かめる", "4.5:1・Lc 60 など")]
for x, y, w, a, s in nodes:
    b += [rect(x, y, w, 62, hot=(a.startswith("Y"))), t(x + 12, y + 26, a, 13, 600), t(x + 12, y + 46, s, 11, 400, MUTED)]
for i in range(3):
    x, y, w = nodes[i][0], nodes[i][1], nodes[i][2]; b.append(line(x + w, y + 31, nodes[i + 1][0] - 2, y + 31))
b += [rect(368, 150, 190, 62, dash=True), t(380, 176, "その白（黒）の値は？", 13, 600), t(380, 196, "#FFF か、色を混ぜた白か（未決）", 11, 400, MUTED),
      rect(580, 150, 196, 62, dash=True), t(592, 176, "足りないときは", 13, 600), t(592, 196, "地の段を動かす（未決）", 11, 400, MUTED),
      line(463, 118, 463, 148), line(678, 118, 678, 148)]
b.append(t(24, 240, "点線＝どの資料にも決め方が無く、あずまの原理で決める所", 11.5, 400, MUTED))
SVG_FLIP = svg(800, 256, "色地に乗せる文字の白黒の決め方の流れ", b)

# extension
pairs = [("黄", "#F5C400", 9, "紫", "#6B2E8E", 3), ("橙", "#F07A12", 8, "青", "#1F5FBF", 4), ("赤", "#D62828", 6, "緑", "#2E8B3A", 6)]
b = [t(24, 32, "補色の調和する面積（明るさの逆数）", 15, 600)]
for i, (a, ca, va, z, cz, vz) in enumerate(pairs):
    y = 56 + i * 62; tot = 1 / va + 1 / vz; W = 560
    wa = W * (1 / va) / tot; wz = W - wa
    b += [t(24, y + 26, f"{a}：{z}", 13, 600), t(24, y + 44, f"明るさ {va}：{vz}", 11, 400, MUTED),
          f'<rect x="150" y="{y}" width="{wa:.1f}" height="44" style="fill:{ca}"/>', f'<rect x="{150+wa:.1f}" y="{y}" width="{wz:.1f}" height="44" style="fill:{cz}"/>',
          t(730, y + 28, "面積 " + {9: "1：3", 8: "1：2", 6: "1：1"}[va], 12, 600)]
b.append(t(24, 256, "Goethe の明るさの比から Itten が出した比（IT2・IT4）。比をわざと崩すと表現が強くなる（IT5）", 11.5, 400, MUTED))
SVG_EXT = svg(800, 272, "補色の調和する面積の比", b)

def mdtable(head, rows):
    o = "| " + " | ".join(head) + " |\n|" + "---|" * len(head) + "\n"
    for r in rows: o += "| " + " | ".join(str(c).replace("|", "｜") for c in r) + " |\n"
    return o
T_SRC = mdtable(["ID", "資料", "種類"], [(i, f"[{n}]({u})", k) for i, n, u, k in SOURCES])

def svgblock(s, title): return f"**再現用 SVG（{title}）：**\n\n```html\n{s}\n```"
FIGS = [("LADDER", SVG_LADDER, "VIS-color-ladder"), ("SCALE", SVG_SCALE, "VIS-color-scale12"), ("MAGIC", SVG_MAGIC, "VIS-color-magic-number"), ("FLIP", SVG_FLIP, "VIS-color-text-on-color"), ("EXT", SVG_EXT, "VIS-color-extension")]
src = open(os.path.join(HERE, "ai.src.md"), encoding="utf-8").read()
for k, s, cap in FIGS: src = src.replace("{{SVG_" + k + "}}", svgblock(s, cap))
src = src.replace("{{T_SOURCES}}", T_SRC)
assert "{{" not in src, re.findall(r"\{\{\w+\}\}", src)
open(os.path.join(OUT, "ai.md"), "w", encoding="utf-8").write(src)

body = re.sub(r'^---\n.*?\n---\n', '', src, flags=re.S)
figs = {}
for k, s, cap in FIGS:
    body = body.replace(svgblock(s, cap), f"@@FIG_{k}@@"); figs[k] = f'<figure class="vis">{s}<figcaption>{cap}</figcaption></figure>'
def det(m):
    lab = {"mermaid": "AI 用：Mermaid", "json": "AI 用：構造化データ（JSON）"}.get(m.group(1), m.group(1))
    return f'\n<details><summary>{lab}</summary><pre><code>{esc(m.group(2))}</code></pre></details>\n'
body = re.sub(r'```(mermaid|json)\n(.*?)\n```', det, body, flags=re.S)
out = markdown.markdown(body, extensions=['tables', 'sane_lists'])
for k, f in figs.items(): out = out.replace(f"<p>@@FIG_{k}@@</p>", f).replace(f"@@FIG_{k}@@", f)
out = re.sub(r'<table>', '<div class="tw" tabindex="0" role="region" aria-label="表（横にスクロールできます）"><table>', out).replace('</table>', '</table></div>')
out = re.sub(r'(?<![="\'>/])(https?://[^\s<）"]+)', lambda m: f'<a href="{m.group(1)}">{m.group(1)}</a>', out)
css = open(CSS, encoding="utf-8").read()
doc = f'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>色とパレットの原理：調査のまとめ｜クラやん</title><style>{css}</style></head><body><main id="main">{out}</main></body></html>'
open(os.path.join(OUT, "human.html"), "w", encoding="utf-8").write(doc)
print(len(src), len(doc))
