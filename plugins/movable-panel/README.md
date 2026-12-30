# 動かせるパネル（movable-panel）

設定・プロパティなどのパネルを、使う人が動かせて、大きさも変えられるようにする。クラやん（claude-chat）・2026-12-27。
あずまの既定。決まりは [UI の原則](../../spec/ai/ui-principles.md) の UI12、動きの元は [Editorial Studio](../../apps/editorial-studio/README.md) のプロパティのパネル。

- 触れる見本：[新しいアプリの出発点](../../templates/neu-swiss-app/index.html)・[Design Library の移動と操作（検討用）](../../design-systems/visual-design/neumorphism/library-navigation-claude-2026-12-27.html)

## 使い方

`neu.css`・`parts.css`・`neu-kit.js` のあとに `movable-panel.css`・`movable-panel.js` を読み、パネルに `data-movable` を付ける。`id` と `aria-label` は必ず書く（場所を覚える名前と、見出しになる）。

```html
<button type="button" class="neu-btn" data-icon="settings" data-neu-panel="settings" aria-label="設定"></button>
<aside class="neu-panel" id="settings" aria-label="設定" data-movable>…</aside>
```

- 中身は `.mp-body` に包まれる。並べ方の CSS は `aside` でなく、中に置いた箱に付ける。
- 何ページもある物で、場所を共通にするときは、名前を書く（`data-movable="library-view"`）。書かなければページごとに覚える。
- あとから作ったパネルは `MovablePanel.attach(要素)`。

## できること

| したいこと | つかむ・はじく | ボタン | キー（見出しに合わせて） |
|---|---|---|---|
| 動かす | 見出しの帯。中身は横・斜め。はじくと端まで滑る | 名前を押す → 置きたい所を押す | 矢印 |
| 大きさを変える | 四隅のつまみ（4つとも印が見える） | 拡大・縮小 | Shift＋矢印 |
| 元に戻す | ― | 戻す | Home |
| 閉じる | ― | × | Esc（狭い画面。neu-kit） |

左上の点々のボタン（押すと次の隅へ移る）は、あずまの指示で無くした（2026-12-28）。代わりに、パネルの名前を押すと「置きたい所を押す」が出て、次に押した所へ移る（あずま 2026-12-28 07:35）。やめるときは ×・Esc・名前をもう一度。引っぱらなくても動かせる（WCAG 2.5.7）。

最小の幅は 296px（画面がそれより狭ければ、画面に収まる幅）。ここまで縮めても、中身は横に送らずに読めるように作る（あずま 2026-12-31）。

中身を縦になぞるとスクロールのまま。場所と大きさは、広い画面（821px 以上）と狭い画面で別々に、その端末に覚える。

検査：`python scripts/test_movable_panel.py`。未確認：iPad・iPhone の実機。
