# CLI 向け：Favorite Forms の Web 参照をスクショで集める

> 2026-12-12 チャットのクラやんが書いた。チャットの作業場所からは外のサイトにつながらない（403）ので、PC かクラウドの Claude Code で流す。

```
azmok/design-catalog で、Favorite Forms の Web 参照のスクリーンショットを集めて。

読むもの：design-systems/visual-design/favorite-forms/README.md・ai.md・sources.json、ai-brains の CLAUDE.md。

やること：
1. Raindrop のコネクターが使えるなら、design・three.js・dev のタグと Codrops（tympanus.net）のブックマークを探す。Favorite Forms の部品（spec.json の forms）に合うものがあれば sources.json に足す（from は「Raindrop」）。使えなければ飛ばして、その旨を報告に書く。
2. sources.json の capture_status が pending の URL を、Playwright（Chromium）で 1440×900 と 390×844 の2つの幅で開いて撮る。
   - 読み込み後 2.5 秒待つ。クッキーの同意は閉じられるなら閉じる（押すのは「拒否」か「閉じる」だけ）。
   - WebGL や動画のページは、最初の画面と、少しスクロールした画面の2枚。
   - 保存先：design-systems/visual-design/favorite-forms/references/web/<id>-<幅>.jpg。長い辺 1200px 以下、JPEG 品質 75。
   - 撮れたら capture_status を done、captured_at に日本時間、撮れなければ failed と理由（reason）。
3. スクリプトは design-systems/visual-design/favorite-forms/tools/capture.py に置いて、次も流せるようにする（URL は sources.json から読む。同じ id は撮り直さない。--force で撮り直す）。
4. 撮った画像を見て、各 URL の「形・材質・動き」の分析を1〜3行で sources.json の notes に書き、合う部品の id を forms に入れる。新しい形が要りそうなら、ai.md の「7. 未確認・あとでやること」に1行足す（部品のコードはまだ足さない）。
5. 公開リポジトリなので、画像は縮小版だけ。ページの文章を長く写さない。

最後に：python scripts/validate.py、node plugins/form-kit/tools/export-spec.mjs --check。PR を出して、「報告:」「引き継ぎ:」を書いてマージ。報告 HTML を作る。ai-brains の design-catalog の log に1件。
```
