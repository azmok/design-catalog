---
author: Claude (クラやん)
created: 2026-12-06
status: research-summary
language: ja
human_companion: human.html
origin: あずまの依頼（2026-12-06 16:31）「スイスデザインの原理原則に従って、新しくカラーパレットのプリンシプルを作りたい。その前に、徹底的に調べて情報をまとめてほしい」
next: この調査をもとに、あずまと独自の色の原理（数式とフロー）を作る。ja-a11y の今の色（6つのプリセット・状態の色）はその結果で置き換える
---

# 色とパレットの原理：調査のまとめ
作成：クラやん（Claude）｜2026-12-06 JST｜状態：調査のまとめ（原理はまだ作っていない）

## 00｜この資料の位置づけ

結論：スイスデザインと、その源流（Itten・Albers）、今のデザインシステム（Material 3・Radix・USWDS・Adobe Leonardo・Stripe・Apple）、読みやすさの研究（APCA・極性・ハレーション）を読み、色の決め方を「抽象度の段」と「あずまの問い」の2つの切り口で整理した。原理そのもの（数式・フロー）はまだ作っていない。次の段で作る。

- 調べた理由：あずまは、スイスデザインの原則に沿って、文字色と背景色から順に決めていく独自の色の原理を作りたい。その前に、既にある考え方を全部集める
- 読んだもの：一次情報（本人・公式の文書）を優先した。Itten と Gerstner の本は今回読めず、要約や書評などの二次情報で補った（出典の表に明記）
- この資料で「分かったこと」と「まだ誰も決めていないこと」を分けた（04）。後者が、あずまが独自に作る部分になる
- 親の資料：情報デザインの研究（`research/information-design/claude/`）と ja-a11y。この資料は視覚デザインの柱の最初の調査

## 01｜要点（12個）

1. **スイスデザインの色は「少なく・平らに・役割で」**：スイス国立図書館は、この様式の特徴に、グリッドとサンセリフ、装飾のない合理的な構成、イラストの代わりの写真（多くは白黒）を挙げている（SN1）。Hofmann は白黒で組むことが多かった（SN2）。初期の作品は2〜3色に絞ることが多かった（二次 SD1）。赤・黒・白は典型だが、決まりではない（スキル swiss-design の P9）
2. **色は「段階のある系列」として組むのがスイスの伝統**：Lohse は 1943 年からモジュールと系列による色の作品を作り、色の配置を数学的な規則だけで決めた（SL1〜SL3）。Gerstner は色相環に幾何学を重ねて配色を作る考え方を示した（二次 SG1）。どちらも「1色ずつ選ぶ」のではなく「色を生む規則を先に作る」
3. **色は周りで変わる**：Albers は、同じ色が背景によって2色に見えることを示し、色の体系より先に「色は欺く」と知るべきだとした（AL1）。だから原理は、色単体ではなく「隣り合う2色の関係」で書く必要がある
4. **Itten の7つの対比**：色相・明暗・寒暖・補色・同時・彩度・面積（IT1〜IT3）。UI で数式にしやすいのは「明暗」と「面積」
5. **面積の比は明るさの逆数**：Goethe の明るさ（黄9・橙8・赤6・緑6・青4・紫3）から、Itten は補色の調和する面積比を出した（黄：紫＝1：3、橙：青＝1：2、赤：緑＝1：1）（IT2・IT4）。明るい色ほど面積を小さくする
6. **今のデザインシステムは「明るさの段（トーン）」を軸にする**：USWDS は 0（白）〜100（黒）の「グレード」を全色でそろえ、グレードの差が 40 で 3:1、50 で 4.5:1、70 で 7:1 になるようにしている（US1）。Material 3 も同じ考え方で、トーンの差 40・50・70 を目安にしている（M3b）
7. **段ごとに用途を決めておく**：Radix は1色を12段にし、1〜2＝背景、3〜5＝部品の地、6〜8＝枠、9〜10＝塗り（9番は白い文字が乗る前提）、11〜12＝文字、と段に役割を固定している（RX1・RX2）
8. **段は「目標のコントラスト」から逆算して作れる**：Adobe Leonardo は、背景に対するコントラスト比を先に決めて色を生成する（LE1）。Ström は、段の番号 x に対して比が r(x)=e^(3.04x) で増えるように明るさを解き、彩度は真ん中で最大の放物線、色相は明るい側へ少しずらす式を示した（ST1）
9. **知覚に合った色空間で作る**：同じ数値の明るさでも、黄は青より明るく見える（SP1）。HSL ではなく、Lab・OKLCH・OKHsl・HCT で段を作るのが今の主流（SP1・OK1・ST1・M3a）。ただし OKLCH の明るさだけではコントラストは予測できない（OK2）
10. **黒は #000 か濃い灰か**：Material はダークの地に #121212 の濃い灰を勧める。影が見え、白い文字との差が少し和らぐから（MD1）。真っ白の文字は暗い地でにじむとも書いている（MD2）。APCA の作者は、ライトでは文字を #000、地を 80〜85% の白にし、周辺に純白を置く案を試している（AP3）
11. **黒地に白文字より、白地に黒文字の方が読みやすい**：「正極性の優位」として研究で示されている（PO1・PO2）。白い文字が黒い地でにじむハレーションは、乱視の人に特に強く出る（HA1）
12. **色地に文字を乗せるときは、白か黒かを計算で選ぶ**：APCA の作者は、背景の輝度 Y が 0.36 より小さければ白、大きければ黒に切り替える目安を示した（AP2）。CSS の `contrast-color()` は白か黒のうちコントラストの高い方を選ぶが、それだけで読みやすさは保証されない（CC1）。WCAG 2 の比とAPCA の値は、真ん中の明るさ（#999〜#AAA 付近）でしか一致しない（AP1）

## 02｜抽象度の段で並べる

### 図：段ごとの主な考え方（VIS-color-ladder）
- 表現型: hierarchy（上が抽象、下が具体）
- 意図・視覚的な意味: 上の段（スイス・Itten・Albers）は「なぜ・どう組むか」、下の段（USWDS・Radix・Leonardo）は「何段で・どの数値で」を受け持つ。あずまの原理は、上の段の考えを下の段の仕組みで数式にする位置にある

```mermaid
flowchart TD
  L1["L1 世界観｜色は少なく、役割で使う（スイス・Apple）／色は周りで変わる（Albers）"]
  L2["L2 原則｜7つの対比（Itten）・面積は明るさの逆数・色だけに頼らない"]
  L3["L3 モデル｜明るさの段（グレード・トーン）・役割（Radix 12段・Material の色の役割）・知覚の色空間"]
  L4["L4 規則｜段の差で比を保証（40/50/70）・目標の比から逆算（Leonardo・Ström）・白か黒かの切り替え"]
  L5["L5 具体値｜#121212・Y＜0.36 で白・黄9 紫3・Lc 60 ≒ 4.5:1"]
  L1 --> L2 --> L3 --> L4 --> L5
```

**再現用 SVG（VIS-color-ladder）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 388" role="img" aria-label="色の考え方の抽象度の段" width="800" height="388" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">色の考え方を抽象度の段で並べる</text><rect x="24" y="52" width="96" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="72" y="74" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">L1</text><text x="72" y="92" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">世界観</text><rect x="132" y="52" width="640" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="148" y="74" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">色は少なく、役割で使う・色は周りで変わる</text><text x="148" y="92" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">スイス・Albers・Apple</text><rect x="24" y="114" width="96" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="72" y="136" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">L2</text><text x="72" y="154" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">原則</text><rect x="132" y="114" width="640" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="148" y="136" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">7つの対比・面積は明るさの逆数・色だけに頼らない</text><text x="148" y="154" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">Itten・Apple</text><rect x="24" y="176" width="96" height="50" rx="10" style="fill:var(--accent,#075056);fill-opacity:.10;stroke:var(--accent,#075056);stroke-width:2"/><text x="72" y="198" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">L3</text><text x="72" y="216" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">モデル</text><rect x="132" y="176" width="640" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="148" y="198" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">明るさの段・段ごとの役割・知覚の色空間</text><text x="148" y="216" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">USWDS・Material・Radix・OKLCH</text><rect x="24" y="238" width="96" height="50" rx="10" style="fill:var(--accent,#075056);fill-opacity:.10;stroke:var(--accent,#075056);stroke-width:2"/><text x="72" y="260" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">L4</text><text x="72" y="278" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">規則</text><rect x="132" y="238" width="640" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="148" y="260" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">段の差で比を保証・目標の比から逆算・白か黒か</text><text x="148" y="278" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">USWDS・Leonardo・Ström・APCA</text><rect x="24" y="300" width="96" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="72" y="322" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">L5</text><text x="72" y="340" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">具体値</text><rect x="132" y="300" width="640" height="50" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="148" y="322" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">#121212・Y＜0.36 で白・黄9 紫3・Lc60≒4.5:1</text><text x="148" y="340" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">Material・APCA・Goethe</text><text x="24" y="372" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">色付きの段（L3・L4）が、あずまの原理を数式にするときの中心になる</text></svg>
```

### L1｜世界観：色は何のためにあるか

| 考え方 | 中身 | 出典 |
|---|---|---|
| 少なく、役割で | スイス様式は装飾を排した合理的な構成で、写真は多くが白黒（SN1）。Apple は「控えめな色の使い方は伝達を助ける」とし、1つの色に複数の意味を持たせないよう求める（AH1） | SN1・AH1 |
| 色は相対的 | 同じ色が背景で別の色に見える。色の体系より先に、色が欺くことを知る（AL1） | AL1 |
| 規則が色を生む | Lohse は「方法そのものが絵である」とし、系列の規則で色を置いた（SL3）。スキル swiss-design の P12「解ではなく、解を生む規則（トークン）を先に作る」 | SL1〜SL3・SW1 |

### L2｜原則：何を守るか

| 原則 | 中身 | 出典 |
|---|---|---|
| 7つの対比 | 色相・明暗・寒暖・補色・同時・彩度・面積。Itten は Bauhaus で演習として教えた | IT1・IT3 |
| 面積の調和 | 明るい色ほど面積を小さく。黄：紫＝1：3、橙：青＝1：2、赤：緑＝1：1。比をわざと崩すと表現が強くなる | IT2・IT4・IT5 |
| 色の数を絞る | スイスの初期作品は2〜3色が多い（二次）。Apple は toolbar で色付きの背景を1つのボタンに限り、複数に色を付けないよう求める（AH1） | SD1・AH1 |
| 色だけに頼らない | 状態は文字や形でも示す。赤は文化によって意味が違う（株価の上昇が中国語では赤） | AH1 |
| ライト・ダーク・コントラスト強めの3つで成り立つこと | Apple は自作の色にも、ライト・ダークと、それぞれのコントラスト強めを用意するよう求める | AH1 |

### L3｜モデル：色をどう組み立てるか

#### 明るさの段（グレード・トーン）

**再現用 SVG（VIS-color-scale12）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 242" role="img" aria-label="1色を12段にして段ごとに用途を決める図" width="800" height="242" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="13.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">1色を12段にして、段ごとに用途を決める（Radix の考え方。色は Deep Sea Green の色相で試作）</text><rect x="24" y="52" width="56" height="64" rx="8" style="fill:#F8FBFB;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="52" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">1</text><text x="52" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">背景</text><rect x="86" y="52" width="56" height="64" rx="8" style="fill:#EEF6F7;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="114" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">2</text><text x="114" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">控えめな背景</text><rect x="148" y="52" width="56" height="64" rx="8" style="fill:#DFF0F1;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="176" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">3</text><text x="176" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">部品の地</text><rect x="210" y="52" width="56" height="64" rx="8" style="fill:#D0EAEC;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="238" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">4</text><text x="238" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">重ねた地</text><rect x="272" y="52" width="56" height="64" rx="8" style="fill:#BCE3E6;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="300" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">5</text><text x="300" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">押した地</text><rect x="334" y="52" width="56" height="64" rx="8" style="fill:#A3D8DC;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="362" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">6</text><text x="362" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">細い枠</text><rect x="396" y="52" width="56" height="64" rx="8" style="fill:#81C9CF;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="424" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">7</text><text x="424" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">枠</text><rect x="458" y="52" width="56" height="64" rx="8" style="fill:#5CBAC1;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="486" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">8</text><text x="486" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">強い枠</text><rect x="520" y="52" width="56" height="64" rx="8" style="fill:#0D919C;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="548" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">9</text><text x="548" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">塗り</text><rect x="582" y="52" width="56" height="64" rx="8" style="fill:#0B7B84;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="610" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">10</text><text x="610" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">重ねた塗り</text><rect x="644" y="52" width="56" height="64" rx="8" style="fill:#0F646B;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="672" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">11</text><text x="672" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">弱い文字</text><rect x="706" y="52" width="56" height="64" rx="8" style="fill:#0E3639;stroke:var(--edge,#6F7E84);stroke-width:.75"/><text x="734" y="138" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">12</text><text x="734" y="156" font-size="10.5" text-anchor="middle" style="fill:var(--muted,#53626A)">強い文字</text><line x1="24" y1="176" x2="142" y2="176" style="stroke:var(--accent,#075056);stroke-width:2"/><text x="83.0" y="196" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">背景</text><line x1="148" y1="176" x2="328" y2="176" style="stroke:var(--accent,#075056);stroke-width:2"/><text x="238.0" y="196" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">部品の地</text><line x1="334" y1="176" x2="514" y2="176" style="stroke:var(--accent,#075056);stroke-width:2"/><text x="424.0" y="196" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">枠</text><line x1="520" y1="176" x2="638" y2="176" style="stroke:var(--accent,#075056);stroke-width:2"/><text x="579.0" y="196" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">塗り</text><line x1="644" y1="176" x2="762" y2="176" style="stroke:var(--accent,#075056);stroke-width:2"/><text x="703.0" y="196" font-size="12" font-weight="600" text-anchor="middle" style="fill:var(--accent,#075056)">文字</text><text x="24" y="226" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">9番は白い文字が乗る前提。11・12番は同じ色の2番の上で強いコントラストになるよう作られている（RX1・RX2）</text></svg>
```

| 仕組み | 段の数 | 段の決め方 | 出典 |
|---|---|---|---|
| USWDS | 1色につき 10段（5〜90）、白＝0・黒＝100 | 各グレードの相対輝度の幅を決めて、色をまたいで同じ明るさにする | US1 |
| Material 3 | トーン 0〜100（よく使う値は 0・10・20…100 など） | HCT（色相・彩度・トーン）。トーンは輝度で、コントラストを生む | M3a・M3b |
| Radix | 12段 | 段ごとに用途を固定。11・12 は同じ色の 2 段目の上で強い APCA コントラストを保証 | RX1・RX2 |
| Stripe・Ström | 0〜1000 | 段の番号から明るさ・彩度・色相を関数で出す | ST1・SP1 |
| Adobe Leonardo | 自由 | 背景に対する目標のコントラスト比を並べて、その比になる色を生成 | LE1 |

#### 段ごとの役割（Radix の12段）

| 段 | 役割 |
|---|---|
| 1 | アプリの背景 |
| 2 | 控えめな背景（縞の行・入れ子の面） |
| 3 | 部品の地（通常） |
| 4 | 部品の地（重ねたとき） |
| 5 | 部品の地（押した・選んだ） |
| 6 | 控えめな枠・区切り |
| 7 | 部品の枠・フォーカス |
| 8 | 強い枠（重ねたとき） |
| 9 | 塗り（最も鮮やか。白い文字が乗る前提） |
| 10 | 塗り（重ねたとき） |
| 11 | 弱い文字 |
| 12 | 強い文字 |

出典：RX1・RX2

#### 役割の名前（Material 3・Apple）

- Material 3：元の色から、主・副・第3・中立・中立の変種の5つの「鍵の色」を作り、それぞれを段の系列にする（M3a）。役割は「色」ではなく「役割」で呼ぶ（on-blue ではなく on-primary）。容器（container）と、その上に乗る色（on-container）の組でコントラストを保つ（M3a）。面は中立の系列から作る（M3a）
- Apple：iOS の背景は primary・secondary・tertiary の3段で階層を示し、文字は label・secondary・tertiary・quaternary の4段（AH1）。システムの灰色は6段（Gray〜Gray 6）を、ライト・ダーク・コントラスト強めの4通りで持つ（AH1）

#### 知覚の色空間

- HSL は知覚に合わない。同じ明るさでも黄は明るく、青は暗く見える（SP1）
- Lab（CIELAB）の L は知覚に合わせて作られた（SP1）
- OKLCH は明るさの値が知覚に近く、段を式で作りやすい（OK1）。ただし明るさだけではコントラストを予測できないので、APCA などで測る必要がある（OK2）
- OKHsl は HSL と同じ円柱の形で、明るさと彩度が知覚に合い、彩度が sRGB の範囲に正規化されている（ST1）
- HCT は Material 3 の色空間で、色相・彩度・トーンを持つ（M3a）

### L4｜規則：どう決めるか

#### 段の差でコントラストを保証する（マジックナンバー）

**再現用 SVG（VIS-color-magic-number）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 272" role="img" aria-label="段の差とコントラスト比の関係" width="800" height="272" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="13.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">段の差でコントラストが決まる（USWDS のグレード、Material のトーンも同じ考え方）</text><rect x="60.0" y="56" width="68.0" height="30" style="fill:#F0F0F0"/><rect x="128.0" y="56" width="68.0" height="30" style="fill:#D4D4D4"/><rect x="196.0" y="56" width="68.0" height="30" style="fill:#B7B7B7"/><rect x="264.0" y="56" width="68.0" height="30" style="fill:#9B9B9B"/><rect x="332.0" y="56" width="68.0" height="30" style="fill:#808080"/><rect x="400.0" y="56" width="68.0" height="30" style="fill:#666666"/><rect x="468.0" y="56" width="68.0" height="30" style="fill:#4C4C4C"/><rect x="536.0" y="56" width="68.0" height="30" style="fill:#343434"/><rect x="604.0" y="56" width="68.0" height="30" style="fill:#1D1D1D"/><rect x="672.0" y="56" width="68.0" height="30" style="fill:#080808"/><rect x="60" y="56" width="680" height="30" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1"/><text x="60.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">0</text><text x="128.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">10</text><text x="196.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">20</text><text x="264.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">30</text><text x="332.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">40</text><text x="400.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">50</text><text x="468.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">60</text><text x="536.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">70</text><text x="604.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">80</text><text x="672.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">90</text><text x="740.0" y="104" font-size="11" font-weight="400" text-anchor="middle" style="fill:var(--muted,#53626A)">100</text><text x="60" y="120" font-size="11" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">白＝0</text><text x="740" y="120" font-size="11" font-weight="600" text-anchor="middle" style="fill:var(--ink,#16232A)">黒＝100</text><line x1="128.0" y1="150" x2="400.0" y2="150" style="stroke:var(--accent,#075056);stroke-width:2.5"/><circle cx="128.0" cy="150" r="4" style="fill:var(--accent,#075056)"/><circle cx="400.0" cy="150" r="4" style="fill:var(--accent,#075056)"/><text x="412.0" y="154" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">差 40 以上 → 3:1（大きい文字・部品）</text><line x1="128.0" y1="186" x2="468.0" y2="186" style="stroke:var(--accent,#075056);stroke-width:2.5"/><circle cx="128.0" cy="186" r="4" style="fill:var(--accent,#075056)"/><circle cx="468.0" cy="186" r="4" style="fill:var(--accent,#075056)"/><text x="480.0" y="190" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">差 50 以上 → 4.5:1（本文）</text><line x1="128.0" y1="222" x2="604.0" y2="222" style="stroke:var(--accent,#075056);stroke-width:2.5"/><circle cx="128.0" cy="222" r="4" style="fill:var(--accent,#075056)"/><circle cx="604.0" cy="222" r="4" style="fill:var(--accent,#075056)"/><text x="616.0" y="226" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">差 70 以上 → 7:1（強い強調）</text><text x="24" y="256" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">グレード50の色は、白にも黒にも 4.5:1 になる（US1）</text></svg>
```

| 段の差 | 保証される比 | 使い道（Material の説明） | 出典 |
|---|---|---|---|
| 40 以上 | 3:1 | 大きい文字・副次の部品 | US1・M3b |
| 50 以上 | 4.5:1 | 本文・操作の部品 | US1・M3b |
| 70 以上 | 7:1 | 強い強調 | US1・M3b |
| グレード 50 | 白にも黒にも 4.5:1 | どちらの地にも置ける中間 | US1 |

#### 目標の比から段を逆算する（Ström の式）

- 段の番号を 0〜1 に正規化した x に対して、目標の比を r(x)=e^(3.04x) にする（ln 20.25 ≒ 3.009 に余裕を足した値）（ST1）
- 背景の輝度 Yb が 0.18 より大きい（明るい地）なら、文字の輝度は Yf=(Yb+0.05)/r−0.05。暗い地なら Yf=r(Yb+0.05)−0.05（ST1）
- 0.18 は、白にも黒にも 4.5:1 になる輝度。これで明るい地と暗い地を分ける（ST1）
- 色相は H(n)=H基準+5(1−n)：明るい段ほど少し色相をずらす（ベツォルト＝ブリュッケ効果の補正）（ST1）
- 彩度は S(n)=−4n²+4n：両端で0、真ん中で最大の放物線。中立色は最大を約0.2にする（ST1）
- ダークの地では、番号が大きいほど明るくなるよう向きを反転する（ST1）

#### 地の色に乗せる文字を、白か黒かで選ぶ

**再現用 SVG（VIS-color-text-on-color）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 256" role="img" aria-label="色地に乗せる文字の白黒の決め方の流れ" width="800" height="256" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">色地に乗せる文字を決める（調査で分かった範囲）</text><rect x="24" y="56" width="150" height="62" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="36" y="82" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">背景の色</text><text x="36" y="102" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">パレットの色・段</text><rect x="196" y="56" width="150" height="62" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="208" y="82" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">輝度 Y を出す</text><text x="208" y="102" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">相対輝度</text><rect x="368" y="56" width="190" height="62" rx="10" style="fill:var(--accent,#075056);fill-opacity:.10;stroke:var(--accent,#075056);stroke-width:2"/><text x="380" y="82" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">Y＜0.36 なら白</text><text x="380" y="102" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">それ以外は黒（AP2）</text><rect x="580" y="56" width="196" height="62" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25"/><text x="592" y="82" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">比と APCA を確かめる</text><text x="592" y="102" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">4.5:1・Lc 60 など</text><line x1="174" y1="87" x2="194" y2="87" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><line x1="346" y1="87" x2="366" y2="87" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><line x1="558" y1="87" x2="578" y2="87" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><rect x="368" y="150" width="190" height="62" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25;stroke-dasharray:5 4"/><text x="380" y="176" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">その白（黒）の値は？</text><text x="380" y="196" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">#FFF か、色を混ぜた白か（未決）</text><rect x="580" y="150" width="196" height="62" rx="10" style="fill:none;stroke:var(--edge,#6F7E84);stroke-width:1.25;stroke-dasharray:5 4"/><text x="592" y="176" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">足りないときは</text><text x="592" y="196" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">地の段を動かす（未決）</text><line x1="463" y1="118" x2="463" y2="148" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><line x1="678" y1="118" x2="678" y2="148" style="stroke:var(--muted,#53626A);stroke-width:1.25" marker-end="url(#ah)"/><text x="24" y="240" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">点線＝どの資料にも決め方が無く、あずまの原理で決める所</text></svg>
```

| 方法 | 決め方 | 注意 | 出典 |
|---|---|---|---|
| WCAG 2 の比で選ぶ | 白と黒のうち比が高い方 | 中間の明るさの青では黒が選ばれるが、実際は白の方が読みやすいことがある | CC1・AP1 |
| APCA の切り替え点 | 背景の輝度 Y＜0.36 なら白、それ以上は黒（「18% ではない」） | 簡易のガンマ 2.2 で輝度を出す近道の式 | AP2 |
| CSS `contrast-color()` | ブラウザが白か黒の高い方を選ぶ | それだけでアクセシブルとは限らない | CC1 |
| Radix の9番 | 9番は白い文字が乗る前提で作られている | 一部の明るい色（黄など）は例外で黒を使う | RX2 |
| Material の on-色 | 容器（container）と on-container の組でコントラストを保つ | 役割の組で決まり、個別に選ばない | M3a |

#### ダークモード

- 地は濃い灰（#121212）。影が見え、白い文字との差が少し和らぐ（MD1）
- 真っ白（#FFFFFF）の文字は暗い地でにじむので、少し暗い白を使う（MD2・MD3）
- 色は彩度を落とす（MD3）
- APCA の作者は、ダークの文字の最大コントラストを Lc −85〜−90 に抑える案を試している（AP3）
- Apple は、暗い環境では色が明るく鮮やかに見え、明るい環境では暗くくすんで見えるので、いろいろな照明で試すよう求める（AH1）

#### 白と黒の値

| 案 | 中身 | 出典 |
|---|---|---|
| ライト：文字 #000、地は 80〜85% の白、周辺に #FFF | 紙に黒インクで読む体験をまねる。周辺の純白で目の順応を固定する（実験中の案） | AP3 |
| ダーク：地 #121212 | Material の既定 | MD1 |
| 黒の文字を濃い灰にする | 白地の純黒は目が疲れる、という主張（研究の引用は二次） | PB1（二次） |
| 地をわずかに暖かい白にする | 本物の紙は #FFFFFF ではない、という実務の主張（二次） | OW1（二次） |

### L5｜具体値

| 値 | 意味 | 出典 |
|---|---|---|
| 黄9・橙8・赤6・緑6・青4・紫3 | Goethe の明るさの比 | IT2・IT4 |
| 黄：紫＝1：3、橙：青＝1：2、赤：緑＝1：1 | 補色の調和する面積比 | IT4 |
| グレードの差 40・50・70 | 3:1・4.5:1・7:1 | US1・M3b |
| Y＝0.18 | 白にも黒にも 4.5:1 になる輝度 | ST1 |
| Y＝0.36 | APCA の白黒の切り替え点（目安） | AP2 |
| Lc 15・30・45・60・75・90 | APCA の段階（15＝見えない境、30＝最低限の文字、60≒WCAG 4.5:1、45≒3:1、75≒7:1） | AP1・AP4 |
| #121212 | Material のダークの地 | MD1 |
| r(x)=e^(3.04x) | 段の番号とコントラスト比の関係 | ST1 |
| 60・30・10 | 主色・副色・アクセントの面積の割合（室内装飾の経験則） | RU1（二次） |

### 図：面積の比（VIS-color-extension）
- 表現型: proportion（帯の長さ＝面積）
- 意図・視覚的な意味: 明るい色ほど小さい面積でつり合う。黄は紫の1/3の面積で釣り合う

**再現用 SVG（VIS-color-extension）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 272" role="img" aria-label="補色の調和する面積の比" width="800" height="272" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#53626A)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">補色の調和する面積（明るさの逆数）</text><text x="24" y="82" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">黄：紫</text><text x="24" y="100" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">明るさ 9：3</text><rect x="150" y="56" width="140.0" height="44" style="fill:#F5C400"/><rect x="290.0" y="56" width="420.0" height="44" style="fill:#6B2E8E"/><text x="730" y="84" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">面積 1：3</text><text x="24" y="144" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">橙：青</text><text x="24" y="162" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">明るさ 8：4</text><rect x="150" y="118" width="186.7" height="44" style="fill:#F07A12"/><rect x="336.7" y="118" width="373.3" height="44" style="fill:#1F5FBF"/><text x="730" y="146" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">面積 1：2</text><text x="24" y="206" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">赤：緑</text><text x="24" y="224" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">明るさ 6：6</text><rect x="150" y="180" width="280.0" height="44" style="fill:#D62828"/><rect x="430.0" y="180" width="280.0" height="44" style="fill:#2E8B3A"/><text x="730" y="208" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#16232A)">面積 1：1</text><text x="24" y="256" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#53626A)">Goethe の明るさの比から Itten が出した比（IT2・IT4）。比をわざと崩すと表現が強くなる（IT5）</text></svg>
```

## 03｜あずまの問いと、調査で分かったこと

| あずまの問い | 調査で分かったこと | まだ決まっていない所（独自に作る） |
|---|---|---|
| 文字色と背景色を先に決めたい。黒は #000 か #111 か、白は #FFF かクリームか | ダークは #121212 が既定（MD1）。ライトは「文字 #000・地は少し暗い白・周辺に純白」案がある（AP3）。正極性の方が読みやすい（PO1） | スイスらしさ（純白・純黒の強い対比）と読みやすさ（少し和らげる）の釣り合いを、何段で選ぶか。クリームの色相をどう決めるか |
| 主色・副色から薄い色を3〜10段作り、場面で選びたい | 10段（USWDS）、12段（Radix）、0〜100のトーン（Material）が実例。段は目標のコントラストから逆算できる（LE1・ST1） | 何段にするか。段の間隔を明るさで等分するか、コントラストで等分するか |
| どの段をどこに使うかを数式にしたい | Radix の段の役割（RX1）。段の差 40/50/70 で比が決まる（US1）。Ström の式（ST1） | スイスの面積の考え（Itten の比・60-30-10）と段の役割を結ぶ式は、どこにも無い |
| モノトーン／白黒＋1色／＋2色／＋3色 | スイスは2〜3色が多い（SD1）。Material は主・副・第3の3つと中立2つ（M3a）。Apple は色を控えめに（AH1） | 色の数ごとに、どの色を地・文字・印・面に使うかの組み合わせの型 |
| 文字色を黒以外にしたい（濃い橙の地に白抜き文字など） | 白か黒かは輝度の切り替え点で選べる（AP2・CC1）。Radix の9番は白い文字が乗る前提（RX2） | 色地に乗せる「白」を #FFF にするか、少し色を混ぜた白にするか。色地を何段目にするか。その手順（フロー） |
| デュオトーンの組み合わせ | もとは印刷の2色刷り。濃い色と明るい色、または1色＋黒で作る（DU1・DU2） | UI でのデュオトーンの型（どちらを地にし、文字をどうするか）は、まとまった資料が見つからなかった |
| スイスデザインの色の原則 | 少ない色・平らな色面・役割で使う・写真は白黒が多い（SN1・SW1）。系列と規則で色を生む（SL1・SG1） | スイスの原則を UI の色のトークンに落とす具体的な手順は、まとまった資料が見つからなかった |

## 04｜既にある方法で分かること・分からないこと

### 分かること（使える部品）

- 段の作り方：知覚の色空間で、目標のコントラストから明るさを逆算する（LE1・ST1・OK1）
- 段の役割：背景・部品の地・枠・塗り・文字に、段を固定する（RX1）
- コントラストの保証：段の差で決める（US1・M3b）
- 白か黒か：輝度の切り替え点（AP2）
- ダーク：濃い灰の地、少し暗い白の文字、彩度を下げる（MD1〜MD3）
- 面積：明るさの逆数（IT4）、60-30-10（RU1）

### 分からないこと（あずまが独自に作る部分）

1. **紙とインクの組（地と文字）の選び方**：純白・純黒から「少し和らげた白・黒」まで、何段の候補から、何を基準に選ぶか
2. **色の数ごとの型**：モノトーン・＋1・＋2・＋3色のそれぞれで、どの色を地・文字・印・面・枠に使うか
3. **色地が主役の型**：地を色にしたときの、文字の白（または黒）の値と、色地の段の選び方の手順
4. **デュオトーンの型**：2色だけで地・文字・強調を組む方法
5. **スイスの面積の考えと段の役割をつなぐ式**：Itten の面積比・60-30-10 を、UI の面積（地・面・文字・印）にどう割り当てるか
6. **パレットからの自動化**：どんなパレットを入れても、上の1〜5が式で決まること

## 05｜次の段取り（提案）

1. 紙とインクの組を決める：白の候補（#FFF・わずかに暖かい白・わずかに冷たい白）と黒の候補（#000・#111・パレットの黒）を、スイスらしさと読みやすさの両方で並べる
2. 段の生成器を決める：色空間（OKLCH か OKHsl）、段の数（10〜12）、段の決め方（目標のコントラストで等分）
3. 役割の地図を作る：段の番号 → 用途（背景・面・枠・塗り・文字）
4. 組み合わせの型を作る：モノトーン、＋1色、＋2色、＋3色、色地＋白抜き、デュオトーン。それぞれに面積の割合の式を付ける
5. 判断のフローを作る：背景 → 文字の白か黒か → その白・黒の値 → 印の色、の順で決める手順
6. 6つのパレットで試して、コントラストと見た目を確かめる

## 06｜出典

| ID | 資料 | 種類 |
|---|---|---|
| SN1 | [スイス国立図書館「The International style 1950-1970」](https://www.nb.admin.ch/snl/en/home/publications-research/dossiers/swiss-poster/international-style.html) | 一次（公的機関） |
| SN2 | [スイス国立図書館「The international style 1950-1970」（Hofmann）](https://www.nb.admin.ch/en/the-international-style-1950-1970) | 一次（公的機関） |
| SD1 | [Big Human「Guide to Swiss design style」](https://bighuman.com/blog/guide-to-swiss-design-style) | 二次 |
| SW1 | [スキル swiss-design（あずまの claude.ai スキル。P9 抑制色・P12 プログラム）](https://claude.ai/customize/skills) | あずまの基準 |
| SL1 | [Haus Konstruktiv「Richard Paul Lohse」](https://www.hauskonstruktiv.ch/en/artists/richard-paul-lohse) | 一次（美術館） |
| SL2 | [Centre Pompidou「Sechs horizontale Bänder…」（Lohse）](https://www.centrepompidou.fr/en/ressources/oeuvre/cqGpj5R) | 一次（美術館） |
| SL3 | [blue News「Ticino art museum shows Richard Paul Lohse」](https://www.bluewin.ch/en/people/ticino-art-museum-shows-richard-paul-lohses-geometric-art-li.2857070) | 二次（報道） |
| SG1 | [Rune Madsen「Karl Gerstner - The Forms of Color」（書評）](https://runemadsen.com/blog/karl-gerstner-the-forms-of-color) | 二次（原典は MIT Press 1986、未読） |
| AL1 | [The Marginalian「Interaction of Color（Albers）」](https://www.themarginalian.org/2013/08/16/interaction-of-color-josef-albers-50th-anniversary/) | 二次（原典の引用あり） |
| IT1 | [Getty Research Institute「Bauhaus：Form and Color（Itten）」](https://www.getty.edu/research/exhibitions_events/exhibitions/bauhaus/new_artist/form_color/color/) | 一次（研究機関） |
| IT2 | [MIT CSAIL「Contrast of proportion（Goethe の明るさの比）」](https://people.csail.mit.edu/fredo/ArtAndScienceOfDepiction/ScottColorTalk/page31.html) | 二次（講義資料） |
| IT3 | [Wikipedia「Johannes Itten」](https://www.wikipedia.com/wiki/Johannes_Itten) | 二次 |
| IT4 | [NPTEL「Order in brilliance（黄：紫＝1：3）」](https://archive.nptel.ac.in/content/storage2/courses/107103002/module10/lec3_slide3.htm) | 二次（講義資料） |
| IT5 | [Itten の7つの対比の講義スライド（面積比を崩すと表現が強くなる）](https://de.slideshare.net/rachelchayes/johannes-itten-37964981) | 二次 |
| US1 | [USWDS「Design tokens：Color」](https://designsystem.digital.gov/design-tokens/color/overview/) | 一次 |
| M3a | [Android Developers「Color（Material 3・HCT）」](https://developer.android.com/design/ui/mobile/guides/styles/color) | 一次 |
| M3b | [Dubai Design System「Colors」（Material 3 のトーン差の説明を引用）](https://designsystem.dubai.ae/foundations/colors) | 二次（Material の要約） |
| RX1 | [Radix Colors「Understanding the scale」](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) | 一次 |
| RX2 | [radix_colors（pub.dev。Radix の説明の転載：9番は白い文字の前提）](https://pub.dev/documentation/radix_colors/1.0.3/radix_colors/radix_colors-library.html) | 二次（転載） |
| LE1 | [Adobe「Leonardo」（GitHub）](https://github.com/adobe/leonardo) | 一次 |
| ST1 | [Matt Ström-Awn「How to generate color palettes for design systems」（2024）](https://mattstromawn.com/writing/generating-color-palettes/) | 一次（著者本人） |
| SP1 | [Stripe「Designing accessible color systems」](https://stripe.com/en-ch/blog/accessible-color-systems) | 一次 |
| OK1 | [Evil Martians「OKLCH in CSS: why we moved from RGB and HSL」](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl) | 一次（著者本人） |
| OK2 | [UX Collective「Stop using OKLCH lightness for your color scale」](https://uxdesign.cc/stop-using-oklch-lightness-for-your-color-scale-02025deca49d) | 二次 |
| MD1 | [Material Design（M2）「Dark theme」](https://m2.material.io/design/color/dark-theme) | 一次 |
| MD2 | [Google Codelabs「Design a dark theme with Material and Figma」](https://codelabs.developers.google.com/codelabs/design-material-darktheme/index.html) | 一次 |
| MD3 | [Google Design「Into the Dark」](https://goo.gle/35ufDGq) | 一次 |
| AP1 | [W3C Silver「APCA model」（Myndex）](https://www.w3.org/WAI/GL/task-forces/silver/wiki/Visual_Contrast_of_Text_Subgroup/APCA_model) | 一次（作者本人） |
| AP2 | [Myndex「Flip for color」（gist）](https://gist.github.com/Myndex/e1025706436736166561d339fd667493) | 一次（作者本人） |
| AP3 | [Myndex「SAPC-APCA Discussion #111」（ダークの最大コントラスト・紙の読書体験）](https://www.github.com/Myndex/SAPC-APCA/discussions/111) | 一次（作者本人、実験中の案） |
| AP4 | [Myndex「apca-introduction」](https://github.com/myndex/apca-introduction) | 一次（作者本人） |
| CC1 | [WebKit「How to have the browser pick a contrasting color in CSS」](https://webkit.org/blog/16929/contrast-colo=) | 一次（ブラウザの開発元） |
| PO1 | [PubMed 28166901「Effects of ambient illumination, contrast polarity, and letter size…」](https://pubmed.ncbi.nlm.nih.gov/28166901/) | 一次（論文） |
| PO2 | [NASA NTRS「Scharff & Ahumada」](https://ntrs.nasa.gov/citations/20060020677) | 一次（論文） |
| HA1 | [Level Access「Accessibility for people with astigmatism」](https://www.levelaccess.com/blog/accessibility-for-people-with-astigmatism/) | 二次 |
| PB1 | [UX Movement「Why you should never use pure black」](https://uxmovement.com/content/why-you-should-never-use-pure-black-for-text-or-backgrounds/comment-page-1/) | 二次 |
| OW1 | [ColorFYI「Off-white colors guide」](https://colorfyi.com/ar/blog/off-white-colors-guide) | 二次 |
| RU1 | [Homes & Gardens「The 60-30-10 rule」](https://www.homesandgardens.com/uk/advice/60-30-10-rule) | 二次（室内装飾の経験則） |
| DU1 | [Speckyboy「Duo-toned color schemes in web design」](https://speckyboy.com/duo-toned-color-schemes-web-design/) | 二次 |
| DU2 | [SitePoint「Duotones and gradient maps」](https://www.sitepoint.com/fit-great-design-work-within-print-budget-constraints-using-duotones-and-gradient-maps) | 二次 |
| AH1 | [Apple HIG「Color」（2025-12-16 更新）](https://developer.apple.com/design/human-interface-guidelines/color) | 一次 |


## AI 向け申し送り

- この資料は調査のまとめで、原理ではない。原理を作るときは 04 の「分からないこと」1〜6 から始める
- Itten と Gerstner の本は読めていない。面積比と7つの対比は、教育資料や百科事典の要約（二次）による。原典で確かめる余地がある
- Material 3 の役割ごとのトーンの値（例：主＝トーン40）は、今回読んだ公式ページに書かれていなかったので、この資料には載せていない
- ja-a11y の色（6つのプリセット・固定の状態の色）は、あずまの指示で、この調査の後に作る原理で置き換える予定。状態の色（緑・黄・赤）はいったん忘れる
