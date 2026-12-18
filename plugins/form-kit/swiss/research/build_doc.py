"""人間用の説明ページ spec/human/color-patterns.html を作る（Swiss Default の記事の型）。
  python plugins/form-kit/swiss/research/build_doc.py
数字は balance.js の PATTERNS（正本）から読む。クラやん（Claude Code）2026-12-18
"""
import json, re, subprocess, sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / 'scripts'))
from article_html import page  # noqa: E402

KIT = ROOT / 'plugins/form-kit/swiss'
B = json.loads(subprocess.run(['node', '-e', "const B=require(process.argv[1]);console.log(JSON.stringify({P:B.PATTERNS,F:B.FORM_PATTERN}))",
                               str(KIT / 'balance.js')], capture_output=True, text=True, check=True).stdout)
P, F = B['P'], B['F']
ROLES = ['paper', 'ink', 'primary', 'secondary']
JA = {'paper': '紙', 'ink': '墨', 'primary': '主色', 'secondary': '副色'}
COL = {'paper': '#E9E6DE', 'ink': '#111111', 'primary': '#D92B2B', 'secondary': '#1C3D8C'}


def diagram():
    w, x0, bw, bh, gap = 640, 150, 470, 34, 22
    h = 40 + len(P) * (bh + gap)
    s = [f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="5つの型の目標の面積" xmlns="http://www.w3.org/2000/svg" font-family="Inter Tight, Helvetica, Arial, sans-serif">']
    s.append(f'<rect width="{w}" height="{h}" fill="#F6F5F0"/>')
    for i, p in enumerate(P):
        y = 24 + i * (bh + gap)
        s.append(f'<text x="16" y="{y + 15}" font-size="15" font-weight="800" fill="#111">{escape(p["ja"])}</text>')
        s.append(f'<text x="16" y="{y + 31}" font-size="11" fill="#555">r = {p["r"]}</text>')
        x = x0
        for role in p['order']:
            v = p['target'][role]
            ww = bw * v
            s.append(f'<rect x="{x:.1f}" y="{y}" width="{ww:.1f}" height="{bh}" fill="{COL[role]}"/>')
            if ww > 34:
                fg = '#111' if role == 'paper' else '#fff'
                s.append(f'<text x="{x + 6:.1f}" y="{y + 22}" font-size="12" font-weight="700" fill="{fg}">{JA[role]} {v * 100:.0f}</text>')
            x += ww
        s.append(f'<rect x="{x0}" y="{y}" width="{bw}" height="{bh}" fill="none" stroke="#111" stroke-width="1"/>')
    s.append(f'<text x="{w - 8}" y="{h - 6}" font-size="9" fill="#888" text-anchor="end">クラやん 2026-12-18</text></svg>')
    return ''.join(s)


rows = ''.join(
    f'<tr><td>{escape(p["ja"])}（{escape(p["name"])}）</td><td>{" &gt; ".join(JA[r] for r in p["order"])}</td><td>{p["r"]}</td>'
    f'<td>{" / ".join(f"{p["target"][r] * 100:.1f}" for r in ROLES)}</td><td>{p["n"]}</td><td>{escape(p["note"])}</td></tr>'
    for p in P)
forms = {}
for f, pid in F.items():
    forms.setdefault(pid, []).append(f)
form_rows = ''.join(f'<tr><td>{escape(next(p["ja"] for p in P if p["id"] == k))}</td><td>{", ".join(f"<code>{x}</code>" for x in v)}</td></tr>' for k, v in forms.items())

body = f"""
<p class="lede">配色を選んだとき、色がどれだけの面積を占めると「あずまの好み」に合うか。好きなデザイン 237 枚を測ると、面積は5つの型に分かれ、1つの式で書けた。Swiss Form Kit の見本帳は、この型と比べて各図の下に比率と判定を出す。</p>
<section id="formula"><h2>式</h2>
<p>色の面積を大きい順に並べる。k 番目の割合は、前の色の r 倍になる（等比）。</p>
<pre><code>share_k = (1 − r) × r^(k−1) ÷ (1 − r⁴)　（k = 1〜4）</code></pre>
<p>r が小さいほど1位の色が強い（余白の多いポスター）。r が 0.5 に近いほど4色が均される。平らな図版 162 枚で、この式との差の中央値は 2.3 ポイント。</p>
</section>
<section id="patterns"><h2>5つの型</h2>
<div class="table-wrap"><table><thead><tr><th>型</th><th>面積の順</th><th>r</th><th>目標 紙/墨/主/副 %</th><th>参考の数</th><th>見た目</th></tr></thead><tbody>{rows}</tbody></table></div>
<p>許容（一致の幅）は、参考の真ん中半分の幅の半分。5〜10 ポイント。</p>
</section>
<section id="sources"><h2>何を測ったか</h2>
<div class="table-wrap"><table><thead><tr><th>出どころ</th><th>枚数</th></tr></thead><tbody>
<tr><td>Pinterest（デザインの6ボード）</td><td>83</td></tr>
<tr><td>Google ドライブ（スイスデザインのフォルダ）</td><td>31</td></tr>
<tr><td>Raindrop（撮った画面）</td><td>15</td></tr>
<tr><td>Color Kit の参考（F01〜F10・ポスター・サイト）</td><td>108</td></tr>
</tbody></table></div>
<p>測り方は Color Kit と同じ（長い辺 200px・色を8つにまとめる）。写真やグラデーションが3割を超えるもの・暗い地のものは型から外した（平らな SVG の目標にならないため）。残りが 162 枚。画像は保存せず、数字だけ残した。</p>
</section>
<section id="check"><h2>見本帳の判定</h2>
<ol>
<li><strong>配色の外</strong>：配色の7色でも、2〜3色の境目のぼかしでもない色。透明度で薄めた灰色の面もここに入る。1% を超えたら「制約」。</li>
<li><strong>一致</strong>：紙・墨・主色・副色の4つとも、型の目標との差が許容の中。</li>
<li><strong>近い</strong>：差が許容の2倍の中。</li>
<li><strong>ずれ</strong>：それ以外。</li>
</ol>
<p>「バランス合わせ」がオンのとき、色の割り当て（主色と副色の入れ替え・紙と墨の反転など8通り）と形の大きさ（0.8・1・1.2）を試し、型に一番近いものを選ぶ。主色は消さない。字が読めない組み合わせ（明暗差 4.5 未満）は使わない。</p>
</section>
<section id="result"><h2>結果</h2>
<div class="table-wrap"><table><thead><tr><th></th><th>一致</th><th>近い</th><th>ずれ</th><th>制約</th></tr></thead><tbody>
<tr><td>直す前の色（同じ測り方）</td><td colspan="3">配色の外が 1% 超：408 枚中 27 枚（最大 17.1%）</td><td>27</td></tr>
<tr><td>合わせる前</td><td>97</td><td>108</td><td>203</td><td>0</td></tr>
<tr><td>合わせた後（自動）</td><td>158</td><td>137</td><td>113</td><td>0</td></tr>
</tbody></table></div>
<p>34図形×12配色＝408枚で測った。ずれが12配色の7割以上で残るのは10図形（musica-viva-bars・lohse-vortex・split-inversion・kinetic-slits・quarter-op-grid・still-bleed-poster・beethoven-analysis-plate・duotone-inline-poster・tokyo-mag-editorial・studio-spec-sheet）。多くは黒か2色を2〜4割の「面」に使う構図で、好みの5つの型のどれにも近くない。好みのデザインでは、黒は字か地のどちらかだった。</p>
</section>
<section id="forms"><h2>図形ごとの型</h2>
<div class="table-wrap"><table><thead><tr><th>型</th><th>図形</th></tr></thead><tbody>{form_rows}</tbody></table></div>
<p>正本：<code>plugins/form-kit/swiss/balance.js</code>。AI 用の説明：<a href="../ai/color-patterns.md">spec/ai/color-patterns.md</a>。見本帳：<a href="../../plugins/form-kit/swiss/index.html">plugins/form-kit/swiss/index.html</a>。</p>
<p class="note">クラやん（Claude Code）2026-12-18</p>
</section>
"""

css = '.table-wrap{overflow-x:auto}.table-wrap td,.table-wrap th{white-space:nowrap}.note{color:var(--mute,#666);font-size:.85em}'
html = page('配色の面積の型', 'あずまの好きなデザイン 237 枚から出した5つの型と、1つの式', body, css,
            palette='paper #F6F5F0 ink #111111 primary #D92B2B secondary #1C3D8C Swiss Form Kit zurich-red', diagram=diagram())
(ROOT / 'spec/human/color-patterns.html').write_text(html, encoding='utf-8')
print('書き出した: spec/human/color-patterns.html')
