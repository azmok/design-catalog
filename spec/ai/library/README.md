# Design Library（AI 用の読み方）

作成：クラやん（claude-code）・2026-12-27・ai-brains #018（Phase 00〜03）

実装済みの要素・部品・構成・型の台帳。HTML を作る前に、使える物をここで探し、写して使う。人が見るページは [spec/human/library/](../../human/library/index.html)。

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
| 人のページの節 | ID の `.` を `-` に | `components/actions.html#component-button` |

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
2. 組み立てる：`python scripts/build_apps.py`（`spec/human/library/` のページと `index.json` ができる。手で直さない。手で書くのは `assets/library.css`・`library.js`・`placeholder.svg` だけ）
   - 位置は CSS に書いてあり、開いたときに測ったり動かしたりしない（あずま 2026-12-31）。罫線・青塗りは確認用に描くだけ。見本・文・CSS を変えたら、先に枠の高さを測り直す：`uv run --no-project --with playwright==1.62.0 python scripts/library_heights.py`（`heights.json` ができる）→ `python scripts/build_apps.py`。行に乗っているかは `test_library.py` の `rows` が見る
3. 検査：

```sh
uv run --no-project --with jsonschema python scripts/build_library.py          # 台帳の形・正本の印・関係
python scripts/test_library.py --static                                        # リンク・件数
uv run --no-project --with playwright==1.62.0 python scripts/test_library.py --out 結果.json   # ブラウザ（BROWSER=webkit で WebKit）
python scripts/test_library.py --merge 結果.json && python scripts/build_apps.py               # 確認の結果を入れる
```

PR では `library-test` が Chromium と WebKit の両方で流す。結果のファイルは、その run の Artifacts にある。

## まだ無い物・見ていない物

- `planned` の部品（目次で `planned`）は Phase 04。構成を増やす＝05、型と Website Editor＝06、依存の図＝07、変更の追跡＝08。
- 本物の iPad・Textastic では見ていない。WebKit は GitHub の Linux 版。
- 見た目の良し悪し・読み上げソフトでの聞こえ方は、機械では見ていない。
