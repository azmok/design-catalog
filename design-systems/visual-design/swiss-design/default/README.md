<!-- 生成物：scripts/build_apps.py（scripts/swiss_default.py）が apps/article-editor/index.html から書き出す。手で直さない -->
# Swiss Default（土台）

人間向け HTML の共通の土台。どの AI が作っても同じスイスデザインの組版になるように、Article Editor の値をそのまま単体のファイルに書き出したもの。設計：[`spec/ai/swiss-default-plan.md`](../../../../spec/ai/swiss-default-plan.md)。

- 正本は [`apps/article-editor/index.html`](../../../../apps/article-editor/index.html)。このフォルダは全部生成物（`python scripts/build_apps.py` が作る。手で直さない）。
- Article Editor を直したら `python scripts/build_apps.py` を流す。流し忘れは `python scripts/build_apps.py --check`（PR の build-check）が止める。

## ファイル

| ファイル | 中身 | 大きさ |
|---|---|---|
| [`head.html`](head.html) | フォントの link＋CSS＋混植の補正＋JS。`<head>` に丸ごと貼る。文字の幅まで Article Editor と同じ | 337.9 KB（341,834 字） |
| [`head-lite.html`](head-lite.html) | 貼る用の軽い版：フォント＋CSS＋文字の計算（swiss-type）だけ。チャットの AI はこれを貼る。混植の補正（`swiss-mixed.js`）が無いので、文字の幅は未検証（UNVERIFIED）と書いて渡す | 24.1 KB（22,678 字） |
| [`table-fit.html`](table-fit.html) | 表の折り返し。表のあるページだけ `head-lite.html` の後に足す（`figures.html` も一緒に） | 13.0 KB（13,133 字） |
| [`figures.html`](figures.html) | 図・表・コードの幅の計算。`figure`・表・`pre` のあるページだけ足す | 4.4 KB（4,096 字） |
| [`swiss-default.css`](swiss-default.css) | 土台の CSS | 21.0 KB |
| [`swiss-default.js`](swiss-default.js) | 画面幅からの文字の計算・図の幅・表・縦の吸着。本文ができてから走る | 21.3 KB |
| [`swiss-mixed.js`](swiss-mixed.js) | 混植の字間と大きさの補正（欧文と仮名のフォント入り）。文字の幅を Article Editor と同じにする | 295.0 KB |
| [`swiss-elements.css`](swiss-elements.css) | フォーム・ボタン・進み具合・ダイアログの見た目。使うページだけ `swiss-default.css` の後に足す | 9.0 KB |
| [`swiss-elements.js`](swiss-elements.js) | 範囲のつまみの塗りと、数の ± ボタン | 1.4 KB |
| [`tokens.json`](tokens.json) | AI が読む用：色の役割・文字の段階・行送りの単位・グリッド・フォント・配色ライブラリ | 8.5 KB |
| [`hero-poster.html`](hero-poster.html) | 記事の型の冒頭の図の見本（移行用） | 0.7 KB |

## 使い方

1. `<head>` に `head.html` を丸ごと貼る。チャットなど長さが気になるときは `head-lite.html` を貼り、表があれば `table-fit.html` と `figures.html`、図・コードだけなら `figures.html` を足す（ファイルとして置けるなら `swiss-default.css`・`swiss-default.js` を読み込み、フォントの link を足してもよい）。書き方の決まりは [`spec/ai/swiss-default.md`](../../../../spec/ai/swiss-default.md)（AI 用カード）。
2. 本文は次の形にする。

```html
<header class="hero"><div class="wrap g12"><hgroup><h1>題<span>.</span></h1><p>副題</p></hgroup></div></header>
<main class="wrap g12 art">
  <aside class="rail"><nav class="toc"><h2>目次</h2><ol>…</ol></nav></aside>
  <article class="prose">
    <section id="purpose"><h2>目的</h2><p>…</p></section>
    <div class="tbl" tabindex="0"><table>…</table></div>
    <aside class="note"><b>1</b> 注（PC は右の3段に浮く）</aside>
  </article>
</main>
```

3. 配色は6つから、内容に合わせて毎回選び、`:root` で上書きする。リンクの色（`--gr`）は `--band` から自動で作る。

```html
<style>:root{--band:#2F4472;--or:#F15060}</style>
```

配色は `tokens.json` の `color.palettes` の6つから選ぶ（`primary` → `--band`、`accent` → `--or`）。合わないときだけ配色エンジンで作る。

文字の幅：`swiss-mixed.js` を読むページでは、字間は `--ae-ls`（本来の字間）と `--ae-c`（太さごとの補正）で決まる。ページの CSS で太さを変えた要素には `--ae-c:var(--mix-700)` のように太さに合う補正を、字間を変えたい要素には `letter-spacing` でなく `--ae-ls` を書く。合っているかは [`scripts/swiss_check.py`](../../../../scripts/swiss_check.py) が見る。

書体は Roboto Mono＋Zen Kaku Gothic New、影は `--sh-1`〜`--sh-3`（正本は [`plugins/neu-kit/shadow.css`](../../../../plugins/neu-kit/shadow.css)）。この2つは Article Editor ではなく、あずまの既定（[`spec/ai/azuma-defaults.json`](../../../../spec/ai/azuma-defaults.json)）に合わせている。

読み物・設計書は `python3 scripts/article_html.py` がこの土台で1ページにする（`spec/ai/SPEC.md` 第8節）。

## 仕分け（Article Editor のどこを土台にしたか）

| Article Editor の部分 | 仕分け | 理由 |
|---|---|---|
| `<style data-export="base">` | 土台 | 変数・文字の段階・12段のグリッド・フォーカス・動きを減らす設定 |
| `.hero` の `<style>` | 土台 | 題の帯。中の `#hp-file`（写真の読み込み欄）は編集用だが、まとまりのまま出す（その要素が無ければ効かない） |
| `.art` の `<style>` | 土台 | 目次｜本文｜注の段組み |
| `<style data-export="layout">` | 土台 | 行長（em）とメディアの幅 |
| `<style data-export="prose">` | 土台 | 本文の要素（見出し・表・注・コード・引用・折りたたみ） |
| `<style id="noe-css">` | 土台（受け皿） | 取り込んだ記事の図・表・コード。`.site` などを隠す行は、その要素が無ければ効かない |
| `#article-colors` の前半＋`.hero .poster svg` の行 | 土台 | 帯の文字・題の点・冒頭の図の円を、色の役割の変数で塗る |
| `const grVal`（リンクの色の式） | 土台（CSS に移す） | `--gr` を `--band` から作る式。JS で色を書かず CSS にしたので、ページが変数を上書きできる |
| `const DEF`・`r2`・`snapSections` | 土台（一部） | 既定値と縦の吸着。編集の重ね描き（`inUI`・`pgRender`・`drawHL`）は外す |
| figures・`plugins/table-fit`・`#swiss-type` の `<script>` | 土台 | 図の幅・表・画面幅からの文字と行送り |
| フォントの `<link>` | 土台 | `head.html` に入れる |
| `figure.poster` | 見本（移行用） | 記事の型の冒頭の図。`scripts/article_html.py` が使う。Ph6 で内容から作る図に替える |
| `#article-colors` の後半（`#cform`・ボタン） | 別のファイル（swiss-elements.css） | `#cform` を `form.f` に読み替えて出す（#018） |
| `#article-colors` の Google Fonts の窓 | 持ち出さない | 編集 UI |
| `.site`（サイトの見出し） | 持ち出さない | 見本記事（Noe Shiftica Journal）の見出し |
| `<style data-export="paged">` | 持ち出さない（Ph3 で見る） | ページごとの表示。報告のタブに使えるかは Ph3 |
| `<style data-export="elements">` のフォーム・ダイアログ | 別のファイル（swiss-elements.css） | 使うページだけが足す。土台の CSS は変えない（#018） |
| `<style data-export="elements">` の見本帳のカード・`.related`・`.foot` | 持ち出さない | 見本帳のカード・見本の関連記事とフッター |
| ガラスの道具・グリッドの重ね・選択の枠・`#ae-config` | 持ち出さない | 編集 UI |
| 見本のスクリプト（目次の追従・図1・canvas・フォーム・共有）とエディター本体 | 持ち出さない | 見本記事と編集の専用。目次の追従は `article_html.py` が自分で持つ |
