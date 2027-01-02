# 設計メモ：Adaptive Swiss Grid Lab への「奇数ラダー（3/5/7/9列）＆ 非対称スパン」プレビュー切替の追加

- **作成日**: 2027-01-02 JST
- **作成**: おジェ（Gemini チャット・顧問統括）
- **想定実装担当**: Antigravity（クラウド／ローカル）
- **関連**: [`adaptive-grid-algorithm-gemini-2027-01-02.md`](adaptive-grid-algorithm-gemini-2027-01-02.md) · [`adaptive-grid-lab-gemini-2027-01-02.html`](adaptive-grid-lab-gemini-2027-01-02.html) · [DC#027 統合決定書](../../../../research/visual-design/swiss-design/integrated/principles-update-proposal.md)

---

## 0. 対象範囲と非対象（安全境界）

- **変更対象（検証デモのみ）**：
  - `design-systems/visual-design/swiss-design/foundations/adaptive-grid-lab-gemini-2027-01-02.html`
  - `design-systems/visual-design/swiss-design/foundations/adaptive-grid-algorithm-gemini-2027-01-02.md`（必要に応じて実装結果を追補）
- **変更禁止（本番・`DC#026`・`DC#027` 仕様本体と無衝突）**：
  - `plugins/atlas-grid/atlas-grid.js`・`plugins/placement/placement-core.js`・`plugins/movable-panel/*`
  - `apps/article-editor/`・`apps/editorial-studio/`
  - `spec/ai/swiss-default.md`・`spec/ai/swiss-check.md`・`design-systems/visual-design/swiss-design/default/tokens.json`・`templates/swiss-layouts/patterns.json`（これらは `::run-cli DC#027` の `claude-code` 担当領域）
- **前提とする現行構成（PR #205 `8df5e14` 基準）**：
  - 常時ライブプレビュー＋グリッド操作パネル `#controls-panel`（`幅・2D` / `罫線・表示` の2タブ）に一本化済み。
  - 調整パネル `#settings` は `見た目（配色）`・`部品`・`保存（StateJSON）` の3タブ限定（ここにグリッド関連 UI は増やさない）。

---

## 1. 追加する3つの柱

1. **奇数ラダー（Odd Ladder）のソルバー＆プリセット対応**
   - `HARMONY_SETS` に **`odd: [1, 3, 5, 7, 9]`** を追加し、端末分岐なしで **`3 → 5 → 7 → 9` 列** へ遷移する計算を確認できるようにする。
2. **非対称スパン（Asymmetric Span）＆ エディトリアル／LP プレビュー切替**
   - 従来の自動配置（`3-zone / 2-zone / centered / stack`）に加え、**空列（Active Void）を含む非対称スパン**（`2:4:空1`、`空1:4:2`、`2:空1:5:空1`、`1:3:空1` 等）と、**LP セクション構成**（Hero / Statement / Cases / CTA の4セクション）をライブ版面プレビュー上で切り替えられるようにする。
   - **奇数グリッドの鉄則**：余白（`Weissraum`）は `padding` の微調整ではなく「1〜2列まるごと空ける（空列＝Active Void）」で作り、両端に同じ幅の空列を置いて左右対称（例：9列で `2:5:2`）に戻さない。
   - 図版だけ右の空1列を突き抜ける **Breakout トグル** を追加し、「厳密な秩序の中の1点突破」を視覚比較できるようにする。
3. **空列（Active Void）の3役割可視化レイヤー（DC#027 原則3 連動）**
   - 意図的に空けた列に、DC#027 で定義した余白の3役割——**区切る（Separation）／目立たせる（Emphasis）／休ませる（Rest）**——の半透明ガイドと役割バッジ（`SEP` / `EMP` / `REST`）を重ねて表示できるレイヤーを追加する。

---

## 2. ソルバー拡張仕様（検算済みの奇数ラダー）

### 2.1 `HARMONY_SETS` の拡張
既存の `HARMONY_SETS` に `odd` を追加するだけで、`snapCols(nRaw, harmony, nMin, nMax)` は無改造で動作する。

```js
const HARMONY_SETS = {
  any:      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  even:     [1, 2, 4, 6, 8, 10, 12],
  harmonic: [1, 2, 3, 4, 6, 8, 12],
  odd:      [1, 3, 5, 7, 9] // 11列は1列が細すぎるため自動上限は9列（手動モードでは11も指定可）
};
```

### 2.2 重要エッジケースと奇数ラダー・プリセットの検算
現行初期値（`cwMin = 135`, `gap = 24 fixed`）のまま `harmony = 'odd'` にすると、iPhone 縦（`V = 390`, `W = 358`）で `nRaw = (358 + 24) / (135 + 24) = 2.40` となり、`snap_odd(2)` が **1列** に落ちてスマホでの3列アシンメトリーが試せない。

そこで、**ワンタップの「奇数ラダー・プリセット」**では `gapMode = 'fluid'`（`clamp(12, 0.02V, 28)`）と `cwMin` をセット適用する。既存の1本の式のまま検算すると、端末名分岐ゼロで以下の完全な奇数ラダーが成立する：

| 端末例 (`V`) | `W` (`M=clamp(4%,16,48)`) | `fluid` `gap` | **7列ピーク型 (`odd7`)**<br>`cwMin=110`, `odd` | **9列ピーク型 (`odd9`)**<br>`cwMin=105`, `odd` |
|---|---:|---:|---|---|
| iPhone 縦 (`390px`) | `358.0px` | `12.0px` | **3列** (`cw 111.3px`) | **3列** (`cw 111.3px`) |
| iPhone 横 (`667px`) | `613.6px` | `13.3px` | **5列** (`cw 112.1px`) | **5列** (`cw 112.1px`) |
| iPad 縦 (`820px`) | `754.4px` | `16.4px` | **5列** (`cw 137.8px`) | **5列** (`cw 137.8px`) |
| iPad 横 (`1180px`) | `1085.6px` | `23.6px` | **7列** (`cw 134.9px`) | **7列** (`cw 134.9px`) |
| PC (`1280px`) | `1184.0px` | `25.6px` | **7列** (`cw 147.2px`) | **9列** (`cw 108.8px`) |
| PC 広め (`1440px`) | `1200.0px` | `28.0px` | **7列** (`cw 147.4px`) | **9列** (`cw 108.4px`) |

※ 固定ガター `24px`＋PC 7列ピッタリ（`148.0px` @ `W=1180` / `148.6px` @ `W=1184`）や 9列ピッタリ（`112.0px` @ `W=1200`）を見たい場合は、プリセット適用後にユーザーが `gapMode = 'fixed'` や手動列数へ自由に上書きできる構造を維持する。

---

## 3. 非対称スパン＆空列マッピング仕様（`resolveAsymmetricLayout`）

既存の Step 4（`spanBody` ベースの自動割り付け）は `spanPreset === 'auto'` として維持し、非対称スパン選択時は現在の実効列数 `n` に応じてゾーン座標と空列配列 `voids: [{ start, span, role: 'sep' | 'emp' | 'rest' }]` を返す純粋関数 `resolveAsymmetricLayout(n, surfaceKind, spanPreset, breakout)` を追加する。

### 3.1 エディトリアル系プリセット（`surfaceKind = 'editorial'`）

| プリセット ID | 表示名（JA / EN） | `n >= 9` (9列基準) | `n = 7..8` (7列基準) | `n = 5..6` (5列基準) | `n = 3..4` (スマホ3列) | `n <= 2` |
|---|---|---|---|---|---|---|
| `ed-rail-rest` | **`2:4:空1`（目次＋本文＋右余白）**<br>`Rail · Body · Rest` | `rail: 1/2`<br>`void(sep): 3/1`<br>`prose: 4/5`<br>`void(rest): 9/1` | `rail: 1/2`<br>`prose: 3/4`<br>`void(rest): 7/1` | `rail: 1/1`<br>`prose: 2/3`<br>`void(rest): 5/1` | `heroMeta: 1/1`<br>`heroTitle: 2/2`<br>`prose: 1/3 (full)` | 全幅スタック |
| `ed-void-notes` | **`空1:4:2`（左余白＋本文＋右注釈）**<br>`Void · Body · Notes` | `void(emp): 1/1`<br>`prose: 2/5`<br>`void(sep): 7/1`<br>`notes: 8/2` | `void(emp): 1/1`<br>`prose: 2/4`<br>`notes: 6/2` | `void(emp): 1/1`<br>`prose: 2/3`<br>`notes: 5/1` *(狭小時はinline)* | `prose: 1/3`<br>`caption: void(emp)1/1 + 2/2` | 全幅スタック |
| `ed-sep-luxury` | **`2:空1:5:空1`（高級誌・区切り空列）**<br>`2 : Void : 5 : Void` | `rail: 1/2`<br>`void(sep): 3/1`<br>`prose: 4/5`<br>`void(rest): 9/1` | `rail: 1/1`<br>`void(sep): 2/1`<br>`prose: 3/4`<br>`void(rest): 7/1` | `void(emp): 1/1`<br>`prose: 2/4` | `heroMeta: 1/1`<br>`heroTitle: 2/2`<br>`prose: 1/3` | 全幅スタック |

- **Breakout トグル（`breakout: true`）の挙動**：
  - `ed-rail-rest` / `ed-sep-luxury` で右端に `void(rest)` があるとき、記事内の図版ブロックのみ右の空1列を突き抜けて `span + 1`（例：7列の `prose 3/4` に対し図版だけ `3/5`＝比率 `2:5`、9列の `prose 4/5` に対し図版だけ `4/6`）に拡張する。
  - スマホ3列のように右端空列が無い場合は、図版フル幅 `1/3`＋キャプションのみ左1列空け（`void(emp) 1/1`＋`2/2`）へ自動翻訳する。

### 3.2 LP・作品面プリセット（`surfaceKind = 'lp'`）

ステージ内を **4つの独立セクション（同一グリッド共有・セクションごとにスパンと空列位置を振る）** に切り替え、LP 全体のアシンメトリー・リズムを1画面で検証できるようにする。

| セクション | `n >= 9` (9列) | `n = 7..8` (7列) | `n = 5..6` (5列) | `n = 3..4` (3列) | 空列の役割 |
|---|---|---|---|---|---|
| **01 Hero** | `3 : 空1 : 5`（文字3 / 空1 / 絵5） | `2 : 5`（文字2 / 絵5） | `2 : 3`（文字2 / 絵3） | テキスト `空1 : 2` ＋ 下に絵 `3` | `Separation`（9列）／`Emphasis`（3列） |
| **02 Statement** | `空2 : 6 : 空1` | `空2 : 5` | `空1 : 4` | `空1 : 2` | 左2列（or 1列）＝ **`Emphasis`** |
| **03 Cases / Features** | `4 : 2 : 3`（非対称3枚） | `4 : 3`（大小2枚） | `3 : 2`（大小2枚） | `2 : 1`（上段）＋ `3`（下段） | 均等3枚・50:50 を禁止 |
| **04 CTA / Footer** | `2 : 空2 : 5` | `空1 : 4 : 2` | `1 : 3 : 空1` | `1 : 2` | 中央空2列＝ **`Rest`** |

- **偶数列の対称回避ガード**：`n` が 6・8・10・12 などの偶数列のときに非対称プリセットが選ばれた場合、中央対称（`n/2 : n/2` や両端同幅の空列）を自動回避して余剰列を片側へ寄せ、状態バナーに理由を表示する。

---

## 4. UI・パネル配置案（`#controls-panel` の重複ゼロ規約を厳守）

既存の2タブ構成（`幅・2D` / `罫線・表示`）を崩さず、最小限の追加で完結させる。

### 4.1 `幅・2D` タブ（`#cp-dims`）の追加箇所
1. **「端末・プレビュー幅」の直下に1ブロック新設：`構成・奇数ラダー（Composition）`**
   - プリセットピル（`fieldset.neu-opts#p-comp`）：
     - `auto`（従来自動・**初期値のまま維持**）
     - `odd7`（奇数ラダー 7列・記事）
     - `odd9`（奇数ラダー 9列・高級誌）
     - `oddLp`（奇数ラダー・LP面）
   - `odd7 / odd9 / oddLp` を押すと `mode='auto'`, `harmony='odd'`, `gapMode='fluid'`, `cwMin=110 (or 105)`, `surfaceKind`, `spanPreset`, `layers.voids=true` を一括セット（あとから個別スライダー・列数・ガターを手動上書き可能。手動上書き時は `composition` 選択を解除して設定値を維持）。
2. **「横・Column」カード内の `#p-harmony`（自動列数の丸め方）**
   - 既存3ボタン `自由整数 (any)` / `偶数 (even)` / `約数調和 (harmonic)` に4つ目を追加：
     - **`奇数 (odd)`**（`value="odd"`, `data-i18n="harmOdd"`）
3. **非対称スパン選択（`#q-asym-wrap`）**
   - プレビュー面（`#p-surface`）：`記事 (editorial)` / `LP面 (lp)`
   - スパン型（`#p-span-preset`、`editorial` 時のみ）：`自動 (auto)` / `2:4:空1` / `空1:4:2` / `2:空1:5:空1`
   - トグルボタン（`#toggle-breakout`）：`図版 Breakout（右空列を突き抜ける）`

### 4.2 `罫線・表示` タブ（`#cp-lines`）の追加箇所
- `Atlas レイヤー`（`.agl-checks`）に1つだけボタンを追加：
  - `data-layer-toggle="voids"`：**`空列・余白役割` / `Active Voids`**（初期 `false`、奇数プリセット適用時のみ自動 `true`）
  - ステージの `#void-overlay` に空列ボックスを描画し、既存の `gridOpacity`（`0〜100%`）に連動させる。
  - 色分けは配色の干渉を避け、`light-dark()` の低彩度ハッチ＋細い実線枠＋役割タグ（`SEP` / `EMP` / `REST`）の3種で区別する。

### 4.3 比較表（`#matrix-body`）＆ 計算式トレース（`#formula-out`）の拡張
- **全端末シミュレーション比較表**：`自動配置` 列に非対称スパンの短縮表記（例：`2:4:空1`、`2:空1:5:空1`、`LP 3:空1:5`）を表示。行クリックでその幅へジャンプする既存挙動はそのまま維持。
- **リアルタイム計算式トレース**：既存の8行の末尾に9行目を追加。
  ```text
  9. Asym Spans     = 2:空1:5:空1 [odd-9] · Voids: col 3 (Separation 108.8px), col 9 (Rest 108.8px) · Breakout: ON
  ```

---

## 5. 状態管理（`DEFAULTS`・`localStorage`・`StateJSON`）と後方互換

既存の `DEFAULTS` に以下のキーを追加する。旧 `localStorage` にキーが無い場合は初期値へフォールバックし、**初期起動状態（PR #205 時点）と既存 168テストを一切壊さない**。

```js
composition: 'auto',      // 'auto' | 'odd7' | 'odd9' | 'oddLp'
surfaceKind: 'editorial', // 'editorial' | 'lp'
spanPreset: 'auto',       // 'auto' | 'ed-rail-rest' | 'ed-void-notes' | 'ed-sep-luxury'
breakout: false,          // true のとき図版のみ右端の Rest 空列へ +1 span
layers: {
  module: true,
  columnGutter: false,
  rowGutter: false,
  text: true,
  through: false,
  voids: false            // 新規：Active Void（空列役割）オーバーレイ
}
```

- `StateJSON`（`type: 'adaptive-grid-lab-state'`, `version: 1`）は `state` 全体を保存しているためキー追加のみで互換維持。
- `reset-solver` ボタンは上記キー＋`layers.voids` も初期値へ戻す。

---

## 6. 検証計画（既存 Playwright 168件＋追加ケース）

1. **既存回帰 0**：初期表示・旧 `localStorage` 読み込み・既存 168ケースすべて PASS（横はみ出し 0・JS エラー 0）。
2. **奇数ラダー検算テスト**：
   - `odd7` 適用時に `390→3`, `667→5`, `820→5`, `1180→7`, `1280→7`, `1440→7` を返すこと。
   - `odd9` 適用時に `390→3`, `820→5`, `1180→7`, `1280→9`, `1440→9` を返すこと。
3. **非対称スパン＆空列座標検証**：
   - `1280px` + `odd9` + `ed-sep-luxury` で `rail (1/span 2)`, `prose (4/span 5)`、空列 `col 3 (Separation)` と `col 9 (Rest)` が描画され、要素重なり 0 であること。
   - `breakout: true` で図版のみ右端空列へ `+1 span` 拡張され、`false` で元に戻ること。
4. **LP モード＆スマホ3列翻訳の検証**：
   - `oddLp` で4セクション（Hero / Statement / Cases / CTA）が描画され、`390px` でも横はみ出し 0、Statement の左空1列（`Emphasis`）が効いていること。
5. **UI 規約・整合チェック**：
   - `layers.voids` の ON/OFF と `gridOpacity` 連動、英日切替（全新規ラベルの `I18N` 欠落 0）、ライト/ダーク切替、`390px` 下部シートの操作性。
   - `python3 scripts/build_apps.py --check`（差分 0）、`python3 scripts/check_stray_files.py`（0件）、`node --test plugins/atlas-grid/test.mjs`（8/8 PASS）。
   - Chromium 1280px（`odd9` 記事＋Breakout＋空列ガイド、`oddLp` 4セクション）および 390px（スマホ3列翻訳）のスクリーンショットを目視確認。

---

## 7. Antigravity 向け実装プロンプト（コピペ用）

```markdown
`azmok/design-catalog` の最新 `main` を同期し、以下の設計メモに従って Adaptive Swiss Grid Lab を拡張・検証して PR を作成・マージし、`azmok/ai-brains` に引き継ぎログを残してください。

### 正本設計メモ
- `design-systems/visual-design/swiss-design/foundations/adaptive-grid-odd-asymmetry-design-2027-01-02.md`

### 変更対象（これ以外は触らないこと）
- `design-systems/visual-design/swiss-design/foundations/adaptive-grid-lab-gemini-2027-01-02.html`
- `design-systems/visual-design/swiss-design/foundations/adaptive-grid-algorithm-gemini-2027-01-02.md`（今回の奇数ラダー・非対称スパン・空列可視化の仕様を追補）

### 厳守ルール
1. 本番プラグイン・アプリ・仕様本体（`plugins/atlas-grid/*`, `plugins/placement/*`, `plugins/movable-panel/*`, `apps/article-editor/*`, `apps/editorial-studio/*`, `spec/ai/*`, `default/tokens.json`, `patterns.json`）は一切変更しないこと（`DC#026`・`DC#027` の `claude-code` 作業と無衝突を保つ）。
2. PR #205 の常時ライブ化・2タブ統合 `#controls-panel`・3タブ限定 `#settings`（重複ゼロ）・初期起動状態・旧 `localStorage` 互換を壊さないこと。
3. 設計メモ §6 の検証（`build_apps.py --check`・`check_stray_files.py`・`plugins/atlas-grid/test.mjs`・Playwright Chromium/WebKit 結合検証＋スクショ目視確認）を実行し、未確認事項（例：実機 Safari・Google Fonts 遮断時の `swiss_check.py --strict`）は正直に記録すること。
4. PR タイトル・コミットには `[skip ci]` を付与し、検証合格後に `main` へマージして `azmok/ai-brains` の `projects/design-catalog/handoff/log/2027-01.md` と `tasks.md` に記録すること。
```
