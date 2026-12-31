# 検索と絞り込み（search-filter）

並んだ項目を、言葉とタブで絞る。クラやん（claude-code）・2026-12-27（#018）。

- 見本：[Design Gallery の「検索と絞り込み」](../../spec/human/library/index.html#fn-search-filter)。実際に使っている所：[ライブラリの検査台](../../spec/ai/library/bench/index.html)
- 写して使う HTML：[`composition.search-filter.html`](../../spec/ai/library/fixtures/composition.search-filter.html)。`{{items}}` の所に、自分の項目を次の形で並べる。

```html
<li data-sf-item data-size="component" data-sf-text="探すときだけ足す文字">タブ</li>
```

- 絞り込みの欄は、タブの組（`<fieldset class="neu-opts" data-sf-filter="size">`）で書く。`select` でも動くが、新しい画面では使わない（あずま 2026-12-27）。項目の `data-size` と比べる。欄はいくつでも足せる。
- 見た目は `plugins/neu-kit` の部品。先に `neu.css`・`palettes.css`・`shadow.css`・`parts.css`・`neu-kit.js` を読む。この部品の CSS は並べ方だけ。
- `.neu-app` の中に置く（`hidden` と焦点の輪がそこで決まる）。

検査：`python scripts/test_library.py`
