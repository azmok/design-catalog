# -*- coding: utf-8 -*-
"""ja-a11y の成果物を作る。
使い方：python3 research/information-design/claude/ja-a11y/_src/build.py（要 markdown）
入力（手で直す）：_src/data.py・_src/ai.src.md・_src/components.src.html・_src/page.css・../tokens.json・../base.css
出力（直さない）：../ai.md・../human.html・../components.html・../spec.json・../tokens.css・../tailwind-theme.css"""
import json, re, sys, html, os
sys.dont_write_bytecode = True
import markdown
sys.path.insert(0, os.path.dirname(__file__))
from data import SOURCES, RULES, COPY, TERMS, APPLE_JA, DECISIONS, COMPONENTS
from contrast import table as contrast_table, ratio
from palettes import PALETTES, DEFAULT_PALETTE, ROLES, ROLE_JA, compute, status, TH

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
tok = json.load(open(os.path.join(OUT, "tokens.json"), encoding="utf-8"))
esc = html.escape

# ---------------- tokens.css ----------------
MODES = ["light", "dark", "light-more", "dark-more"]
PRE = {}
for _p in PALETTES:
    _r = compute(_p); _st = status(tok["color"], _r["modes"])
    cols = {}
    for m in MODES:
        d = dict(_r["modes"][m]); d.update(_st[m])
        for i, w in enumerate(_r["whites"]): d[f"white-{i}"] = w["hex"]
        for i, b in enumerate(_r["blacks"]): d[f"black-{i}"] = b["hex"]
        cols[m] = d
    PRE[_p["id"]] = {"p": _p, "r": _r, "cols": cols}
COLOR_KEYS = list(PRE[DEFAULT_PALETTE]["cols"]["light"].keys())

def color_block(mode, pid=DEFAULT_PALETTE):
    c = PRE[pid]["cols"][mode]
    return "\n".join(f"  --ja-{k}: {c[k]};" for k in COLOR_KEYS)

def mode_blocks(pid, R):
    """R＝このパレットの :root セレクタ（既定は :root、ほかは :root[data-palette="id"]）"""
    cb = lambda m: color_block(m, pid)
    return f"""{R} {{
{cb('light')}
}}
@media (prefers-color-scheme: dark) {{
  {R}:not([data-theme="light"]) {{
{cb('dark')}
  }}
}}
{R}[data-theme="dark"] {{
{cb('dark')}
}}
@media (prefers-contrast: more) {{
  {R}:not([data-contrast="normal"]) {{
{cb('light-more')}
  }}
  {R}:not([data-contrast="normal"])[data-theme="dark"] {{
{cb('dark-more')}
  }}
}}
@media (prefers-contrast: more) and (prefers-color-scheme: dark) {{
  {R}:not([data-contrast="normal"]):not([data-theme="light"]) {{
{cb('dark-more')}
  }}
}}
{R}[data-contrast="more"] {{
{cb('light-more')}
}}
{R}[data-contrast="more"][data-theme="dark"] {{
{cb('dark-more')}
}}
@media (prefers-color-scheme: dark) {{
  {R}[data-contrast="more"]:not([data-theme="light"]) {{
{cb('dark-more')}
  }}
}}
"""
def nonc():
    f, z = tok["font"], tok["size"]
    L = [f"  --ja-font-sans: {f['family-sans']};", f"  --ja-font-display: {f['family-display']};", f"  --ja-font-mono: {f['family-mono']};"]
    for k, v in tok["palette"].items():
        if not k.startswith("$"): L.append(f"  --ja-palette-{k}: {v};")
    for k, v in f.items():
        if k.startswith("family"): continue
        if isinstance(v, dict):
            L.append(f"  --ja-{k.replace('size-', 'text-')}: {v['value']};")
            if "line" in v: L.append(f"  --ja-{k.replace('size-', 'leading-')}: {v['line']};")
        else:
            L.append(f"  --ja-{k}: {v};")
    for k, v in z.items():
        if isinstance(v, dict):
            L.append(f"  --ja-{k}: {v['value']};")
        else:
            L.append(f"  --ja-{k}: {v};")
    for k, v in tok["space"].items():
        L.append(f"  --ja-space-{k}: {v};")
    m = tok["motion"]
    L += [f"  --ja-duration-fast: {m['duration-fast']};", f"  --ja-duration-base: {m['duration-base']};", f"  --ja-easing-out: {m['easing-out']};"]
    return "\n".join(L)

tokens_css = f"""/* ja-a11y tokens.css — tokens.json と _src/palettes.py から自動生成。手で直さない。
   色のプリセット：<html data-palette="id">（既定は {DEFAULT_PALETTE}）。色の数（2・3・4）は data-chroma で、使う役割を決めるだけ。
   モード：OS の設定（prefers-color-scheme / prefers-contrast）に従う。上書き：data-theme="light|dark"、data-contrast="more|normal"。 */
:root {{
{nonc()}
}}
""" + mode_blocks(DEFAULT_PALETTE, ":root") + "".join(f"\n/* ---- {PRE[pid]['p']['name']} ---- */\n" + mode_blocks(pid, f':root[data-palette="{pid}"]') for pid in PRE if pid != DEFAULT_PALETTE)
open(os.path.join(OUT, "tokens.css"), "w", encoding="utf-8").write(tokens_css)

# ---------------- tailwind-theme.css ----------------
tw = """/* ja-a11y tailwind-theme.css — Tailwind CSS v4 用。tokens.json から自動生成。
   文字は5段階（text-note / body / lead / heading / display）。縦の寸法は spacing-b（14px）の倍数で組む。
   使い方（Next.js の app/globals.css）：
     @import "./ja-a11y/tokens.css";
     @import "./ja-a11y/base.css";
     @import "tailwindcss";
     （この下にこのファイルの中身）
   shadcn/ui の変数（--background など）も ja のトークンにつなぐ。 */

:root {
  --background: var(--ja-bg);
  --foreground: var(--ja-ink);
  --card: var(--ja-bg);
  --card-foreground: var(--ja-ink);
  --popover: var(--ja-bg);
  --popover-foreground: var(--ja-ink);
  --primary: var(--ja-primary);
  --primary-foreground: var(--ja-on-primary);
  --secondary: var(--ja-surface);
  --secondary-foreground: var(--ja-ink);
  --muted: var(--ja-surface);
  --muted-foreground: var(--ja-ink-muted);
  --accent: var(--ja-surface);
  --accent-foreground: var(--ja-ink);
  --destructive: var(--ja-danger);
  --destructive-foreground: var(--ja-on-danger);
  --border: var(--ja-border-subtle);
  --input: var(--ja-border-control);
  --ring: var(--ja-focus);
  --radius: var(--ja-radius-inner);
}

@theme inline {
"""
for k in COLOR_KEYS:
    tw += f"  --color-ja-{k}: var(--ja-{k});\n"
tw += """  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --font-sans: var(--ja-font-sans);
  --font-mono: var(--ja-font-mono);
  --font-display: var(--ja-font-display);
  --text-note: 0.8125rem;   --text-note--line-height: 1.3125rem;
  --text-body: 1rem;        --text-body--line-height: 1.75rem;   --text-body--letter-spacing: 0.01em;
  --text-lead: 1.25rem;     --text-lead--line-height: 1.75rem;
  --text-heading: 1.875rem; --text-heading--line-height: 2.625rem; --text-heading--letter-spacing: -0.01em;
  --text-display: clamp(2.5rem, 6.6vw, 5.25rem); --text-display--line-height: 1.08; --text-display--letter-spacing: -0.02em;
  --radius-inner: 12px;
  --radius-card: 20px;
  --spacing-b: 0.875rem;
  --spacing-B: 1.75rem;
  --spacing-control: 2.625rem;
  --spacing-target-min: 1.5rem;
  --spacing-target-touch: 2.75rem;
  --container-prose: 35em;
  --container-page: 744px;
}

@keyframes toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
"""
open(os.path.join(OUT, "tailwind-theme.css"), "w", encoding="utf-8").write(tw)

base_css = open(os.path.join(OUT, "base.css"), encoding="utf-8").read()

# ---------------- SVG ----------------
INK = "var(--ink,#1d1d1f)"; MUTED = "var(--muted,#6e6e73)"; EDGE = "var(--edge,#c7c7cc)"; ACC = "var(--accent,#0a66d8)"; DANGER = "var(--danger,#c4161c)"
def t(x, y, s, size=13, w=400, col=INK, anchor="start"):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" text-anchor="{anchor}" style="fill:{col}">{esc(s)}</text>'
def rect(x, y, w, h, hot=False, col=None, rx=8, dash=False):
    c = col or (ACC if hot else EDGE)
    fill = f"fill:{c};fill-opacity:.10" if hot else "fill:none"
    d = ";stroke-dasharray:4 3" if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" style="{fill};stroke:{c};stroke-width:{2 if hot else 1.25}{d}"/>'
def line(x1, y1, x2, y2, col=MUTED, arrow=True, dash=False):
    d = ";stroke-dasharray:4 3" if dash else ""
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" style="stroke:{col};stroke-width:1.25{d}" {"marker-end=\"url(#ah)\"" if arrow else ""}/>'
DEFS = f'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:{MUTED}"/></marker></defs>'
def svg(w, h, label, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(label)}" width="{w}" height="{h}" style="font-family:inherit;width:100%;height:auto">{DEFS}{"".join(body)}</svg>'

# map
b = [t(24, 32, "元資料 → 規則の群れ → 実装の部品", 15, 600)]
cols = [(24, "元資料"), (290, "規則の群れ"), (556, "実装")]
for x, h in cols: b.append(t(x, 62, h, 11.5, 600, MUTED))
srcs = [("Apple", "HIG 3ページ・Style Guide・日本語版の実例"), ("日本の公的資料", "公用文作成の考え方・JLReq・デジタル庁"), ("W3C", "WCAG 2.2（2.5.8 ほか）"), ("あずまの基準", "スイスデザイン・報告書 HTML")]
for i, (a, c) in enumerate(srcs):
    y = 76 + i * 72; b += [rect(24, y, 230, 64), t(36, y + 26, a, 13, 600), t(36, y + 46, c, 11, 400, MUTED)]
from collections import Counter
cnt = Counter(f for _, f, *_ in RULES)
fams = [("JW", "日本語の UI 文", cnt["writing"]), ("IN", "誰も置いていかない言葉", cnt["inclusion"]), ("JT", "文字組み（スイス）", cnt["typography"]), ("AX", "アクセシビリティ", cnt["a11y"]), ("IR", "情報と見た目（報告書）", cnt["report"])]
for i, (k, n, c) in enumerate(fams):
    y = 76 + i * 56; b += [rect(290, y, 230, 46, hot=True), t(302, y + 20, f"{k}｜{n}", 13, 600), t(302, y + 37, f"{c} 個の規則", 11, 400, MUTED)]
outs = [("tokens.json / .css", "色・文字・大きさ・動き"), ("base.css", "文字組みとフォーカスの土台"), ("部品の仕様 10", "React ＋ Tailwind ＋ shadcn"), ("components.html", "触れる見本")]
for i, (a, c) in enumerate(outs):
    y = 76 + i * 64; b += [rect(556, y, 200, 50), t(568, y + 22, a, 13, 600), t(568, y + 40, c, 11, 400, MUTED)]
for i, j in [(0, 0), (0, 1), (0, 3), (1, 0), (1, 2), (1, 3), (2, 2), (2, 3), (3, 2), (3, 4)]:
    b.append(line(254, 108 + i * 72, 288, 99 + j * 56))
for j, ks in enumerate([[2, 3], [1], [0, 1, 2], [0, 1, 2]]):
    pass
links = [(0, 2), (1, 2), (2, 0), (2, 1), (3, 0), (3, 1), (3, 2), (4, 0), (4, 2), (4, 3)]
for j, k in links: b.append(line(520, 99 + j * 56, 554, 101 + k * 64))
b.append(t(24, 372, "線＝その元資料・規則が、どの部品の根拠になっているか。spec.json は4つの群れをすべて持つ", 11.5, 400, MUTED))
SVG_MAP = svg(780, 390, "元資料から規則の群れ、実装の部品へのつながり", b)

# layers
b = [t(24, 32, "重ね方：下の層が「なぜ」と下限、上の層が見た目を上書きする", 15, 600)]
lay = [("3", "情報と見た目：報告書 HTML", "1列（744px）・番号つきの見出し・区切り線・カードは意味のある所だけ・色の役割", True),
       ("2", "文字組み：スイスデザイン", "5段階（13/16/20/30/題）・行送り14pxの倍数・左揃え・1系統の書体・Primary Base の色", True),
       ("1", "土台：Norman × Apple の考え", "伝わる言葉（JW・IN）・アクセシビリティの下限（AX）・日本語の組版の要件（JLReq・公用文）", False)]
for i, (n, h, d, hot) in enumerate(lay):
    y = 56 + i * 78; b += [rect(24, y, 600, 62, hot=hot), t(40, y + 26, f"{n}  {h}", 13.5, 600), t(40, y + 47, d, 11.5, 400, MUTED)]
b += [rect(640, 56, 136, 218, col=DANGER), t(652, 82, "破らない下限", 12.5, 600), t(652, 106, "コントラスト", 11.5, 400, MUTED), t(652, 126, "4.5:1・3:1", 11.5, 400, MUTED), t(652, 154, "押せる範囲", 11.5, 400, MUTED), t(652, 174, "24px・指は44px", 11.5, 400, MUTED), t(652, 202, "フォーカス・拡大", 11.5, 400, MUTED), t(652, 222, "200%・320px", 11.5, 400, MUTED), t(652, 250, "どの層も守る", 11.5, 600, DANGER)]
b.append(t(24, 302, "ぶつかったら：上の層の見た目を使い、下限は両方満たす形にする（例：ボタンは見た目42px＋押せる範囲44px）", 11.5, 400, MUTED))
SVG_LAYERS = svg(800, 318, "重ね方の図：土台の Norman と Apple、その上にスイスデザインの文字組み、その上に報告書の情報と見た目", b)

# palette
b = [t(24, 32, "色：パレット「Primary Base」と役割", 15, 600)]
pal = [("Mirage", "#16232A", "文字（ライト）／地（ダーク）"), ("Wild Sand", "#E4EEF0", "面（ライト）／文字（ダーク）"), ("Deep Sea Green", "#075056", "主：リンク・主ボタン・フォーカス"), ("Blaze Orange", "#FF5B04", "印：1画面に1か所だけ")]
for i, (n, h, r) in enumerate(pal):
    x = 24 + i * 190
    b += [f'<rect x="{x}" y="52" width="176" height="84" rx="12" style="fill:{h};stroke:var(--edge,#c7c7cc);stroke-width:1"/>', t(x, 160, n, 12.5, 600), t(x, 178, h, 11.5, 400, MUTED), t(x, 196, r, 11, 400, MUTED)]
st = [("完了", "#2F7D3A"), ("注意", "#8A5A00"), ("失敗・削除", "#B3261E")]
b.append(t(24, 232, "状態の色（文字と形と組で使う）", 12, 600))
for i, (n, h) in enumerate(st):
    x = 24 + i * 150
    b += [f'<rect x="{x}" y="244" width="20" height="20" rx="6" style="fill:{h}"/>', t(x + 28, 259, f"{n} {h}", 11.5, 400, INK)]
b.append(t(24, 296, "橙は白地で3.1:1。文字・面の上・フォーカスには使わず、地の上の小さな印にだけ使う", 11.5, 400, MUTED))
SVG_PALETTE = svg(800, 312, "色のパレット Primary Base の4色と、状態の色", b)

# message anatomy
b = [t(24, 32, "エラーの文は「何が起きたか」→「どうすればよいか」", 15, 600)]
steps = [("1", "何が起きたか", "保存できませんでした。", True), ("2", "理由（必要なときだけ）", "通信が切れています。", False), ("3", "どうすればよいか", "接続を確かめて、もう一度お試しください。", True), ("4", "次の一手", "［もう一度試す］", False)]
x = 24
widths = [160, 160, 240, 140]
for (n, h, ex, hot), w in zip(steps, widths):
    b += [rect(x, 56, w, 92, hot=hot, dash=(n == "2")), t(x + 12, 80, f"{n}  {h}", 12.5, 600), t(x + 12, 108, ex, 12, 400, INK)]
    if n == "2": b.append(t(x + 12, 132, "行動が変わるなら書く", 11, 400, MUTED))
    if n == "4": b.append(t(x + 12, 132, "ボタンは動詞", 11, 400, MUTED))
    if n == "1": b.append(t(x + 12, 132, "主語なし・過去形", 11, 400, MUTED))
    if n == "3": b.append(t(x + 12, 132, "「〜してください」で頼む", 11, 400, MUTED))
    x += w + 14
b += [t(24, 182, "入れないもの：", 12, 600), t(112, 182, "「エラーが発生しました」だけ・責める語（不正・無効）・冗談・何度も謝る", 12, 400, MUTED)]
SVG_MESSAGE = svg(800, 200, "エラーの文の組み立て：何が起きたか、理由、どうすればよいか、次の一手", b)

# field wiring
b = [t(24, 32, "入力欄：見える部品と、読み上げのためのつながり", 15, 600)]
b += [t(40, 74, "郵便番号", 14, 600), f'<rect x="108" y="60" width="38" height="20" rx="4" style="fill:none;stroke:{INK};stroke-width:1"/>', t(127, 75, "必須", 11, 600, INK, "middle")]
b += [t(40, 98, "ハイフンはあってもなくても大丈夫です", 12, 400, MUTED)]
b += [f'<rect x="40" y="108" width="300" height="48" rx="8" style="fill:none;stroke:{DANGER};stroke-width:2"/>', t(54, 138, "150-000", 15, 400, INK)]
b += [f'<path d="M48 172 l8 -14 l8 14 z" style="fill:none;stroke:{DANGER};stroke-width:1.5"/>', t(56, 169.5, "!", 9, 700, DANGER, "middle"), t(72, 172, "7桁の数字で入力してください（例：1500001）", 12.5, 600, INK)]
ann = [(68, "label for=\"postal\"", "AX-07"), (100, "p id=\"postal-hint\"", "補足"), (132, "input id=\"postal\" aria-invalid=\"true\"", "AX-09"), (170, "p id=\"postal-error\"", "文字＋形（AX-03）")]
for y, code, note in ann:
    b += [line(350, y - 4, 420, y - 4, arrow=False, dash=True), t(428, y - 2, code, 11.5, 600, ACC), t(428, y + 14, note, 10.5, 400, MUTED)]
b += [rect(24, 206, 752, 64, rx=10), t(40, 230, "aria-describedby=\"postal-error postal-hint\"", 12.5, 600, ACC),
      t(40, 254, "読み上げの順：「郵便番号、必須、編集中、無効なデータ、7桁の数字で入力してください、ハイフンはあってもなくても…」", 11.5, 400, MUTED)]
b += [t(24, 296, "見た目の順（ラベル → 補足 → 欄 → エラー）と、読み上げの順（ラベル → エラー → 補足）は違ってよい。直すことを先に聞かせる", 11.5, 400, MUTED)]
SVG_FIELD = svg(800, 310, "入力欄のラベル、補足、エラーが id と aria 属性で結ばれている図", b)

# target sizes
b = [t(24, 32, "押せる大きさ（同じ縮尺）", 15, 600)]
sc = 2.0
items = [(44, "44px：指で使う既定", "HIG iOS／WCAG 2.5.5", True), (24, "24px：下限", "WCAG 2.5.8（AA）", False)]
x = 40
for s, h, sub, hot in items:
    S = s * sc
    b += [f'<rect x="{x}" y="{70}" width="{S}" height="{S}" rx="10" style="fill:{ACC};fill-opacity:{.18 if hot else .1};stroke:{ACC};stroke-width:2"/>', t(x, 70 + 88 + 30, h, 12.5, 600), t(x, 70 + 88 + 48, sub, 11, 400, MUTED)]
    x += 200
# small with circles
cx0 = 470; y0 = 70 + 44
for i in range(3):
    cx = cx0 + i * 26 * sc
    b += [f'<circle cx="{cx}" cy="{y0}" r="{12*sc}" style="fill:none;stroke:{MUTED};stroke-width:1;stroke-dasharray:3 3"/>', f'<rect x="{cx-8*sc}" y="{y0-8*sc}" width="{16*sc}" height="{16*sc}" rx="4" style="fill:{ACC};fill-opacity:.25;stroke:{ACC};stroke-width:1.5"/>']
b += [t(440, 188, "16px の部品を3つ並べる場合", 12.5, 600), t(440, 206, "直径24pxの円（点線）が重ならなければよい", 11, 400, MUTED)]
b += [t(24, 246, "部品の間隔：枠のある部品どうしは約12px、枠のない部品どうしは約24px（HIG）", 11.5, 400, MUTED)]
SVG_TARGET = svg(800, 262, "押せる大きさ：44px、24px、24px未満の部品の間隔の例外", b)

# ---------------- tables ----------------
def mdtable(head, rows):
    out = "| " + " | ".join(head) + " |\n|" + "---|" * len(head) + "\n"
    for r in rows:
        out += "| " + " | ".join(str(c).replace("|", "｜").replace("\n", " ") for c in r) + " |\n"
    return out
BASIS = {"src": "src", "adapt": "adapt", "judge": "judge"}
def rules_table(fam):
    rows = [(f"**{i}**", "必ず" if lv == "must" else "基本", txt, BASIS[bs], "・".join(src) if src else "—", chk) for i, f, lv, txt, src, bs, chk in RULES if f == fam]
    return mdtable(["ID", "強さ", "規則", "根拠", "出典", "確かめ方"], rows)
T_COPY = mdtable(["避ける", "使う", "理由", "規則"], [(a, u, w, "・".join(r)) for a, u, w, r in COPY])
T_TERMS = mdtable(["英語（Apple Style Guide）", "日本語の UI", "注意"], [(e, j, n) for e, j, n, s in TERMS])
T_APPLE = mdtable(["書き方", "実例", "出典"], [(a, f"「{e}」" if not e.startswith("「") else e, s) for a, e, s in APPLE_JA])
T_DEC = mdtable(["ID", "項目", "既定（クラやんの案）", "理由", "関係する規則"], DECISIONS)
T_SRC = mdtable(["ID", "資料", "種類", "読んだ範囲・メモ"], [(i, f"[{n}]({u})", k, m) for i, n, u, k, m in SOURCES])
def ctab(pid):
    t = {"color": {k: {m: PRE[pid]["cols"][m][k] for m in MODES} for k in COLOR_KEYS}, "contrast_pairs": tok["contrast_pairs"]}
    return contrast_table(t)
ct = ctab(DEFAULT_PALETTE)
def cell(v): return f"{v[0]:.2f}" + ("" if v[1] else " ✗")
T_CON = "既定のパレット（Primary Base）の結果：\n\n" + mdtable(["前景", "背景", "種類", "使う所", "ライト", "ダーク", "ライト＋濃く", "ダーク＋濃く"],
                [(f"`{r[0]}`", f"`{r[1]}`", "文字 4.5" if r[2] == "text" else "部品 3.0", r[3], *[cell(v) for v in r[4:]]) for r in ct])
allrows = {pid: ctab(pid) for pid in PRE}
fails = sum(1 for rows in allrows.values() for r in rows for v in r[4:] if not v[1])
total = sum(len(rows) * 4 for rows in allrows.values())
mins = {pid: min(v[0] for r in rows for v in r[4:]) for pid, rows in allrows.items()}
T_CON += f"\n6つのパレットすべて：{len(ct)} 組 × 4 モード × 6 ＝ {total} 通りのうち、基準に届かないものは {fails} 通り。\n"

# presets table + svg
def sw(h): return f"`{h}`"
prow = []
for pid, P in PRE.items():
    p, r = P["p"], P["r"]
    ch = r["chroma"]
    def nm(x): return x["name"] + ("※" if x["derived"] else "")
    prow.append((f"**{p['name']}**" + ("（既定）" if pid == DEFAULT_PALETTE else ""), "／".join(sw(w["hex"]) for w in r["whites"]), "／".join(sw(b["hex"]) for b in r["blacks"]),
                 f"{nm(ch[0])}＋{nm(ch[1])}", f"＋{nm(ch[2])}", f"＋{nm(ch[3])}", p["why"]))
T_PRESETS = mdtable(["パレット", "白（白・弱い白1・弱い白2）", "黒（黒・弱い黒1・弱い黒2）", "2色（主＋印）", "3色", "4色", "組み合わせの理由"], prow)
T_PRESETS += "\n※＝パレットに色が足りないので、前の色を白と半々に混ぜて作った淡色。\n"
rrow = []
for pid, P in PRE.items():
    L, D = P["cols"]["light"], P["cols"]["dark"]
    rrow.append((P["p"]["name"], *[f"{sw(L[k])} / {sw(D[k])}" for k in ("primary", "accent", "secondary", "tertiary")], f"{mins[pid]:.2f}"))
T_ROLES = mdtable(["パレット", "主（ライト / ダーク）", "印", "副", "第4", "全モードの最小比"], rrow)

b = [t(24, 32, "6つのパレット：白3・黒3・その他2〜4色", 15, 600)]
for i, (pid, P) in enumerate(PRE.items()):
    y = 56 + i * 64; r = P["r"]
    b.append(t(24, y + 26, P["p"]["name"], 12, 600)); b.append(t(24, y + 42, "既定" if pid == DEFAULT_PALETTE else "", 10.5, 400, MUTED))
    x = 190
    for w in r["whites"]:
        b.append(f'<rect x="{x}" y="{y+8}" width="34" height="34" rx="6" style="fill:{w["hex"]};stroke:var(--edge,#c7c7cc);stroke-width:1"/>'); x += 38
    x += 10
    for k in r["blacks"]:
        b.append(f'<rect x="{x}" y="{y+8}" width="34" height="34" rx="6" style="fill:{k["hex"]}"/>'); x += 38
    x += 18
    for j, c in enumerate(r["chroma"]):
        dash = ";stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5" if c["derived"] else ""
        b.append(f'<rect x="{x}" y="{y+8}" width="56" height="34" rx="6" style="fill:{c["hex"]}{dash}"/>')
        b.append(t(x, y + 56, f"{j+1} {ROLE_JA[c['role']]}", 10, 400, MUTED)); x += 62
b += [t(190, 452, "白 3", 11, 600, MUTED), t(314, 452, "黒 3", 11, 600, MUTED), t(456, 452, "その他：1〜2＝2色、〜3＝3色、〜4＝4色（点線の枠は作った淡色）", 11, 600, MUTED)]
SVG_PRESETS = svg(800, 466, "6つのパレットのプリセット。白3段階、黒3段階、その他の色4つ", b)

# palettes.json
pal_json = {"$comment": "色のプリセット。_src/palettes.py から自動生成。手で直さない", "default": DEFAULT_PALETTE, "thresholds": {m: {"text": a, "ui": u} for m, (a, u) in TH.items()},
            "roles": {"2": ROLES[:2], "3": ROLES[:3], "4": ROLES}, "role_ja": ROLE_JA, "presets": []}
for pid, P in PRE.items():
    p, r = P["p"], P["r"]
    pal_json["presets"].append({"id": pid, "name": p["name"], "source_colors": [{"name": n, "hex": h} for n, h in p["colors"]], "why": p["why"],
        "white": r["whites"], "black": r["blacks"], "chroma": r["chroma"],
        "sets": {"2": [c["name"] for c in r["chroma"][:2]], "3": [c["name"] for c in r["chroma"][:3]], "4": [c["name"] for c in r["chroma"]]},
        "modes": P["cols"], "min_contrast": round(mins[pid], 2)})
json.dump(pal_json, open(os.path.join(OUT, "palettes.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
JS_PALETTES = json.dumps([{"id": pid, "name": P["p"]["name"], "white": [w["hex"] for w in P["r"]["whites"]], "black": [k["hex"] for k in P["r"]["blacks"]],
    "chroma": [{"name": c["name"], "hex": c["hex"], "derived": c["derived"], "role": ROLE_JA[c["role"]]} for c in P["r"]["chroma"]]} for pid, P in PRE.items()], ensure_ascii=False)

def comp_md():
    out = []
    for name, c in COMPONENTS.items():
        out.append(f"### {name}｜{c['purpose']}\n")
        out.append(f"- shadcn：{c['shadcn']}")
        out.append(f"- 文言の規則：{'・'.join(c['copy'])}")
        out.append(f"- 大きさと色：{c['tokens']}")
        out.append(f"- キーボード：{c['keyboard']}")
        out.append(f"- 状態：{'／'.join(c['states'])}")
        out.append("- アクセシビリティ：")
        for a in c["a11y"]: out.append(f"  - {a}")
        out.append("- 確かめること：")
        for a in c["tests"]: out.append(f"  - [ ] {a}")
        out.append("\n```ts\n" + c["props"].replace("; ", ";\n  ").replace("{ ", "{\n  ").replace(" }", "\n}") + "\n```\n")
        out.append("Tailwind の class：\n\n```text\n" + c["tailwind"] + "\n```\n")
    return "\n".join(out)

src = open(os.path.join(HERE, "ai.src.md"), encoding="utf-8").read()
def svgblock(s, title):
    return f"**再現用 SVG（{title}）：**\n\n```html\n{s}\n```"
rep = {
    "{{SVG_MAP}}": svgblock(SVG_MAP, "VIS-jaa-map"),
    "{{SVG_MESSAGE}}": svgblock(SVG_MESSAGE, "VIS-jaa-message"),
    "{{SVG_FIELD}}": svgblock(SVG_FIELD, "VIS-jaa-field"),
    "{{SVG_TARGET}}": svgblock(SVG_TARGET, "VIS-jaa-target"),
    "{{SVG_LAYERS}}": svgblock(SVG_LAYERS, "VIS-jaa-layers"),
    "{{SVG_PALETTE}}": svgblock(SVG_PALETTE, "VIS-jaa-palette"),
    "{{T_RULES_IR}}": rules_table("report"),
    "{{T_PRESETS}}": T_PRESETS, "{{T_ROLES}}": T_ROLES, "{{SVG_PRESETS}}": svgblock(SVG_PRESETS, "VIS-jaa-presets"),
    "{{T_RULES_JW}}": rules_table("writing"), "{{T_RULES_IN}}": rules_table("inclusion"),
    "{{T_RULES_JT}}": rules_table("typography"), "{{T_RULES_AX}}": rules_table("a11y"),
    "{{T_COPY}}": T_COPY, "{{T_TERMS}}": T_TERMS, "{{T_APPLE_JA}}": T_APPLE, "{{T_DECISIONS}}": T_DEC,
    "{{T_SOURCES}}": T_SRC, "{{T_CONTRAST}}": T_CON, "{{COMPONENTS}}": comp_md(), "{{BASE_CSS}}": base_css.strip(),
}
for k, v in rep.items(): src = src.replace(k, v)
assert "{{" not in src, re.findall(r"\{\{\w+\}\}", src)
open(os.path.join(OUT, "ai.md"), "w", encoding="utf-8").write(src)

# ---------------- spec.json ----------------
spec = {
    "$comment": "ja-a11y の機械向けの正本。ai.md の表と同じデータから自動生成。",
    "id": "ja-a11y", "version": "0.1.0", "status": "implementation-prep-candidate", "author": "Claude (クラやん)", "created": "2026-12-06",
    "stack": {"framework": "Next.js (App Router)", "css": "Tailwind CSS v4", "components": "shadcn/ui (Radix)", "language": "ja"},
    "levels": {"must": "必ず守る", "should": "基本は守る。理由があれば外してよい"},
    "basis": {"src": "出典どおり", "adapt": "英語や他の媒体の規則を日本語の UI に置き換えた（クラやんの解釈）", "judge": "出典なし。クラやんの判断"},
    "sources": [{"id": i, "title": n, "url": u, "kind": k, "note": m} for i, n, u, k, m in SOURCES],
    "rules": [{"id": i, "family": f, "level": lv, "rule": txt, "sources": s, "basis": bs, "check": chk} for i, f, lv, txt, s, bs, chk in RULES],
    "copy_dictionary": [{"avoid": a, "use": u, "why": w, "rules": r} for a, u, w, r in COPY],
    "ui_terms": [{"en": e, "ja": j, "note": n, "source": s} for e, j, n, s in TERMS],
    "apple_ja_observed": [{"pattern": a, "example": e, "source": s} for a, e, s in APPLE_JA],
    "decisions_pending": [{"id": i, "topic": t_, "default": d, "why": w, "rule": r} for i, t_, d, w, r in DECISIONS],
    "components": COMPONENTS,
    "tokens_file": "tokens.json",
    "palettes_file": "palettes.json",
    "palette_presets": [{"id": x["id"], "name": x["name"], "sets": x["sets"]} for x in pal_json["presets"]],
    "contrast": [{"fg": r[0], "bg": r[1], "kind": r[2], "use": r[3], **{m: r[4 + n][0] for n, m in enumerate(["light", "dark", "light-more", "dark-more"])}} for r in ct],
}
json.dump(spec, open(os.path.join(OUT, "spec.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)

# ---------------- human.html ----------------
body = re.sub(r'^---\n.*?\n---\n', '', src, flags=re.S)
figs = {}
for key, s, cap in [("PRESETS", SVG_PRESETS, "VIS-jaa-presets"), ("LAYERS", SVG_LAYERS, "VIS-jaa-layers"), ("PALETTE", SVG_PALETTE, "VIS-jaa-palette"), ("MAP", SVG_MAP, "VIS-jaa-map"), ("MESSAGE", SVG_MESSAGE, "VIS-jaa-message"), ("FIELD", SVG_FIELD, "VIS-jaa-field"), ("TARGET", SVG_TARGET, "VIS-jaa-target")]:
    blk = svgblock(s, cap)
    body = body.replace(blk, f"@@FIG_{key}@@")
    figs[key] = f'<figure class="vis">{s}<figcaption>{cap}</figcaption></figure>'
def det(m):
    lang, code = m.group(1), m.group(2)
    label = {"mermaid": "AI 用：Mermaid", "json": "AI 用：構造化データ（JSON）", "css": "CSS（base.css）", "ts": "props の型（TypeScript）", "text": "Tailwind の class"}.get(lang, lang)
    return f'\n<details><summary>{label}</summary><pre><code>{esc(code)}</code></pre></details>\n'
body = re.sub(r'```(mermaid|json|css|ts|text)\n(.*?)\n```', det, body, flags=re.S)
body = re.sub(r'^\*\*構造化データ（JSON）：\*\*\s*$', '', body, flags=re.M)
body = re.sub(r'^Tailwind の class：\s*$', '', body, flags=re.M)
out = markdown.markdown(body, extensions=['tables', 'sane_lists'])
for k, f in figs.items():
    out = out.replace(f"<p>@@FIG_{k}@@</p>", f).replace(f"@@FIG_{k}@@", f)
out = out.replace("<li>[ ] ", '<li class="task"><input type="checkbox" aria-label="チェック"> ')
out = re.sub(r'<table>', '<div class="tw" tabindex="0" role="region" aria-label="表（横にスクロールできます）"><table>', out); out = out.replace('</table>', '</table></div>')
out = re.sub(r'(?<![="\'>/])(https?://[^\s<）"]+)', lambda m: f'<a href="{m.group(1)}">{m.group(1)}</a>', out)
banner = '<p class="cta"><a href="components.html">部品の見本を開く（components.html）→</a></p>'
out = out.replace("</h1>", "</h1>" + banner, 1)
css = open(os.path.join(HERE, "page.css"), encoding="utf-8").read()
title = "日本語の UI 文 × アクセシビリティ｜実装の準備仕様｜クラやん"
doc = f'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><style>{css}</style></head><body><main id="main">{out}</main></body></html>'
open(os.path.join(OUT, "human.html"), "w", encoding="utf-8").write(doc)

# ---------------- components.html ----------------
comp = open(os.path.join(HERE, "components.src.html"), encoding="utf-8").read()
comp = comp.replace("/*{{PALETTES_JSON}}*/null", JS_PALETTES).replace("/*{{TOKENS_CSS}}*/", tokens_css).replace("/*{{BASE_CSS}}*/", base_css)
open(os.path.join(OUT, "components.html"), "w", encoding="utf-8").write(comp)

print("rules", len(RULES), "copy", len(COPY), "terms", len(TERMS), "contrast", total, "fails", fails, "mins", mins)
for f in sorted(os.listdir(OUT)):
    fp = os.path.join(OUT, f)
    if os.path.isfile(fp): print(f, os.path.getsize(fp))
