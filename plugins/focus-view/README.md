# 道具を隠す（focus-view）

画面をダブルクリック（指は2回タップ）すると、道具の面が消えて中身だけになる。もう一度で戻る。Editorial Studio の全画面と同じ使い方。クラやん（claude-chat）・2026-12-28（あずまの希望）。

- 実際に使っている所：[Design Library](../../spec/human/library/index.html)・[検討用の見本](../../design-systems/visual-design/neumorphism/library-navigation-claude-2026-12-27.html)
- 使い方：`focus-view.css`・`focus-view.js` を読み、隠したい面に `data-focus-hide` を付ける。

```html
<header class="neu-app neu-bar" data-focus-hide>…</header>
```

- 戻し方は3つ：もう一度ダブルクリック、右上の「•••」、Esc。
- ボタン・リンク・入力・コード・表の上では働かない。ほかに除きたい所は `data-focus-skip`。
- Editorial Studio と違う所：マウスでは、文章の上でも働く。そのとき単語の選択は外れる。

検査：`python scripts/test_movable_panel.py`・`python scripts/test_library.py`。未確認：iPad・iPhone の実機。
