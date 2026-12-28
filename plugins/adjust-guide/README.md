# 調整パネルの案内（adjust-guide）

調整パネル（`movable-panel`）を動かせること・大きさを変えられることを、指のアニメで見せる。お客さん向けのページ用。クラやん（claude-chat）・2026-12-28。

- 触れる見本：[sample.html](sample.html)
- 元の絵：Noe Shiftica のページ送りの案内（`src/plugins/chapterReader/coach.css`・`src/plugins/shared/GuidePanel.tsx`）。同じカード・同じ指。指は SVG、動きは CSS だけ

## 使い方

`movable-panel` のあとに `adjust-guide.css`・`adjust-guide.js` を読み、パネルに `data-guide` を足す。

```html
<aside class="neu-panel" id="adjust" aria-label="調整パネル" data-movable data-guide hidden>…</aside>
```

- 出るとき：指で使う端末（`pointer:coarse`）で、パネルを初めて開いたとき1回だけ。閉じたら覚える（`localStorage` の `adjust-guide`）。マウスの端末では自動では出ない。
- 閉じ方：「はじめる」・カードの外・Esc。
- 見直し：パネルの中身の最後の「動かし方」。プログラムからは `AdjustGuide.show()`。
- 端末の「動きを減らす」設定でも動く。動きが説明そのものだから（あずま 2026-12-06 の決まりと同じ）。
- あずま用のアプリには付けない。Noe Shiftica の本番にはまだ入れていない。

検査：`python scripts/test_movable_panel.py`。未確認：iPhone・iPad の実機、読み上げ。
