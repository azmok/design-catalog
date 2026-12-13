# Swiss Layouts — レイアウトの型

報告以外の人間向け HTML（仕様書・見本・資料・アプリの説明ページ）で選ぶレイアウトの型。2026-12-13 クラやん（チャット）。あずまの希望「毎回同じレイアウトだと飽きる。スイスデザインの基礎は守って、余白たっぷり・グリッドを使うなど、いい感じのバリエーションを」。

- **見本帳**：[`index.html`](index.html)（6つの型に同じ中身を組んだもの。配色の切り替え・ランダム・ダーク）
- **AI 用**：[`patterns.json`](patterns.json)（型ごとのグリッド・余白・使いどころ・避けるとき・アクセントの位置）
- **固定するもの**：文字の段階・縦の単位・色の役割・左揃え・アクセント1点は [Swiss Default の土台](../../design-systems/visual-design/swiss-design/default/README.md) のまま。型が決めるのは組み方だけ。
- **報告は対象外**：報告（ai-brains `tools/report`）は前の形式でレイアウト固定。変えるのは配色だけ。

## 使い方

1. 内容の形で型を選ぶ（`patterns.json` の `use`・`avoid`）。迷ったら前回と違う型。
2. 土台（`head-lite.html` など）を貼り、見本の該当する `<style>` と HTML の形を写して中身を入れる。
3. 選んだ型を `<meta name="swiss:layout" content="P0x 理由">`、配色を `<meta name="swiss:palette" …>` に残す。

## 作り直し

`src.html` を直したら `python templates/swiss-layouts/build.py`（土台の `head-lite.html` を埋め込んで `index.html` を作る）。`--check` で作り直し忘れを確かめる。
