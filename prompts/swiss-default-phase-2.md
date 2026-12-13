# Swiss Default v1 · Ph2 AI 用カード1枚と、ルールの矛盾をなくす（Claude Code 向けの指示）

> 2026-12-13 15:58 クラやん（チャット）が書いた。プランは `spec/ai/swiss-default-plan.md`。Ph1 は #73、Design Strategy の作り直しは #74 で済み。

## 0. 最初に読む

1. ai-brains の `CLAUDE.md`・`common/guardrails.md`・`common/rules.md` の「HTML制作の共通デザイン手順」・`common/reporting.md`・`skills/answer-style/SKILL.md`
2. このリポジトリの `AGENTS.md`・`spec/ai/swiss-default-plan.md`・`design-systems/visual-design/swiss-design/default/README.md` と `tokens.json`・`spec/ai/design-strategy.md`・`spec/ai/SPEC.md` 第8節・`spec/ai/html-routes.json`
3. `scripts/swiss_default.py`・`scripts/article_html.py`

## 1. やること

| # | どこ | やること | 終わりの確かめ |
|---|---|---|---|
| 1 | design-catalog `scripts/swiss_default.py` | **貼る用の軽い版**を足す：`head-lite.html`＝フォント＋CSS＋文字の計算（`swiss-type`）だけ。表の部品（table-fit）と図の幅の計算は `table-fit.html`・`figures.html` に分け、そのページに表・図があるときだけ足す。大きさを README の表に書く | `build_apps.py --check` 0。lite だけのページ（表なし）で JS エラー無し、390/1280px ではみ出し無し。lite＋table-fit で表が今と同じに折り返す |
| 2 | design-catalog `spec/ai/swiss-default.md`（新規） | **AI 用カード1枚**（目安 1 ページ）。①固定する所 ②変えてよい所（配色・冒頭の図・密度・ページの型・テーマ）③情報の手順（棚卸し → 1位は1つ → 内容の形を選ぶ → 型に入れる）④Design Strategy の5原則（本文は `design-strategy.md` へのリンクで、要点だけ）⑤使い方（CLI：`article_html.py` か土台のファイル／チャット：`head-lite.html` を貼る）⑥配色の選び方：内容の色から主色とアクセントを選び、`tokens.json` の配色ライブラリを候補にする。選んだ色と理由を `<meta name="swiss:palette" content="band=#… or=#… 理由">` に残す。⑦縦の単位は `--b`（画面幅で変わる。14px 固定と書かない） | カードとリンク先の README だけで、1枚の比較表ページを作れる（下の 6 で試す） |
| 3 | design-catalog `spec/human/swiss-default.html`（新規） | カードの人間用。`scripts/article_html.py` で作る（AI 用と人間用の両方、の決まり） | `--refresh` で同じものが出る |
| 4 | design-catalog `spec/ai/SPEC.md` 第8節・`spec/ai/html-routes.json` | 入口をカード1枚にする。`common` は「カード・土台・検証項目」の3つに減らし、ほかは各 route の files に移す（消さない） | `html-map.html` を作り直して内部リンク切れ無し |
| 5 | ai-brains `common/rules.md`・`common/reporting.md`・`skills/answer-style/SKILL.md` | 「HTML制作の共通デザイン手順」を3行に：**design-catalog の `spec/ai/swiss-default.md` を読む／土台（`head-lite.html` など）を使う／（Ph4 から）swiss-check を通す**。reporting.md の「見た目は1つだけ answer-style」を「報告も Swiss Default（あずま 2026-12-13。道具の差し替えは Ph3。それまで tools/report の出力は今のまま）」に直し、矛盾を無くす。answer-style の SKILL.md の先頭に「新しいページには使わない。報告の道具が Ph3 で移るまでの互換」と1行。過去の日付つきの行は書き換えず、行の終わりに「（2026-12-13 から Swiss Default）」を足す | rules.md と reporting.md に、見た目の正本が Swiss Default 以外に読める箇所が無い（grep で answer-style を確かめ、残るのは互換の説明だけ） |
| 6 | 試し | カードだけを読んだ想定で、`head-lite.html` を貼った「3つの案の比較表」1枚を作り、390/1280px・ライト/ダークで撮る。置き場所は `templates/swiss-default/example-compare.html`（見本なので README の「あずま用サンプル（見本）」に1行） | はみ出し無し・JS エラー無し。画面写真を PR 本文に貼るか、置き場所を書く |

## 2. 守ること

- 範囲は上の表だけ。Article Editor の見た目と操作は変えない。報告の道具（`tools/report`）の差し替えは Ph3、swiss-check は Ph4 なので作らない
- `python scripts/validate.py`・`python scripts/build_apps.py --check` を 0 で終える。Python の部品は uv で（pip は使わない）
- PR は design-catalog と ai-brains の2つ。ai-brains を先にマージし、design-catalog の PR 本文に「引き継ぎ: ai-brains <コミット>」。マージは確認なしでよい
- ai-brains の `projects/design-catalog/handoff/log/2026-12.md` に1件
- 報告 HTML は作らなくてよい（あずま 2026-12-13「しばらく報告 html 不要」）
