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
from contrast import table as contrast_table

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
tok = json.load(open(os.path.join(OUT, "tokens.json"), encoding="utf-8"))
esc = html.escape

# ---------------- tokens.css ----------------
def color_block(mode):
    return "\n".join(f"  --ja-{k}: {v[mode]};" for k, v in tok["color"].items())
def nonc():
    f, s = tok["font"], tok["size"]
    lines = [f"  --ja-font-sans: {f['family-sans']};", f"  --ja-font-mono: {f['family-mono']};"]
    for k, v in f.items():
        if k.startswith("family"): continue
        val = v["value"] if isinstance(v, dict) else v
        lines.append(f"  --ja-{k.replace('size-','font-size-')}: {val};")
    for k, v in s.items():
        val = v["value"] if isinstance(v, dict) else v
        lines.append(f"  --ja-{k}: {val};")
    for k, v in tok["space"].items():
        lines.append(f"  --ja-space-{k}: {v};")
    m = tok["motion"]
    lines += [f"  --ja-duration-fast: {m['duration-fast']};", f"  --ja-duration-base: {m['duration-base']};", f"  --ja-easing-out: {m['easing-out']};"]
    return "\n".join(lines)

tokens_css = f"""/* ja-a11y tokens.css — tokens.json から自動生成。手で直さない。
   モード：OS の設定（prefers-color-scheme / prefers-contrast）に従う。
   上書き：<html data-theme="light|dark"> と <html data-contrast="more|normal">。 */
:root {{
{nonc()}
{color_block('light')}
}}
@media (prefers-color-scheme: dark) {{
  :root:not([data-theme="light"]) {{
{color_block('dark')}
  }}
}}
:root[data-theme="dark"] {{
{color_block('dark')}
}}
@media (prefers-contrast: more) {{
  :root:not([data-contrast="normal"]) {{
{color_block('light-more')}
  }}
  :root:not([data-contrast="normal"])[data-theme="dark"] {{
{color_block('dark-more')}
  }}
}}
@media (prefers-contrast: more) and (prefers-color-scheme: dark) {{
  :root:not([data-contrast="normal"]):not([data-theme="light"]) {{
{color_block('dark-more')}
  }}
}}
:root[data-contrast="more"] {{
{color_block('light-more')}
}}
:root[data-contrast="more"][data-theme="dark"] {{
{color_block('dark-more')}
}}
@media (prefers-color-scheme: dark) {{
  :root[data-contrast="more"]:not([data-theme="light"]) {{
{color_block('dark-more')}
  }}
}}
"""
open(os.path.join(OUT, "tokens.css"), "w", encoding="utf-8").write(tokens_css)

# ---------------- tailwind-theme.css ----------------
tw = """/* ja-a11y tailwind-theme.css — Tailwind CSS v4 用。tokens.json から自動生成。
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
  --primary: var(--ja-accent);
  --primary-foreground: var(--ja-on-accent);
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
  --radius: var(--ja-radius-md);
}

@theme inline {
"""
for k in tok["color"]:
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
  --text-xs: 0.75rem;   --text-xs--line-height: 1.5;
  --text-sm: 0.875rem;  --text-sm--line-height: 1.6;
  --text-base: 1rem;    --text-base--line-height: 1.7;
  --text-md: 1.0625rem; --text-md--line-height: 1.7;
  --text-lg: 1.25rem;   --text-lg--line-height: 1.5;
  --text-xl: 1.5rem;    --text-xl--line-height: 1.4;
  --text-2xl: 2rem;     --text-2xl--line-height: 1.4;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --spacing-target-min: 1.5rem;
  --spacing-target-touch: 2.75rem;
  --spacing-field: 3rem;
  --container-prose: 40em;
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
srcs = [("Apple", "HIG 3ページ・Style Guide・日本語版の実例"), ("日本の公的資料", "公用文作成の考え方・JLReq・デジタル庁"), ("W3C", "WCAG 2.2（2.5.8 ほか）")]
for i, (a, c) in enumerate(srcs):
    y = 76 + i * 86; b += [rect(24, y, 230, 64), t(36, y + 26, a, 13, 600), t(36, y + 46, c, 11, 400, MUTED)]
fams = [("JW", "日本語の UI 文", 30), ("IN", "誰も置いていかない言葉", 8), ("JT", "日本語の文字組み", 14), ("AX", "アクセシビリティ", 27)]
for i, (k, n, c) in enumerate(fams):
    y = 76 + i * 64; b += [rect(290, y, 230, 50, hot=True), t(302, y + 22, f"{k}｜{n}", 13, 600), t(302, y + 40, f"{c} 個の規則", 11, 400, MUTED)]
outs = [("tokens.json / .css", "色・文字・大きさ・動き"), ("base.css", "文字組みとフォーカスの土台"), ("部品の仕様 10", "React ＋ Tailwind ＋ shadcn"), ("components.html", "触れる見本")]
for i, (a, c) in enumerate(outs):
    y = 76 + i * 64; b += [rect(556, y, 200, 50), t(568, y + 22, a, 13, 600), t(568, y + 40, c, 11, 400, MUTED)]
for i in range(3):
    for j in range(4):
        if (i, j) in [(0, 0), (0, 1), (0, 3), (1, 0), (1, 2), (1, 3), (2, 2), (2, 3)]:
            b.append(line(254, 108 + i * 86, 288, 101 + j * 64))
for j, ks in enumerate([[2, 3], [1], [0, 1, 2], [0, 1, 2]]):
    pass
links = [(0, 2), (1, 2), (2, 0), (2, 1), (3, 0), (3, 1), (3, 2)]
for j, k in links: b.append(line(520, 101 + j * 64, 554, 101 + k * 64))
b.append(t(24, 352, "線＝その元資料・規則が、どの部品の根拠になっているか。spec.json は4つの群れをすべて持つ", 11.5, 400, MUTED))
SVG_MAP = svg(780, 370, "元資料から規則の群れ、実装の部品へのつながり", b)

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
ct = contrast_table(tok)
def cell(v): return f"{v[0]:.2f}" + ("" if v[1] else " ✗")
T_CON = mdtable(["前景", "背景", "種類", "使う所", "ライト", "ダーク", "ライト＋濃く", "ダーク＋濃く"],
                [(f"`{r[0]}`", f"`{r[1]}`", "文字 4.5" if r[2] == "text" else "部品 3.0", r[3], *[cell(v) for v in r[4:]]) for r in ct])
fails = sum(1 for r in ct for v in r[4:] if not v[1])
T_CON += f"\n全 {len(ct)} 組 × 4 モード＝{len(ct)*4} 通りのうち、基準に届かないものは {fails} 通り。\n"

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
    "contrast": [{"fg": r[0], "bg": r[1], "kind": r[2], "use": r[3], **{m: r[4 + n][0] for n, m in enumerate(["light", "dark", "light-more", "dark-more"])}} for r in ct],
}
json.dump(spec, open(os.path.join(OUT, "spec.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)

# ---------------- human.html ----------------
body = re.sub(r'^---\n.*?\n---\n', '', src, flags=re.S)
figs = {}
for key, s, cap in [("MAP", SVG_MAP, "VIS-jaa-map"), ("MESSAGE", SVG_MESSAGE, "VIS-jaa-message"), ("FIELD", SVG_FIELD, "VIS-jaa-field"), ("TARGET", SVG_TARGET, "VIS-jaa-target")]:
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
out = re.sub(r'<table>', '<div class="tw"><table>', out); out = out.replace('</table>', '</table></div>')
out = re.sub(r'(?<![="\'>/])(https?://[^\s<）"]+)', lambda m: f'<a href="{m.group(1)}">{m.group(1)}</a>', out)
banner = '<p class="cta"><a href="components.html">部品の見本を開く（components.html）→</a></p>'
out = out.replace("</h1>", "</h1>" + banner, 1)
css = open(os.path.join(HERE, "page.css"), encoding="utf-8").read()
css += """
:root{--danger:#c4161c}@media(prefers-color-scheme:dark){:root{--danger:#ff6b6b}}
.cta{margin:16px 0 8px}.cta a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:8px;background:var(--accent);color:#fff;font-weight:650}
@media(prefers-color-scheme:dark){.cta a{color:#0b1220}}
td strong{white-space:nowrap}
h1,h2,h3{word-break:auto-phrase}
body{line-break:strict}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media (orientation:portrait){figure.vis{margin-inline:-20px}}
@media (orientation:landscape) and (min-width:1000px){figure.vis{margin-inline:-6em}}
"""
title = "日本語の UI 文 × アクセシビリティ｜実装の準備仕様｜クラやん"
doc = f'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><style>{css}</style></head><body><a class="skip" href="#main" style="position:absolute;left:-999px">本文へ移動</a><main id="main">{out}</main></body></html>'
open(os.path.join(OUT, "human.html"), "w", encoding="utf-8").write(doc)

# ---------------- components.html ----------------
comp = open(os.path.join(HERE, "components.src.html"), encoding="utf-8").read()
comp = comp.replace("/*{{TOKENS_CSS}}*/", tokens_css).replace("/*{{BASE_CSS}}*/", base_css)
open(os.path.join(OUT, "components.html"), "w", encoding="utf-8").write(comp)

print("rules", len(RULES), "copy", len(COPY), "terms", len(TERMS), "contrast fails", fails)
for f in sorted(os.listdir(OUT)):
    fp = os.path.join(OUT, f)
    if os.path.isfile(fp): print(f, os.path.getsize(fp))
