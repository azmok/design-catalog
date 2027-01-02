# Adaptive Swiss Grid Algorithm — 幅ベース統一アルゴリズム設計メモ（試作・検証用）

> 作成：おジェ（Gemini） · 2027-01-02  
> 関連：[Swiss Grid System Atlas](README.md#grid-system--atlas) · [`plugins/atlas-grid`](../../../../plugins/atlas-grid/README.md) · [動く検証デモ（HTML）](adaptive-grid-lab-gemini-2027-01-02.html)

---

## 1. 背景と課題

現在の Article Editor（`apps/article-editor/index.html`）には、`cw = (W - (n - 1) * gap) / n` というモジュール幅計算式と [`plugins/atlas-grid`](../../../../plugins/atlas-grid/atlas-grid.js) の描画・計測基盤がある。一方で、レイアウト側は次の2点が固定されている。

1. **列数の決め打ち**：700px 以下は 4 列、それ以上は 12 列の2択（端末幅ごとの個別分岐）。
2. **配置先の絶対列番号**：`.rail`（1〜3）、`.prose`（4〜10）、`.notes`（10〜12）が 12 列前提の列番号で固定されている。

このため、スマホ縦・横、iPad 縦・横、PC、分割画面、エディタのプレビュー枠縮小などで一貫した列数決定ができず、都度ブレイクポイント単位のパッチ修正が発生している。

---

## 2. 設計方針（1本の統一アルゴリズム）

端末名（iPhone / iPad / PC）や固定ブレイクポイントでの条件分岐を廃止し、**「いま使える版面幅（Type Area Width `W`）」** を唯一の空間入力として、以下の3段でグリッドと配置を決定する。

- **用語の正本**：[Swiss Grid System Atlas](README.md#grid-system--atlas)（`Type Area` / `Margin` / `Module` / `Column` / `Row` / `Column Gutter` / `Row Gutter` / `Spatial Zone` / `Subdivision Line` / `Baseline Grid`）。
- **独立性**：列数 `n` とモジュール内部の分割数 `X / Y` は独立して扱う（列数が 3 でも 5 でも 6 でも、モジュール内の X4/Y8 はそのまま使える）。
- **既存部品との接続**：計算結果はそのまま [`AtlasGrid.layout({left, top, bottom, width, n, gap, L, rowLines, gapLines})`](../../../../plugins/atlas-grid/atlas-grid.js) に渡せる形にする。

---

## 3. アルゴリズム仕様

### Step 1：版面幅 `W` とガター `gap` の解決

- コンテナ実幅 `V`（画面全体なら viewport 幅、エディタならプレビュー枠の実幅）から左右の Margin `M` を引き、最大版面幅 `Wmax`（既定 `1200px`）で上限をかける。
  - `M = clamp(mMin, V * mRatio, mMax)`（例：`clamp(16, V * 0.04, 48)`）
  - `W = min(Wmax, max(0, V - 2 * M))`
- `gap`（Column Gutter）の決め方は2系統を選べる：
  - **固定値モード**：デザイナーが指定した `gapPx` を厳守する（既定 `24px`）。
  - **行送り連動モード**：本文の行送り `L` の倍率（例：`0.5L` / `0.75L` / `1L`）で算出する。

### Step 2：列数 `n` とモジュール幅 `cw` の決定

#### A. 自動モード（制約駆動）

1モジュールの最小許容幅 `cwMin`（既定 `135px`）と `gap` から、収まる最大の列数 `nRaw` を算出する。

```text
nRaw = floor((W + gap) / (cwMin + gap))
nClamped = clamp(nRaw, nMin, nMax)   // 例: nMin = 1, nMax = 12
```

丸め規則（`harmony`）を選べる：
- **`any`（自由整数）**：`1〜12` のどの整数もそのまま採用（3・5・7 等の非対称スイスグリッドを許容）。
- **`even`（偶数優先）**：`[1, 2, 4, 6, 8, 10, 12]` のうち `nClamped` 以下で最大のもの。
- **`harmonic`（約数調和）**：`[1, 2, 3, 4, 6, 8, 12]` のうち `nClamped` 以下で最大のもの（2・3・4 分割の整合重視）。

#### B. 手動モード（1〜12 整数指定）

デザイナーが整数 `n`（例：`1〜10` または `12`）を直接指定する。`gap` は指定値を厳守し、モジュール幅を自動算出する。

#### モジュール幅の算出と安全ガード

```text
cw = (W - (n - 1) * gap) / n
```

- `cw <= 0`（ガター合計が版面幅以上）：組版不能（`status = "error"`）。デモではエラー理由と「列数を減らす／ガターを狭める」回復手順を明示し、プレビュー破綻を防ぐ。
- `0 < cw < cwWarn`（例 `40px` 未満）：狭小警告（`status = "warn"`）。値は計算しつつ、読みにくくなる旨を操作位置に表示する。

### Step 3：Spatial Zone（目次・本文・注釈）の自動割り付け

絶対列番号（`4 / 10` 等）を使わず、本文の目標行長 `targetBodyPx = measureEm * fontSize` から必要列数を計算する。

```text
spanBody = min(n, max(1, ceil((targetBodyPx + gap - 4) / (cw + gap))))
freeCols = n - spanBody
```

※ `-4px`（約 0.25 字分の許容差）を入れることで、iPad 縦（820px）の 3 列幅 `559.8px` が目標 `560px` に 0.2px 足りないだけで 4 列へ跳ねるのを防ぐ。

余剰列 `freeCols` に応じて配置パターンを自動選択する：

| 条件 | 構成（Zone モード） | 目次（Rail） | 本文（Prose） | 注釈（Notes） |
|---|---|---|---|---|
| `freeCols >= 3` | **3-Zone（PC / iPad横 相当）** | 左 `railSpan` 列（`max(1, floor(freeCols * 0.5))`） | 中央 `spanBody` 列 | 右残り列（`>= 1` 列） |
| `1 <= freeCols <= 2` | **2-Zone（iPad縦 相当）** | 左 `freeCols` 列（狭すぎる場合は本文上へ退避） | 右 `spanBody` 列 | 本文内へ自動インライン化 |
| `freeCols === 0` | **1-Column Stack（スマホ 相当）** | 全幅（本文の上） | 全幅（`1..n` 列） | 本文内へ自動インライン化 |

※ もし `n >= 4` かつ `railSpan * cw + (railSpan - 1) * gap < 140px` のように目次列が狭すぎる場合は、自動的に目次を上部へ逃がし、本文の可読性を優先する。

---

## 4. 代表設定での端末別シミュレーション例

条件：`cwMin = 135px`, `gap = 24px`, `Wmax = 1200px`, `M = clamp(16, 4vw, 48)`, `fontSize = 16px`, `measure = 35em (560px)`, `harmony = any`

| 画面の例 | コンテナ幅 `V` | 版面幅 `W` | 列数 `n` | モジュール幅 `cw` | 本文列数 `spanBody` | 自動構成 |
|---|---:|---:|---:|---:|---:|---|
| スマホ縦 | 390px | 358px | 2 | 167.0px | 2 | 1-Column Stack |
| スマホ横 | 667px | 613.6px | 4 | 135.4px | 4 | 1-Column Stack |
| iPad 縦 | 820px | 754.4px | 4 | 170.6px | 3 | 2-Zone（余り1列） |
| iPad 横 | 1180px | 1085.6px | 6 | 160.9px | 4 | 2-Zone（余り2列） |
| PC（1280px） | 1280px | 1184.0px | 7 | 148.6px | 4 | 3-Zone（左2・本4・右1） |
| PC（広め） | 1440px | 1200.0px | 7 | 150.9px | 4 | 3-Zone（左2・本4・右1） |

`cwMin` を `80px`（高密度・12列系）に変えると、同じ1本の式のまま スマホ縦 3列 → iPad縦 7列 → iPad横 10列 → PC 11〜12列 と滑らかに変化する。

---

## 5. `plugins/atlas-grid` への統合案（将来の DC#026 Phase 2 向け）

既存の `plugins/atlas-grid/atlas-grid.js`（純粋計算＋SVG出力）の API を壊さず、上流ソルバーとして以下を追加できる：

```js
const solved = AtlasGrid.solve({
  viewportWidth: 1180,
  maxWidth: 1200,
  margin: { min: 16, ratio: 0.04, max: 48 },
  mode: 'auto',        // 'auto' | 'manual'
  manualCols: 6,       // mode === 'manual' のとき 1..12
  cwMin: 135,          // mode === 'auto' のとき
  harmony: 'any',      // 'any' | 'even' | 'harmonic'
  gapMode: 'fixed',    // 'fixed' | 'leading'
  gap: 24,
  gapLines: 0.75,      // gapMode === 'leading' のとき gap = L * gapLines
  L: 28,
  rowLines: 8,
  rowGapLines: 1,
  targetBodyPx: 560,
  minRailPx: 140
});
// solved.grid はそのまま AtlasGrid.svg(solved.grid, ...) に渡せる
```

---

## 6. 今回の検証範囲と未確定事項

- **今回やること**：独立した検証デモ（[adaptive-grid-lab-gemini-2027-01-02.html](adaptive-grid-lab-gemini-2027-01-02.html)）で、幅・列数・`cwMin`・`gap`・丸め方・行長をリアルタイムに操作し、体感を確認する。
- **まだ変えていないもの**：`plugins/atlas-grid/atlas-grid.js`、`apps/article-editor/`、`apps/editorial-studio/` の本番コード（DC#026 Phase 1 の独立レビュー待ちを妨げないため）。
- **あずま確認後に決めること**：
  1. 既定の `cwMin`（例：`135px` 系のゆとり版 vs `80px` 系の12列互換版）と `harmony`（`any` vs `harmonic`）。
  2. `gap` を固定 px にするか、行送り `L` 連動を既定にするか。
  3. DC#026 Phase 2 へ本アルゴリズムを取り込むかどうか。
