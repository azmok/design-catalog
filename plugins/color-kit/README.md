# Color Kit — 配色の道具（core ＋ 流儀ごとのエンジン）

クラやん・2026-12-13。あずまの依頼「スイスデザインの色を主色も数式で出す、主色2〜3色のパレット生成エンジン。Web などのサンプルを抽象化して数式に」「color-kit > swiss style のエンジンにしたい。このフローで今後スイス以外も抽象化できそう」。

**キット × 流儀**（`spec/ai/kits-plan.md` の案）のうち、color-kit を先に作った。流儀に依らない計算は `core/`、流儀ごとの分布は `<流儀>/` に置く。

| 場所 | 中身 | 手で直す？ |
|---|---|---|
| `core/cs-core.js` | Color Studio の「色のエンジン v3」の関数の写し（OKLab・OKLCH・明暗差・`tone`・`scale` など） | 直さない（生成物。正本は `apps/color-studio/index.html`） |
| `core/engine.js` | 流儀に依らない生成エンジン：分布から案を作り、読める条件で足切りし、らしさの点数を付ける | 直す（正本） |
| `swiss/style.json` | スイスの参考（お気に入りの画像の id）・あずまが選んだ配色・先に置いた値（prior）・読める条件 | 直す（正本） |
| `swiss/corpus.json` | 参考から抜き出した色・面積・役割（紙・墨・強い色）。画像は持たない | 直さない（生成物） |
| `swiss/model.json` | corpus から数えた分布（AI はこれを読む） | 直さない（生成物） |
| `swiss/index.html` | 見本帳：作る・点数・プレビュー（ポスター 10種・図形 18種・記事の文字組み・画面の部品のタブ）・抽象化の中身 | 直さない（生成物。元は `_src/template.html`） |

```sh
python plugins/color-kit/_src/build.py          # 作り直す（Color Studio を直したとき・参考を足したとき）
python plugins/color-kit/_src/build.py --check  # ずれていないか
```

```js
// 使い方（ブラウザ：core/cs-core.js と core/engine.js を読み込む）
const eng = ColorKit.create(model, CSCore);           // model は swiss/model.json
eng.generate({ hue: 25, accents: 1, ink: 'auto', seed: 7, n: 8 });
eng.score({ paper: '#F4F1EA', ink: '#2F4472', primary: '#F15060', inkMode: 'colored' }); // → { total: 91, parts }
eng.toColorStudio(p);  // Color Studio のプリセット（JSON読込で入る形）
eng.toFormKit(p);      // Form Kit の tokens
```

## 今の分布から分かったこと（参考 16 件：画像 10 枚＋選んだ配色 6）

- **強い色は1色が多い**（13 件対 3 件）。2色目の代わりに「色の付いた墨」を使う型（Théâtre Duo・Riso Federal）が半分を超える（53%）。
- **主色と色付きの墨の色相は 120° 前後が一番多い**（OKLCH の色相で。赤と紺がこの距離）。Color Studio の Swiss 150°・反対色 180° は手で置いた値で、データでは 120° と 150° が中心。
- 紙はほぼ白に近い生成り（明るさ 0.96）、墨は明るさ 0.32 前後。
- 同じ物差しで測ると、Riso Federal 91・Zürich Vermilion 86・Ultramarine Glass 54・旧パレット（紫 × 黄）45。

## 参考を足す

- **お気に入りの画像**：`design-systems/visual-design/favorite-forms/references/F11.jpg` のように置き、`plugins/form-kit/form-kit.js` の `REFS` に1行、`swiss/style.json` の `refs` に id を足して `build.py` を流す。
- **選んだ配色**：`swiss/style.json` の `chosen` に1件（紙・墨・強い色・重み）。
- **最近の作品で作り直す・見本の組を作る**：[`prompts/color-kit-swiss-recent.md`](../../prompts/color-kit-swiss-recent.md) を CLI で流す（2023年以降の受賞作・最新のスイス・スタイル。チャットの作業場所は外のサイトにつながらない）。前の `color-kit-swiss-corpus.md` は使わない。

## ほかの流儀を足す

`<流儀>/style.json`（参考・prior・読める条件）を作り、`_src/build.py` の `STYLES` に名前を足す。`core/` はそのまま使える。

## 限り

- 参考が 16 件と少ない。分布はまだ prior（先に置いた値）に引っぱられている。
- 画像から抜くと、細い字は縮めたときに消えるので「墨なし」になることがある（F07・F09）。写真の照明で紙が黄ばむ。
- 点数は「今の参考にどれだけ近いか」で、良し悪しそのものではない。

## プレビュー（2026-12-13 17:30 クラやん）

配色の札を押すと、その配色で下のプレビューが描き直される。部品は今あるキットを読むだけ（直さない）。

| タブ | 使う部品 | 色の当て方 |
|---|---|---|
| ポスター 10種 | Poster Kit（`../poster-kit/poster.js`＋`../texture-kit/texture.js`）。アップロード画像だけの型は出さない。立体タイルは three.js を読まず SVG で描く | background＝紙・foreground＝墨・primary＝主色・secondary＝副色・tertiary/fourth＝主色・副色の淡い段・muted＝墨の段 |
| 図形 18種 | Form Kit（`../form-kit/form-kit.js`） | `toFormKit` |
| 記事の文字組み | Swiss Default の題の帯・本文・表・引用・注 | 帯＝副色、帯の上の字＝紙・墨・白で比の高いもの、本文＝墨、句点の印＝主色 |
| 画面の部品 | ボタン・リンク・札・お知らせ・入力・カード | 主色のボタンの字は、比の高いもの（墨・紙・白・黒） |

役割の決まり：本文の文字は墨。大きい字と印は主色。帯・リンクは副色。
