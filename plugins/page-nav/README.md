# ページの移動（page-nav）

段のタブ・このページの目次・パンくず・ページの間の動き。「今どこにいて、押したらどこへ行くか」を、位置と動きの両方で伝える。クラやん（claude-chat）・2026-12-28。あずまの既定。
決まりは [階層の移動](../../spec/ai/hierarchy-transitions.md)（UI の原則 UI13）。

- 実際に使っている所：[Design Library の検査台](../../spec/ai/library/bench/index.html)。写して始める：[templates/neu-swiss-pages](../../templates/neu-swiss-pages/index.html)

| ファイル | 中身 | 読み方 |
|---|---|---|
| `page-nav.css` | 見た目と、動きの形 | neu-kit の CSS のあと |
| `page-moves.js` | 中へ・外へ・隣への見分けと、題のつながり | `<head>` で、`defer` を付けない（最初の描画の前に要る） |
| `page-nav.js` | 目次の下線の追従 | `defer` |

## 骨組み

```html
<script>window.PAGE_NAV={root:'../',pages:['index.html','work/index.html','work/one.html','notes/index.html']}</script>
<script src="…/page-moves.js"></script>
…
<header class="neu-app pn-bar" data-focus-hide>
  <div class="pn-tabs"><nav aria-label="段"><a class="neu-btn" href="../index.html">入口</a><a class="neu-btn" href="index.html" aria-current="page">作品</a></nav></div>
  <nav class="pn-toc" aria-label="このページの目次"><i aria-hidden="true"></i><a href="#a">節の名前</a></nav>
</header>
<nav class="pn-crumb" aria-label="いまの場所"><a href="../index.html">入口</a><span aria-hidden="true">›</span></nav>
<h1 data-page-title>作品</h1>
```

- 今いる段のタブは、そのページなら `aria-current="page"`、その下のページなら `aria-current="true"`。
- `pages` は全部のページ。木は置き場所から作る：`index.html` → `<フォルダ>/index.html` → `<フォルダ>/<名前>.html`。並びが、同じ段の左右の順になる。
- カードのように丸ごと押せるリンクでは、中の見出し・`<b>`・`<strong>` だけが次の題につながる。別の言葉にしたいときは `data-nav-title` を付ける。
- 見本など、押しても移動の印にしたくない所は `data-page-nav-skip`。
- 1ページのアプリでは `PageMoves.run('down', 中身を替える関数, {from: 押した要素, to: () => 題の要素})`。中身は、動きが無くても必ず替わる。
- 動いている間に押された物は、動きを終わらせてから押し直すので、取りこぼさない。
- ブラウザがページをまたぐ動き（View Transitions）を持っていない・始められないときは、着いたページだけで同じ向きの動きを見せる（予備の動き）。
- 履歴で戻る・進むときも同じ動き。節の途中から戻るときは、その節の見出しが、元のページの同じ言葉につながる。
- 端末の「動きを減らす」設定に関係なく、最初から動く（あずま 2026-12-28。あずま用のアプリと HTML）。お客さん向けのサイトには `<html data-motion="device">` を付け、端末の設定を守る。止めるのは `data-motion="off"`。
- 木は何段でもよい。`about.html` のような平らなページは、同じフォルダの `index.html` の子。置き場所と木が違うときは `parents:{'x.html':'a/index.html'}`。

検査：`python scripts/test_library.py`。未確認：iPad・iPhone の実機。

## ちらつかせない（2026-12-30）

iPhone で「押した先のページの頭が一瞬見えてから、目当ての節へ飛ぶ」「上の段が消えて、後から出る」「今いるタブをもう一度押すと、飾りの付く前の姿が見える」の3つが起きた。原因と決まり：

- **部品の script には `defer blocking="render"` を付ける**。`defer` だけだと、ブラウザは飾りが付く前の画面から動きを始める。
- 着く場所（節・戻ったときの元の位置）へは、`page-moves.js` が動きの前に自分でスクロールする。ブラウザに任せると、動きの途中で飛ぶ。
- 上の段（`.pn-bar`）は動かさない。題は `transform` だけで動かす。
- 今いるページのタブを押したら、読み直さずに先頭へ戻る。
- 位置を後から直す部品は、`pn-settle` の合図で先に済ませる。
- **時計は、最初のコマが出てから動かす**（`page-moves.js` の `hold`）。WebKit は最初のコマを描いている間も時計を進めるので、待たないと前半が飛んで、滑らかに見えない（iPad の動画では 420ms のうち 90〜240ms が飛んでいた。2026-12-30 21:48）。
- 動きは 520ms で、ゆっくり出てゆっくり止まる。前の画面は先に薄れ、次の画面が続けて出る。
- 押したカードは、次の画面が出るまで押した姿のまま（`data-going`）。
- **戻るときも、言葉は押したリンクへ帰る**。押したリンクの番号と、離れたときの位置を覚えておき、動きの前に自分でその位置へ戻す。iPad は、取っておいた画面の位置を戻すのが動きより遅く、行き先のリンクが「画面の外」と見なされて、言葉の動きが消えていた（2026-12-31 20:55）。
- 上の段の置き場所が外れて測られたときは、`place` が正しい場所に置き直す（iPad で、途中の節へ移る間だけ上の段が消えていた）。
