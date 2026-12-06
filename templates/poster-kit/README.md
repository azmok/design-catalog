# Poster Kit — 配色で変わるポスター

クラやん・2026-12-06。Color Studio の配色トークン（地・文字・Primary・Secondary など）で色が変わる、600×840 の SVG のポスター8種。Color Studio のプレビューと記事の先頭に入る。依存は `../texture-kit/texture.js`。立体タイルだけ three.js（r128）を使い、読めないときは SVG で描く。

- 見本：`index.html`（配色・背景のパターン・ノイズ・写真を変えて8種を並べる）
- AI 用：`spec.json`

## 8種

| 名前 | 参考にした型 | 作り |
|---|---|---|
| swiss-grid | スイスの方眼と大きな小文字 | 横罫＋段の線、上に段組の文、大きな2行の字、下に色の塊 |
| swiss-arcs | 半円のモジュール | 4×4 のマスに半円・四分円・円・正方形、下に全幅の大きい字（textLength で幅に合わせる） |
| swiss-photo | 写真と色の面 | 太い2行の題、右に色の面、中央に白黒の建物写真、＋とドット、下に3段の情報 |
| tiles | 立体タイルと影 | three.js の正射影カメラ・柔らかい影。地は斜めの境目で白と色に分かれる |
| glass | すりガラスの角丸タイル | タイルの中だけ色の場をぼかし、縁に光の線 |
| reeded | 縦縞ガラスのグラデーション | ぼかした色の玉を、縦縞の変位マップ（feDisplacementMap）でずらす |
| collage | 網点の人物コラージュ | canvas で写真を網点にする（明るさで点の大きさ）、色の札、白抜きの大きい字、破れた紙 |
| duotone | 2色刷りの人物と大きい字 | 写真を白黒にして「濃い色→Primary→地」の3段に置き換える |

- 文字と構図は参考画像の写しではなく、このカタログ用に新しく組んだもの。
- 写真：人物・建物は、あずまが用意した写真に差し替える。無いときは仮の写真（SVG の胸像と外壁）。写真はページの中だけで使う。
- 背景のパターン（ドット・方眼・罫線・段の線・十字・斜線）とノイズ（いつもの・なし・6種）を選べる。

## 使い方

```js
const svg = await PosterKit.render('swiss-photo', tokens, { photo: { building: dataURL }, pattern: 'dots', noise: 'film' });
```

## 確かめたこと

Chrome（three.js は WebGL）で8種×2配色を描いて目で確認、JS 例外0。iPad 実機・Safari の feDisplacementMap と WebGL は未確認。仮の人物写真は形が単純なので、網点と2色刷りの本当の見え方は写真を入れてから確かめる。

## 文字と飾りなし（bare）— 2026-12-06 23:50 クラやん

- `PosterKit.render(type, tokens, { bare: true })`：文字・ロゴ・ピル・矢印・記号を描かない。記事の先頭と本文の図版で使う（記事の中では題やキャプションがあるので、ポスターの中の文字は要らない）。
- 地を持たない4種（swiss-grid・swiss-arcs・swiss-photo・duotone）は、bare のとき地の色・背景のパターン・ノイズも描かず透ける（ページの地とノイズがそのまま見える）。`clear: false` で地を残す（図版用）。
- `PosterKit.field(type, tokens, { bare })`：絵の主な地の色。記事側で題を黒か白にするときの目安（画素を測れないときの代わり）。
