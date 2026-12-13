# Swiss Default v1 · Ph1 土台を単体のファイルにする（Claude Code 向けの指示）

> 2026-12-13 15:20 クラやん（チャット）が書いた。プランは `spec/ai/swiss-default-plan.md`（あずま承認済みの決定を含む）。

## 0. 最初に読む

1. ai-brains の `CLAUDE.md`・`common/guardrails.md`・`common/architecture.md`
2. このリポジトリの `AGENTS.md`・`spec/ai/swiss-default-plan.md`・`spec/ai/modular-apps.md`
3. `apps/article-editor/index.html` の `<style data-export="base|layout|prose">`・`#article-colors`・`<script id="swiss-type">`・`const DEF=…`
4. `scripts/article_html.py`・`scripts/build_apps.py`

## 1. やること

| # | やること | 終わりの確かめ |
|---|---|---|
| 1 | Article Editor の書き出せる部分を仕分ける：ほかの型にも使う（土台）／記事の編集 UI 専用（持ち出さない）。表にして PR 本文に書く | 仕分け表がある |
| 2 | `scripts/build_apps.py` に書き出しを足す：`design-systems/visual-design/swiss-design/default/` に `swiss-default.css`・`swiss-default.js`・`tokens.json`（色の役割・文字の段階・行送りの単位・グリッド・フォント。AI が読む用）・`head.html`（フォントの link＋CSS＋JS を1つにまとめ、`<head>` に貼れる形）・`README.md`（使い方）。正本は Article Editor のまま、書き出しは生成物（手で直さない） | `python scripts/build_apps.py --check` が、Article Editor を1文字変えて書き出し忘れたときに赤、戻すと 0 |
| 3 | 配色は固定しない（あずま決定）。`tokens.json` では色を「役割」（地・文字・主色・アクセント）で持ち、値は配色ライブラリの1つとして Article Editor の深緑＋オレンジを入れる。ページ側は CSS 変数（`--band`・`--or` など）を上書きして選ぶ | 変数を変えるだけで配色が替わる |
| 4 | `scripts/article_html.py` を、Article Editor から正規表現で抜くのをやめ、2 の書き出しを読むように変える。出力の組版は変えない | `spec/human/design-strategy.html` を `--refresh` で作り直し、本文の組版（文字サイズ・行送り・段）が前と同じ。差分は CSS の出どころだけ |
| 5 | `head.html` の大きさを測り、PR 本文に書く（チャットの AI が貼れる長さかの判断材料） | 大きさ（KB）が書いてある |
| 6 | `spec/ai/SPEC.md` 第8節と `spec/ai/html-routes.json` の common に、土台の場所を1行ずつ足す（ほかの書き換えはしない。読む資料の整理は Ph2） | — |

## 2. 守ること

- 範囲は上の表だけ。Article Editor の見た目・操作は変えない。Design Strategy ページの配色や図の作り直しは Ph6 なので触らない
- `python scripts/validate.py`・`python scripts/build_apps.py --check` を 0 で終える。Python の部品は uv で入れる（pip は使わない）
- PR 本文に「引き継ぎ: ai-brains <コミット>」。マージは確認なしでよい（ai-brains の決まり）。ai-brains の `projects/design-catalog/handoff/log/2026-12.md` に1件
- 報告 HTML は作らなくてよい（あずま 2026-12-13「しばらく報告 html 不要」）
