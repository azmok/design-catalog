# Swiss Form Kit (`plugins/form-kit/swiss/`)

スイスデザイン（International Typographic Style）の図形・タイポグラフィ構図をゼロ依存の純 SVG で生成する独立モジュール。既存の [`plugins/form-kit/form-kit.js`](../form-kit.js) には手を触れず、後方互換を保ったまま別モジュールとして運用する。

- **Version**: `1.2.0`
- **Maintainer**: おジェ (Antigravity) · 2026-12-18（v1.2.0 の配色の比率と判定：クラやん (Claude Code) · 2026-12-18）
- **Specimen UI**: [`index.html`](index.html)
- **Single Source of Truth**: [`swiss-forms.js`](swiss-forms.js)
- **AI Spec**: [`spec.json`](spec.json)（`tools/export-spec.mjs` で自動生成）

---

## ファイル構成

| ファイル | 役割 |
|---|---|
| `swiss-forms.js` | 全 24 種 SVG ジェネレーター + 10 配色プリセット + コントラスト補助関数（UMD / CommonJS / `window.SwissFormKit`） |
| `index.html` | ブラウザ確認用スペックシート（10 配色切替・Raindrop/Pinterest 照合フィルタ・日英切替・Light/Dark・文字リアルタイム編集・グリッド補助線・SVG コピー/保存。v1.2.0：上に残る今の配色・型の切り替え・バランス合わせ・各図の下に色の面積の比率と判定） |
| `balance.js` | 配色の面積を測る・型と比べる・合わせる（`window.SwissBalance`）。型の数字の正本。説明は [`spec/ai/color-patterns.md`](../../../spec/ai/color-patterns.md) |
| `spec.json` | AI・他アプリ向けの機械可読メタ仕様（`export-spec.mjs` から自動書き出し） |
| `tools/export-spec.mjs` | `spec.json` の再生成および `--check` 整合性検証 |
| `test.mjs` | Node 組み込みテストランナーによる構造・240 通りのレンダリング・XSS エスケープ検証。v1.2.0：配色の外の色が無いこと（全図形×全配色×全割り当て×3つの大きさ）・シードと null の守り・長い題・比率の式と判定 |

---

## v1.2.0 配色の比率（クラやん 2026-12-18）

あずま「選んだ色と違う色が混ざってる」「色の面積のバランスを見て合わせたい」への対応。

1. **配色の外の色をなくした**：固定の `#111111`・`#FFFFFF`、`opacity` での薄め、`mixHex` の中間色をやめ、配色の7色だけで塗る。地の上の文字色は `onT`（紙と墨のうち明暗差の大きいほう）。同じ測り方で、配色の外の色が 1% を超える絵は 240 枚中 13 枚（最大 13.9%）→ 0 枚（最大 0.66%）。境目のぼかしは除く。
2. **比率の型**：あずまの好きなデザイン 237 枚（Pinterest 83・Google ドライブ 31・Raindrop 15・Color Kit の参考 108）を測ると、平らな図版 162 枚は5つの型に分かれ、面積は等比の式 `share_k = (1 − r) r^(k−1) / (1 − r^4)` に合う（誤差の中央値 2.3 ポイント）。

| 型 | 順位（面積の大きい順） | r | 目標（紙・墨・主色・副色 %） | 参考の数 |
|---|---|---|---|---|
| 余白 Airy | 紙 > 墨 > 主色 > 副色 | 0.05 | 95 · 5 · 0 · 0 | 48 |
| 色の面 Block | 紙 > 主色 > 墨 > 副色 | 0.39 | 62 · 10 · 24 · 4 | 51 |
| 三色 Tri-tone | 主色 > 紙 > 墨 > 副色 | 0.485 | 26 · 13 · 55 · 6 | 26 |
| 色の地 Color field | 主色 > 紙 > 墨 > 副色 | 0.17 | 14 · 2 · 83 · 0 | 20 |
| 墨の地 Ink field | 墨 > 紙 > 主色 > 副色 | 0.35 | 23 · 66 · 8 · 3 | 17 |

3. **バランス合わせ**：色の割り当て（`arrange`：主色と副色の入れ替え・紙と墨の反転など 8 通り）× 形の大きさ（`area` 0.8・1・1.2）を試し、型との差が一番小さいものを選ぶ。主色は消さない。文字と紙の明暗差 4.5 未満の割り当ては使わない。
4. **判定**：一致（全部の役割が許容 tol の中）・近い（2倍の中）・ずれ・制約（配色の外が 1% 超）。

```js
const t = SwissFormKit.PRESETS['zurich-red'];
const svg = SwissFormKit.render('split-inversion', { tokens: t, arrange: 'swap', area: 0.8 });
// 測る（rgba は canvas の getImageData().data）
const m = SwissBalance.measure(rgba, SwissFormKit.arrange(t, 'swap'));
SwissBalance.compare(m, 'block', SwissFormKit.arrange(t, 'swap')); // { verdict, delta, target, ... }
// 合わせる（raster(svg, side) は RGBA を返す関数）
const plan = await SwissBalance.optimize(SwissFormKit, 'split-inversion', { tokens: t, seed: 1 }, raster, 'auto');
```

---

## v1.1.0 の調査ソース

1. **Raindrop MCP**（`api.raindrop.io/rest/v2/ai/mcp`）: ブックマーク 57 件 / 43 タグを確認し、実サイトの造形・組版構造 7 件（`1955017955` rikoutaku.work/about、`1787370724` marijanapav.com/stamps、`1787362351` contentarchitecture.dev、`1787371006` sanrita.ca/en、`1668360679` malvah.co/studio、`1652559318` dentsulab.tokyo/en/about/、`1860374754` marioroudil.com）を参照。
2. **Pinterest 公開デザインボード**（`jp.pinterest.com/indexlove/_profile/` のデザイン系 6 ボードのみ）: `de_swiss`、`de_abstractgraphic`、`de_topology`、`de_duo`、`de_ja_mag`、`de_fav`。
3. **Awwwards / Pinterest MCP & 歴史的参照**: Josef Müller-Brockmann、Richard Paul Lohse、Armin Hofmann、Wim Crouwel、Awwwards SOTD 2026（`The Content Architecture` 等）。

---

## コレクション一覧（全 24 種 = 12 Geometry + 12 Layout）

### Part A — 純粋スイス幾何・構造図形（12 種）

| No | ID | 日本語名 | English Name | Ref |
|---|---|---|---|---|
| 01 | `beethoven-arcs` | 等比同心円弧 | Beethoven Ratio Arcs | — |
| 02 | `musica-viva-bars` | 斜交ダイナミック・バー | Oblique Rhythm Bars | — |
| 03 | `lunar-phases` | 満ち欠けモジュラー円弧 | Zero-Gap Lunar Matrix | — |
| 04 | `truchet-ribbons` | 多重同心トルシェ・リボン | Polyphonic Truchet Weave | — |
| 05 | `lohse-vortex` | 系統的回転正方形 | Lohse Systematic Vortex | — |
| 06 | `gestalt-cutout` | ゲシュタルト切欠き円 | Negative Closure Cutout | Pinterest |
| 07 | `split-inversion` | 境界反転コンポジション | Neo-Swiss Split Inversion | — |
| 08 | `halftone-field` | 数理ハーフトーン勾配 | Objective Halftone Ramp | — |
| 09 | `kinetic-slits` | 等差スリット波動 | Optical Slit Modulation | — |
| 10 | `quarter-op-grid` | クォーター・オプティカル格子 | Swiss Quarter Panels | — |
| 11 | `field-sphere-waves` | スイス・ウェーブ帯場 | Field Sphere Optical Waves | Raindrop / Pinterest |
| 12 | `topology-ribbon-mesh` | トポロジー・リボンメッシュ | Parametric Ruled Mesh | Raindrop / Pinterest |

### Part B — 文字×図形レイアウト構図（12 種）

| No | ID | 日本語名 | English Name | Ref |
|---|---|---|---|---|
| 13 | `zurich-grid-poster` | チューリッヒ・グリッドポスター | Zürich 4-Col Grid Poster | Pinterest |
| 14 | `simplicity-arcs-type` | 巨大半円×全幅タイポ | Simplicity Arcs & Giant Type | Pinterest |
| 15 | `kelman-visible-grid` | 可視ベースライン＆モジュール罫 | Visible Baseline Grid System | — |
| 16 | `strawinsky-diagonal` | 斜交軸タイポグラフィ | Oblique Axis Typography (28°) | — |
| 17 | `orbit-type-split` | 同心軌道タイポ分割 | Awwwards Concentric Orbit Split | Raindrop |
| 18 | `quad-specimen-sheet` | 4象限標本シート | Swiss Manifesto Quad Sheet | — |
| 19 | `still-bleed-poster` | ネオスイス断ち落とし構図 | Neo-Swiss Bleed & Invert Poster | — |
| 20 | `beethoven-analysis-plate` | 数理幾何学・解析図版 | Geometric Analysis Plate | — |
| 21 | `macro-numeral-index` | 超巨大数字×多段索引 | Macro Numeral & Micro Index | — |
| 22 | `monogram-tile-system` | モノグラム格子システム | Crouwel / Vignelli Letter Grid | — |
| 23 | `fade-stack-editorial` | 段階フェード・スタック組版 | Gradated Editorial Stack | Raindrop / Pinterest |
| 24 | `utilitarian-edge-grid` | エッジ計数マニフェスト | Utilitarian Edge Tension | Raindrop / Pinterest |

---

## カラープリセット（全 10 種）

`zurich-red` · `international-mono` · `tonhalle-blue` · `basel-ochre` · `riso-federal` · `bauhaus-triad` · `nocturne-swiss` · `emerald-signal` · `cobalt-sphere` · `volcanic-acid`

---

## JavaScript API

```js
// Browser: window.SwissFormKit / Node: require('./swiss-forms.js')
const svg = SwissFormKit.render('field-sphere-waves', {
  w: 600,
  h: 750,
  tokens: SwissFormKit.PRESETS['cobalt-sphere'],
  seed: 3,
  title: 'SWISS GRID',
  subtitle: 'Modular geometry and objective proportion',
  kicker: 'ZÜRICH · 1955–2026',
  number: '11',
  gridOverlay: false,
});
```

---

## 検証・再生成コマンド

```bash
# spec.json の再生成と整合チェック
node plugins/form-kit/swiss/tools/export-spec.mjs
node plugins/form-kit/swiss/tools/export-spec.mjs --check

# ユニットテスト実行（24種×10配色=240パターン・XSS・未知ID・配色の外の色・比率の式と判定）
node --test plugins/form-kit/swiss/test.mjs
```
