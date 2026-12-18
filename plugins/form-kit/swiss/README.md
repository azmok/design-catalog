# Swiss Form Kit — スイスデザイン SVG コレクション（20種）

> おジェ（Antigravity）・2026-12-18。既存の `plugins/form-kit/form-kit.js` を壊さず、`kits-plan.md` の将来構造に沿って `plugins/form-kit/swiss/` に独立新設。

スイス・モダニズム（International Typographic Style）の巨匠（Josef Müller-Brockmann・Richard Paul Lohse・Armin Hofmann・Karl Gerstner・Wim Crouwel）の数理造形と、Pinterest MCP・Awwwards MCP（SOTD 2026）・既存カタログ参照（F07〜F10）から再設計した **20種の純粋 SVG コレクション**。

- 見本帳（人間用）：[`index.html`](index.html)（日英切替・ライト/ダーク・8配色・文字ライブ編集・グリッド補助線・SVGコピー／`.svg`保存）
- 正本コード：[`swiss-forms.js`](swiss-forms.js)（依存なし・`window.SwissFormKit` / CommonJS 両対応）
- AI 用データ：[`spec.json`](spec.json)（`node plugins/form-kit/swiss/tools/export-spec.mjs` で正本から自動生成）

## 構成（計20種）

### Part A：純粋スイス幾何・構造図形（01–10）

| No | ID | 名前 | 主な造形原理 |
|---|---|---|---|
| 01 | `beethoven-arcs` | 等比同心円弧 | 1:2:4:8:16 等比数列・11.25°モジュール・画面外中心 |
| 02 | `musica-viva-bars` | 斜交ダイナミック・バー | 45°斜交軸・階段状カットエッジ・大余白 |
| 03 | `lunar-phases` | 満ち欠けモジュラー円弧 | 直径完全一致・極細スリット・位相リズム |
| 04 | `truchet-ribbons` | 多重同心トルシェ・リボン | 4重同心1/4円弧・白スリット連結・非対称の抜け |
| 05 | `lohse-vortex` | 系統的回転正方形 | 内接縮小比 `1/(cosθ+sinθ)`・一定角ステップ |
| 06 | `gestalt-cutout` | ゲシュタルト切欠き円 | 見えない中央黄金矩形・図と地の反転・閉合 |
| 07 | `split-inversion` | 境界反転コンポジション | 断ち落とし大円・境界線上での色反転・1px十字線 |
| 08 | `halftone-field` | 数理ハーフトーン勾配 | 客観的ドット成長曲線・閾値2色切替 |
| 09 | `kinetic-slits` | 等差スリット波動 | 連続バー幅変調・単色＋1帯アクセント |
| 10 | `quarter-op-grid` | クォーター・オプティカル格子 | 2トーン格子・1/4円連続結合・回転ルール |

### Part B：文字×図形レイアウト構図（11–20）

| No | ID | 名前 | 主な造形原理 |
|---|---|---|---|
| 11 | `zurich-grid-poster` | チューリッヒ・グリッドポスター | 4段非対称グリッド・タイト行間見出し・スイスクロス |
| 12 | `simplicity-arcs-type` | 巨大半円×全幅タイポ | 上部45%半円モジュール・深い余白・下端ビッグタイポ |
| 13 | `kelman-visible-grid` | 可視ベースライン＆モジュール罫 | 8uベースライン罫・4×6赤モジュール枠・L字色面 |
| 14 | `strawinsky-diagonal` | 斜交軸タイポグラフィ | 28°斜交直交グリッド・軸線吸着見出し・同角度情報表 |
| 15 | `orbit-type-split` | 同心軌道タイポ分割 | Awwwards SOTD 2026着想・明暗2分割・同心円textPath |
| 16 | `quad-specimen-sheet` | 4象限標本シート | 1px黒枠4象限標本・黄金比・4連番号カード |
| 17 | `still-bleed-poster` | ネオスイス断ち落とし構図 | 対角断ち落とし大円・最終行色強調・境界色反転円 |
| 18 | `beethoven-analysis-plate` | 数理幾何学・解析図版 | 赤コンストラクション線・11.25°放射目盛り・比率注釈 |
| 19 | `macro-numeral-index` | 超巨大数字×多段索引 | スケール対比12:1・巨大数字クロップ・構造テーブル |
| 20 | `monogram-tile-system` | モノグラム格子システム | 3×4セル1字構成・反転塗り＋幾何記号挿入 |

## 使い方

```js
const svg = SwissFormKit.render('beethoven-arcs', {
  tokens: SwissFormKit.PRESETS['zurich-red'],
  seed: 2,
  gridOverlay: false,
});
```

## 検証

```sh
node plugins/form-kit/swiss/tools/export-spec.mjs --check
node --test plugins/form-kit/swiss/test.mjs
```
