# Favorite Forms — あずまの好きな抽象図形

## 概要

スイスの基本の形（半円・色の面・罫・点・プラス）に、影・ガラス・押し出し・2色刷り・ブロブといった今の形を足した、あずま好みの形の辞書。あずまのお気に入りの画像10枚（F01〜F10）と Web の調べものから作った。Codrops の記事の作り方・動き方とつないである。

- 見本のページ：[`plugins/form-kit/index.html`](../../../plugins/form-kit/index.html)（18種の部品・配色5つ・写真の差し替え・動き・参照画像と分析）
- 部品のコード（正本）：[`plugins/form-kit/form-kit.js`](../../../plugins/form-kit/form-kit.js)
- AI 用：[`spec.json`](spec.json)（部品・参照・つながりのデータ。form-kit.js から書き出す）と [`ai.md`](ai.md)（分析・選び方・調べたこと）
- 参照画像：[`references/`](references/)（F01〜F10 の縮小版。出典は spec.json の `references`）
- Web の参照（スクショ待ち）：[`sources.json`](sources.json)

| 層 | 部品 |
|---|---|
| 形 | 半円のモジュール・グリッドに吸い付く色の面・ブロブ・斜線の形・記号 |
| 線 | 見えるモジュールの線と罫・点の行列・枠だけのタイル |
| 材質と光 | すりガラスのタイル・光るマスの形・縦縞ガラス・押し出しと影・半透明の重なり |
| 写真 | 2色刷り・形の中だけ色・文字と形の前後の差し込み |
| 文字 | はみ出す大きな字・縁の縦の字 |

## ルール

- 形・色・材質を分ける。形は Form Kit、色はトークン（paper・ink・primary・secondary・glowA・glowB）、ざらつきは Texture Kit。
- 色は2色＋地。グラデーションは光と材質（ガラス・縦縞）の中だけ。
- 形はグリッドに吸い付ける。罫を見せて飾りにしてよい。
- 新しい形は1つの画面に1〜2種まで。残りはクラシックの形と余白で組む。
- 動き（波・形の変化）はヒーローなど1か所だけ。動きを減らす設定の人には止まる。
- 飾りの図は読み上げない（aria-hidden）。意味のある文字は図の外の HTML に書く。
- 参照画像は縮小版と出典だけ。構図や文字をそのまま写さない。実在の人物の写真を Web から拾って入れない。

## スクリプト

```sh
# spec.json を form-kit.js から書き出す（部品や参照を変えたら必ず）
node plugins/form-kit/tools/export-spec.mjs
# ずれていないか確かめる（0 で終われば OK）
node plugins/form-kit/tools/export-spec.mjs --check
```

```js
// 使い方
const svg = FormKit.render('glass-tiles', { tokens: FormKit.PRESETS['violet-glass'] });
el.innerHTML = svg;
const stop = FormKit.animate(el.querySelector('svg'), 'wave'); // 止めるときは stop()
```

Web の参照のスクリーンショットは、チャットの作業場所からは撮れない（外のサイトにつながらない）。CLI で [`prompts/form-kit-screenshots.md`](../../../prompts/form-kit-screenshots.md) を流す。
