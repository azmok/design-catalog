# Adaptive Swiss Grid Algorithm — 幅ベース統一アルゴリズム設計メモ（試作・検証用）

> 作成：おジェ（Gemini） · 2027-01-02（奇数ラダー・非対称スパン・ゼロシフトオーバーレイ追補）  
> 関連：[Swiss Grid System Atlas](README.md#grid-system--atlas) · [`plugins/atlas-grid`](../../../../plugins/atlas-grid/README.md) · [`plugins/placement`](../../../../plugins/placement/placement-core.js) · [奇数ラダー＆非対称設計メモ](adaptive-grid-odd-asymmetry-design-2027-01-02.md) · [動く検証デモ（HTML）](adaptive-grid-lab-gemini-2027-01-02.html)

---

## 1. 背景と課題・既存ツールの整理

現在の Article Editor（`apps/article-editor/index.html`）には、`cw = (W - (n - 1) * gap) / n` というモジュール幅計算式と [`plugins/atlas-grid`](../../../../plugins/atlas-grid/atlas-grid.js) の描画・計測基盤がある。一方で、レイアウト側は次の2点が固定されている。

1. **列数の決め打ち**：700px 以下は 4 列、それ以上は 12 列の2択（端末幅ごとの個別分岐）。
2. **配置先の絶対列番号**：`.rail`（1〜3）、`.prose`（4〜10）、`.notes`（10〜12）が 12 列前提の列番号で固定されている。

このため、スマホ縦・横、iPad 縦・横、PC、分割画面、エディタのプレビュー枠縮小などで一貫した列数決定ができず、都度ブレイクポイント単位のパッチ修正が発生している。

### 標準ツール・仕様との比較

| ツール / 技術 | 標準機能と挙動 | 2D スイスグリッドとして足りないところ |
|---|---|---|
| Adobe InDesign（公式） | `Layout > Create Guides` で行数・列数・ガターを指定しマージン内を等分。ベースライングリッドも独立設定可能 | 印刷・固定判型向けで、画面幅に応じた動的組み替えの発想が弱い |
| Adobe Photoshop（公式） | `View > New Guide Layout` で Columns・Rows・Gutter・Margin を入れれば幅を自動計算 | 静的なアートボードにガイド線を引くのみで、リサイズ追従や本文行送り連動が弱い |
| Figma（解説記事参照※） | Layout Guides（`Stretch`）で Margin と Gutter を固定したまま列数に応じて幅を自動計算 | 画面幅ごとの切り替えはフレーム（ブレイクポイント）ごとに手動設定するのが一般的 |
| CSS Grid（公式） | `repeat(N, minmax(0, 1fr))` ＋ `gap` でガター固定・N等分、`auto-fit`＋`minmax()` で自動列増減 | 横（Column）は得意だが、縦の行送り `L` に同期した 2D モジュラーグリッドは標準機能だけでは組めない |
| Material Design 3（公式） | Compact / Medium / Expanded / Large / Extra-large の区分で列数・幅・余白を切り替え | UI 部品配置の基準であり、本文ベースライン同期やモジュール内 X/Y 細分割までは扱わない |

※Figma の UI 表記の細部は二次解説記事を参照しているため、最新公式ドキュメントと差異がある可能性がある。

---

## 2. 設計方針（1本の 2D 統一アルゴリズム）

端末名（iPhone / iPad / PC）や固定ブレイクポイントでの条件分岐を廃止し、**「いま使えるコンテナ幅 `V` → 版面幅 `W`（Type Area）」** を空間入力として、**横（Column）・縦（Row）・配置（Spatial Zone）** の4段でグリッドを決定する。

- **用語の正本**：[Swiss Grid System Atlas](README.md#grid-system--atlas)（`Type Area` / `Margin` / `Module` / `Column` / `Row` / `Column Gutter` / `Row Gutter` / `Spatial Zone` / `Subdivision Line` / `Baseline Grid`）。
- **独立性**：列数 `n`・Row 設定と、モジュール内部の分割数 `X / Y` は独立して扱う（列数が 3 でも 5 でも 6 でも、モジュール内の X4/Y8 はそのまま使える）。
- **既存部品との接続**：計算結果はそのまま [`AtlasGrid.layout({left, top, bottom, width, n, gap, L, rowLines, gapLines})`](../../../../plugins/atlas-grid/atlas-grid.js) に**無改造で**渡せる。

---

## 3. アルゴリズム仕様

### Step 1：版面幅上限 `W_avail` と Column Gutter `gap` の解決

- コンテナ実幅 `V`（画面全体なら viewport 幅、エディタならプレビュー枠の実幅）から左右の Margin `M` を引き、最大版面幅 `Wmax`（既定 `1200px`）で上限をかける。
  - `M = clamp(V * 0.04, 16, 48)`
  - `W_avail = min(Wmax, max(0, V - 2 * M))`
- Column Gutter `gapReq` は3モードから選ぶ（`0px` も正確に保持する）：
  - **`fixed`（固定 px・既定）**：指定した `gap` px を厳守する（既定 `24px`）。
  - **`leading`（行送り `L` 連動）**：`round(L * gapK, 1)`（例：`0.5L` / `0.75L` / `1.0L`）。
  - **`fluid`（幅連動の連続ガター）**：`round(clamp(V * 0.02, 12, 28), 1)`（スマホでは `12px` に締まり、広い画面では `28px` まで滑らかに開く）。

### Step 2：横軸 Column（列数 `n`・モジュール横幅 `cw`）の決定

安全下限モジュール幅 `CW_FLOOR = 32px` を定義する。横軸は次の3モードを持つ：

#### A. `auto`（制約駆動・既定）

1モジュールの最小許容幅 `cwMin`（既定 `135px`）と `gap` から、収まる最大の列数 `nRaw` を算出する。

```text
nRaw = (W_avail + gap) / (cwMin + gap)
n = snap_harmony(floor(nRaw), 1, 12)
W = W_avail
cw = (W - (n - 1) * gap) / n
```

丸め規則（`harmony`）：
- **`any`（自由整数）**：`1〜12` のどの整数もそのまま採用（3・5・7 等の非対称スイスグリッドを許容）。
- **`even`（偶数優先）**：`[1, 2, 4, 6, 8, 10, 12]` のうち `nClamped` 以下で最大のもの。
- **`harmonic`（約数調和）**：`[1, 2, 3, 4, 6, 8, 12]` のうち `nClamped` 以下で最大のもの（2・3・4 分割の整合重視）。
- **`odd`（奇数ラダー）**：`[1, 3, 5, 7, 9]` のうち `nClamped` 以下で最大のもの（11 列は細すぎるため自動上限は 9 列。手動モードでは 11 列も指定可）。

#### B. `manual`（整数 `1〜12` 直指定）＋手動狭小ポリシー比較

デザイナーが整数 `nReq`（`1〜12`）を直接指定する。算出された `cw = (W - (nReq - 1) * gapReq) / nReq` が安全下限 `CW_FLOOR (32px)` を割った場合の挙動を3種類から比較できる：

| ポリシー（`overflowPolicy`） | 挙動 | メリット・トレードオフ |
|---|---|---|
| **`warn`（警告のみ・既定）** | `n` と `gap` を変えず、`cw <= 0` は `error`、`0 < cw < 32px` は `warn` を出す | 入力値を勝手に書き換えないため、制約違反にすぐ気づける |
| **`shrink-gap`（ガター縮小で列維持）** | `nReq` を維持したまま `gap = floor((W - n * CW_FLOOR) / (n - 1), 1)` まで縮小（足りなければ `gap = 0`） | 決めた段数構成を壊さないが、列間の余白が詰まる |
| **`clamp-cols`（安全クランプで列削減）** | `gap` を厳守したまま `nSafe = max(1, floor((W + gap) / (CW_FLOOR + gap)))` へ安全削減 | 1モジュールの読みやすさとガター秩序を優先するが、列数が変わる |

#### C. `fixed-cw`（モジュール横幅 px 直指定）

デザイナーが希望するモジュール横幅 `fixedCw`（`40〜1200px`）を直接指定し、収まる列数 `n` を自動計算する。

- `fixedCw > W_avail` のとき：`n = 1`、`cw = W_avail`、`W = W_avail`（超過クランプ警告 `warn` を表示）。
- それ以外のとき：`n = clamp(floor((W_avail + gap) / (fixedCw + gap)), 1, 12)`、`cw = fixedCw`、`W = n * cw + (n - 1) * gap`（版面幅を中央配置）。

### Step 3：縦軸 Row（モジュール縦幅 `H`・行ガター `RG`）の決定

`plugins/atlas-grid/atlas-grid.js` の `layout({ rowLines, gapLines })` は正の実数（`rowLines > 0`、`gapLines >= 0`）を受け付けるため、縦軸の3モードをそのまま無改造で接続できる：

| モード（`rowMode`） | 指定値 | `H` / `RG` と `AtlasGrid` 引数への変換 | Baseline 同期 |
|---|---|---|---|
| **`leading`（行送り `L`・既定）** | `rowLines`（`1..24L`, step `0.5`）, `rowGapLines`（`0..8L`, step `0.5`） | `H = rowLines * L`, `RG = rowGapLines * L`（そのまま渡す） | 整数 `L` 倍なら同期（`rowLSync = true`） |
| **`px`（縦幅 px 直指定）** | `rowHeightPx`（`24..800px`）, `rowGapPx`（`0..160px`） | `H = rowHeightPx`, `RG = rowGapPx` → `rowLines = H / L`, `gapLines = RG / L` | ワンタップ「Lに丸める」で `L` 整数倍へ吸着可能 |
| **`ratio`（横幅 `cw` 比）** | 比率（`1:1` / `4:3` / `3:4` / `1:√2` / `16:9`）, `rowGapPx`（`0..160px`） | `rawH = cw * ratio`、`rowSnapL` オンなら `max(L, round(rawH / L) * L)` → `rowLines = H / L`, `gapLines = RG / L` | `rowSnapL` トグルで比例と `L` 同期を両立 |

同期判定：

```text
rowLSync = |rowLines - round(rowLines)| < 1e-3 && |rowGapLines - round(rowGapLines)| < 1e-3
```

`rowGapPx` はワンタップボタン（`= 列ガター`）で現在の実効 Column Gutter `gap` に揃えられるため、正方形・均等ガターの 2D モジュラーグリッドも即座に確認できる。

### Step 4：Spatial Zone（目次・本文・注釈）の自動割り付け

絶対列番号（`4 / 10` 等）を使わず、本文の目標行長 `targetBodyPx = measureEm * fontSize` から必要列数を計算する。

```text
spanBody = min(n, max(1, ceil((targetBodyPx + gap - 4) / (cw + gap))))
freeCols = n - spanBody
```

※ `-4px`（約 0.25 字分の許容差）を入れることで、iPad 縦（820px）の 3 列幅 `559.8px` が目標 `560px` に 0.2px 足りないだけで 4 列へ跳ねるのを防ぐ。

余剰列 `freeCols` に応じて配置パターンを自動選択する：

| 条件 | 構成（Zone モード） | 目次（Rail） | 本文（Prose） | 注釈（Notes） |
|---|---|---|---|---|
| `freeCols >= 3` | **3-Zone（PC 相当）** | 左 `railSpan` 列（`max(1, floor(freeCols * 0.5))`） | 中央 `spanBody` 列 | 右残り列（`>= 1` 列） |
| `1 <= freeCols <= 2` | **2-Zone（iPad 相当）** | 左 `freeCols` 列（狭すぎる場合は本文上へ退避し `centered`） | 右 `spanBody` 列 | 本文内へ自動インライン化 |
| `freeCols === 0` | **1-Column Stack（スマホ相当）** | 全幅（本文の上） | 全幅（`1..n` 列） | 本文内へ自動インライン化 |

### Step 5：奇数ラダー・非対称スパン・Active Void（DC#027 原則3 連動）

`spanPreset !== 'auto'`（エディトリアル）または `surfaceKind === 'lp'` のときは、`resolveAsymmetricLayout(n, surfaceKind, spanPreset, breakout, cw)` が空列（Active Void）を含む非対称スパンと役割タグ（`SEP` / `EMP` / `REST`）を返す。詳細表の正本は [奇数ラダー＆非対称設計メモ](adaptive-grid-odd-asymmetry-design-2027-01-02.md)。

- **奇数ラダー・プリセット（`fluid` ガター併用）**：
  - `odd7`（`cwMin = 110`, `harmony = 'odd'`, `ed-rail-rest`）：`390→3`, `667→5`, `820→5`, `1180→7`, `1280→7`, `1440→7`。
  - `odd9`（`cwMin = 105`, `harmony = 'odd'`, `ed-sep-luxury`）：`390→3`, `667→5`, `820→5`, `1180→7`, `1280→9`, `1440→9`。
  - `oddLp`（`cwMin = 105`, `harmony = 'odd'`, `surfaceKind = 'lp'`）：同一グリッド共有の 4セクション（Hero / Statement / Cases / CTA）。
- **エディトリアル非対称型**：`ed-rail-rest`（`2:4:空1`）、`ed-void-notes`（`空1:4:2`、`n>=5` でインライン目次も `col 2` 開始に揃えて `col 1` の空列を維持、`n=5 && cw<120` では注釈をインライン化）、`ed-sep-luxury`（`2:空1:5:空1`）。
- **Breakout**：右端 `rest` 空列があるときは図版のみ `margin-right: calc(-1 * (cw + gap))` で +1 列拡張。`n=3..4` の右空列がない幅ではキャプション左1列インデント（`emp`）へ自動翻訳。
- **偶数列の対称回避ガード**：`n` が 4 以上の偶数のときに非対称構成が選ばれた場合、中央対称（例：`1:4:1`、`4:2:4`、`4:4`、`3:3`、`2:2`）を避け、余剰列を片側へ寄せて状態バナーと計算式9行目へ表示。
- **Active Void オーバーレイ**：`#void-overlay`（`z-index: 4`）に `light-dark()` 3役割（`SEP` / `EMP` / `REST`）を描画し、`gridOpacity` に連動。計測前に `device.style.transform = ''` を解除して実座標を算出。

---

## 4. 代表設定での端末別シミュレーション例

条件：`cwMin = 135px`, `gap = 24px (fixed)`, `Wmax = 1200px`, `M = clamp(16, 4vw, 48)`, `L = 28px`, `rowLines = 8L (224px)`, `rowGapLines = 1L (28px)`, `measure = 35em (560px)`, `harmony = any`

| 画面の例 | コンテナ幅 `V` | 版面幅 `W` | 列数 `n` | モジュール（横×縦） | 本文列数 `spanBody` | 自動構成 | DC#024区分 |
|---|---:|---:|---:|---:|---:|---|---|
| スマホ縦 | 390px | 358.0px | 2 | 167.0 × 224.0px | 2 | 1-Column Stack | `phone` |
| スマホ横 | 667px | 613.6px | 4 | 135.4 × 224.0px | 4 | 1-Column Stack | `phone` |
| iPad 縦 | 820px | 754.4px | 4 | 170.6 × 224.0px | 3 | 2-Zone（余り1列） | `tablet` |
| iPad 横 | 1180px | 1085.6px | 6 | 160.9 × 224.0px | 4 | 2-Zone（余り2列） | `desktop` |
| PC（1280px） | 1280px | 1184.0px | 7 | 148.6 × 224.0px | 4 | 3-Zone（左2・本4・右1） | `desktop` |
| PC（広め） | 1440px | 1200.0px | 7 | 150.9 × 224.0px | 4 | 3-Zone（左2・本4・右1） | `desktop` |

---

## 5. DC#024（`plugins/placement`）との共存境界

[`plugins/placement/placement-core.js`](../../../../plugins/placement/placement-core.js) は現在、手動移動（`offsets` / `orders`）を **3区分（`WIDTHS` / `widthOf`）** で保存している：

- `phone`: `V <= 700px`
- `tablet`: `700px < V <= 1100px`
- `desktop`: `V > 1100px`

Phase 2 以降の統合では、この責務を明確に分ける方針（仮説・要すり合わせ）とする：

1. **グリッド計算層（連続幅 `W`）**：端末名を見ず、利用可能なコンテナ幅 `V` → 版面幅 `W` から `(n, cw, H, gap, RG, zones)` を1本の式で決める。
2. **手動調整の保存層（DC#024 `placement`）**：既存の `phone / tablet / desktop` の3区分（または将来の列数キーへの拡張）と紐付け、グリッド再計算と手動オフセット保存が互いを破壊しないように分離する。

---

## 6. `plugins/atlas-grid` への統合案（将来の DC#026 Phase 2 向け）

既存の `plugins/atlas-grid/atlas-grid.js` の API を壊さず、上流ソルバーとして以下を追加できる：

```js
const solved = AtlasGrid.solve({
  viewportWidth: 1180,
  maxWidth: 1200,
  margin: { min: 16, ratio: 0.04, max: 48 },
  mode: 'auto',             // 'auto' | 'manual' | 'fixed-cw'
  manualCols: 6,            // mode === 'manual' のとき 1..12
  fixedCw: 160,             // mode === 'fixed-cw' のとき 40..1200
  overflowPolicy: 'warn',   // 'warn' | 'shrink-gap' | 'clamp-cols'
  cwMin: 135,               // mode === 'auto' のとき
  harmony: 'any',           // 'any' | 'even' | 'harmonic' | 'odd'
  gapMode: 'fixed',         // 'fixed' | 'leading' | 'fluid'
  gap: 24,
  gapK: 0.75,               // gapMode === 'leading' のとき gap = L * gapK
  L: 28,
  rowMode: 'leading',       // 'leading' | 'px' | 'ratio'
  rowLines: 8,
  rowGapLines: 1,
  rowHeightPx: 224,
  rowGapPx: 28,
  rowRatio: '1',            // '1' | '0.75' | '1.3333' | '1.4142' | '0.5625'
  rowSnapL: false,
  targetBodyPx: 560,
  minRailPx: 140
});
// solved.grid はそのまま AtlasGrid.svg(solved.grid, ...) に渡せる
```

---

## 7. 検証デモの表示・操作仕様と未確定事項

- **ガター既定表示（2027-01-02 更新）**：`columnGutter: false`・`rowGutter: false`・`through: false` を既定にし、ピンクの Module の間は色塗りなしの透過隙間（ライト白／ダークグレー）として背景をそのまま見せる。`Baseline (Text)` も行ガターの内側を抜くことで行ガターの帯を分離し、必要な時だけグリッド操作パネルの「罫線・表示」タブで色塗り・貫通線・オパシティ（0〜100%、既定 92%）を個別に調整できる（旧 `localStorage` 保存も `layersVer: 2` で自動移行）。
- **ゼロシフト・オーバーレイ表示（2027-01-02 更新）**：ステージ `.agl-canvas` に `isolation: isolate` を付与し、`.agl-type-area` から `z-index` を外すことでスタッキングコンテキストの閉じ込めを解消。マージンガイド・AtlasGrid SVG（`z-index: 3`）・Active Void（`z-index: 4`）・`.agl-zone-tag`（`position: absolute; bottom: calc(100% + 3px); z-index: 5; opacity: var(--agl-grid-alpha)`）をすべて通常フロー外のオーバーレイへ統一した。これにより「記事のみ」↔「記事＋グリッド」↔「グリッドのみ」↔「Active Voids ON/OFF」を切り替えても本文座標・行数・高さのズレを 0px に保つ。
- **奇数ラダー＆非対称スパン拡張（2027-01-02 追補）**：`composition: 'auto' | 'odd7' | 'odd9' | 'oddLp'`、`surfaceKind: 'editorial' | 'lp'`、`spanPreset: 'auto' | 'ed-rail-rest' | 'ed-void-notes' | 'ed-sep-luxury'`、`breakout: false`、`layers.voids: false` を既定値として追加（初期起動状態は従来と同一、旧 `localStorage` / `StateJSON` と後方互換）。詳細仕様は [奇数ラダー＆非対称設計メモ](adaptive-grid-odd-asymmetry-design-2027-01-02.md) を正本とする。
- **常時ライブプレビュー＋重複ゼロのパネル構成（2027-01-02 更新）**：
  - 初期画面からそのままライブ版面プレビューを開き、全画面への切り替え・終了ボタンや説明ヒーローは廃止。全端末シミュレーション比較表とリアルタイム計算式はプレビューの下へスクロールして確認できる。
  - **グリッド操作パネル（`#controls-panel`、`data-neu-panel` ＋ `plugins/movable-panel`）**：グリッドに関わる調整を2タブへ一本化。`幅・2D`（端末幅・コンテナ幅・構成／奇数ラダー・プレビュー面／非対称スパン／Breakout・横 Column／自動丸め方／ガター計算方式・縦 Row・計算結果4カード）＋ `罫線・表示`（グリッドのオパシティ 0〜100%・ステージ表示・Atlas レイヤー 6種・X/Y 細分割・行送り L・目標行長・初期値リセット）。状態バナーはタブ上部で常時表示。
  - **調整パネル（`#settings`、`plugins/movable-panel`・初期非表示フローティング）**：重複していたグリッドタブ・ステージ表示・共通の青いページ罫線タブを外し、`見た目（配色のみ）`・`部品`・`保存（StateJSON）` の3タブに限定（プレビュー領域には `data-grid-ignore` を付与し、旧青い罫線保存値 `dc.editorial.grid.v2:adaptive-grid-lab` の `lines` も起動時に OFF へ補正）。
- **今回やること**：独立した検証デモ（[adaptive-grid-lab-gemini-2027-01-02.html](adaptive-grid-lab-gemini-2027-01-02.html)）で、幅・列モード・奇数ラダー・非対称スパン・LP 4セクション・Breakout・Active Void・ゼロシフトオーバーレイ・モジュール横幅/縦幅・列/行ガター・`fluid` ガター・狭小ポリシー・比率連動・DC#024 区分をリアルタイムに操作し、体感を確認する。
- **まだ変えていないもの**：`plugins/atlas-grid/atlas-grid.js`、`plugins/placement/placement-core.js`、`plugins/movable-panel/*`、`apps/article-editor/`、`apps/editorial-studio/`、`spec/ai/*`、`design-systems/visual-design/swiss-design/default/tokens.json`、`templates/swiss-layouts/patterns.json` の本番コード・正本仕様。
- **あずま確認後に決めること**：
  1. 既定の `cwMin`（`135px` 系 vs `80px` 系）と `harmony`（`any` vs `harmonic` vs `odd`）。
  2. 列ガター既定を `fixed` / `leading` / `fluid` のどれにするか。
  3. 手動狭小時の既定ポリシーを `warn` / `shrink-gap` / `clamp-cols` のどれにするか。
  4. DC#026 Phase 2（PR #201 `pageGrid.tr` 含む）へ本アルゴリズム（＋ DC#024 との境界方針）を取り込むかどうか。
