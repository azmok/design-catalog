# Poster Kit — 配色で変わるポスター

クラやん・2026-12-06。Color Studio の配色トークン（地・文字・Primary・Secondary など）で色が変わる、600×840 の SVG のポスター10種。Color Studio のプレビューと記事の先頭に入る。依存は `../texture-kit/texture.js`。立体タイルだけ three.js（r128）を使い、読めないときは SVG で描く。

- 見本：`index.html`（配色・背景のパターン・ノイズ・写真を変えて10種を並べる）
- AI 用：`spec.json`

## 10種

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
| hero-photo | 記事のヒーロー画像（2026-12-09 追加） | 記事のヒーロー画像（`photo.hero`）を白黒にして、プライマリーの一番濃い段→一番淡い段の2色に置き換える（`mono` で渡す。無ければプライマリーを黒・白に寄せて作る。2026-12-09 v1.3）。横長でも切らずに入れる。記事の先頭（bare）では地を透かす |
| plain-photo | アップロード画像のみ | `photo.plain` の画像を、元の色・縦横比で枠に収める。背景・文字・装飾・ノイズなし |

- 文字と構図は参考画像の写しではなく、このカタログ用に新しく組んだもの。
- 写真：ヒーロー画像は Color Studio が Noe の記事の画像を渡す。人物・建物は、あずまが用意した写真に差し替える。無いときは仮の写真（SVG の胸像と外壁）。写真はページの中だけで使う。
- 背景のパターン（ドット・方眼・罫線・段の線・十字・斜線）とノイズ（いつもの・なし・6種）を選べる。

## 使い方

```js
const svg = await PosterKit.render('swiss-photo', tokens, { photo: { building: dataURL }, pattern: 'dots', noise: 'film' });
```

## 確かめたこと

Chrome（three.js は WebGL）で8種×2配色を描いて目で確認、JS 例外0。iPad 実機・Safari の feDisplacementMap と WebGL は未確認。仮の人物写真は形が単純なので、網点と2色刷りの本当の見え方は写真を入れてから確かめる。

## 文字と飾りなし（bare）— 2026-12-06 23:50 クラやん

- `PosterKit.render(type, tokens, { bare: true })`：文字・ロゴ・ピル・矢印・記号を描かない。文字を省いた図版が必要なときに使う。
- 地を持たない型（swiss-grid・swiss-arcs・swiss-photo・duotone・hero-photo）は、bare のとき地の色・パターン・ノイズが透ける。duotone は人物画像にも選んだノイズを合成する。`clear: false` で地を残す（図版用）。
- `PosterKit.field(type, tokens, { bare })`：絵の主な地の色。記事側で題を黒か白にするときの目安（画素を測れないときの代わり）。
