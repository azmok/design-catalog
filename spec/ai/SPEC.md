# デザインカタログ仕様 v0（AI 用）

この文書は AI エージェントがカタログを読む・選ぶ・書くための規約。人間用の解説は `spec/human/` にある。

## 共通の設計指針

[Design Strategy](design-strategy.md) の目的と5＋1を両領域に適用する。[採用版の要約](../human/gpt-design-principles.html) と [書き出し・進捗表示の例](../human/design-strategy.html) を参照。

Swiss Grid の用語・視覚・分割方法は [Grid System / Atlas](../../design-systems/visual-design/swiss-design/foundations/README.md#grid-system--atlas) を参照する（あずま指定 2027-01-01）。

新しいアプリ・HTML の書体・部品・影・レイアウト・配色・アイコンは、[あずまの既定](azuma-defaults.json) に従う。

## 0. 正本の優先順位

1. `schema/catalog-entry.schema.json` — 項目の書式とタグの値・意味の正本
2. この `SPEC.md` — 判断手順と規約
3. `spec/human/` — 人間用の解説。食い違ったら 1 → 2 → 3 の順で正しい

タグの値をこの文書に書き写さない。値と意味は常にスキーマを読む。

## 1. ファイルの場所

| パス | 中身 |
| --- | --- |
| `schema/catalog-entry.schema.json` | 1項目の JSON Schema（draft 2020-12） |
| `data/<pillar>/*.json` | 項目の配列。1ファイル＝1つの柱の1まとまり |
| `scripts/validate.py` | 全データの検証。スキーマ違反・id 重複・存在しない related を検出 |
| `spec/ai/taxonomy.json` | 階層（柱 → 枝 → その下のまとまり）の正本。`branch` の値はここの枝の名前と同じにする |
| `spec/ai/progress.json` | 作業の単位ごとの進み具合の正本 |
| `scripts/build_overview.py` | taxonomy・progress・data から人間用の全体像 `spec/human/overview.html` を作る（見た目は ai-brains の answer-style） |
| `spec/ai/SPEC.md` | この文書 |
| `spec/human/` | 人間用の仕様書 |
| `spec/ai/abstraction-levels.md` | 抽象度の階段と行き来の決まり（情報が多いときの標準。人間用 `spec/human/abstraction-levels.html`） |
| `spec/ai/recursive-zoom.md` | 連続する入れ子ズーム（親が透け、中から子が育つ。ピンチだけで全段に出入り）の決まり。人間用 `spec/human/recursive-zoom.html`、計算の部品 `plugins/zoom-kit/` |
| `spec/ai/hierarchical-progress.md` | 階層のある進み具合を俯瞰する決まり（複数プロジェクトの現在地。情報／視覚 × 2D／3D。人間用 `spec/human/hierarchical-progress.html`） |
| `spec/ai/ui-principles.md` | UI の原則（どのスタイルでも守る操作の決まり11個・部品の種類・スタイルの対応表。画面のボタンや入力を作る・直す前に読む。人間用 `spec/human/ui-principles.html`） |
| `templates/<name>/` | ページの型と編集の道具。`index.html`（人間用）・`README.md`（人間用の説明）・`spec.json`（AI 用の仕様）の3点で置く |

## 2. Taxonomy

- Information Design: Structure, Language, Representation, Flow.
- Visual Design: Foundations, Imagery, Style, Motion, Simulation.
- Shared time facet: Static / Temporal. Compatibility keys: info = Information × Static; flow = Information × Temporal; visual = Visual × Static; motion = Visual × Temporal.
- Navigation categories group existing branches; the English branch names and groups are canonical in taxonomy.json. IDs and pillar keys never change during label migration.
- Granularity, intent, form, material, interaction and style remain separate tags. Generative UI is a production method; physical fluid simulation belongs to Simulation.
- Content Presentation uses six existing form values plus modifiers; these describe information relationships, not literal rendering formats.

## 3. Pattern を選ぶ手順（`info` ＞ `Content Presentation`）

伝えたい中身ごとに、次の順で絞り込む。

1. `facets.intent` を決める。読み手にわかってほしいのか、決めてほしいのか、動いてほしいのか、記録なのか
2. `facets.form` を決める。中身の形が単体・集まり・時間と順番・比較と量・構造・場所のどれか
3. `facets.material` で絞る。文・数・画像・動画・原文・ファイル
4. 候補が複数なら `when` と `avoid` を読んで1つに決める。`related` の `next` があれば続けて使う
5. 必要なら修飾子（`modifier: true`）を足す。修飾子だけで使わない

判断の例:

- 2つ以上の案から選んでほしい → intent `decide` × form `compare` → 選択肢の比較。続けて `related.next` の確認
- 変更前と変更後の画像 → form `compare` × material `image` → 前と後（`variants` の「前と後の画像」）
- 実行ログ → form `sequence` × material `raw` → ログ・出力

## 4. 項目を追加・編集するときの規約

- MUST: 書き終えたら `python scripts/validate.py` を実行し、エラー 0 を確認する
- MUST: `id` は `<pillar>-<枝の略>-<3桁連番>`。既存の id を変えない、使い回さない
- MUST: `references` が0件の項目は `status: draft` のまま。`stable` にできるのは実例が1件以上あるときだけ（スキーマで強制）
- MUST: 似た Pattern を新しく作る前に、既存項目の `variants` に入れられないか確認する
- MUST: 固定語彙（スキーマの `oneOf` / `enum`）に無い値を作らない。必要なら人間に提案する
- SHOULD: `industry` と `style` はゆるい語彙。既存の値を優先して使い、新しい値は小文字の英単語1語
- SHOULD: `why` は「この Pattern が無いと何が困るか」を1〜2文で書く
- MUST NOT: `legacy_no` を新しい項目に付けない（ai-brains の旧 38 Pattern からの移行専用）

## 5. 人間用ドキュメントとの同期

- 枝やその下のまとまりを足したら `taxonomy.json` を、作業の状態が変わったら `progress.json` を直し、`python scripts/build_overview.py` で `spec/human/overview.html` を作り直す
- このリポジトリの仕様と、データの重要な変更は、AI 用と人間用の両方を更新する
- AI 用（この文書・スキーマ・データ）を先に直し、人間用はその内容に合わせる
- 人間用で決まったことが AI 用に無い場合は、人間に確認してから AI 用に反映する

## 6. 未決事項

- `implementation` に報告用 Component（OpenUI Lang）と制作用部品（React・shadcn）を両方持たせるか
- `style` の初期語彙（実例 20〜30 件を入れてから決める）
- `info` の `Information Architecture` `Layout` `Sections` `UI Elements` の第3階層
- design-reference-db へのスキーマの載せ方

## 7. 再利用可能なデザインシステム

`design-systems/` はカタログの項目データ・研究・編集ツールとは別に実行可能な媒体別デザイン仕様を保存する。分類は設計領域 → 思想・様式 → 応用領域 → 媒体。Swissブログは `design-systems/visual-design/swiss-design/applications/editorial/blog/` を参照する。既存のスキーマ・taxonomyのタグ定義は変更しない。

複数プロジェクトの進捗・関係図では [Project Map](../../design-systems/information-design/components/project-map/spec.md) を参照する。視覚仕様は [Chat-native Maps](../../design-systems/visual-design/chat-native-maps/README.md)。既存の報告・媒体別仕様を維持し、実測のないUI値を公式値とみなさない。

## 8. HTMLの用途と実装キット

### 人間向けHTMLの標準（2026-12-13）

**入口は [Swiss Default の AI 用カード](swiss-default.md) 1枚**（人間用：[spec/human/swiss-default.html](../human/swiss-default.html)）。固定する所・変えてよい所・情報の手順・5原則・使い方・配色の選び方がそこにある。土台のファイルは [Swiss Default](../../design-systems/visual-design/swiss-design/default/README.md)（Article Editor から書き出した生成物。チャットは `head-lite.html` を貼る）。用途ごとの資料は下の選択表の routes の files にある。

- 読み物・設計書は [共通生成処理](../../scripts/article_html.py) を使う。[出力例](../human/design-strategy.html)。信頼できる本文断片を渡す。目次の対象は `<section id="purpose"><h2>目的</h2>…</section>`。IDは重複しない英数字・ハイフンとし、表は `<div class="tbl" tabindex="0"><table>…</table></div>` に入れる。
- 計画・マップ・報告など専用UIではその操作や必須仕様を保持。共通の文字組み・配色・余白を適用可能な範囲で使う。図形や動きは読者の理解を助けるときだけ加える。
- スマホ・タブレット・PCで本文、表のスクロール、目次と操作、明暗を確認。未確認の範囲は明記する。

```sh
python3 scripts/article_html.py body.html --title "設計書" --subtitle "読む目的" --out page.html
python3 scripts/article_html.py page.html --refresh --out refreshed.html
```

再生成は本文とページ固有のCSSを維持して最新の共通部分を取り込む。出力を比較してから反映する。

[用途別の選択表](html-routes.json) を正本とし、order と common を確認する。主目的に合う routes の when を選び、how、files、check の順に適用する。例として単一案件なら plan、依存関係なら map、完了報告なら report。表や図形は必要に応じて併用する。該当なしなら共通手順と第3節へ戻る。既存の媒体別仕様とユーザー指定を優先する。
人間用の [HTML設計マップ](../human/html-map.html) と [開発計画の型](../../templates/development-plan/README.md) は scripts/build_apps.py で再生成し、--check で検証する。
