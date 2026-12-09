# アプリをモジュールとプラグインに分ける（Claude Code 向けの指示）

> 2026-12-10 07:50 クラやん（チャット）が書いた。あずまの依頼「設計はチャットで。実装は CLI のクラやんに。これ読んで、で始められるように」。
> 設計：`spec/ai/modular-apps.md`（必ず全部読む）。違いの一覧：`prompts/data/article-editor-diff.md`。

## 0. 最初に読む（この順番）

1. ai-brains（`azmok/ai-brains`。クラウドでは `../ai-brains`）の `CLAUDE.md` と共通ルール。特に `common/architecture.md`（モジュール／プラグインの決まり）と `common/workflow.md`（宣言・HARD STOP・Git）。始まりの宣言、HTML 報告、引き継ぎはそこに従う。読めないときは黙って進めずあずまに伝える
2. ai-brains の `projects/design-catalog/handoff/`（`tasks.md`・`decisions.md` の 2026-12-10 の行・`log/2026-12.md` の末尾）
3. このリポジトリの `AGENTS.md` → `spec/ai/modular-apps.md` → `prompts/data/article-editor-diff.md`
4. いまの中身：`templates/color-studio/README.md`・`spec.json`、`templates/blog-article-editor/README.md`・`spec.json`、`templates/color-studio/tools/embed_kits.py`・`article_doc.py`

## 1. ゴール

設計の「6. 受け入れの条件」が全部通っている。具体的には：

1. `apps/article-editor/`（単体の記事エディター・正本）、`apps/color-studio/`（記事エディター無しの単体の配色アプリ）、`apps/editorial-studio/`（統合版。組み立てて作る）、`plugins/`（poster-kit・texture-kit・table-fit）がある
2. 記事エディターのコードは `apps/article-editor/index.html` の1か所だけ。Editorial Studio は `scripts/build_apps.py` で組み立てる
3. 3つとも Chromium で動き、Editorial Studio は今の Color Studio と同じに動く
4. main に入り、報告と引き継ぎが済んでいる

## 2. 手順

ブランチは1本（例：`claude/modular-apps`）。段ごとにコミットし、段ごとに動くことを確かめる。

| 段 | やること | 終わりの確かめ |
| --- | --- | --- |
| 1 | `git mv` で置き場所を変える（`templates/blog-article-editor`→`apps/article-editor`、`templates/color-studio`→`apps/color-studio`、`templates/poster-kit`・`texture-kit`・`table-fit`→`plugins/`）。道具の中の道すじを直す。中身はまだ変えない | 2つの index.html が前と同じに開ける。`embed_kits.py` が動く |
| 2 | `scripts/build_apps.py` を作り、プラグインの埋め込み（`data-plugin` の印）を移す。`embed_kits.py` を消す。手で写した table-fit を印に置き換える | `build_apps.py` を流しても差が出ない（前と同じ中身）。`--check` が 0 |
| 3 | 記事エディターの正本を作る：写しを取り出し、`article-editor-diff.md` の扱いどおりに直す（正本＝D01〜D12・S01、つなぎ＝G01〜G03 は差し込み口に置き換え） | 単体で開いて受け入れの条件 1 |
| 4 | `apps/editorial-studio/src/editor-link.*` を作る（写しの bridge から、正本に入れなかった分を移し、差し込み口だけを使うように書き直す） | 段 5 と一緒に確かめる |
| 5 | Color Studio の差し込み口（`ColorStudio` と `data-slot`）を作り、記事に関わる所を `src/host-link.*` へ移す。`noe-posts`・`noe-hero`・`noe_posts.py` を `apps/editorial-studio/` へ | 単体で開いて受け入れの条件 2 |
| 6 | `build_apps.py` に Editorial Studio の組み立てを足す。`article_doc.py` を消す | 下の「同じに動くかの一覧」が全部通る |
| 7 | 説明：各アプリと統合版の `README.md`・`spec.json`（版と差し込み口）、参照の付け替え（設計の受け入れの条件 5）、`AGENTS.md` の構成に `apps/`・`plugins/`・`build_apps.py` | `grep -rn "templates/\(blog-article-editor\|color-studio\|poster-kit\|texture-kit\|table-fit\)"` が、過去の記録の中だけになる |

## 3. 同じに動くかの一覧（Editorial Studio と、main `6d1af42` の Color Studio）

前と後を同じ操作で比べる。違ったら直す。直せない・直すと変わってしまうものは、止めてあずまに聞く。

| # | 操作 | 同じであるべきこと |
| --- | --- | --- |
| 1 | 開く（1280px・390px） | 見た目のスクショ、JS の例外0 |
| 2 | Primary の色を変える | 記事の画面の色が変わる（帯・リンク・ボタン・図版・動画の静止画・画像マップ・フォーム） |
| 3 | Article Editor のタブ ↔ Color Studio のタブ | 切り替わる。Split の ON/OFF がそれぞれ覚えられる |
| 4 | 記事でスウォッチの色を手で変える → 「Studio配色を再適用」 | 手の色が残る → 生成の色に戻る |
| 5 | 元に戻す・やり直し（Studio の画面と記事の画面で） | それぞれの履歴が動く |
| 6 | Reset CSS | 記事の CSS が最初に戻り、配色は残る |
| 7 | ポスターの型を変える | 記事の先頭の絵が変わる |
| 8 | 別の記事でプレビュー（Noe の記事を選ぶ・見本に戻す） | 記事が差し替わり、ヒーロー画像の型に自動で切り替わる・戻る |
| 9 | 記事の先頭の絵の横・縦・大きさ・回転（スライダーと入力欄） | px で動く。狭い画面では縮む |
| 10 | 端末で見る（3台） | 3台に同じ記事・配色・文字組みが出る |
| 11 | ページめくり・全画面 | 章の見出しの列とページ送りが出たまま |
| 12 | 幅 390px でプロパティのパネルを動かす・大きさを変える | 動く・覚える |
| 13 | 2回タップで道具を隠す・出す | 親と記事の道具が一緒に動く |
| 14 | Fonts（書体を探す・適用・リセット） | 前と同じ |
| 15 | お気に入り・設定の保存と読み込み・CSS の書き出し | 配色（`sgcs`）も一緒に保存・書き出される |
| 16 | 再読み込み | 前に保存した設定（同じ `localStorage` のキー）がそのまま出る |

あわせて、単体の記事エディター（受け入れの条件 1）と単体の Color Studio（条件 2）も確かめる。iPad・iPhone の Safari は確かめられないので「未確認」と報告に書く。

## 4. やらないこと

- 色の数式・ポスター・ノイズ・表の部品の中身を変えない（置き場所と埋め込みだけ）
- 新しい機能を足さない。見た目を変えない（D01〜D12 で正本に入る違いを除く）
- 保存のキー（`localStorage`）の名前を変えない
- log・review・報告など、過去の記録を書き換えない
- `apps/editorial-studio/index.html` を手で直さない（いつも組み立て直す）

## 5. 迷ったら止めて聞く（推測で決めない）

- 写しの bridge の処理が、正本とつなぎのどちらか分からないとき（`article-editor-diff.md` の扱いに無いもの）
- 差し込み口の形を設計から変えたくなったとき
- 「同じに動くかの一覧」で、前と同じにできないものが出たとき
- ファイルの大きさが前より大きく増えるとき（Editorial Studio が今の約1.0MB を大きく超える）

## 6. 終わるとき

1. main 宛ての PR（本文に「報告:」「引き継ぎ:」の行）。チェックが通ったらマージ（ai-brains の決まり：クラやんは design-catalog の自分の PR をマージしてよい）
2. HTML の報告（`node scripts/ai-learning.mjs report <報告.oui>`）。前と後のスクショ、「同じに動くかの一覧」の結果、未確認のもの
3. ai-brains の引き継ぎ：`projects/design-catalog/handoff/log/2026-12.md` に1件、`tasks.md` の「記事エディターを1つの元から作る」を完了に、iPad の確認をあずま待ちに足す。`common/architecture.md` の「今あるもの」を新しい形に直す
