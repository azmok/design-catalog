# Form Kit — 好きな抽象図形の部品

クラやん・2026-12-12。スイスの基本の形と、影・ガラス・押し出し・2色刷り・ブロブなどの今の形を、SVG の文字列で返す部品18種。依存なし（`form-kit.js` 1本）。単体では起動しない部品（プラグイン）で、見本の `index.html` から開ける。

- 設計と分析：[`design-systems/visual-design/favorite-forms/`](../../design-systems/visual-design/favorite-forms/README.md)
- AI 用：`design-systems/visual-design/favorite-forms/spec.json`（`tools/export-spec.mjs` で form-kit.js から書き出す）
- 配色：editorial・swiss・violet-glass・orange-block・duo-blue-red と、Noe Shiftica の riso-federal（サイトの配色）・teal-fluoro・emerald-coral・bordeaux-cornflower・mono-bleu（2026-12-12）
- 見本：`index.html`（配色10・層で絞る・写真の差し替え・動き・SVG のコピー・参照画像）

## 使い方

```js
FormKit.render(id, { tokens, seed, image, ... }) // → '<svg …>'
FormKit.animate(svgElement, 'wave' | 'morph')     // → stop()
FormKit.PRESETS / FormKit.FORMS / FormKit.REFS
```

## 動き

- `wave`：Codrops「Interactive Wave Propagation Cube Grid」の式を 2D に移したもの。glass-tiles・pixel-figure・extruded。
- `morph`：同じ点の数の2つのブロブの間を行き来する。blob。
- どちらも `prefers-reduced-motion: reduce` では動かない。

## 確かめたこと

Chrome で 390px と 1280px：JS のエラー 0、横のはみ出し無し、18種を5つの配色で描画。iPad・Safari の実機は未確認。
