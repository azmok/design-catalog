# Swiss Default v1 · Ph3 報告の配色だけを変えられるようにする（Claude Code 向けの指示）

> 2026-12-13 16:24 クラやん（チャット）が書いた。あずまの指摘（16:15）：「報告 HTML は前の形式ほぼそのままで配色は変えてくれていい。スワイプのページめくりやダーク／ライト切り替え等の機能はそのまま。レイアウトは固定。それ以外はランダムだったり内容に合わせて変化する」。プラン：`spec/ai/swiss-default-plan.md` の Ph3。

## 0. 最初に読む

1. ai-brains の `CLAUDE.md`・`common/guardrails.md`・`common/reporting.md`・`tools/report/README.md`
2. ai-brains の `tools/report/build.mjs`（`META_KEYS`・`defaultTheme`・`<html data-ans-theme>`）・`tools/report/src/main.tsx`（テーマ切り替え）・`skills/answer-style/answer.css`（`--ans-*` の色。ダーク 38 行目あたり・ライト 72 行目あたり）
3. design-catalog の `spec/ai/swiss-default.md` の ⑥（配色の選び方）と `design-systems/visual-design/swiss-design/default/tokens.json` の `color.palettes`、`plugins/form-kit/form-kit.js` の `PRESETS`（配色の候補）

## 1. やること

| # | やること | 終わりの確かめ |
|---|---|---|
| 1 | **変えるのは色だけ**：レイアウト・文字・余白・部品の形・タブ・左右スワイプ・キーボード操作・ダーク／ライト切り替えは触らない。`answer.css` の色のうち、配色で変えてよいもの（例：`--ans-accent`・`--ans-accent-bg`・`--ans-teal`・`--ans-teal-bg`・`--ans-series-*`・見出しやリンクの強調色）と、変えないもの（地・文字・罫・注意の赤や黄など意味のある色）を仕分けて README に表で書く | 表がある |
| 2 | `.oui` の先頭に `# palette:` を足す（`META_KEYS`）。値は ①配色の名前（候補は design-catalog の配色ライブラリと Form Kit の PRESETS から作った一覧）、②`random`（作るたびに一覧から1つ。選んだ名前を HTML に残す）、③`#主色 #アクセント` の直接指定。省略は今の色のまま | 3通りと省略で作り分けられる |
| 3 | 色はダーク・ライトの両方の値を持つ（主色から明るい／暗い版を作るなら `color-mix` か計算で）。文字と地の明暗差 4.5:1 以上、強調の枠と地 3:1 以上を、作るときに自動で確かめ、足りなければ止める | わざと薄い色で止まり、普通の色で通る |
| 4 | 選んだ配色と理由を `<meta name="report:palette" content="名前 #主色 #アクセント 理由">` に残す。報告の書き方（`skills/report-html/SKILL.md`）に「内容に色があればそれを、無ければ配色ライブラリか random」と1行 | meta がある |
| 5 | `pnpm run typecheck`・`pnpm run schema`・`pnpm test` を通す。同じ報告を `palette` 無し・名前・random・直接指定の4通りで作り、スマホ 390px・PC 1280px、ダーク・ライトで撮って、**レイアウトが同じで色だけ違う**ことを確かめる（はみ出しチェックも通る） | 画面写真の置き場所を PR に書く |
| 6 | ai-brains `common/reporting.md`・`common/rules.md` の「報告はレイアウト固定・配色だけ」（#144 で済み）の `# palette:` の書き方を、実装に合わせて直す | 書き方が実装と同じ |

## 2. 守ること

- 範囲は上の表だけ。answer-style の色以外、報告の道具の機能は変えない
- PR は ai-brains（必要なら design-catalog も）。本文に「引き継ぎ: ai-brains <コミット>」。マージは確認なしでよい
- ai-brains の `projects/design-catalog/handoff/log/2026-12.md` に1件
- 報告 HTML は作らなくてよい（あずま 2026-12-13「しばらく報告 html 不要」）
