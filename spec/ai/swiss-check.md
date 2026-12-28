# swiss-check（Editorial Conformance）

作成：クラやん（claude-code）・2026-12-28・ai-brains #018

作った HTML の文字と段組みが、いまの Article Editor の既定どおりに**描かれているか**を測る検査。どの AI が作っても、同じ物差しで合否が出る。

## これだけ覚える

```bash
# 1つのファイル（記事・資料は article、一覧だけのページは directory、道具の画面は app、報告は report）
uv run --no-project --with playwright python scripts/swiss_check.py --target <HTML> --profile article --strict
# この作業で足した・変えた HTML を全部
uv run --no-project --with playwright python scripts/swiss_check.py --changed origin/main --strict
```

ほかのプロジェクトからは、同じ道具を `node <ai-brains>/tools/design-check.mjs --target <HTML> --profile article` で流す（このリポジトリの中では `node scripts/ai-learning.mjs design-check --target …` でもよい）。`--strict` は自動で付く。報告（`tools/report`）は、作るたびに自動で流れる。

| 結果 | 終了コード | 意味 | 次にやること |
|---|---|---|---|
| PASS | 0 | 全部の幅・明るさで合った | 受領証を残して渡す |
| FAIL | 1 | 合わない所がある | 出た「正」と「実」を見て直す。検査や例外のほうを緩めない |
| UNVERIFIED | 2 | ブラウザ・フォント・通信が無い、見ていない組がある | 合格と言わない。「未確認」と書いて渡し、流せる環境で流す |
| 使い方の誤り | 3 | 引数・ファイルの間違い | 直して流し直す |

`--strict` が無いと、結果を出すだけで 0 で終わる。

## 何と比べるか

- 数字をどこにも写していない。流すたびに、本物の `apps/article-editor/index.html` を、同じブラウザ・同じ幅・同じ明るさで開き、役割（題・本文・見出し…）ごとに測った値を正とする。
- 見出しとリードの行の高さは、グリッドの「揃える行」を「1行目だけ」にして測る（2026-12-29）。既定の「全部の行」は、線に乗せるため行の高さを 1B の整数倍に丸めるが、これは編集中の画面と、その記事の書き出しだけの調整で、Swiss Default の設計の値（題 98px など）は変えていない。
- 役割の場所の正本は `plugins/mixed-type/tokens.json` の `roles`。Article Editor を直せば、基準も自動で変わる。
- 見る組：幅 390・820・1280 × 明るい・暗い。はみ出しだけは、段組みが切り替わる 320・700・701・1100・1101 でも見る。CI では Chromium と WebKit の両方。

## 規則

| 規則 | 見ること | ずれの許し |
|---|---|---|
| `source.export`・`provenance` | 書き出しと、ページに入った土台が、いまの版 | なし |
| `coverage` | 必要な役割が見えている（空のページ・隠した文字を通さない） | なし |
| `role.marker` | `data-swiss-role` を、付けてよいタグだけに付けた | なし |
| `type.family`・`size`・`weight`・`line`・`spacing`・`style` | 文字の設定 | 0.25px |
| `type.compensation` | 太さごとの字間の補正（`--ae-c`） | 0.05px |
| `type.advance` | 同じ文を組んだ実際の幅。書体名が合っていても、別の書体で描かれたら落ちる | 1px か 0.4% |
| `type.rendered` | 端末の書体に落ちていない（Chromium だけ） | なし |
| `layout.columns`・`gutter`・`bounds`・`measure` | 段の数・段の間・中身の幅・行長 | 0.25〜1px |
| `layout.unit`・`rhythm` | 余白が、行の高さの半分か 7px の倍数 | 0.25px |
| `safe.overflow`・`clip`・`contrast` | はみ出し・切れ・明暗差（本文 4.5、大きい字 3） | 1px |
| `run.error`・`font`・`browser` | ページのエラー・フォント・ブラウザ | なし |

用途ごとの差：`article`・`report` は全部。`directory` は本文の段落が無い一覧のページ用で、代わりに一覧の行（表か、印の付いた一覧）が要る。あとは `article` と同じ。`app` は操作の部品（ボタン・名前・入力・目次）の文字と、`safe`・`run`。ボタンの形・影・配色は見ない（6配色はどれも合格できる）。

**見ないもの**：見た目の美しさ、文章の良し悪し、絵の出来。合格は「決まりどおり」で、「良いデザイン」ではない。

## 自分で足した部品の印

本文のタグ（`p`・`h2`・`li`・`table` など）は印なしで分かる。独自の一覧や札には、いちばん近い役割を付ける。

```html
<ul class="lib-status" data-swiss-role="caption">…</ul>
```

使える名前は `tokens.json` の `roles` の名前。文字の設定は、印ではなく CSS で合わせる。印は「どれと比べるか」を言うだけ。

太さや字間を変える CSS を書くとき：太さと一緒に `--ae-c:var(--mix-700)`（400・500・700・900）を、字間は `letter-spacing` ではなく `--ae-ls` を書く。

## 見る物の一覧（swiss-check-scope.json）

- `check`：見る物と用途。`pending`：あずまの決定待ち（理由つき）。`outside`：見ない物（理由つき）。
- 新しい HTML がどれにも無いと UNVERIFIED。用途を決めて1行足す。
- 前からある HTML は、一覧に無ければ見ない（作り直しを強いない）。作り直したときに足す。

## 例外（swiss-check-exceptions.json）

あずまが決めた物だけ。`selector`・`rules`・`reason`・`decision`（決めた文が実在するファイルと文）・`approved_by`・`author` が要る。範囲が広い（`.prose` など）、規則をまとめて外す、期限切れ、文字の4割より多くを外す、当たる所が無い——どれも不合格。AI が自分の都合で足さない。

いまの例外は1つ：コード表示の欧文（Iosevka に決まったが、Article Editor への反映がまだ）。

## 受領証

`--out receipt.json` に、基準の版（コミットとハッシュ）・ブラウザの版・見た組・規則ごとの件数と食い違いが残る。`--verify receipt.json` は、ファイル・読み込む部品・基準のどれかが変わっていれば UNVERIFIED を返す。前の合格を使い回せない。

## ブラウザが使えない環境（チャットだけのとき）

`--static` は土台の版だけを見て、必ず UNVERIFIED で終わる。渡すときに「swiss-check：未確認（ブラウザなし）」と書く。

## 直すとき

検査器を直したら `python scripts/test_swiss_check.py`（1か所だけ壊した紙面が、その規則だけで落ちるか）を流す。CI は `.github/workflows/swiss-check.yml`。
