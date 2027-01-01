# AGENTS.md

デザインカタログのリポジトリ。

1. 全プロジェクト共通のルールは ai-brains（`azmok/ai-brains`。クラウドでは `../ai-brains`）の `CLAUDE.md` から読む。読めないときは黙って進めず、あずまに伝える
2. このリポジトリの仕様は `spec/ai/SPEC.md` を読む
3. 共通の入口は `node scripts/ai-learning.mjs`（`sync`＝教訓と引き継ぎ・`report <報告.oui>`＝報告の HTML・`now`＝日本時間・`record`＝ミスの記録）。noe-shiftica と同じ中身

## 新しいアプリ・HTML を作るとき（最初に読む）

**「俺のデフォルト」＝[あずまの既定](spec/ai/azuma-defaults.json) の全部**：レイアウト・タイポグラフィ・スイスデザイン・Design Library のニューモーフィズム（`data-neu="soft"`）・調整パネル1つ・状態の保存と JSON の書き出し／読み込み。言われなくても、アプリにも HTML にも（報告 HTML も）最初から当てる（あずま 2026-12-30）。

[あずまの既定](spec/ai/azuma-defaults.json) を読み、書体・部品・影・レイアウト・配色・アイコンを、何も言われなくてもそのとおりにする。1画面のアプリは [出発点](templates/neu-swiss-app/index.html)、何ページもある HTML は [ページの出発点](templates/neu-swiss-pages/README.md) を写して始める。好みを直すのはこの JSON だけ（あずま 2026-12-27）。部品は [Design Library の読み方](spec/ai/library/README.md) の順に探し、ある物を使う。

## Studio と見本の編集（2026-12-29）

設計時から Swiss の段組み・行送り・揃え位置を決める。基準は最新版 Editorial Studio。Design Catalog の Studio と Design Library は [共通の編集機能](plugins/editorial-controls/README.md) を既定で組み込む。**新しいアプリは、1つの調整パネル（オプションパネル）に、罫線・部品の編集・状態の保存（JSON の書き出しと読み込み）をタブで最初から入れる**（あずま 2026-12-30。出発点に入っている。決まりは [あずまの既定](spec/ai/azuma-defaults.json) の `one-panel` と `state`）。前からあるアプリへ足すときは、範囲が曖昧なら実装前にあずまに聞く。

## フラッグシップの品質・再発防止（2026-12-31）

Design Library、最新 Editorial Studio Plus／Article Editor とそれらを基準に作る Studio、アプリ、HTML の設計・実装・レビュー前に [フラッグシップ品質・再発防止台帳](https://github.com/azmok/ai-brains/blob/main/projects/design-catalog/flagship-quality/README.md)（ローカル：`../ai-brains/projects/design-catalog/flagship-quality/README.md`）を読む。既知の失敗を確認し、実画面での操作と全行・全要素の整列を測る。別 AI の指摘を修正し再検査したら、原因・修正・回帰テスト・未確認点・独立レビューの証拠を同じ台帳に追加する。既存のデフォルトと個別承認済み仕様を守る。

## 文章・デザインを作る前に

[共通設計指針 5＋1](spec/ai/design-strategy.md) の「役割と参照先」と該当箇所を読み、読者・判断・情報の順序・視覚表現を確認する。操作があれば結果と回復経路も確認する。[人間向け要約](spec/human/gpt-design-principles.html) は説明用。進捗は共通工程で一度だけ数える。

## Noe Shiftica のリデザイン限定

欧文書体を含むデザイン案・部品・実装の作成とレビューの前に、[書体仕様](projects/noe-shiftica-redesign/specs/README.md#typography) と [決定事項](projects/noe-shiftica-redesign/handoff/decisions.md) を読む。Helvetica 系と等幅の候補を比較し、提案と採用済み設定を区別する。他プロジェクトの既定にはしない。

## 必ずやること

- 動きの見本では今後も、端末の「動きの軽減」にかかわらず、再生・停止・つまみ・キーフレームなど、その見本に必要な操作を常に表示し、実行できるようにする。初回は静止。自動再生を避け、本人の操作で動かす。軽減のオン・オフを両方試す。 [仕様](spec/ai/motion-demo-spec.md)（あずま 2026-12-18）
- データを変えたら `python scripts/validate.py` を実行し、エラー 0 で終える（要 `jsonschema`）
- タグの値と意味は `schema/catalog-entry.schema.json` を正本として読む。推測で値を作らない
- 仕様やデータの重要な変更は、AI 用（`spec/ai/`・`schema/`・`data/`）と人間用（`spec/human/`）の両方に反映する
- データ・`spec/ai/taxonomy.json`・`spec/ai/progress.json` を変えたら `python scripts/build_overview.py` で全体像（`spec/human/overview.html`）を作り直す
- 案件の進み具合は `spec/ai/progress.json`（`phases`・`map`）・`data/info/`・`apps/*/plan.json` を直す。見る場所は ai-brains のルートの `layered-atlas.html` だけで、マージのあと自動で作り直される（あずま 2026-12-28）
- あずまに見せる見本（配色・部品・デザインの比較などの HTML）は、このリポジトリの適切な場所に保存し、`README.md` の「あずま用サンプル（見本）」の表に、ファイルへのリンク（と公開したなら Claude で開くリンク）付きで1行足す（あずま 2026-12-12）
- 記事・資料・アプリの HTML を新しく作る・作り直すときは、[swiss-check](spec/ai/swiss-check.md) を流して PASS を確かめる。ブラウザが無ければ「未確認」と書く。新しい HTML は `spec/ai/swiss-check-scope.json` に用途を1行足す
- `apps/`・`plugins/` を変えたら `python scripts/build_apps.py` を流し、`python scripts/build_apps.py --check` が 0 で終わるのを確かめる（PR では `build-check` が同じものを流す）
- ボタン・切り替え・入力など、操作する部品を作る・直すときは、先に [UI の原則](spec/ai/ui-principles.md) を読む。スタイルごとの対応表（例：[ニューモーフィズム](design-systems/visual-design/neumorphism/spec.md)）を埋めてから実装する（あずま 2026-12-24）

## 構成

- `spec/ai/SPEC.md` — AI 用の仕様（判断手順と規約）
- `spec/human/` — 人間用の仕様書
- `spec/ai/library/`・`spec/human/library/` — Design Library。台帳（`entries/`・`fixtures/`）が正本。人が見る Design Gallery（並べ方の正本は `spec/ai/library/gallery.json`）・検査台（`spec/ai/library/bench/`）・`index.json` は `build_apps.py` の生成物。正本の部品を変えたら `scripts/test_library.py` と `scripts/test_gallery.py` を流し直す（流さないと「要再確認」になる）
- `schema/` — JSON Schema
- `data/` — カタログの項目（柱ごとのフォルダ）
- `scripts/` — 検証スクリプト。`scripts/build_apps.py` はアプリの組み立ての道具（プラグインを埋める・Editorial Studio を作る。`--check` で組み立て忘れを止める）
- `apps/` — 単体で動くアプリ（モジュール）：`article-editor`（記事エディターの正本）・`color-studio`（配色）・`editorial-studio`（統合版。`index.html` は生成物で手で直さない）。設計は `spec/ai/modular-apps.md`
- `plugins/` — 単体では起動しない部品：`poster-kit`・`texture-kit`・`table-fit`・`mixed-type`（共通の文字設定 `tokens.json` の正本）・`neu-kit`（ニューモーフィズムの色・影・部品・操作の絵の正本）・`movable-panel`（動かせて大きさも変えられるパネル。UI12）・`adjust-guide`（パネルの動かし方を指の絵で見せる案内。お客さん向けのページと Design Library）・`focus-view`（ダブルクリックで道具を隠す）・`page-nav`（段のタブ・目次・パンくず・関係の分かるページの動き。UI13）・`search-filter`（検索と絞り込み）・`state-json`（画面の状態をまるごと JSON で書き出す・読み込む）・`picker`（選ぶ。7つまでタブ、8つ以上は検索つきの一覧）・`placement`（選んだ部品を動かす・並べ替える。幅ごとに覚える）・`atlas-grid`（Swiss Grid System Atlas の区画・線の計算と絵。Baseline とのずれの測定）。アプリの `<script data-plugin="…">`（CSS は `<style data-plugin="…">`）の印へ `build_apps.py` が埋める
- `templates/` — ページの型：`neu-swiss-app`（新しいアプリの出発点）・`neu-swiss-pages`（何ページもある HTML の出発点）・`intelligent-report`・`type-grid-lab`
- `prompts/` — チャットのクラやんが書いた、Claude Code 向けの作業の指示

## Editing Guardrails
- Scope strictly to the explicitly requested files and functions.
- Change budget: do not refactor, rename, reformat, or touch unrelated code, imports, or comments.
- If a fix requires modifying files outside the requested scope or changing public types/APIs, stop and ask before editing.
- Never delete-and-rewrite whole blocks when a minimal patch is possible.
- Before finishing, check `git diff` to confirm no duplicated code or unintended edits exist.
