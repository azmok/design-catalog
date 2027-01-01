# Design Library（AI 用の読み方）

作成：クラやん（claude-code）・2026-12-27・ai-brains #018（Phase 00〜03）

実装済みの要素・部品・構成・型の台帳。HTML を作る前に、使える物をここで探し、写して使う。人が見るのは [Design Gallery](../../human/library/index.html)（下の「ギャラリー」）。1件ずつ開いて確かめる検査台は [bench/](bench/index.html)。

## 読む順（全部は読まない）

1. [azuma-defaults.json](../azuma-defaults.json)：書体・影・配色の既定
2. [index.json](index.json)：目次（7KB）。1行＝`[名前, 使うとき, 実装, 確認]`
3. `entries/<目次に書いてあるファイル>` の中の、使う1件だけ
4. その1件の `imports`（読む CSS・JS）と `fixtures.default`（写す HTML）

設計の理由（いつ・なぜその型を使うか）は `patterns` の ID をカタログ（`data/`）で引く。ライブラリは「実物」、カタログは「知識」。

## ID と置き場所

| 物 | 決まり | 例 |
|---|---|---|
| ID | `<段>.<名前>` | `component.button` |
| 段 | `foundation`・`element`・`component`・`composition`・`template` | |
| 目次の名前 | ID から段を取った物。段はファイル名の先頭 | `components-actions.json` の `button` |
| 写す HTML | `fixtures/<ID>.html`（`.states`＝状態の再現、`.context`＝使う場面） | |
| ギャラリーのリンク | ID の `.` を `-` に。または `fn-<機能>` | `spec/human/library/index.html#component-button`・`#fn-button`（前の `components/actions.html#component-button` も同じ所へ着く） |

`element.*` と `component.*` に同じ名前があるとき：記事・報告の本文に置くなら `element`（スイスの紙面）、道具・アプリの操作なら `component`（Neu Kit）。

## 1件の中身

| 項目 | 意味 |
|---|---|
| `source.file`・`source.match` | 正本と、その中にある印。直すのはここ |
| `imports` | 読むファイル。上から順に読む |
| `surface` | `paper`＝`.prose` の中に置く。`neu`＝`.ui.neu-app` の中に置く |
| `implementation` | `implemented`／`partial`／`planned`（まだ無い）／`deprecated` |
| `gap` | 足りない所。`partial`・`planned` では必須 |
| `data-neu="soft"` | あずまの既定の、柔らかい見た目（`plugins/neu-kit/soft.css`・`soft.js`）。写す HTML と `imports` はそのままで、付けなければ `parts.css` の見た目になる |
| `related`・`patterns`・`used_by` | 近い見本・設計の型・実際に使っているファイル |

`fixtures/composition.search-filter.html` の `{{items}}` は、中身を入れる場所。項目は `<li data-sf-item data-<欄の名前>="値">`（印の一覧は [plugins/search-filter/README.md](../../../plugins/search-filter/README.md)）。

「実装」と「確認」は別の物。

| 確認 | 意味 |
|---|---|
| `passed` | `scripts/test_library.py` がブラウザで開いて合格。どのブラウザかは `verification.json` |
| `unverified` | 見ていない |
| `failed` | 不合格 |
| `stale` | 合格のあと、見本か正本の中身が変わった。もう一度流す |

## 報告・資料の HTML を作るとき

1. 土台は Editorial の既定：`scripts/article_html.py` の `page()`、または [swiss-default/head.html](../../../design-systems/visual-design/swiss-design/default/head.html)。Neu Kit は、押す物があるときだけ足す。
2. 配色は6つ（`foundation.color`、一覧は [tokens.json](../../../design-systems/visual-design/swiss-design/default/tokens.json) の `color.palettes`）から内容に合う1つを選ぶ。前の資料と同じ色を惰性で使わない。`<meta name="swiss:palette" content="<id> <理由を1行>">` に残す。1つの資料の中では変えない。
3. 部品は目次から選ぶ。`imports` を足し、`fixtures.default` を写して中身だけ替える。CSS は写さない・作り直さない。
4. 使った ID を HTML のコメントに残す：`<!-- library: element.table, component.toc -->`
5. `planned` の物は無い。`gap` に書いた代わりを使う。

例（このライブラリ自身のページ）：入口は配色 `riso-federal`（帯の紺が、どの段の色とも混ざらない）、読む物は `swiss-default.css`・Neu Kit・`plugins/search-filter`。色・理由・組み方は各ページの `<meta name="swiss:palette">`・`<meta name="swiss:layout">` にある。

ai-brains の `tools/report`（報告の生成器）は、まだこの台帳を使っていない。移すのは別の作業。

## 足す・直す

1. `entries/*.json` に1件足す（形は [schema/library-entry.schema.json](../../../schema/library-entry.schema.json)）。見本は `fixtures/`。`<style>`・`<script>`・Base64 は入れない。見た目を直すのは正本だけ。
2. 組み立てる：`python scripts/build_apps.py`（ギャラリー・検査台・`index.json` ができる。手で直さない。手で書くのは `spec/human/library/assets/` の `library.css`・`library.js`・`gallery.css`・`gallery.js`・`gallery-view.js`・`placeholder.svg` だけ）
   - 位置は CSS に書いてあり、開いたときに測ったり動かしたりしない（あずま 2026-12-31）。罫線・青塗りは確認用に描くだけ。見本・文・CSS を変えたら、先に枠の高さを測り直す：`uv run --no-project --with playwright==1.62.0 python scripts/library_heights.py`（`heights.json` と `gallery-sizes.json` ができる。`--gallery` でギャラリーだけ）→ `python scripts/build_apps.py`。行に乗っているかは `test_library.py` の `rows` が見る
3. 検査：

```sh
uv run --no-project --with jsonschema python scripts/build_library.py          # 台帳の形・正本の印・関係
python scripts/test_library.py --static                                        # リンク・件数
uv run --no-project --with playwright==1.62.0 python scripts/test_library.py --out 結果.json   # ブラウザ（BROWSER=webkit で WebKit）
uv run --no-project --with playwright==1.62.0 python scripts/test_gallery.py    # ギャラリー（--static でブラウザ無し、--only=pinch などで1つだけ）
python scripts/test_library.py --merge 結果.json && python scripts/build_apps.py               # 確認の結果を入れる
```

PR では `library-test` が Chromium と WebKit の両方で流す。結果のファイルは、その run の Artifacts にある。

## ギャラリー（DC#022・DC#023）

人が見る画面。技術の段（foundation〜template）ではなく、**機能1つ＝カード1枚**で並べる。同じ機能の見た目違い（ニューモーフィズム・スイス・ブラウザ標準）と種類は、1枚の中で切り替わる。

- 並べ方の正本は [gallery.json](gallery.json)（作るのは `scripts/build_gallery.py`）。見本の HTML は書かず、台帳の ID（`from`）と、写す HTML の何番目の要素か（`pick`）、または実物のページ（`page`）を指すだけ。
- 台帳に1件足したら、`functions` のどれかに入れるか、`no_exhibit` に理由を書く。書かないと組み立てが止まる。
- `missing:true` は「× Not implemented」の枠。台帳に `gap` があるか `planned` の物だけに付けられる。確認がまだ（`unverified`）なだけの物には付けない。見た目の組み合わせが無いだけの所も、枠を作らない。
- `size`：`s`・`m`＝ふつう、`w`＝小さい物がいくつか、`r`＝種類が多くて横に並べて比べる、`l`＝中身が幅を要る。`min`＝種類1つに要る幅（px。書かなければ 250）。
- `集まり`（flagship・adopted・experimental・archive）は、書かなければ `used_by` から決まる（Editorial Studio・Article Editor で使っていれば flagship）。
- 明るい・暗いは上のバーの1つだけ。見本はいつも画面と同じ明るさ。見本だけの明るさの設定は置かない（あずま 2027-01-01）。
- パネルは機能ごとに分ける（あずま 2027-01-01）：絞り込みは `#find`、見た目や保存は調整パネル `#view`。同じ設定を2つのパネルに置かない。お気に入りだけを見るのは上のバーの星。820px 以下では、片方を開くともう片方が閉じる。
- 設定は端末の `design-gallery`（版つき）。調整パネルの「保存」の JSON にも入る。見本に入力した文字は残さない。
- **画面の枠は英語、見本の中は日本語**（DC#023）。`en`＝画面に出る名前、`name`・`words`＝日本語の検索と AI 用。どちらも必ず書く（`en` に日本語が混ざると組み立てが止まる）。調整パネルなど共通の部品が出す日本語は、`ui_en` の辞書でこの画面だけ英語にする。共通の部品（`plugins/`）は変えない。部品の文を足したら `ui_en` にも足す。
- 16の分類は、`groups` の4つの見出し（Visual・Interface・Composition・Motion）でまとめる。見出しは読むだけで、押す段は増やさない。
- 段は6つ（0 Categories・1 Overview・2 Compact・3 Standard・4 Large・5 Context）。＋−、キーの `+` `-`、並びの上での2本指、トラックパッドで変わる。2本指を受け取るのは見本の並びの上だけで、調整パネルの「Gallery」で切れる。
  - 0段は、分類の絞り込みだけを外して全部の分類を見せる。並べ方・分類・ほかの絞り込みは覚えたまま。同じ分類へ寄ると元のカードへ戻り、ほかの分類へ寄るとその分類が開く。分類の題を押したときは、元の分類でも必ずその分類が開く。
  - 5段は、`context`（台帳の別の見本の中の、その部品。`from`・`kind`・`pick`・`mark`＝印を付ける要素・`en`＝場面の名前）がある種類だけを差し替える。無い種類は4段のまま。場面を新しく作らない。
  - 端末の設定は版2。版1の5段（展示）は4段になる。1〜4段はそのまま。前の JSON も読める。
- 見た目の選択は、カードの右上の名前を押すと開く（1枚だけ。Esc で閉じる）。空の星は、マウスを乗せたとき・キーで来たとき・「Edit Favorites」の間だけ出る。付けた星はいつも出る。
- 実物のページは「Interact」を押すと全画面で開いて使える（あずま 2027-01-01）。上の帯の右端の × か Esc で、元の場所へ戻る。枠はその場で広げるだけなので、中のページは読み直さない。中を触っている間の Esc は、中のページの物。
- 実物のページは枠（iframe）で見せる。`file://` では砂場（sandbox）に入れると開けないので入れていない。明るさは画面に合わせる（`gallery.js` の `tone`）。中のページが覚えた設定は書き換えない。配色は中のページのまま。`file://` で開いたときは、ブラウザの決まりで中に触れないので、明るさも中のページのまま（Textastic の localhost では合う）。片方の明るさしか無いページは、そのまま出る：ポスターの造形・凹凸の作り方・好きな図形・文字とグリッドの実験（明るいだけ）、入れ子ズーム（暗いだけ）。

## まだ無い物・見ていない物

- `planned` の部品（目次で `planned`）は Phase 04。構成を増やす＝05、型と Website Editor＝06、依存の図＝07、変更の追跡＝08。
- 本物の iPad・Textastic では見ていない。WebKit は GitHub の Linux 版。
- 見た目の良し悪し・読み上げソフトでの聞こえ方は、機械では見ていない。
