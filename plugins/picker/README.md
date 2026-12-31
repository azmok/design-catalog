# 選ぶ（picker）

いくつかの中から1つ選ぶ欄。`<select data-picker>` と書くだけで、7つまではタブ、8つ以上は検索つきの一覧に、自動で変わる。クラやん（claude-chat）・2026-12-28。あずまの既定（端末の選択欄は使わない）。

- 触れる見本：[Design Gallery の「検索して選ぶ」](../../spec/human/library/index.html#fn-picker)。使っている所：[Typography Studio](../../apps/typography-studio/index.html)

## 使い方

`neu.css`・`parts.css`・`neu-kit.js` のあとに `picker.css`・`picker.js` を読む。`search-filter` があれば、その探し方を使う（無くても動く）。

```html
<label class="neu-label" for="font">書体</label>
<select data-picker id="font"><option>Zen Kaku Gothic New</option>…</select>
```

- 元の `select` は隠して残す。値・`change`・フォームの送信は、そのまま使える。
- `label` か `aria-label` を必ず付ける。
- 値をプログラムから変えたら `Picker.sync(select)`。中身が増減したら、形も自動で変わる。あとから作った物は `Picker.attach(select)`。

## 検索つきの一覧の操作

言葉で絞る（空白で区切ると、全部を含む物。全角・半角は区別しない）。↑↓・PageUp・PageDown で動き、Enter で決め、Esc で閉じる。決めるまで値は変わらない。狭い画面では、画面のキーボードに隠れないように上に出る。

検査：`python scripts/test_movable_panel.py`。未確認：iPad・iPhone の実機、読み上げ。
