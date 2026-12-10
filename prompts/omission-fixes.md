# 作業漏れの穴をふさぐ（Claude Code 向けの指示）

> 2026-12-10 17:25 クラやん（チャット）が書いた。点検の報告 https://claude.ai/artifact/JVMGKWFom6pHLMZZxazHRR で見つけた6つ。あずまの指示「CLI に回して」。
> design-catalog は 2026-12-10 に公開になった。ai-brains は非公開のまま（あずま 17:19）。

## 0. 最初に読む

1. ai-brains の `CLAUDE.md`・`common/workflow.md`・`common/architecture.md`・`projects/ai-brains/requirements/forget-guard-v1.md`（忘れ止め v1。受け取りチェックは L5）
2. ai-brains の `.github/workflows/pr-receipt.yml`（正本）と、design-catalog の同じファイル（写し）
3. ai-brains の `projects/design-catalog/handoff/tasks.md`・`log/2026-12.md` の末尾（15:25 の点検）

## 1. やること

| # | どこ | やること | 終わりの確かめ |
| --- | --- | --- | --- |
| 1 | design-catalog | PR で `python scripts/build_apps.py --check` と `python scripts/validate.py` を流すチェック（例：`.github/workflows/build-check.yml`、ジョブ名 `build-check`）。Python の部品は uv で入れる（pip は使わない）。`--check` は Python だけで動くか先に確かめる | わざと正本を1文字変えた PR で赤、戻すと緑（確かめた PR は閉じる） |
| 2 | ai-brains の正本 → design-catalog の写し | 受け取りチェックを中身まで見るようにする。報告：`https://claude.ai/artifact/…` の URL か、`作らない理由` を含む文。引き継ぎ：`ai-brains` と、コミット（16進7字以上）か PR 番号（`#数字`）。引き継ぎ・記憶だけの PR を対象外にするのは今のまま。写しの先頭に正本の版（コミット）を書く | 足りない本文の PR で赤、正しい本文で緑。`tools/hooks/test` があればそこに足す |
| 3 | design-catalog `plugins/table-fit/` | `spec.json`（AI 用）を足す。ほかの2つ（poster-kit・texture-kit）の形にそろえ、版は TableLayout 2.0 | `apps/*/spec.json` からの参照と食い違いが無い |
| 4 | ai-brains `projects/design-catalog/handoff/tasks.md` | 「独自の色の原理」の生きている手順から古い道すじを直す（`templates/color-studio/…` → `apps/color-studio/…`、`embed_kits.py` で埋め込み直す → `python scripts/build_apps.py`）。日付つきの過去の行は書き換えず、行の終わりに「（2026-12-10 から `apps/…`）」を足す | 生きている手順に `embed_kits` と `templates/color-studio` が残らない |
| 5 | 同じ tasks.md | タスクを足す：①色の計算を `plugins/color-engine` に切り出す（分け方はあずまに聞いてから）、②つなぎの `sgcs-*` の言葉の名前を整える、③`templates/type-grid-lab/tests/verify_editors.py` が元の版でも 30.0005 で落ちる、④ai-brains の報告の道具（`tools/report` の components.tsx）の表の別の作りを、table-fit の決まりにそろえる | 4つが「残っているタスク」にある |
| 6 | design-catalog `AGENTS.md` | 「必ずやること」に1行：`apps/`・`plugins/` を変えたら `python scripts/build_apps.py` を流し、`--check` 0 で終える | — |

- 1・2・3・6 は PR（本文に「報告:」「引き継ぎ:」）。4・5 は ai-brains の handoff なので main に直接でよい。
- 2 は ai-brains と design-catalog で PR が2つになる。ai-brains を先にマージし、design-catalog の写しをそれに合わせる。

## 2. あずまに渡すこと（AI ではできない）

1 と 2 がマージされたら、あずまに次を頼む（AI の権限ではリポジトリの設定を読めず、変えられない。2026-12-10 に確かめた：403）。

- design-catalog → Settings → Rules → Rulesets → New branch ruleset。対象は既定のブランチ（main）。「Require status checks to pass」に `receipt` と `build-check` を足す。
- ai-brains は非公開のままにする（あずま 2026-12-10 17:19）。無料のプランでは非公開のリポジトリに必須のチェックを付けられないので、ai-brains の受け取りチェックは赤が付くだけ。だから 2 の中身の確かめを強くするのが大事。

## 3. やらないこと・迷ったら聞く

- アプリのコード（`apps/`・`plugins/` の中身）は 3 の spec.json のほかは変えない。
- 受け取りチェックの決まりを、上の形より厳しく・緩くしたくなったら聞く。
- ai-brains の正本を design-catalog から使い回す方法（再利用できるワークフロー）は、ai-brains が非公開なので今回はやらない。写しのまま。

## 4. 終わるとき

HTML の報告、ai-brains の `projects/design-catalog/handoff/log/2026-12.md` に1件、tasks の「作業漏れの穴をふさぐ」を完了に。
