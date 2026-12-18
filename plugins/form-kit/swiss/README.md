# Swiss Form Kit (`plugins/form-kit/swiss/`)

スイスデザイン（International Typographic Style）の図形・タイポグラフィ構図と、あずまの Raindrop / Pinterest 好みを反映したモダン・ジェネラティブ＆エディトリアル特選シリーズをゼロ依存の純 SVG で生成する独立モジュール。既存の [`plugins/form-kit/form-kit.js`](../form-kit.js) には手を触れず、後方互換を保ったまま別モジュールとして運用する。

- **Version**: `1.2.0`
- **Maintainer**: おジェ (Antigravity) · 2026-12-18
- **Specimen UI**: [`index.html`](index.html)
- **Single Source of Truth**: [`swiss-forms.js`](swiss-forms.js)
- **AI Spec**: [`spec.json`](spec.json)（`tools/export-spec.mjs` で自動生成）

---

## ファイル構成

| ファイル | 役割 |
|---|---|
| `swiss-forms.js` | 全 34 種 SVG ジェネレーター + 12 配色プリセット + コントラスト補助関数（UMD / CommonJS / `window.SwissFormKit`） |
| `index.html` | ブラウザ確認用スペックシート（12 配色切替・Raindrop/Pinterest 特選 10 種＆関連 18 種フィルタ・日英切替・Light/Dark・文字リアルタイム編集・グリッド補助線・SVG コピー/保存） |
| `spec.json` | AI・他アプリ向けの機械可読メタ仕様（`export-spec.mjs` から自動書き出し） |
| `tools/export-spec.mjs` | `spec.json` の再生成および `--check` 整合性検証 |
| `test.mjs` | Node 組み込みテストランナーによる構造・408 通りのレンダリング・SVG ID 一意性・XSS エスケープ検証 |

---

## 調査ソース（v1.2.0）

1. **Raindrop MCP**（`api.raindrop.io/rest/v2/ai/mcp`）: ブックマーク 57 件 / 43 タグを確認し、実サイトの造形・組版構造 16 件（`1955017955` rikoutaku、`1860376057` AskNova、`1860374754` marioroudil、`1860374067` teletech、`1787371006` sanrita、`1787370724` marijanapav、`1787362351` contentarchitecture、`1787361263` codrops wave cube、`1668360679` malvah、`1652559318` dentsulab、`1652558156` PARTY、`1652558022` Bascule、`1639179006` Payload、`1631885941` Subtract、`1631878784` ium、`1631874701` Design Studio K）を参照。
2. **Pinterest 公開デザインボード**（`jp.pinterest.com/indexlove/_profile/` のデザイン系 6 ボードのみ）: `de_swiss`、`de_abstractgraphic`、`de_topology`、`de_duo`、`de_ja_mag`、`de_fav`。
3. **Awwwards / Pinterest MCP & 歴史的参照**: Josef Müller-Brockmann、Richard Paul Lohse、Armin Hofmann、Wim Crouwel、Awwwards SOTD 2026。

---

## コレクション一覧（全 34 種 = 17 Geometry + 17 Layout）

### Part A — 純粋スイス幾何・構造・ジェネラティブ図形（17 種）

| No | ID | 日本語名 | English Name | Curated / Ref |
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
| 13 | `neural-halftone-aura` | ニューラル発光オーラ | Neural Halftone Aura | **特選** (Raindrop / Pinterest) |
| 14 | `topographic-contour-field` | 流体トポグラフィ等高線 | Topographic Contour Field | **特選** (Raindrop / Pinterest) |
| 15 | `cosmos-orbital-particles` | コスモス軌道粒子場 | Cosmos Orbital Particles | **特選** (Raindrop / Pinterest) |
| 16 | `illusion-diagonal-capsules` | 斜交グラデーション・カプセル | Illusion Diagonal Capsules | **特選** (Raindrop / Pinterest) |
| 17 | `isometric-prism-lattice` | 等角プリズム立体格子 | Isometric Prism Lattice | **特選** (Raindrop / Pinterest) |

### Part B — 文字×図形レイアウト構図（17 種）

| No | ID | 日本語名 | English Name | Curated / Ref |
|---|---|---|---|---|
| 18 | `zurich-grid-poster` | チューリッヒ・グリッドポスター | Zürich 4-Col Grid Poster | Pinterest |
| 19 | `simplicity-arcs-type` | 巨大半円×全幅タイポ | Simplicity Arcs & Giant Type | Pinterest |
| 20 | `kelman-visible-grid` | 可視ベースライン＆モジュール罫 | Visible Baseline Grid System | — |
| 21 | `strawinsky-diagonal` | 斜交軸タイポグラフィ | Oblique Axis Typography (28°) | — |
| 22 | `orbit-type-split` | 同心軌道タイポ分割 | Awwwards Concentric Orbit Split | Raindrop |
| 23 | `quad-specimen-sheet` | 4象限標本シート | Swiss Manifesto Quad Sheet | — |
| 24 | `still-bleed-poster` | ネオスイス断ち落とし構図 | Neo-Swiss Bleed & Invert Poster | — |
| 25 | `beethoven-analysis-plate` | 数理幾何学・解析図版 | Geometric Analysis Plate | — |
| 26 | `macro-numeral-index` | 超巨大数字×多段索引 | Macro Numeral & Micro Index | — |
| 27 | `monogram-tile-system` | モノグラム格子システム | Crouwel / Vignelli Letter Grid | — |
| 28 | `fade-stack-editorial` | 段階フェード・スタック組版 | Gradated Editorial Stack | Raindrop / Pinterest |
| 29 | `utilitarian-edge-grid` | エッジ計数マニフェスト | Utilitarian Edge Tension | Raindrop / Pinterest |
| 30 | `duotone-inline-poster` | デュオトーン多重線タイポ | Duotone Inline Split Poster | **特選** (Raindrop / Pinterest) |
| 31 | `tokyo-mag-editorial` | 和文マガジン縦横グリッド | Tokyo Magazine Editorial Grid | **特選** (Raindrop / Pinterest) |
| 32 | `isometric-kinetic-poster` | 立体斜交タイポポスター | Isometric Kinetic Poster | **特選** (Raindrop / Pinterest) |
| 33 | `edge-crop-manifesto` | 四辺クロップ実験タイポ | Edge-Crop Experimental Type | **特選** (Raindrop / Pinterest) |
| 34 | `studio-spec-sheet` | デジタルスタジオ仕様グリッド | Digital Studio Spec Sheet | **特選** (Raindrop / Pinterest) |

---

## カラープリセット（全 12 種）

`zurich-red` · `international-mono` · `tonhalle-blue` · `basel-ochre` · `riso-federal` · `bauhaus-triad` · `nocturne-swiss` · `emerald-signal` · `cobalt-sphere` · `volcanic-acid` · `neural-aurora` · `electric-mag`

---

## JavaScript API

```js
// Browser: window.SwissFormKit / Node: require('./swiss-forms.js')
const svg = SwissFormKit.render('neural-halftone-aura', {
  w: 600,
  h: 750,
  tokens: SwissFormKit.PRESETS['neural-aurora'],
  seed: 3,
  title: 'DESIGN STUDIO',
  subtitle: 'Modular geometry and kinetic proportion',
  kicker: 'CURATED SERIES · 2026',
  number: '13',
  gridOverlay: false,
});
```

---

## 検証・再生成コマンド

```bash
# spec.json の再生成と整合チェック
node plugins/form-kit/swiss/tools/export-spec.mjs
node plugins/form-kit/swiss/tools/export-spec.mjs --check

# ユニットテスト実行（34種×12配色=408パターン・ID一意性・XSS・未知ID）
node --test plugins/form-kit/swiss/test.mjs
```
