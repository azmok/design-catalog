# Typography Kit (`plugins/typography-kit`)

> Author: おジェ（Gemini / Antigravity） · 2026-12-20  
> Spec: `ai-brains/projects/design-catalog/handoff/specs/2026-12-20-gpt-studio-architecture.md` · Task `#014`

単体では画面を持たない、文字組みの正本プラグイン。`apps/typography-studio` に `scripts/build_apps.py` で埋め込まれ、Node.js（CommonJS）からも UI なしでそのまま読める。

## 責務の境界

- **持つもの**：欧文／和文のファミリー、フォールバック、言語別の実在ウェイト、サイズ（`px`）、行高（倍率・算出 `px`）、字間（`em`）、OpenType（`palt`・`kern`・`tnum`）、フォント台帳、プリセット、検証、純粋な解決、スコープ限定 CSS、任意のフォント読み込みとフォールバック報告。
- **持たないもの**：色・背景・余白（`margin` / `padding` / `gap`）・グリッド・UI・`localStorage`。

## 含まれるプリセット（実在ウェイトのみ）

| ID | 表示名 | 欧文 | 和文 | 区分 |
| --- | --- | --- | --- | --- |
| `azuma-default` | 俺のデフォルト（既定） | Roboto Mono | Zen Kaku Gothic New | default（値は `plugins/mixed-type` と同じ） |
| `original` | Original — Editorial Studio | Noto Sans JP / Inter Tight (`meta`) | Noto Sans JP | original（変更不可） |
| `zen-kaku-current-latin` | Zen Kaku 300/500 (Current Latin) | Noto Sans JP / Inter Tight (`meta`) | Zen Kaku Gothic New (300 / 500) | comparison |
| `technical-intelligence` | Technical Intelligence | IBM Plex Mono | IBM Plex Sans JP | gyan-recommended |
| `swiss-minimal` | Swiss Minimal | Geist Mono | Zen Kaku Gothic New | gyan-recommended |
| `modern-geometry` | Modern Geometry | JetBrains Mono | M PLUS 1 | gyan-recommended |
| `experimental-editorial` | Experimental Editorial | Space Mono | LINE Seed JP | gyan-recommended |
| `neutral-precision` | Neutral Precision | Geist Mono | Noto Sans JP | gyan-recommended |
| `quiet-journal` | Quiet Journal | IBM Plex Mono | Zen Kaku Gothic New | gyan-recommended |
| `functional-clarity` | Functional Clarity | JetBrains Mono | BIZ UDGothic | gyan-recommended |

※ 有料候補（`Aoto Gothic`・`AXIS Font`・`Gothic MB101`）は台帳に参照メタデータとしてのみ記録し、選択・読み込み・代替はしない。

## 欧文・和文の別ウェイト（混植）

1つのテキストノード内で欧文と和文のウェイトが異なる場合（例：`Zen Kaku 300/500` の `body`、`Swiss Minimal` の `title`）、Google Fonts CSS2 の単一ウェイト WOFF2 から欧文の `@font-face` だけを別名（`TK-Latin-…`）で定義し、`font-synthesis: none` のまま擬似太字なしで両方の実在ウェイトを描画する。

## ファイル

- `typography-kit.js` — 本体（UMD、`window.TypographyKit` / `module.exports`）
- `original-snapshot.json` — `apps/article-editor/index.html`（`06f571c`）の実測・監査スナップショット（変更不可）
- `spec.json` — AI 用仕様
- `tests/typography-kit.test.cjs` — 単体テスト（`node --test plugins/typography-kit/tests/typography-kit.test.cjs`）

## 基準監査メモ（2026-12-20）

- Chromium（1440 / 1024 / 768 / 390px）で `Inter Tight`（400..800）と `Noto Sans JP`（400..900）の読み込みを確認。
- 390px の現行 `apps/article-editor/index.html`（未変更）ではヒーローの `.hmeta` と `.poster` が重なる既存挙動を確認し、`original-snapshot.json` に記録。今回の範囲では既存アプリは変更していない。
