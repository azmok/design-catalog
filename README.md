# Design Catalog

情報デザインと視覚デザインを研究し、設計原則・実例・再利用できるツールとして整理するカタログ。

**[俺の既定（書体・UI・影・配色・アイコン）](spec/human/azuma-defaults.html)** — 直すのは [azuma-defaults.json](spec/ai/azuma-defaults.json)

**[Design Gallery（Design Library の実物を、並べて触る）](spec/human/library/index.html)** — AI は [読み方](spec/ai/library/README.md) から

**[フラッグシップ品質・再発防止台帳](https://github.com/azmok/ai-brains/blob/main/projects/design-catalog/flagship-quality/README.md)** — 確認項目、過去の不具合、独立クロスレビュー（AI Brains）。

## 進捗を見る

- **[Layered Atlas — 階層・共同作業](../ai-brains/layered-atlas.html)** · [MD](../ai-brains/layered-atlas.md)

## プロジェクトを移動

| プロジェクト | 役割 |
| --- | --- |
| [AI Brains](../ai-brains/README.md) | AIの共通ルール・記憶・引き継ぎ |
| **Design Catalog（現在地）** | 情報・視覚デザインの研究と制作ツール |
| [Noe Shiftica](../noe-shiftica/README.md) | 公式サイト・CMS・実装 |
| [Noe Posts](../noe-posts/README.md) | 記事の執筆・プレビュー・公開 |

Textastic：Working Copy の最上位（Repositories）を外部フォルダとして開く。HTML はローカルのプレビュー／ブラウザで見る。

## デザイン体系

**[情報と視覚の共通原則 5＋1](spec/human/gpt-design-principles.html)** · [全体像](spec/human/overview.html)

| 領域 | 分類 |
| --- | --- |
| **Information Design** | Structure / Language / Representation / Flow |
| **Visual Design** | Foundations / Imagery / Style / Motion / Simulation |

[分類の正本](spec/ai/taxonomy.json) · [AI用の設計指針](spec/ai/design-strategy.md) · [UIの原則](spec/human/ui-principles.html)

## Studio / 実験アプリ

| アプリ | 用途 |
| --- | --- |
| [Typography Studio](apps/typography-studio/index.html) | 書体・行高・字間の比較 |
| [Color Studio](apps/color-studio/index.html) | 配色・面積・プレビュー |
| [Editorial Studio](apps/editorial-studio/index.html) | 記事組版・配色の統合 |
| [Flow Studio](apps/flow-studio/index.html) | 流体・文字・スクロール |
| [Website Studio](apps/website-studio/index.html) | 造形・配色・文字を組み合わせて Noe のページで確かめる（試作） |

## あずま用サンプル（見本）

| テーマ | 見本 |
| --- | --- |
| 要素と部品の実物 | [Design Gallery](spec/human/library/index.html)（[前の版を Claude で開く](https://claude.ai/artifact/NXNq5viVaSF658cuGVmVMo)） · [ボタン](spec/human/library/index.html#cat-button) · [入力](spec/human/library/index.html#cat-form) · [検索と絞り込み](spec/human/library/index.html#fn-search-filter) |
| Design Library の移動と操作（検討用） | [タブ・目次・入力・画面遷移・動かせるパネルを切り替えて比べる](design-systems/visual-design/neumorphism/library-navigation-claude-2026-12-27.html)（[Claude で開く](https://claude.ai/artifact/C2tkcwXm82HgCV3KCrbPCz)） |
| 既定の一覧・出発点 | [俺の既定](spec/human/azuma-defaults.html) · [新しいアプリの出発点](templates/neu-swiss-app/index.html) · [何ページもある HTML の出発点](templates/neu-swiss-pages/index.html) |
| 階層の移動（中へ・外へ・隣へ） | [図入りの説明](spec/human/hierarchy-transitions.html) |
| タイポグラフィ | [Type / Grid Lab](templates/type-grid-lab/index.html) · [Swiss Grid System Atlas（HTML）](atlas-of-swiss-grid-system.html) · [SVG](atlas-of-swiss-grid-system.svg) · [用語・設計の参照](design-systems/visual-design/swiss-design/foundations/README.md#grid-system--atlas) |
| 幅ベース統一グリッド（試作） | [Adaptive Swiss Grid Lab（動く検証デモ）](design-systems/visual-design/swiss-design/foundations/adaptive-grid-lab-gemini-2027-01-02.html) · [設計メモ（Markdown）](design-systems/visual-design/swiss-design/foundations/adaptive-grid-algorithm-gemini-2027-01-02.md) |
| 配色 | [Swiss Palette Engine](plugins/color-kit/swiss/index.html) · [面積検証](spec/human/color-distribution.html) |
| 図形・レイアウト | [Form Kit](plugins/form-kit/index.html) · [Swiss Forms](plugins/form-kit/swiss/index.html) · [Swiss Layouts](templates/swiss-layouts/index.html) |
| サイトの造形 | [Journal 7案（Website Studio）](apps/website-studio/index.html) · [Claude](https://claude.ai/artifact/SQVXGjaxYZZJSYZ6sdkdVX) |
| ポスター | [Poster Atlas](spec/human/poster-studio/poster-atlas.html) |
| 動き | [Motion Atlas](spec/human/motion/modular-wave.html#all) · [Recursive Zoom](plugins/zoom-kit/index.html) |
| 凹凸の文字 | [型押し・折れ・浮き・へこみ（見出しと 16px のリンク）](design-systems/visual-design/neumorphism/relief-type-claude-2026-12-29.html)（[Claude で開く](https://claude.ai/artifact/NhwEryYHVacauQn6ZAF3uK)） |
| UI・情報設計 | [ボタン状態](design-systems/visual-design/neumorphism/button-states-claude-2026-12-23.html) · [HTML設計マップ](spec/human/html-map.html) |

**[全サンプル・日付別履歴・詳細資料](README-reference.md)** — 既存の見本・検証・Claudeリンクを収録。

## Noe Shiftica の設計・学習

- [リニューアル資料](../noe-shiftica/docs/renewal/README.md) — Journal・LP の設計
- [行送りとグリッド](../noe-shiftica/docs/renewal/typography/gpt-type-lab.html) — 操作できる教材
- [デザイン仕様](projects/noe-shiftica-redesign/specs/README.md) · [書体の比較条件](projects/noe-shiftica-redesign/specs/README.md#typography)
- [実装指示・共同作業](../ai-brains/projects/noe-shiftica/handoff/)（非公開）

## 開発・仕様

- [人間用の仕様](spec/human/) · [AI用 SPEC](spec/ai/SPEC.md) · [AGENTS.md](AGENTS.md)
- [アプリ](apps/) · [部品（Kit）](plugins/) · [テンプレート](templates/) · [設計システム](design-systems/)
- [進捗更新・検証方法](README-reference.md) · [最新の研究記録](spec/human/progress/)

## GitHub から開く

[AI Brains](https://github.com/azmok/ai-brains/blob/main/README.md) · [Design Catalog](https://github.com/azmok/design-catalog/blob/main/README.md) · [Noe Shiftica](https://github.com/azmok/noe-shiftica/blob/main/README.md) · [Noe Posts](https://github.com/azmok/noe-posts/blob/main/README.md)

[Layered Atlas](https://github.com/azmok/ai-brains/blob/main/layered-atlas.md)

AI Brains と Noe Posts は非公開（アクセス権が必要）。GitHub ではリポジトリ間の相対リンクは使えない。
