# Swiss Default v1 — 設計プラン

> 2026-12-13 15:14 クラやん（チャット）が作成。あずまの依頼「全ての人間用 HTML の情報・視覚デザインに、スイスデザインを既定で。Article Editor の値をそのまま使う。どの AI でも同じようなスイスデザインに（バリエーションは歓迎）」。
> 状態：プラン（あずま承認済みの決定は下の「決まったこと」）。実装は Ph1 から。人間用のページ（spec/human）は Ph1 の土台ができてから、その土台で作る。

## 目的

どの AI（クラやん・Gやん・おジェ、チャット・CLI・クラウド）が作っても、人間向け HTML が**同じ土台のスイスデザイン**になる。違いが出てよいのは「変えてよい所」だけにする。

## 決まったこと（あずま 2026-12-13 15:20、ポップアップで回答）

| 項目 | 決定 |
|---|---|
| 報告 HTML | **前の形式のまま、レイアウト固定**（1列・タブ・左右スワイプ・ダーク／ライト・PC 操作）。変えるのは配色だけ（内容に合わせる・ランダム）。2026-12-13 16:15 あずまの指摘で訂正：最初の質問「見た目を切り替える」が配色かレイアウトかあいまいで、クラやんがレイアウトまでと読み違えた |
| 配色 | 固定の既定色は置かない。**毎回、内容に合わせて選ぶ**。ただし選び方と色の役割は固定（下の「変えてよい所」） |
| バリエーション | 文字の段階・縦の単位・色の役割は固定。**報告以外はレイアウトを型から選ぶ**（あずま 16:15「毎回同じレイアウトだと飽きる。余白たっぷり・グリッドを使うなど、いい感じのバリエーションを」）。型は `templates/swiss-layouts/` |
| 対象 | 報告・仕様書・見本・資料、アプリの説明ページ（plan.html など）。Noe Shiftica の本番サイトなど独自ブランドのものは対象外 |

## 調査：今バラける理由（2026-12-13 15:14 の main）

1. **見た目の正本が複数**：ai-brains `tools/report` は answer-style（answer.css）のまま。`common/rules.md` は「Article Editor が標準」、`common/reporting.md` には「見た目は answer-style だけ」も残り、ルール同士が矛盾。ほかに Intelligent Report、Riso Federal＋Form Kit、クラやんのアカウントだけにある swiss-design スキル（文字の段階 13/16/24/40/64 で Article Editor と違う）。
2. **読む資料が多い**：HTML 1枚ごとに 10 以上のファイル（design-strategy → SPEC 8節 → html-routes → AI 別スキル → PATTERNS → VALIDATION → foundations → reporting …）を読む決まり。重み付けが AI 任せ。
3. **Article Editor の値を取り出しにくい**：`scripts/article_html.py` が 250KB の `apps/article-editor/index.html` から正規表現で CSS/JS を抜く。アプリ側の小さな変更で壊れやすい。Python が動く環境の、記事の型でしか使えない。チャットの AI は使えない。
4. **機械の確認が無い**：スイスデザインかどうかを止める仕組みが無い。
5. **Design Strategy ページ（Gやん）**：既定色をやめて紺＋コーラル＋ベージュ、冒頭の図形は内容と無関係な飾り、文字が1色で強弱が弱い、PC で右3段が空き続ける、見本A/Bが文章だけ。※この確認環境では Web フォントが読めず、見た目の評価は一部推測。

## 固定する所（どの AI でも同じ）

- 土台：Article Editor の `data-export` の CSS（base・layout・prose）と `swiss-type` の計算をそのまま使う
- グリッド：12段（タブレット 8・スマホ 4）、PC は「目次3｜本文6｜注3」、縦の寸法は半行 `--b` の倍数（`swiss-type` が画面幅から計算。PC で 14px、スマホでは 12px など。2026-12-13 15:58 クラやんが Ph1 の実測で訂正）
- 文字：Noto Sans JP（本文）＋ Inter Tight（欧文の見出し・数字）。段階 13 / 16 / 20 / 30 / 見出し大。行送りは swiss-type の計算
- 組み：左揃え・右なりゆき、本文の中央揃え・両端揃えなし。強調はサイズ・太さ・位置で。影・グラデーション・飾りの枠なし（2026-12-27 あずま：影は既定で入れるに変更。書体も Roboto Mono＋Zen。正本は azuma-defaults.json）
- 色の役割：地・文字・主色1・アクセント1。アクセントは1画面に1点（最重要の1つ）
- 情報：棚卸し → 1位は1つ → 内容の形（表・手順・図…）を選ぶ → 型に入れる。Design Strategy の5原則

## 変えてよい所（バリエーション）

| つまみ | 選び方 |
|---|---|
| 配色 | 内容の持つ色から主色とアクセントを選ぶ。候補は配色ライブラリ（Article Editor の深緑 #075056＋オレンジ #FF5B04、Riso Federal など）。明暗差は swiss-check で確かめる。選んだ色と理由をページの `<meta name="swiss:palette">` に残す |
| 冒頭の図 | 内容から作る（データの図・構造の図・巨大な文字）。内容と関係ない図形は使わない |
| 密度 | 行長 35em / 40em |
| ページの型 | 記事・報告・計画／マップ・比較表・汎用 |
| テーマ | ライト / ダーク（両方とも読める） |

## フェーズ

| # | やること | 終わりの確かめ |
|---|---|---|
| Ph1 | **土台を単体のファイルに**：`design-systems/visual-design/swiss-design/default/` に `tokens.json`（AI 用）・`swiss-default.css`・`swiss-default.js`・`head.html`（`<head>` に丸ごと貼れる1ファイル版）を、`scripts/build_apps.py` が Article Editor から書き出す。`--check` で書き出し忘れを止める。`article_html.py` はこの書き出しを読むように変える | `build_apps.py --check` が 0。article_html で作り直した design-strategy.html が前と同じ組版 |
| Ph2 | **AI 用カード1枚**：`spec/ai/swiss-default.md`（固定・変えてよい所・情報の手順・5原則・使い方）。ai-brains `common/rules.md` と `common/reporting.md` の HTML の項は「カードを読む・土台を使う・check を通す」に置き換え、矛盾をなくす | 読む資料がカード1枚＋必要な型の README になる |
| Ph3 | **報告の配色**：ai-brains `tools/report` のレイアウトと機能はそのまま、配色だけを内容に合わせて／ランダムに変えられるようにする（指示：`prompts/swiss-default-phase-3.md`） | 配色の指定ありと無しで同じ報告を作り、レイアウトが同じで色だけ違う。ダーク／ライトの両方で読める |
| Ph3b | **レイアウトの型**（報告以外）：`templates/swiss-layouts/` v0.1 で6つ（2026-12-13 クラやん）。足すときも同じ見本帳に | 見本帳が 390/820/1280px ではみ出しなし |
| Ph4 | **swiss-check**（2026-12-28 実装。[読み方](swiss-check.md)）：Article Editor を同じブラウザで開いて測り、文字・補正・段組み・余白・はみ出し・明暗差を比べる。design-catalog の CI と、ai-brains の `design-check` から流す。影・グラデーションの有無と、アクセントの数は、あとの決定（ニューモーフィズムの既定）で変わったので見ない | 1か所だけ壊した見本がその規則で落ち、正しい見本が通る（`scripts/test_swiss_check.py`） |
| Ph5 | **全 AI に配る**：ai-brains の指示を3行に。クラやんの swiss-design スキルもこの土台を見るように直す（`propose_skills` の改善案で）。Gやん・おジェ用の ZIP とカスタム指示も更新 | 受け入れテスト：同じお題を3 AI に出し、画面写真を並べて固定する所がそろう |
| Ph6 | **今あるページを移す**：最初は Design Strategy（配色を内容から選び直し、冒頭の図を内容から作り、注の段を使い、見本A/Bを図にする）。次に spec/human の残りとアプリの説明ページ | swiss-check が緑 |

## まだ分からないこと

- チャットの AI（Gやん・おジェ）が `head.html` を毎回貼れる長さに収まるか（Ph1 で大きさを測る）
- Article Editor の値のうち、記事の編集 UI 専用で、ほかの型に持ち出さない方がよいもの（Ph1 で仕分け）
