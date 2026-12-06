# Texture Kit — ノイズと背景パターン

クラやん・2026-12-06。単色の地にノイズやパターンを重ねて、平らすぎない面を作る共通の部品。依存なし（`texture.js` 1本）。Color Studio・Poster Kit・記事エディタから使う。

- 見本：`index.html`（地の色・ノイズ・濃さ・パターンを変えて、CSS をコピーできる）
- AI 用：`spec.json`

## ノイズ（SVG の feTurbulence）

| 名前 | 中身 | 向いている所 |
|---|---|---|
| film | 細かい粒（fractalNoise・細かさ 0.9・4回重ね） | どの面にも。写真やグラデーションの縞（バンディング）も消える |
| grain | 中くらいの粒（0.62・3回） | ポスター・大きい面 |
| riso | 粗い粒。粒を段階で切って点々にする（リソグラフ印刷風） | ポップな色地 |
| paper | 紙の繊維。横に細長い乱流（0.012×0.42） | 紙・クリームの地 |
| dust | ほこり。粒をまばらに残す（スキャンした紙の汚れ） | コラージュ・古い印刷物 |
| mottle | むら。とても低い周波数の濃淡 | 大きい地に少しだけ |

- 粒は色を持たず、黒か白の粒の透明度だけを持つ。地の色相が変わらない。地の明るさで黒い粒か白い粒かを自動で選ぶ（変えることもできる）。
- タイルは `stitchTiles="stitch"` で継ぎ目を消している。濃さの目安は 0.06〜0.2。

## パターン（CSS の gradient だけ）

dots（ドット方眼）・grid（方眼）・ruled（横罫）・columns（段の線）・cross（十字のトンボ）・hatch（斜線）・halftone（網点）。線と点の色は文字の色、濃さは 0.16 が初期値。

## 使い方

```js
Object.assign(el.style, TextureKit.surface({ bg: '#E9E4DA', noise: 'film', noiseOpacity: 0.12, pattern: 'dots' }));
// SVG の中：TextureKit.defs('p') を入れて、<rect filter="url(#p-film)"/> を最前面に重ねる
```

## 確かめたこと

Chrome で見本ページを 1180px と 390px で表示（JS 例外0・横のはみ出しなし）。Safari・iPad 実機は未確認（feTurbulence は Safari でも動くが、重さは未計測）。
