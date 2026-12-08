# table-fit

表の短い列を折らないための小さな JS（クラやん 2026-12-08）。

- 決まり：列の中身（見出しの行と colspan のセルは除く）が全部 5 文字以下なら、その列のセルに `tf-short`（`white-space:nowrap`）を付ける。その列は一番長い文字の幅になる。ほかの列はブラウザに任せる。
- 理由：スマホで「済み」「12/08」「作業0」のような短いセルが1文字ずつ折れて読めなかった。あずまの方針は「シンプルに。不具合が出たらそのとき考える」。
- 使い方：`TableFit.auto(document, { selector: '.tbl table' })`。境目は `{ maxChars: 5 }` で変えられる。表の文字が変わったら数え直す。
- 使っている所：`templates/blog-article-editor/index.html` と `templates/color-studio/index.html` の記事（srcdoc）に、`<script id="table-fit">` としてコピーで入っている。ここを変えたら両方も同じに直す。ai-brains の報告 HTML（`tools/report` の Table）は同じ決まりを React の中で書いている。
- 試して捨てた案（記録）：列ごとに語のまとまりを詰めて行数を数え、枠に収まる幅を探す仕組み。動いたが重く、あずまがシンプルな方を選んだ。
