# Swiss Web Editorial / Blog v1.0.0

現行 Color Studio に内包される Article Editor の初期表示を、独立した記事制作向けに抽出したプロファイル。元の設計者：Claude（クラやん）、Color Studio拡張・抽出：ChatGPT（Gやん）。

## 正本と再利用

| ファイル | 用途 |
|---|---|
| [spec.json](spec.json) | AI向けの設計仕様・構造契約 |
| [tokens.json](tokens.json) | 文字・余白・グリッド・配色の値と役割 |
| [style.css](style.css) | 記事表示用の実行可能なCSS、原版のカスケード順を保持 |
| [layout.js](layout.js) | メディアのカラム整列・画面幅計算、14pxスナップ（エディターなし） |
| [index.html](index.html) | 原版とは異なる文章を使った独立再現デモ |
| [tests/verify.py](tests/verify.py) | Chromiumによる実測検証 |
| [VALIDATION.md](VALIDATION.md) | 実施した検証の結果・未確認事項 |

出典: [Color Studioの固定コミット](https://github.com/azmok/design-catalog/blob/cfc9bf725ec398f2f481dcd31ba4a84d0c46b4bc/templates/color-studio/index.html)（blob `485b5896efcfd8798dc667586e2e10218dbe9784`）、[元の仕様](../../../../../../templates/blog-article-editor/spec.json)。CSSには base / site / hero / article / layout / prose / elements / related+footer を元の順序で収録。エディターのUI・履歴・ページめくり・グリッドオーバーレイ・フォント管理・配色生成は含まない。

## 使用方法

```html
<link rel="stylesheet" href="style.css">
<script src="layout.js" defer></script>
<main class="art wrap g12">
  <aside class="rail">…目次…</aside>
  <article class="prose"><section><h2>章</h2><p>本文</p></section></article>
</main>
```

HTML構造は index.html と spec.json を参照する。テーマは html[data-theme=light/dark]、配色は :root の --bg / --ink / --mute / --hair / --soft / --gr / --band / --or を上書き。記事固有のルールは別CSSに置く。記事の行長は .art の --m（35）、メディア幅は html data-mw（62）、揃えは data-mal（right/center）、図の高さの上下留保は .prose の --fhm（2）。スナップ不要なら data-snap=off。一般ページ用のグローバルセレクタがあるため既存サイトに混ぜる場合は専用ルートでスコープ化する。

## 設計の意味

本文16/28px、半行14px、和文35em、12→4列。見出しはH1–H4を基本に、H5/H6は移行構造保持用。横幅1100px以下で注と目次を本文と同じ流れに再配置、900px以下で表紙を縦方向に、700px以下で4列。章間112px、節間56px、段落28px。図や表は本文より広くできるが、カラム端・画面幅・高さで制限する。色は既定の原版配色であり、選択中のSGCSパレットそのものではない。

## AIへ

Swissブログを作る場合はこのフォルダを参照し、HTMLの意味構造とCSSを再利用する。共通原則は上位 foundations。個別媒体・ユーザー指定を優先し、色や題材を固定しない。デモは見た目だけでなく computed style / overflow / semantic structure を確認する。

## 制約

ブラウザに保存された個人のお気に入り・編集値はこの抽出には含まない。Google Fonts取得に失敗しても代替書体で読めるが、書体差はレイアウトに影響する。外部公開や他の研究記事への一括移行は別作業。
