# design-catalog

## Textastic 用リンク（ローカル）

Working Copy の最上位を Textastic に外部フォルダとして追加し、そこから開いて使う。GitHub 上では開けない。

- **ai-brains**：[トップ](../ai-brains/README.md) · [全案件の進捗ボード](../ai-brains/project-map.html)
- **noe-posts**：[トップ](../noe-posts/README.md)
- **noe-shiftica**：[トップ](../noe-shiftica/README.md) · [リニューアル資料](../noe-shiftica/docs/renewal/README.md) · [行送りとグリッドの復習](../noe-shiftica/docs/renewal/typography/gpt-type-lab.html)

### リンクの書き方テスト

1. [A: Working Copy から（先頭 / あり）](/Working%20Copy/design-catalog/README.md)
2. [B: Working Copy から（先頭 / なし）](Working%20Copy/design-catalog/README.md)
3. [C: 最上位から ai-brains へ](/ai-brains/README.md)
4. [D: Working Copy から ai-brains へ](/Working%20Copy/ai-brains/README.md)

### パスの書き方テスト（一時的）

Working Copy の最上位を追加した側から開いて、1つずつタップする。

1. [A：Working Copy から（noe-shiftica の md）](/Working%20Copy/noe-shiftica/README.md)
2. [B：最上位から（noe-shiftica の md）](/noe-shiftica/README.md)
3. [C：Working Copy から（HTML）](/Working%20Copy/noe-shiftica/docs/renewal/typography/gpt-type-lab.html)
4. [D：最上位から（HTML）](/noe-shiftica/docs/renewal/typography/gpt-type-lab.html)

## Noe Shiftica 関連リンク

| リポジトリ | ディレクトリ | 役割 |
| --- | --- | --- |
| [design-catalog ↗](https://github.com/azmok/design-catalog) | [`projects/noe-shiftica-redesign/`](https://github.com/azmok/design-catalog/tree/main/projects/noe-shiftica-redesign) | デザイン設計・実験 |
| [ai-brains ↗](https://github.com/azmok/ai-brains) | [`projects/noe-shiftica/handoff/`](https://github.com/azmok/ai-brains/tree/main/projects/noe-shiftica/handoff) | 実装指示・共同作業（要アクセス権） |
| [noe-shiftica ↗](https://github.com/azmok/noe-shiftica) | [`docs/renewal/`](https://github.com/azmok/noe-shiftica/tree/main/docs/renewal) | リニューアル資料 |
| [noe-shiftica ↗](https://github.com/azmok/noe-shiftica) | [`src/plugins/`](https://github.com/azmok/noe-shiftica/tree/main/src/plugins) | 実装コード |

[行送りとグリッドの復習](https://github.com/azmok/noe-shiftica/blob/main/docs/renewal/typography/gpt-type-lab.html) · [書体の比較条件](https://github.com/azmok/design-catalog/blob/main/projects/noe-shiftica-redesign/specs/README.md#typography)

## 情報デザイン × 視覚デザイン　5＋1（正式採用）

**[原則を図と実例で読む](spec/human/gpt-design-principles.html)**　｜　[進捗ボード](project-map.html#catalog)　｜　[AI向けの設計指針](spec/ai/design-strategy.md)　｜　[初回の調査要約](spec/human/progress/2026-12-24-gpt-design-principles.html)

**情報**で何をどう判断してほしいかを決め、**視覚**で読む順序と関係が伝わるようにする。前提を先に伝える、重要なことを先に見せる、違いを区別する、読めて操作できるようにする、判断材料をその場に置く。操作があれば、結果と戻り方・直し方まで伝える。

原則の採用は完了。次は進捗図で担当と着手条件がわかるか、記事で元の位置に戻れるかを確かめる。HTMLはダウンロードしてブラウザで開く。

## 進捗を探す

**Dynamic の現在地**　[目的から探す](spec/human/motion/modular-wave.html#all) · [Phase 05 の検証記録](spec/human/progress/2026-12-18-motion-phase05.html) ｜ 3つの目的から選ぶか、日英のキーワードで絞り込む。

| 見たい範囲 | 進捗ファイル | 分かること |
| --- | --- | --- |
| 全プロジェクト | [全体マップ（ai-brains・要アクセス権）](https://github.com/azmok/ai-brains/blob/main/project-map.html) | リポジトリをまたぐ案件と担当 |
| このリポジトリ | [Project Map](project-map.html) | Design Catalog・Flow Studio・Editorial Studio・Noe Shiftica の工程 |
| デザイン領域・分類 | [情報と視覚の全体像](spec/human/overview.html) · [進捗データ](spec/ai/progress.json) | 領域ごとの進み具合と登録件数 |
| Dynamic の調査 | [日付別の記録](spec/human/progress/) · [仮分類の検証](spec/human/progress/2026-12-18-motion.html) · [当初の計画](spec/ai/motion-catalog-plan.md) | 分類の検証とデモ制作を分けて確認 |
| 個別の見本 | [B11 波](spec/human/motion/modular-wave.html#b11) · [E04 現在地](spec/human/motion/modular-wave.html#e04) · [C03 押下](spec/human/motion/modular-wave.html#c03) · [仕様](spec/ai/motion-demo-spec.md) | 時間、スクロール、押下と実行の違い |
| Flow Studio | [工程表](apps/flow-studio/plan.html) · [計画データ](apps/flow-studio/plan.json) | 流体と文字の試作工程 |

日付別の記録はその時点のスナップショット。HTML はダウンロードしてブラウザで開くと読める。新しい記録は `spec/human/progress/YYYY-MM-DD-テーマ.html` に置き、上の最新リンクと個別の見本へのリンクを更新する。

## Design Strategy

[共通設計指針と具体例2件](spec/ai/design-strategy.md) · [図入りの設計書](spec/human/design-strategy.html)

## Taxonomy

- **Information Design** — Structure, Language, Representation, Flow
- **Visual Design** — Foundations, Imagery, Style, Motion, Simulation

Shared time facet: **Static / Temporal**. Existing pillar keys encode domain × time; entry IDs remain stable. Applications, resources and interaction are separate facets, not duplicate homes.

[Full taxonomy](spec/ai/taxonomy.json) · [Visual overview](spec/human/overview.html)

- ページの型と道具：[`templates/`](templates/)（例：ブログ記事エディタ、[Intelligent Report v1](templates/intelligent-report/)）
- 人間用の仕様書：[`spec/human/`](spec/human/)
- AI 用の仕様：[`spec/ai/SPEC.md`](spec/ai/SPEC.md)（AI エージェントは [`AGENTS.md`](AGENTS.md) から読む）

- AI別スキルと導入方法：[`skills/information-visual-design/`](skills/information-visual-design/)（ChatGPT / Claude / Gemini、Gやん独立案）

- [HTML設計マップ](spec/human/html-map.html) · [用途別の実装キット](spec/ai/html-routes.json) · [このリポジトリの進捗](project-map.html)（全体は ai-brains のルートの `project-map.html`）

### Project Map の更新

- 情報デザイン（info・flow）と視覚デザイン（visual・motion）は、各領域のカードで個別に開ける。工程は `phases` の `pillar` を `spec/ai/taxonomy.json` の分類から領域に対応付けて集計する。共通工程は `pillar` を省略して1回だけ数える。
- 進捗を変えたら `phases` の状態と担当、`map.projects` の catalog にある `domains` の現在地・次の判断・担当・関連資料を更新する。登録件数は `data/` から集計する。関連する試作や資料は工程の件数に含めない。

- [design-catalog の4案件の現在地と計画](project-map.html) は単体で開ける。案件名で開閉し、工程を選ぶと担当や確認点を読める。ほかのリポジトリを含む6案件の全体は ai-brains のルートの `project-map.html`（同じ道具・同じ正本から作る。2026-12-13 あずまの決定）。
- 新しい案件では着手前に目的・工程・担当・完了条件・次の判断を記録する。全体の工程表が確認できない間は「計画書なし」と表示し、タスクや提案と区別する。
- 案件の中身（役目・現在地・次の一手・工程）の正本は `spec/ai/progress.json` の `map`。件数や工程は `spec/ai/progress.json` の `phases`、`data/info/`、`apps/flow-studio/plan.json` から数える。最新のPR・レビュー・引き継ぎに合わせて `map` を直す（道具と型には中身を書かない）。
- `python scripts/build_project_map.py` で再生成し、`python scripts/build_project_map.py --check` と表示確認を行う。生成したHTMLも同時にコミットする。PR の build-check も同じ確認をする。
- マージしたら、ai-brains で `node tools/project-map/build.mjs` を流して全体も作り直す（忘れると ai-brains の終わり際のガードが止める）。

## 検証

```sh
pip install jsonschema
python scripts/validate.py
```

## Design Systems

- [Swiss Design / Web Editorial（ブログ）](design-systems/visual-design/swiss-design/applications/editorial/blog/README.md)：共通設計仕様、CSS、レイアウト処理、独立再現デモ、検証結果。
- [Favorite Forms（あずまの好きな抽象図形）](design-systems/visual-design/favorite-forms/README.md)：スイスの形と今の形（ガラス・押し出しと影・ブロブ・2色刷り）の部品18種と参照画像10枚。部品は [`plugins/form-kit/`](plugins/form-kit/)、見本は [`plugins/form-kit/index.html`](plugins/form-kit/index.html)。

- [Project Map / Chat-native Maps](design-systems/information-design/components/project-map/README.md)：並行作業の時間軸・依存関係の情報設計と[静的視覚仕様](design-systems/visual-design/chat-native-maps/README.md)。

## あずま用サンプル（見本）

あずまに見せた見本の置き場所。新しい見本を作ったら、AI がここに1行足す（あずま 2026-12-12）。リポジトリのファイルは GitHub では HTML として表示されないので、見るときは「Claude で開く」か、ファイルを落としてブラウザで開く。

| 日付 | 見本 | 中身 | ファイル | Claude で開く |
|---|---|---|---|---|
| 2026-12-25 | 情報と視覚の5＋1 | 共通原則、2領域の分担、比較例と文献 | [採用版](spec/human/gpt-design-principles.html) · [調査時点](spec/human/progress/2026-12-24-gpt-design-principles.html) | — |
| 2026-12-24 | UI の原則 | どの見た目でも守る操作の決まり10個、部品の種類、ニューモーフィズムの弱点と補い方、確かめ方5つ。同じ3つの意味を3つのスタイルで見せる比較図つき | [解説](spec/human/ui-principles.html)（AI 用 [`ui-principles.md`](spec/ai/ui-principles.md)・[ニューモーフィズム](design-systems/visual-design/neumorphism/spec.md)） | — |
| 2026-12-23 | ニューモーフィズム：ボタンの状態 | 出っ張り＝押せる、へこみ＋色＋線＝オン、平ら＝無効。オン・オフ、1つだけ選ぶ、1回だけの操作、選択欄、入力欄を押して確かめる。ライト・ダーク | [見本](design-systems/visual-design/neumorphism/button-states-claude-2026-12-23.html)（色と影の正本 [`neu.css`](apps/editorial-studio/src/neu.css)） | — |
| 2026-12-20 | Typography Studio（#014） | Typography Kit v1 を使った単体の文字組み比較アプリ。Original（現行基準）・Zen Kaku 300/500（現行欧文）・Gyan 推奨 7組を1クリック比較。Full Pair／Current Latin Locked、ロール別の実在ウェイト・行高・字間、JSON 入出力（別名前空間保持）、フォント読み込み／フォールバック状態表示、日英・明暗 | [アプリ](apps/typography-studio/index.html) · [説明](apps/typography-studio/README.md)（部品 [`typography-kit.js`](plugins/typography-kit/typography-kit.js)・[`spec.json`](plugins/typography-kit/spec.json)・基準 [`original-snapshot.json`](plugins/typography-kit/original-snapshot.json)） | — |
| 2026-12-19 | 連続する入れ子ズーム（Recursive Zoom） | 近づくと親が透けて中から子が育ち、画面いっぱいで段が上がる。ピンチだけで「全体→プロジェクト→モジュール→タスク→手順」に出入りでき、タップは同じ道を自動で飛ぶ（架空データ）。パンくず・連続した段の値・中身の一覧・日英・ダーク/ライト・動きの切り替え。止まった媒体用の「拡大のコマ」も | [見本](plugins/zoom-kit/index.html) · [説明](spec/human/recursive-zoom.html)（AI用 [`recursive-zoom.md`](spec/ai/recursive-zoom.md)・部品 [`recursive-zoom.js`](plugins/zoom-kit/recursive-zoom.js)・[`spec.json`](plugins/zoom-kit/spec.json)） | — |
| 2026-12-18 | 3大AI リリース年表 2025–2026 ＋ Noe Shiftica 記事 ＋ 抽象度の階段 | OpenAI・Anthropic・Google の86件の年表。各社ロゴ＋企業カラーの線、ピンチ・ボタンで「全体→半年→四半期→月」の4段に潜るセマンティックズーム（段の目盛りとパンくず付き）。同じデータで Editorial Studio 組版の記事。抽象度の階段を情報を伝えるときの標準にした決まりと根拠（苫米地・Shneiderman・Perlin & Fox・Bret Victor） | [年表](spec/human/ai-releases/timeline.html) · [記事](spec/human/ai-releases/article.html) · [抽象度の階段](spec/human/abstraction-levels.html)（AI用 [`abstraction-levels.md`](spec/ai/abstraction-levels.md)・[`ai-releases-2025-2026.json`](spec/ai/ai-releases-2025-2026.json)） | [年表](https://claude.ai/artifact/KNiU9sN4oGUA4pcnPoRTfn) · [記事](https://claude.ai/artifact/XpXEPnq9UvQo4BfHBEhkK8) |
| 2026-12-18 | Swiss Form Kit v1.3 配色の比率と判定 | 全34種で配色の外の色をなくし、好きなデザイン 237 枚から出した5つの型（等比の式）と比べて、各図の下に紙・墨・主色・副色の比率と判定（一致・近い・ずれ・制約）。上に残る今の配色・型の切り替え・バランス合わせ（色の割り当て＋形の大きさ） | [見本帳](plugins/form-kit/swiss/index.html) · [型の説明](spec/human/color-patterns.html)（AI用 [`color-patterns.md`](spec/ai/color-patterns.md)・正本 [`balance.js`](plugins/form-kit/swiss/balance.js)） | [開く](https://claude.ai/artifact/L9BrCkbvjZMFTWRCWpTSKg) |
| 2026-12-18 | Dynamic Phase 05 | 目的から動きの見本を探す。HTMLを1枚ダウンロードして開く。検索語の例は「時間差」「現在地」「タップ」 | [Motion Atlas](spec/human/motion/modular-wave.html#all) · [検証結果](spec/human/progress/2026-12-18-motion-phase05.html) | — |
| 2026-12-18 | Dynamic Phase 04 | 波・スクロール・押下の比較。ファイルを開き、上部の「探す」で選ぶ | [Motion Atlas](spec/human/motion/modular-wave.html#all) · [検証結果](spec/human/progress/2026-12-18-motion-phase04.html) | — |
| 2026-12-18 | Dynamic Phase 03 | 9×9の波を再生・停止し、中央から四隅への時間差を比べる。Phase 04 で操作を更新 | [Modular Wave](spec/human/motion/modular-wave.html#b11) · [検証結果](spec/human/progress/2026-12-18-motion-phase03.html) | — |
| 2026-12-18 | Swiss Form Kit（スイス＆あずま特選 SVG 34種） | 純粋図形17種＋文字×図形レイアウト17種・12配色・Raindrop/Pinterest特選10種タブ・日英・ダーク/ライト・文字編集・グリッド補助線・SVG保存 | [`plugins/form-kit/swiss/index.html`](plugins/form-kit/swiss/index.html)（正本 [`swiss-forms.js`](plugins/form-kit/swiss/swiss-forms.js)・AI用 [`spec.json`](plugins/form-kit/swiss/spec.json)） | — |
| 2026-12-18 | Dynamic Phase 02 | B11 の波を3地点で比べる静止図。デモ実装前の設計資料 | [図入り仕様](spec/human/progress/2026-12-18-motion-phase02.html) · [判定条件](spec/human/progress/2026-12-18-motion-phase02.html#qa) | — |
| 2026-12-15 | Poster Atlas | A〜L・13軸・67小分類・316候補と51点の分析 | [研究と索引](design-systems/visual-design/poster-studio/README.md) · [図版](spec/human/poster-studio/poster-atlas.html) · [辞典](spec/human/poster-studio/poster-atlas-phase03.html) | — |
| 2026-12-13 | Swiss Color Kit 面積検証 | 同じ4色で3配分、40種類・縦横50点を比較 | [比較と実測](spec/human/color-distribution.html) | — |
| 2026-12-13 | Swiss Palette Engine | スイスらしい配色を分布から作るエンジン（color-kit の swiss）。2023年以降の受賞作・最近のスイス・スタイルのサイト 98 件を足して作り直した（2026-12-13 18:20）。主色の色相・強い色の数・墨を選んで作り、らしさの点数と面積の割合・Color Studio 用と Form Kit 用のコピー。選んだ配色（作った案・参考の配色）を見本の組 10種（図形と文字の組。縦と横）・ポスター・図形・記事・画面の部品のタブで見られる。気に入った配色はこのブラウザに保存でき、全部消すボタン付き。抽象化した中身（面積・主色の使い方）も見られる | [`plugins/color-kit/swiss/index.html`](plugins/color-kit/swiss/index.html)（説明 [`plugins/color-kit/README.md`](plugins/color-kit/README.md)） | [開く](https://claude.ai/artifact/Pt4KBpSMiE3qn3EXYs5Aji) |
| 2026-12-13 | Swiss Layouts（レイアウトの型） | 報告以外の HTML で選ぶ6つの型（記事・大余白・モジュール・巨大文字・左右分割・索引カード）。同じ中身・配色の切り替え・ランダム・ダーク | [`index.html`](templates/swiss-layouts/index.html)（AI 用 [`patterns.json`](templates/swiss-layouts/patterns.json)） | [開く](https://claude.ai/artifact/AGausRKRcVyuQQBicSwRGN) |
| 2026-12-13 | Swiss Default の比較表 | AI 用カードだけで作った「3つの案」の比較表。`head-lite.html`＋`table-fit.html`＋`figures.html` を貼った形（画面写真：`templates/swiss-default/screens/`） | [比較表の見本](templates/swiss-default/example-compare.html) | — |
| 2026-12-13 | Swiss Default（人間用） | 固定する所・変えてよい所・情報の手順・使い方・配色の選び方 | [人間用カード](spec/human/swiss-default.html) | — |
| 2026-12-13 | Design Strategy | Swiss Default。目的と2領域の関係図、書き出しと進捗表示のA/B比較 | [設計書と見本](spec/human/design-strategy.html) | — |
| 2026-12-13 | Project Map / Workspace | design-catalog の4案件の計画・現在地・次の作業・関係図（全体の6案件は ai-brains） | [進捗マップ](project-map.html) | — |
| 2026-12-13 | HTML設計マップ | 7用途から設計・実装・検証へ | [設計マップ](spec/human/html-map.html) | — |
| 2026-12-13 | Development Plan | 進捗の型と実例 | [見本](templates/development-plan/index.html)・[Flow Studio](apps/flow-studio/plan.html) | — |
| 2026-12-13 | Flow Studio v0.4 | 6章の文字・背景と二層流体 | [6章版](apps/flow-studio/index.html)・[GPU実験版](apps/flow-studio/gpu.html)・[CPU版](apps/flow-studio/cpu.html) | — |
| 2026-12-12 | Project Map | チャット内図解を参考にした時間軸・関係図（架空データ） | [`index.html`](templates/project-map/index.html) | — |
| 2026-12-12 | Théâtre Duo のバリエーション | Noe Shiftica の配色。決定した 01 Riso Federal と、保存した 02・04・05・06（00 元の案・03 Nocturne も比較用に） | [`duo.html`](projects/noe-shiftica-redesign/specs/palettes/duo.html)（正本 [`duo-variations.json`](projects/noe-shiftica-redesign/specs/palettes/duo-variations.json)） | [開く](https://claude.ai/artifact/BNmyACogN4MnKifhm2MoFJ) |
| 2026-12-12 | Noe Shiftica 配色の提案（5案） | Zürich Vermilion・Editorial Continuum・Théâtre Duo・Ultramarine Glass・Signal Concrete | [`index.html`](projects/noe-shiftica-redesign/specs/palettes/index.html)（正本 [`palettes.json`](projects/noe-shiftica-redesign/specs/palettes/palettes.json)） | [開く](https://claude.ai/artifact/HtDBr4TdoEgeTLDhAMKuXZ) |
| 2026-12-12 | Form Kit — 好きな抽象図形 | 部品18種・配色10・参照画像10枚 | [`plugins/form-kit/index.html`](plugins/form-kit/index.html) | [開く](https://claude.ai/artifact/9b8pWJwshRQLHNkfZkud8M) |

## Type / Grid Lab

- [独立した組版実験アプリ](templates/type-grid-lab/index.html) — 12–22px、em字間・行高、35/40em、カラム・半行・文字グリッド、比較表示。
