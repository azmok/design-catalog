---
author: Claude (クラやん)
created: 2026-12-06
status: direction-draft
language: ja
human_companion: human.html
origin: あずまの依頼（2026-12-06 16:43）「実装する前に、どういう方向性で実装していくか一度まとめてほしい」
parent: ../ai.md（色とパレットの原理：調査のまとめ）
---

# 色のエンジンと編集パネル：実装の方向性（案）
作成：クラやん（Claude）｜2026-12-06 JST｜状態：方向性の案（まだ作っていない）

## 01｜結論

作るものは3つで、①色のエンジン → ②エディタの移植 → ③カラーパネルの順に進める。今回の範囲は「文字は黒、ダークは白」の型だけ。色地に白抜きの型とデュオトーンは、あとで同じエンジンに足す。

- **① 色のエンジン**：パレットの色から、白と黒の組・各色の12段・部品ごとの色を数式で決める。JavaScript 1本にして、ブラウザ（パネル）とビルド（Node）の両方で同じものを使う
- **② エディタの移植**：ブログ記事エディタの編集機能（選択・グリッド・ベースライン・履歴・お気に入り・CSS 書き出しなど）を、ja-a11y の仕様書（human.html）と部品の見本（components.html）に入れる。3つのページが同じ部品を読むように、エディタを共有の部品に切り出す
- **③ カラーパネル**：エディタのパネルに「カラー」タブを足す。最初はプリセット（6つのパレット × 色の数 × 白黒のプリセット）、次に役割ごとの上書き、そのあとカスタム色とカラーピッカー
- 決めてほしいことは6つ（11）。どれも既定の案を書いたので、返事が無くても①は作り始められる

## 02｜前提：あずまの指示の整理

| 指示 | この案での扱い |
|---|---|
| 既存のパレットの作り方と、Apple 系の状態の色（緑・黄・赤）はいったん忘れる | ja-a11y の今の6プリセットの計算と固定の状態の色は使わず、エンジンで作り直す |
| 地と文字（白と黒）を先に決める。#000 か #111 か、#FFF かクリームか | ステップ1「紙とインク」を最初に置き、白黒の組を独自のプリセットにする（03） |
| パレットの白・黒は除外し、白と黒を主にする | パレットの白っぽい色・黒っぽい色は「その他の色」に入れない。紙とインクは独自に作る（パレットの色をほんの少し混ぜる案はある） |
| 背景はパレットの1色を薄めた色。どのパレットでも良い薄さになる式で | 「白に対するコントラスト比」で薄さを決める。混ぜる割合で決めないので、どのパレットでも同じ明るさに見える（04） |
| 主の2色から薄い色を何段も作り、部品に合う濃さを選ぶ | 各色を12段にして、部品ごとの目標のコントラストで段を選ぶ（04・05） |
| モノトーン・白黒＋1色・＋2色・＋3色 | 色の数ごとの型を作る（06）。その他の色は3色まで |
| 文字を黒以外にする型・デュオトーン | 今回は作らない。あとで同じエンジンに「型」として足す |
| ブログ記事エディタの機能をそのまま移植し、パネルでカラーパレット・カスタム色・カラーピッカーを扱う | ② と ③（08・09） |

## 03｜全体の流れ

### 図：パレットから部品の色までの流れ（VIS-plan-pipeline）
- 表現型: flow（左から右）
- 意図・視覚的な意味: 先に紙とインクを決め、それを地にして段を作り、段から部品の色を選ぶ。最後に数値で確かめる

**再現用 SVG（VIS-plan-pipeline）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 196" role="img" aria-label="パレットから部品の色までの流れ" width="800" height="196" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">パレットから部品の色まで（左から右へ）</text><rect x="24" y="56" width="136" height="92" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="36" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">入力</text><text x="36" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">パレット・色の数</text><text x="36" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">紙とインクの選択</text><line x1="161" y1="102" x2="175" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="176" y="56" width="136" height="92" rx="10" style="fill:var(--accent,#075056);fill-opacity:.10;stroke:var(--accent,#075056);stroke-width:2"/><text x="188" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">紙とインク</text><text x="188" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">白（地）と黒（文字）</text><text x="188" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">ダークも同じ組から</text><line x1="313" y1="102" x2="327" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="328" y="56" width="136" height="92" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="340" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">12段</text><text x="340" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">中立1本＋各色</text><text x="340" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">紙との比で明るさ</text><line x1="465" y1="102" x2="479" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="480" y="56" width="136" height="92" rx="10" style="fill:var(--accent,#075056);fill-opacity:.10;stroke:var(--accent,#075056);stroke-width:2"/><text x="492" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">役割</text><text x="492" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">部品ごとに段を選ぶ</text><text x="492" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">目標の比に最も近い段</text><line x1="617" y1="102" x2="631" y2="102" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="632" y="56" width="136" height="92" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="644" y="84" font-size="14" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">確かめる</text><text x="644" y="108" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">WCAG・APCA・面積</text><text x="644" y="126" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">割れたら段を動かす</text><text x="24" y="180" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">色付きの箱（紙とインク・役割）が、あずまの決めごとが入るところ</text></svg>
```

1. **入力**：パレット（6つのプリセット、あとでカスタム）、色の数（0〜3）、紙とインクのプリセット、背景を色で薄めるか
2. **紙とインク**：白（地）と黒（文字）を決める。ダークは同じ組から作る
3. **段**：中立（灰）1本と、その他の色それぞれを12段にする。段の明るさは「紙に対するコントラスト」で決める
4. **役割の割り当て**：部品ごとの役割（背景・面・枠・文字・塗り・印…）に、どの色のどの段を使うかを式で選ぶ
5. **確かめる**：WCAG 2 の比と APCA の値、面積の割合を計算して表にする。基準を割ったら段を動かす

## 04｜ステップ1・2：紙とインク、段を作る

### 紙とインク（白と黒）のプリセット

### 図：白と黒の候補（VIS-plan-paper-ink）
- 表現型: swatch（候補を並べる）
- 意図・視覚的な意味: 純白・純黒から少し和らげた組まで、同じ物差し（コントラスト比と OKLCH の明るさ）で比べる

**再現用 SVG（VIS-plan-paper-ink）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 262" role="img" aria-label="白と黒の候補の比較" width="800" height="262" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">白と黒の候補（同じ物差しで比べる）</text><rect x="24" y="52" width="176" height="120" rx="12" style="fill:#FFFFFF;stroke:var(--edge,#6F7E84);stroke-width:1"/><text x="40" y="96" font-size="26" font-weight="700" style="fill:#000000">本文 Aa</text><text x="40" y="124" font-size="12" style="fill:#000000">#FFFFFF ／ #000000</text><text x="40" y="152" font-size="12" font-weight="600" style="fill:#000000">比 21.0</text><text x="24" y="196" font-size="13" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">純</text><text x="24" y="214" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">L 1.000 ／ 0.000</text><rect x="214" y="52" width="176" height="120" rx="12" style="fill:#FBFAF7;stroke:var(--edge,#6F7E84);stroke-width:1"/><text x="230" y="96" font-size="26" font-weight="700" style="fill:#111111">本文 Aa</text><text x="230" y="124" font-size="12" style="fill:#111111">#FBFAF7 ／ #111111</text><text x="230" y="152" font-size="12" font-weight="600" style="fill:#111111">比 18.1</text><text x="214" y="196" font-size="13" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">紙</text><text x="214" y="214" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">L 0.985 ／ 0.178</text><rect x="404" y="52" width="176" height="120" rx="12" style="fill:#F7F7F5;stroke:var(--edge,#6F7E84);stroke-width:1"/><text x="420" y="96" font-size="26" font-weight="700" style="fill:#161616">本文 Aa</text><text x="420" y="124" font-size="12" style="fill:#161616">#F7F7F5 ／ #161616</text><text x="420" y="152" font-size="12" font-weight="600" style="fill:#161616">比 16.9</text><text x="404" y="196" font-size="13" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">静</text><text x="404" y="214" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">L 0.976 ／ 0.200</text><rect x="594" y="52" width="176" height="120" rx="12" style="fill:#121212;stroke:var(--edge,#6F7E84);stroke-width:1"/><text x="610" y="96" font-size="26" font-weight="700" style="fill:#E6E6E6">本文 Aa</text><text x="610" y="124" font-size="12" style="fill:#E6E6E6">#121212 ／ #E6E6E6</text><text x="610" y="152" font-size="12" font-weight="600" style="fill:#E6E6E6">比 15.0</text><text x="594" y="196" font-size="13" font-weight="700" text-anchor="start" style="fill:var(--ink,#16232A)">ダーク（案）</text><text x="594" y="214" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">L 0.182 ／ 0.925</text><text x="24" y="246" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">L は OKLCH の明るさ（0＝黒、1＝白）。ダークの文字は少し落とした白（にじみを抑える）</text></svg>
```

| プリセット案 | 白（地） | 黒（文字） | 比 | 性格 |
|---|---|---|---|---|
| 純 | #FFFFFF（L 1.000） | #000000（L 0.000） | 21.0 | スイスの強い対比。ポスター的。長文では強すぎる場合がある |
| 紙 | #FBFAF7（L 0.985、わずかに暖かい） | #111111（L 0.178） | 18.1 | 紙に黒インクの読み心地。既定の候補 |
| 静 | #F7F7F5（L 0.976） | #161616（L 0.200） | 16.9 | さらに柔らかい。長時間読む画面向け |
| パレット寄せ | 白に主の色を少し（彩度 C≦0.01） | 黒に主の色を少し | 計算 | パレットの気配が全体に出る |

- 白と黒は OKLCH（明るさ L・彩度 C・色相 H）で作る。L を決め、C は 0〜0.012（色を混ぜるときだけ）、H は暖かい白なら約90°、パレット寄せなら主の色の色相
- 本文の比の帯：ライトは 15〜21:1、APCA でおよそ Lc 95〜106 を目安にする
- ダーク：地は濃い灰（Material の #121212 は L 0.182）、文字は白を少し落とした色。APCA の作者が試している Lc −85〜−90 を本文の上限の目安にする（白文字のにじみを抑える）
- APCA の作者の「地を 80〜85% の白にして、周りに純白を置く」案は、パネルで試せる選択肢にする

### 12段を作る

### 図：12段と役割（VIS-plan-ramp-roles）
- 表現型: scale + mapping（段の帯と、役割への矢印）
- 意図・視覚的な意味: 1色を12段にし、部品の役割ごとに「紙とのコントラスト」で段を選ぶ。元の色はいちばん近い段にそのまま置く

**再現用 SVG（VIS-plan-ramp-roles）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" role="img" aria-label="1色を12段にして役割に割り当てる図" width="800" height="260" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="13.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">Deep Sea Green #075056 を、紙 #FBFAF7 に対する比で12段にした試作</text><rect x="24" y="52" width="56" height="64" rx="8" style="fill:#EEF6F7;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="52" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">1</text><text x="52" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.05</text><text x="52" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#EEF6F7</text><line x1="52" y1="178" x2="52" y2="196" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="52" y="212" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">地</text><rect x="86" y="52" width="56" height="64" rx="8" style="fill:#E6F1F3;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="114" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">2</text><text x="114" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.10</text><text x="114" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#E6F1F3</text><line x1="114" y1="178" x2="114" y2="196" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="114" y="212" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">面</text><rect x="148" y="52" width="56" height="64" rx="8" style="fill:#D9EBED;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="176" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">3</text><text x="176" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.18</text><text x="176" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#D9EBED</text><line x1="176" y1="178" x2="176" y2="196" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="176" y="212" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">強い面</text><rect x="210" y="52" width="56" height="64" rx="8" style="fill:#CDE3E6;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="238" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">4</text><text x="238" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.28</text><text x="238" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#CDE3E6</text><rect x="272" y="52" width="56" height="64" rx="8" style="fill:#B9D8DB;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="300" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">5</text><text x="300" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.45</text><text x="300" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#B9D8DB</text><rect x="334" y="52" width="56" height="64" rx="8" style="fill:#A3CACE;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="362" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">6</text><text x="362" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">1.69</text><text x="362" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#A3CACE</text><line x1="362" y1="178" x2="362" y2="196" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="362" y="212" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">区切り線</text><rect x="396" y="52" width="56" height="64" rx="8" style="fill:#82B4BA;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="424" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">7</text><text x="424" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">2.19</text><text x="424" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#82B4BA</text><rect x="458" y="52" width="56" height="64" rx="8" style="fill:#609BA1;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="486" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">8</text><text x="486" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">3.00</text><text x="486" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#609BA1</text><line x1="486" y1="178" x2="486" y2="196" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="486" y="212" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">輪郭</text><rect x="520" y="52" width="56" height="64" rx="8" style="fill:#3D7B82;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="548" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">9</text><text x="548" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">4.62</text><text x="548" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#3D7B82</text><line x1="548" y1="178" x2="548" y2="196" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="548" y="212" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">塗り</text><rect x="582" y="52" width="56" height="64" rx="8" style="fill:#2C6B72;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="610" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">10</text><text x="610" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">5.83</text><text x="610" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#2C6B72</text><rect x="644" y="52" width="56" height="64" rx="8" style="fill:#075056;stroke:var(--accent,#075056);stroke-width:2.5"/><text x="672" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">11</text><text x="672" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">8.78</text><text x="672" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#075056</text><line x1="672" y1="178" x2="672" y2="196" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="672" y="212" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">文字</text><rect x="706" y="52" width="56" height="64" rx="8" style="fill:#013438;stroke:var(--edge,#6F7E84);stroke-width:0.75"/><text x="734" y="136" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--ink,#16232A)">12</text><text x="734" y="152" font-size="10.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">12.98</text><text x="734" y="168" font-size="9.5" text-anchor="middle" style="fill:var(--muted,#53626A)">#013438</text><text x="24" y="244" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">上の数字は紙との比。太枠が元の色（11段目に置く）。下は役割の初期値（05 の表）</text></svg>
```

- **段の明るさ**：段 k の紙に対する目標の比 r_k を先に決め、その比になる OKLCH の L を二分探索で解く（Leonardo・Ström と同じ考え方）。初期値の案：r = 1.05, 1.10, 1.18, 1.28, 1.45, 1.70, 2.2, 3.0, 4.6, 5.8, 8.0, 13
- **彩度**：真ん中の段で最大、両端で小さくする山形の式。表示できる範囲を超えたら、表示できる最大値まで落とす
- **色相**：明るい段ほどわずかにずらす（Ström の +5° の補正を参考に、後で目で調整）
- **元の色の扱い**：パレットの元の色は、比がいちばん近い段にそのまま置く（その段を「キーの段」と呼ぶ）。パレットの色が崩れない
- **試作の結果（上の図）**：Deep Sea Green（#075056）は紙との比が 8.8 なので11段目に入る。暗い色は「文字」の段に、明るい色（Blaze Orange など）は「塗り」より薄い段に入る。だから「主ボタンの塗り＝キーの段」と決め打ちせず、05 の役割の表で段を選び直す
- **中立（灰）の段**：同じ式で彩度をほぼ0にする。主の色を少し混ぜるかはプリセットで選ぶ
- **背景をパレットの色で薄める式**：背景＝主の色の1段目（白との比 1.04〜1.06、彩度は C≦0.02 に抑える）。比で決めるので、どのパレットでも同じくらいの薄さに見える。オフにすると紙の白をそのまま使う

## 05｜ステップ3：役割に段を割り当てる

### 役割の表（今回の型：文字は黒）

| 役割 | 使う系列 | 段（初期値） | 目標の比（基準の地に対して） |
|---|---|---|---|
| ページの地 | 紙、または主の1段目 | 1 | 白との比 1.00〜1.06 |
| 面（カード・見本） | 中立 | 2 | 1.08〜1.15 |
| 強い面（コード・選択中） | 中立 | 3 | 1.15〜1.25 |
| 細い区切り線 | 中立 | 6 | 1.4〜1.8（飾り） |
| 入力欄の枠・部品の輪郭 | 中立 | 8 | 3.0 以上 |
| 本文 | インク | — | 15 以上（ライト）、Lc −85〜−90（ダーク） |
| 補足の文字 | 中立 | 11 | 4.5 以上（目標 6〜7） |
| リンク・主の文字 | 主 | 11 | 4.5 以上 |
| 主ボタンの塗り | 主 | 9（またはキーの段） | 地に対して 3.0 以上 |
| 主ボタンの文字 | 白かインク | — | 塗りに対して 4.5 以上（輝度で白黒を切り替え） |
| 主の薄い面（チップ・選択） | 主 | 3 と 11 の組 | 面 1.15〜1.3、文字 4.5 以上 |
| 印（1か所） | 印 | キーの段 | 地に対して 3.0 以上 |
| 副・第4（区分・グラフ） | 副・第4 | 9 と 3 | 塗り 3.0 以上、面と文字の組は主と同じ |
| フォーカス | 主 | 8〜9 | 地と面の両方に 3.0 以上 |

### 段の選び方（式）

- 役割ごとに「目標の比」と「下限・上限」を持たせ、候補の段のうち目標にいちばん近く、下限・上限に入るものを選ぶ：s* = argmin |r(s) − r目標|（r下限 ≦ r(s) ≦ r上限）
- どの段も入らないときは、いちばん近い段の明るさだけを動かした色を作り、パネルに「調整した」と印を出す
- 白文字か黒文字か：塗りの輝度が切り替え点より暗ければ白、明るければインク。両方の比を計算して、4.5 以上のうち比の高い方を選ぶ

### どの色を主・印にするか（自動の初期値）

- Itten の「面積は明るさの逆数」を使う：その他の色をキーの段の明るさ（OKLCH の L）で並べ、暗い色ほど面積の大きい役割（主：塗り・リンク）に、明るい色ほど小さい役割（印：1か所）にする
- 明るさが近いときは、彩度の高い方を印にする
- あずまが手で入れ替えられる（パネルで「主」「印」を選び直す）

### 面積の予算（スイス × 60-30-10 の読み替え）

- 中立（紙・面・文字）で画面の9割以上、その他の色の合計で1割以下を目安にする
- 印は1画面に1か所
- エディタで画面の中の色の面積を測り、予算を超えたら警告を出す（強制はしない）

### ケースバイケースの決め方

- 部品を「大きい面」「小さい印」「文字」の3種に分ける。大きい面ほど薄い段（1〜3）、文字は濃い段（11〜12）、塗りと印はキーの段（9 前後）
- 同じ色を、意味の違う部品に使わない（Apple の「1つの色に複数の意味を持たせない」）

## 06｜色の数ごとの型（今回の範囲）

| 型 | 使う系列 | 主な役割 |
|---|---|---|
| モノトーン | 紙・インク・中立 | すべて中立。強調は太さ・大きさ・位置で（スイスの考え） |
| 白黒＋1色 | ＋主 | 主＝リンク・主ボタン・フォーカス・選択。印も主で兼ねる |
| 白黒＋2色 | ＋主・印 | 主は上と同じ。印は1か所だけ（題の上の帯・今いる場所） |
| 白黒＋3色 | ＋主・印・副 | 副は区分・グラフ・タグの2つ目。主と同じ使い方はしない |

- 色の数を増やしても、主と印は変わらない（増えた色が下に足される）
- 背景を色で薄める設定は、どの型でも使える（主の1段目）

## 07｜ダークモード

- 紙とインクを入れ替え、地は濃い灰、文字は少し落とした白にする
- 段は暗い地に対するコントラストで作り直す（段の向きが逆になる）。彩度は少し落とす
- 本文は上限（Lc −85〜−90 の目安）を超えないようにする
- 役割の表と選び方の式は、ライトと同じものを使う

## 08｜エディタの移植（ブログ記事エディタ → ja-a11y の2ページ）

- **移すもの**：ツールバー（閲覧・選択・列グリッド・ベースライン・モジュール行・取り消し・やり直し・パネル・はみ出しチェック・ショートカット一覧）、パネル（プロパティ・スウォッチ・レイアウト・ライブラリ・履歴）、選ぶ範囲（その要素・同じタグ・同じクラス・親クラス＋タグ・自由なセレクタ）、お気に入りと CSS の書き出し、指とマウスの操作の決まり（10px でドラッグ、44px のボタンなど）
- **作り方の案**：ブログ記事エディタの JavaScript と CSS を共有の部品（例：`templates/_shared/editor/`）に切り出す。正本はそこ1か所にして、3つのページ（ブログ記事エディタ・ja-a11y の仕様書・部品の見本）にはビルドで埋め込む。1つ直せば3つとも直る
- **ページごとの違い**：仕様書は本文（読み物）が中心、見本は部品が中心。どちらにも「スウォッチ」を残し、カラーパネルに置き換えていく
- **共通 UI との関係**：ai-brains の「GUI 編集モード」（管理者だけが本番のサイトを直すもの）とは別物。こちらはカタログの見本で自由に試す道具

## 09｜カラーパネル（Photoshop 風）

| 段階 | 中身 |
|---|---|
| 1. プリセット | パレット6つ × 色の数（0〜3）× 紙とインクのプリセット × 背景を色で薄めるか。選ぶとページ全体の色がその場で変わる |
| 2. 見える化 | 各系列の12段の帯、役割ごとの色・段の番号・比（WCAG と APCA）のバッジ、面積の割合 |
| 3. 上書き | 役割ごとに別の段を選ぶ。主と印の入れ替え。上書きは履歴とお気に入りに入る |
| 4. カスタム色 | HEX の入力、ブラウザのカラーピッカー（input type=color）、OKLCH の3本のスライダー。対応ブラウザではスポイト（EyeDropper API） |
| 5. 画像から色（任意） | 画像を読み込んで代表色を抜き、パレットにする（Material と同じ「量子化」の考え） |
| 書き出し | tokens.css・Tailwind の theme・JSON（AI 用）。ja-a11y の tokens をこれで置き換える |

## 10｜段取り

| 段 | やること | 確かめ方 |
|---|---|---|
| A | 色のエンジン（紙とインク・12段・役割の選択・比と APCA の計算） | 6パレット × 4型 × ライト・ダークの表を出し、全部の役割が基準に入るか |
| B | エディタを共有の部品に切り出し、ブログ記事エディタがこれまでどおり動くこと | ブログ記事エディタの既存の確認（はみ出し・指の操作）を全部やり直す |
| C | ja-a11y の仕様書と見本にエディタを入れる | 2ページで選択・グリッド・履歴・書き出しが動く |
| D | カラータブ（段階1〜3） | 切り替えてページ全体の色が変わる、上書きが履歴に入る、axe 違反0 |
| E | カスタム色とピッカー（段階4）、画像から色（段階5、任意） | 任意の色を入れても、役割が基準に入るか、入らないときに印が出るか |
| F | ja-a11y の色を置き換え、状態の色の扱いを決め直す | 仕様書の規則（IR-06 など）を新しい色の原理に合わせて直す |

## 11｜あずまに決めてほしいこと

| # | 質問 | クラやんの案 |
|---|---|---|
| Q1 | 紙とインクのプリセットはどれを入れる？既定は？ | 純・紙・静・パレット寄せの4つ。既定は「紙」（#FBFAF7 と #111） |
| Q2 | 段の数 | 12段（Radix と同じ。役割の表がそのまま使える） |
| Q3 | 背景をパレットの色で薄めるのを既定にする？ | 既定はオン、薄さは白との比 1.05 |
| Q4 | エディタの共有の方法 | 共有の部品に切り出し、各ページへはビルドで埋め込む |
| Q5 | コントラストの基準 | WCAG 2 の AA を下限、APCA を目安（ダークの上限など） |
| Q6 | 画像から色を抜く機能は今回いる？ | 段階5に回す（まずプリセットとピッカー） |

## 12｜注意

- APCA は WCAG 3 の草案で使われている方法で、まだ正式な基準ではない。下限は WCAG 2 で守る
- OKLCH では表示できない色（範囲の外）が出るので、彩度を落として範囲に戻す処理が要る
- ブログ記事エディタは約13万字の1ファイル。切り出しで壊さないよう、B の段で既存の確認を全部やり直す
- 「文字を黒以外にする型」「デュオトーン」は今回作らないが、役割の表と選び方の式はそのまま使える形にしておく
