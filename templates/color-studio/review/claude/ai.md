---
author: Claude (クラやん)
created: 2026-12-06
target: templates/color-studio/index.html（SGCS v2.0・Gやん・PR #15・0eb6743）
status: analysis
language: ja
human_companion: human.html
origin: あずまの依頼（2026-12-06 18:11）「Gやんが作ったカラーパレットアプリを覗いて、2人で数式を直していけるように詳細に分析して」
related: ../../../../research/visual-design/color/claude/plan/ai.md（クラやんの方向性の案）
---

# Color Studio（SGCS v2）の分析：数式と作りを読む
作成：クラやん（Claude）｜2026-12-06 JST｜対象：`templates/color-studio/index.html`（Gやん・v2.0）

## 01｜結論

道具としてはもうちゃんと動く。204通りの設定をライト・ダークの両方で実際に回して（計408組）、アプリ自身が確かめる9組のコントラストは全部基準を満たした。axe の違反も0。ピッカー・記事エディタとの連携・履歴・書き出しまで、1ファイルで揃ってる。

数式を2人で直していく前に、そろえておきたいことが3つある。

- **段の作り方が「明るさの固定値」**：10段の明るさが OKLCH の L で決め打ち（0.98〜0.20）。だから紙とのコントラストは色ごと・地ごとにずれる。Soft の地では1段目が紙と同じ色になる（比 1.00）。クラやんの案は「紙に対する目標の比」で段を決める方式で、ここがいちばん大きな違い
- **薄い色は「混ぜる割合」で作っている**：Dual の Tertiary は地に Secondary を30%、Fourth は Primary を65%混ぜた色。混ぜる割合で作ると、パレットによって薄さの見え方が変わる。あずまの「どのパレットでも良い薄さになる式」とは逆の方式
- **2つ目の色は「数式で作る」型**：Secondary は Primary から色相・明るさ・彩度の目標を計算して自動で選ぶ（ジェネレーター型）。クラやんの案は「6つのパレットから選ぶ」型。両方あっていいけど、どちらを主にするかはあずまが決めること

小さい不具合が2つある（06）。1つは幅390px以下で、題字が「取り消し」ボタンの下にもぐる。もう1つは、通知の面が地と同じ色になる組が23ある。

## 02｜全体の作り

| 項目 | 中身 |
|---|---|
| ファイル | `index.html` 1つ（約21.9万字）。うち約16.4万字は、記事エディタを iframe の srcdoc に埋め込んだ分 |
| 画面 | Color Studio（設定と見本）／Split（左に設定、右に記事）／Article Editor（記事だけ） |
| 状態 | 変数 S 1つ（色の数・Primary・Secondary・固定・戦略・Visual tension・地と文字・配色モデル・ダーク・Single の段の割り当て）。履歴は80回まで。localStorage のキーは `sgcs-studio-v2` |
| 計算の流れ | 設定を変える → auto()（Secondary の自動選択か、Single の段の自動割り当て）→ generate()（部品の色を作る）→ render()（画面と書き出しを更新）→ bridge()（記事エディタに送る） |
| 書き出し | CSS 変数・JSON（設定＋ライト＋ダーク）・JSON ファイル |
| 記事エディタ | `templates/blog-article-editor/index.html` の写し（blob `1d14506`＝今の main と同じ）に、約4,200字の連携コードを足したもの。元のファイルは変えていない |

### 図：generate() の流れ（VIS-cs-flow）
- 表現型: flow（左から右）
- 意図・視覚的な意味: 種の色から、地と文字・段・役割を作り、最後に「足りなければ明るさを動かす」補正で全部の組を基準に入れる

**再現用 SVG（VIS-cs-flow）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 196" role="img" aria-label="Color Studio の色の計算の流れ" width="800" height="196" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">generate() の流れ（左から右へ）</text><rect x="24" y="56" width="136" height="92" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="36" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">種の色</text><text x="36" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">Primary・Secondary</text><text x="36" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">（自動で選ぶ）</text><line x1="161" y1="102" x2="175" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="176" y="56" width="136" height="92" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="188" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">地と文字</text><text x="188" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">Pure・Soft・Warm・Cool</text><text x="188" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">種の色相を少し</text><line x1="313" y1="102" x2="327" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="328" y="56" width="136" height="92" rx="10" style="fill:var(--accent,#075056);fill-opacity:.10;stroke:var(--accent,#075056);stroke-width:2"/><text x="340" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">10段</text><text x="340" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">明るさの固定値</text><text x="340" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">彩度は山形</text><line x1="465" y1="102" x2="479" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="480" y="56" width="136" height="92" rx="10" style="fill:var(--accent,#075056);fill-opacity:.10;stroke:var(--accent,#075056);stroke-width:2"/><text x="492" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">役割</text><text x="492" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">混ぜる割合で</text><text x="492" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">Tertiary・Fourth</text><line x1="617" y1="102" x2="631" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="632" y="56" width="136" height="92" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="644" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">補正</text><text x="644" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">足りなければ</text><text x="644" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">明るさを動かす</text><text x="24" y="180" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">色付きの箱（10段・役割）が、クラやんの案といちばん違うところ</text></svg>
```

## 03｜色の数式（全部）

### 色空間と色域

- 計算はすべて OKLab／OKLCH。sRGB に戻すときに表示できる範囲を超えたら、明るさと色相はそのままにして、彩度だけを二分探索で落とす（22回）
- 色の差（dist）は OKLab のユークリッド距離。コントラストは WCAG 2 の相対輝度の比

### 地と文字（foundation）

| 種類 | 白（地） | 黒（文字） | 色み |
|---|---|---|---|
| Pure | #FFFFFF | #000000 | なし |
| Soft | L 0.98 | L 0.20 | 種の色の平均の色相。彩度は白が min(0.014, 0.09×C)、黒が min(0.018, 0.12×C) |
| Warm | L 0.965 | L 0.225 | 平均に、色相70°・彩度0.045の暖かみを足す |
| Cool | L 0.975 | L 0.21 | 平均に、色相245°・彩度0.045の寒色を足す |

- Indigo（#37308E）＋自動の Secondary のとき、Soft は #F9F8FA／#171518 くらいになる。クラやんの案の「パレット寄せ」と同じ考え方
- 「適合度」の％は 0.65×（白黒の比÷18）＋0.35×（白の彩度が種の平均彩度の1割に近いか）。見た目の良さを測ったものではない（アプリ自身もそう書いている）
- ダークは同じ組を入れ替えるだけ。本文は Soft で約17:1、Pure で21:1 になる

### 10段（scale）

- 明るさ：L＝0.98, 0.94, 0.88, 0.79, 0.69, 0.59, 0.50, 0.41, 0.31, 0.20 の固定値
- 彩度：C × (0.25 ＋ 0.85 × sin(πL))。山の頂上はいつも L 0.5（元の色の明るさとは関係なく、真ん中で最大）
- 色相：元の色の色相のまま（明るさでずらさない）
- 元の色そのものは段に入らない（どの段も元の色と一致しない）
- ダークでも同じ10段を使う（暗い地に合わせて作り直さない）

### 図：同じ色の段の比べ（VIS-cs-scale-compare）
- 表現型: scale ×2（上：Studio の10段、下：比で決める12段）
- 意図・視覚的な意味: 明るさを固定すると紙との比が不揃いになる。比を先に決めると、どの色でも同じ間隔になり、元の色もそのまま段に入る

**再現用 SVG（VIS-cs-scale-compare）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 284" role="img" aria-label="Studio の10段と、比で決める12段の比べ" width="800" height="284" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="30" font-size="13.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">Indigo #37308E・地 #F9F8FA（Soft）で比べる。下の数字は地との比</text><text x="24" y="54" font-size="12.5" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">Studio：明るさの固定値で10段（1段目は地と同じ比 1.00）</text><rect x="24" y="64" width="68" height="46" rx="6" style="fill:#F7F8FF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="58.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.00</text><rect x="99" y="64" width="68" height="46" rx="6" style="fill:#E7EAFF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="133.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.13</text><rect x="174" y="64" width="68" height="46" rx="6" style="fill:#CFD4FF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="208.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.37</text><rect x="249" y="64" width="68" height="46" rx="6" style="fill:#ACB3FF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="283.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.86</text><rect x="324" y="64" width="68" height="46" rx="6" style="fill:#8B90F1;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="358.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">2.70</text><rect x="399" y="64" width="68" height="46" rx="6" style="fill:#6D6ED9;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="433.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">4.06</text><rect x="474" y="64" width="68" height="46" rx="6" style="fill:#5452BD;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="508.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">5.98</text><rect x="549" y="64" width="68" height="46" rx="6" style="fill:#3E379D;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="583.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">8.86</text><rect x="624" y="64" width="68" height="46" rx="6" style="fill:#281D75;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="658.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">13.03</text><rect x="699" y="64" width="68" height="46" rx="6" style="fill:#120446;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="733.0" y="126" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">17.53</text><text x="24" y="166" font-size="12.5" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">比で決める12段：比を先に決め、元の色をそのまま置く（太枠）</text><rect x="24" y="176" width="56" height="46" rx="6" style="fill:#F2F2FF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="52.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.05</text><rect x="86" y="176" width="56" height="46" rx="6" style="fill:#EBEDFF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="114.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.10</text><rect x="148" y="176" width="56" height="46" rx="6" style="fill:#E3E4FF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="176.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.18</text><rect x="210" y="176" width="56" height="46" rx="6" style="fill:#D8DAFF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="238.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.29</text><rect x="272" y="176" width="56" height="46" rx="6" style="fill:#CACDFF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="300.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.45</text><rect x="334" y="176" width="56" height="46" rx="6" style="fill:#B8BCFF;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="362.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.70</text><rect x="396" y="176" width="56" height="46" rx="6" style="fill:#A0A3F7;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="424.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">2.19</text><rect x="458" y="176" width="56" height="46" rx="6" style="fill:#8587E7;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="486.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">3.00</text><rect x="520" y="176" width="56" height="46" rx="6" style="fill:#6766C9;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="548.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">4.59</text><rect x="582" y="176" width="56" height="46" rx="6" style="fill:#5756B7;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="610.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">5.80</text><rect x="644" y="176" width="56" height="46" rx="6" style="fill:#37308E;stroke:var(--accent,#075056);stroke-width:2.5"/><text x="672.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">10.04</text><rect x="706" y="176" width="56" height="46" rx="6" style="fill:#271F72;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="734.0" y="238" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">13.00</text><text x="24" y="268" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">上は地より少し濃い段（比1.05〜1.3）が1つだけ。下は5つあり、どのパレットでも同じ比の並びになる</text></svg>
```

### Secondary の自動選択（recommendations）

1. 戦略ごとに目標を持つ：色相のずれ h、明るさ l、彩度の倍率 c、基準の Visual tension t

   | 戦略 | 色相のずれ | 明るさ | 彩度の倍率 | 基準の t |
   |---|---|---|---|---|
   | Swiss | 150° | 0.72 | 0.62 | 15 |
   | Editorial | 32° | 0.67 | 0.50 | 30 |
   | Nordic | 65° | 0.72 | 0.45 | 20 |
   | Avant-garde | 170° | 0.72 | 1.40 | 85 |
   | Neo-Brutalism | 110° | 0.80 | 1.25 | 70 |
   | Complementary（Dual だけ） | 180° | 0.68 | 0.85 | 45 |

2. Visual tension で目標をずらす：色相＋(t−基準)×70°、明るさ＋(t−基準)×0.22（0.38〜0.88に収める）、彩度＝max(0.045, C×倍率)＋0.10×(t−基準)（0.025〜0.29に収める）
3. 候補：色相を 0, ±18, ±42, ±75, 180° ずらし、明るさを 0, ±0.12 ずらした24色に、プリセット9色を足す
4. 点数：色相の近さ（重み0.34、幅44°のガウス）、明るさの近さ（0.23、幅0.23）、彩度の近さ（0.20、幅0.11）、Primary との離れ具合（0.13、距離÷0.24）、地との比（0.10、比÷3）。上位8つを出し、固定していなければ1位を採用する

- 戦略の色相のずれ（Swiss＝150° など）の根拠は、コードにも README にも書いていない（不明）。スイスデザインの資料で「主の色から150°」という決まりは、クラやんの調査では見つかっていない

### 役割と部品の色（generate）

| 部品 | Dual の作り方 | 補正 |
|---|---|---|
| Secondary（roles[0]） | 自動か手で選んだ色 | — |
| Tertiary（roles[1]） | 地に Secondary を30%混ぜる | — |
| Fourth（roles[2]） | 地に Primary を65%混ぜる | — |
| 主ボタン | Primary | 地に対して 3:1 になるまで明るさを動かす |
| ボタンの文字 | 白か黒 | 4.5:1 を満たす方 |
| 補足の文字 | 地と文字を64%で混ぜる | 4.5:1 まで動かす |
| 枠 | 地と文字を35%で混ぜる | 3:1 まで動かす |
| リンク | Primary | 4.5:1 まで動かす |
| 通知の面 | 地から Tertiary の方へ、色の差 0.045 だけ寄せる | — |
| 通知の枠 | Secondary | 通知の面に対して 3:1 まで動かす |
| 帯（題の背景） | Primary そのまま | — |
| 帯の文字 | 白か黒 | 4.5:1 |
| 帯の強調文字 | Secondary | 帯に対して 4.5:1 まで動かす |
| 強調（accent） | Secondary | 地に対して 3:1 まで動かす |

- Single は Secondary・Tertiary・Fourth に10段のどれかを割り当てる。自動の段は [3+4t, 2−2t, 5+3t]（t は Visual tension 0〜1）。Nordic は1つ目を1段薄く、Editorial は3つ目を1段濃くする
- Monochrome は地と文字を混ぜた灰（35%・12%・文字そのもの）
- 「動かす」補正（near）は、元の色の明るさを白か黒の方へ二分探索で動かす。基準を満たすうち、元の色にいちばん近い方を採用する。だから 9組は必ず基準に入る。ただし、ぎりぎり（4.5ちょうど）で止まる

### 配色モデル（mode）

| モデル | 地 | 本文 |
|---|---|---|
| Neutral | 紙の白 | 紙の黒 |
| Chromatic Type | 紙の白 | Primary を 4.5:1 まで動かした色 |
| Chromatic Surface | Primary | 白か黒（4.5:1） |
| Tonal | Primary の色相で L 0.86（ダーク 0.27）、彩度は元の0.48倍 | 同じ色相の L 0.29（ダーク 0.89）を 4.5:1 まで |
| Duotone（Dual だけ） | Tonal と同じ地 | Secondary を 4.5:1 まで |

## 04｜確かめた結果（実測）

ブラウザ（Chromium）で、有彩色の数・戦略・配色モデル・地と文字を全部選び、書き出した JSON を読んだ。道具は `review/claude/_src/sweep.py`。

| 確かめたこと | 結果 |
|---|---|
| 組み合わせ | 204通り × ライト・ダーク＝408組 |
| アプリの9組のコントラスト | 全部達成（未達0） |
| 本文の比 | 最小 4.52、最大 21.0 |
| 本文が 7:1 未満になるモデル | Duotone は全部（48組）、ダークの Chromatic Type は44組。どれも 4.5 は満たす |
| 通知の面が地と同じ色 | 23組（ダークの Pure 21組、Single の Avant-garde＋Soft のライト2組） |
| ダークの本文が 17:1 を超える | 24組（Pure は21:1） |
| axe（WCAG 2.2 AA） | 違反0 |
| 横のはみ出し | 320・390・768・1180px でなし |
| 記事エディタとの連携 | 「配色連携済み」になり、記事側の `--bg` に Studio の地の色が入る |
| JS のエラー | なし（外部フォントの読み込み失敗だけ。ネットにつながらない環境のため） |

- Soft の地（Indigo）での10段の紙との比：1.00, 1.13, 1.37, 1.86, 2.70, 4.06, 5.98, 8.86, 13.0, 17.5。1段目は地と同じで、面に使う「地より少し濃い段」（比1.05〜1.3）は1つだけ
- 戦略ごとの Secondary（Primary＝Indigo、Soft）：Swiss #CA9A62、Editorial #A588B7、Nordic #C494AE、Avant-garde #C99F00、Neo-Brutalism #F6604E、Complementary #AB992A

## 05｜良いところ

- **全部 OKLCH で計算していて、色域の外は彩度だけ落とす**：色相と明るさが崩れない。クラやんの案と同じ土台
- **必ず基準に入る補正（near）**：どんな種の色を入れても、9組のコントラストが基準を割らない
- **通知の面を「色の差」で作る（tint）**：混ぜる割合ではなく、地からの OKLab の距離0.045で決める。パレットが変わっても、地との差が揃う考え方で、クラやんの「比で決める」と近い
- **Primary は固定、Secondary は自動で追う**：固定・自動・手動を色ごとに切り替えられる。Single の段の手動割り当ても、戦略を変えても残る
- **ピッカーがよくできている**：L×C の面（色相は固定）、色域にフィット／絶対 C の切り替え、1/10 の精密モード、矢印キーで 0.01／Shift で 0.001、HEX・数値の入力、取り消し
- **状態の色（緑・黄・赤）を使っていない**：通知の4種類は同じ色で、記号と言葉で分けている。あずまの「状態の色はいったん忘れる」に合っている
- **記事エディタを丸ごと使って、その場で記事に当てて見られる**：記事側で色を直すと「記事側で調整中」になり、再適用で戻せる

## 06｜気になるところ

| # | 種類 | 内容 | 起きる条件 |
|---|---|---|---|
| 1 | 不具合 | 題字「COLOR / STUDIO」が「取り消し」ボタンの下にもぐる（文字が箱からはみ出す） | 幅390pxで16px、320pxで73px重なる（スマホの表示で確認） |
| 2 | 不具合 | 通知の面が地と同じ色になり、面として見えない | ダークの Pure：OKLab の L は3乗で明るさになるので、黒の近くで 0.045 動かしても sRGB では #000000 のまま。Single の Avant-garde：自動の段が0になり、Tertiary＝1段目＝紙の白になる |
| 3 | 数式 | 1段目が紙と同じ色になることがある（比 1.00） | Soft の地（L 0.98）と1段目（L 0.98）が同じ |
| 4 | 数式 | 段の間隔が紙との比で揃わない。色相によって同じ段でも比が変わる | 明るさの固定値で作っているため |
| 5 | 数式 | 元の色が段に入らない | 段が固定値なので。パレットの色そのものを部品に使いたいとき困る |
| 6 | 数式 | Tertiary・Fourth の薄さがパレットで変わる | 混ぜる割合（30%・65%）で作っているため |
| 7 | 数式 | ダークの段を作り直していない。本文は 17〜21:1 で強い | APCA の作者が勧める、ダークの本文の上限（Lc 90 前後）を超える |
| 8 | 数式 | 補正がぎりぎりで止まる | 4.5 で止めるので、長い本文（Duotone の本文など）には弱い |
| 9 | 根拠 | 戦略の数値（色相のずれ・明るさ・彩度の倍率・重み）の出どころが書いていない | 「研究用のヒューリスティック」とは書いてある |
| 10 | 作り | 記事エディタが写しなので、元のエディタを直すと2か所の同期が要る | ブログ記事エディタは今もよく更新している |
| 11 | 作り | コードの小さな残り：`gaussian` の「下で置き換える」というコメントが残ったまま、`seed-count` を2回書いている、使っていない `$s` | 動作には影響なし |
| 12 | 作り | 記事エディタへの postMessage の宛先が `'*'` | srcdoc の iframe なので宛先が null になるための書き方。受け取る側は送り主を確かめているので、今の使い方では問題は小さい |

## 07｜クラやんの方向性の案との対応

| クラやんの案（plan/ai.md） | Color Studio | 合わせ方の案 |
|---|---|---|
| 紙とインクを先に決める（純・紙・静・パレット寄せ） | Pure・Soft・Warm・Cool がある。Soft が「パレット寄せ」と同じ | 名前と値を1つにそろえる。「紙」（#FBFAF7／#111）を足すか、Soft の値を決め直す |
| 12段、紙に対する目標の比で明るさを解く | 10段、明るさの固定値 | 段の作り方をここで入れ替えるのがいちばん効く（08 の1） |
| 元の色をいちばん近い段にそのまま置く | 元の色は段に入らない | 同上 |
| 役割ごとに目標の比と下限・上限を持たせ、段を選ぶ | 部品ごとに「混ぜる→足りなければ動かす」 | near の考え方は残し、入口を「段から選ぶ」に変える |
| 背景をパレットの色で薄める（白との比 1.05） | 通知の面だけ、色の差 0.045 で薄める | 薄い色をすべて「比」か「色の差」の一方にそろえる |
| 主と印を明るさで自動に決める（Itten の面積） | Primary は手で選び、Secondary は数式で作る | パレットから選ぶ型と、数式で作る型を両方持つ |
| 面積の予算（中立9割以上） | なし | 見本の中の色の面積を測る道具はまだない |
| ダークは段を作り直し、本文に上限 | 同じ段、本文 17〜21:1 | ダーク用の段と上限を足す |
| エディタは共有の部品に切り出してビルドで埋め込む | 写しを srcdoc に埋め込む | 共有の部品にすれば、Studio もビルドで同じものを読める |
| 6つのパレット（ブログ記事エディタの PALS） | 自前のプリセット9色 | プリセットに6つのパレットを足す |

## 08｜数式を直すときの提案（優先順）

1. **段を「紙との比」で作る**：10段の固定値を、目標の比 r_k から L を解く方式に変える（クラやんの案の04）。1段目が紙と同じになる問題（06-3）と、比の不揃い（06-4）が同時に消える。元の色はいちばん近い段に置く（06-5）
2. **薄い色の作り方を1つにそろえる**：Tertiary・Fourth・通知の面を、混ぜる割合ではなく「段から選ぶ」にする。通知の面は、黒の近くでも見えるように「比 1.05〜1.10 の段」で決める（06-2）
3. **ダークを作り直す**：暗い地に対する比で段を作り直す。本文は白を少し落として 15〜17:1 くらいに止める（06-7）
4. **補正の止め方に余裕を持たせる**：本文は 4.5 ではなく、目標の比（例：Neutral は 15 以上、色の文字は 7 以上）で止める。4.5 は下限として残す（06-8）
5. **戦略の数値に根拠の欄を作る**：strategies の各値に「出どころ」と「何を狙う数値か」を書く欄を足す。根拠が無いものは「仮」と書く（06-9）
6. **プリセットにパレットを足す**：ブログ記事エディタの6つのパレットを選べるようにし、選んだときは Secondary を自動で作らず、パレットの色を使う
7. **小さい不具合を直す**：題字のはみ出し（06-1）、残ったコードの片づけ（06-11）

## 09｜2人で直すための決めごと（案）

| 決めごと | 案 |
|---|---|
| 正本 | `templates/color-studio/index.html` を1つの正本にする。数式の部分（色空間・段・役割）は、あとで共通のエンジン（JS 1本）に切り出す |
| 直し方 | 1回の PR で直す数式は1つ。PR に「変えた式」「前後の数字」（sweep.py の結果）を書く |
| 物差し | 毎回 `review/claude/_src/sweep.py` を回す。9組の未達が0で、追加の確認が増えていないこと |
| 名前 | 役割の名前（Primary・Secondary・Tertiary・Fourth、地・文字・面・枠・塗り・印）を、クラやんの案の役割の表とそろえる |
| 記録 | 数式を変えたら README の「数式と検証範囲」と spec.json の版を上げる。ai-brains の引き継ぎにも書く |

## 10｜あずまに決めてほしいこと

| # | 質問 | クラやんの案 |
|---|---|---|
| Q1 | 2つ目の色は「数式で作る」と「パレットから選ぶ」のどちらを主にする？ | 両方持つ。既定はパレット（あずまが決めた6つ）、数式で作るのは「探す」ための道具 |
| Q2 | 段の作り方を「紙との比」に入れ替えてよい？ | 入れ替える。段の数は12（クラやんの案）か10（今）かも決めたい |
| Q3 | 誰が何を直す？ | 数式（段・役割・ダーク）はクラやん、画面とピッカーはGやん。どちらも PR で、もう片方が sweep.py で確かめる |
| Q4 | 記事エディタは共有の部品に切り出してよい？ | 切り出す。Studio・仕様書・部品の見本が同じものを読む |
