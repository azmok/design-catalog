# Favorite Forms — AI 用の分析と使い方

> 2026-12-12 クラやん（チャット）。あずまの依頼「スイス風の抽象図形と線の使い方を、俺のお気に入りの Codrops（と、それに合うもの）とつなぎ、好みのライブラリとして作る。参照画像も保存」。
> 部品の正本：`plugins/form-kit/form-kit.js`。部品の一覧・参照・つながりの機械用データ：同じフォルダの `spec.json`（form-kit.js から書き出す。手で直さない）。人間用：`README.md` と `plugins/form-kit/index.html`。

## 1. 置き場所と、ほかの部品との関係

| 層 | 場所 | 役目 |
|---|---|---|
| 形の辞書（これ） | `design-systems/visual-design/favorite-forms/` + `plugins/form-kit/` | 1つずつの形・線・材質・写真の扱い・文字の形。SVG の文字列を返す |
| 面のざらつき | `plugins/texture-kit/` | ノイズ・ドット・罫の地。形の上か下に重ねる |
| 構図 | `plugins/poster-kit/` | 形を組んだポスター10種。`forms[].poster` がつながる型 |
| 動きの設計 | `design-systems/visual-design/form-motion-library/` | 12部品の仕様（試作は repo の外）。`forms[].fm` がつながる部品 |

決まり：形・色・材質を分ける（形は Form Kit、色はトークン、ざらつきは Texture Kit）。正本は1か所（ai-brains `common/architecture.md`）。

## 2. 10枚から読み取った「あずまの好み」

1. **色は2色＋地**：朱・赤橙と、青・青紫のどちらか（または両方）に、生成りか白の地。黒は文字と小さな記号だけ（F02・F08・F09・F10）。
2. **グラデーションは光と材質の中だけ**：紫→青のにじみは、ガラスのタイル・縦縞ガラスの奥にだけ出る。平らな面には使わない（F01・F05・F06）。
3. **形はグリッドに吸い付く**：半円も色の面も押し出したブロックも、モジュールの枠の上に乗る。罫そのものを見せて飾りにすることもある（F07・F09・F10）。
4. **新しい形は1枚に1〜2種**：ガラスのタイル、押し出しと影、ブロブ、2色刷りの写真のどれか。残りはクラシックの形（面・罫・点・プラス）と余白で組む。
5. **大きな字は形として扱う**：紙面の幅いっぱい、端で切れる、写真の奥と手前に通す（F02・F05・F09）。小さな字は縁に沿って縦に置くか、罫で区切った段に入れる（F03・F04・F08）。
6. **写真は色を減らす**：白黒か2色刷り。色を足すなら形の中だけ（F02・F03・F04・F08）。

## 3. 部品（18種）

| id | 層 | 種類 | 参照 | Poster Kit | FORM/MOTION | 動き |
|---|---|---|---|---|---|---|
| arc-module | 形 | クラシック | F09 | swiss-arcs | arc | morph（予定） |
| color-field | 形 | クラシック | F08 F10 | swiss-grid | blocks | — |
| blob | 形 | 新しい | F03 F04 | collage | morph | morph |
| hatch | 形 | クラシック | F04 | — | hatch | — |
| marks | 形 | クラシック | F07 F08 | swiss-photo | — | — |
| module-grid | 線 | クラシック | F10 | swiss-grid | lines | — |
| dot-matrix | 線 | クラシック | F07 F08 | swiss-photo | — | — |
| tile-outline | 線 | 新しい | F06 | — | tiles | — |
| glass-tiles | 材質と光 | 新しい | F01 F06 | glass | tiles | wave |
| pixel-figure | 材質と光 | 新しい | F06 | glass | tiles | wave |
| reeded | 材質と光 | 新しい | F05 | reeded | — | — |
| extruded | 材質と光 | 新しい | F07 | tiles | wave | wave |
| overlap | 材質と光 | 新しい | F04 | collage | blocks | — |
| duotone | 写真 | クラシック | F02 F03 | duotone | — | — |
| shape-mask | 写真 | 新しい | F03 | collage | — | morph |
| type-interleave | 写真 | 新しい | F02 | duotone | crop | — |
| giant-type | 文字 | クラシック | F09 F05 F02 | swiss-arcs | crop | — |
| edge-text | 文字 | クラシック | F03 F04 | — | — | — |

arc-module の morph は未実装（`spec.json` では `motion: "morph"` と書いてあるが、今の `animate` は `.fk-blob` だけを動かす）。

## 4. Codrops とのつなぎ方

| Codrops の記事 | つなぐ部品 | 移したこと |
|---|---|---|
| Interactive Wave Propagation Cube Grid（Three.js・2026-07） | glass-tiles・pixel-figure・extruded | ポインターの軌跡の各点から広がる波面と各マスの距離に、ガウスの山を掛ける。重なった波は足さずに重み付き平均。速く動かした点ほど強い。動かないと3秒後から自動で点を足す（スマホ向け）。`FormKit.animate(svg, 'wave')` が 2D の写し。3D 版は記事どおり InstancedMesh＋影 |
| Infinite Liquid Glass Grid（WebGPU・TSL・2026-09） | glass-tiles | ガラスの下の絵をずらして映す考え方。Form Kit は SVG なので、ずらす代わりに「隙間を紙の色で埋め、タイルの中だけ光を透かす」で近い見た目にした |
| Dissecting a Wavy Shader（2025-10） | reeded | マスごとの屈折。Form Kit の reeded は帯ごとに奥の景色を横に縮めて映す（feDisplacementMap を使わないので Safari でも同じ見た目のはず。未確認） |
| Crafting Generative CSS Worlds／CSS Voxel（2025） | extruded | CSS グリッドを Z 方向に重ねて立体を作る方法。SVG 版の次の段として、CSS だけで押し出しを作る道がある |
| Isometric and 3D Grids（2016） | extruded・tile-outline | タイルを等角に傾けて並べる飾り方 |
| Organic SVG Shape Morph Ideas／SVG clipPath（2017） | blob・shape-mask | 形を変えるときは点の数をそろえる。clipPath の形を動かして写真を切り抜く |
| On-Scroll Morphing Background Shapes（2017） | blob | 節ごとにブロブの形を変える |
| Subtle Shader Background（R3F・2024） | dot-matrix | 点の方眼を背景にする。Form Kit は SVG の点 |
| Real-Time Dithering Shader | duotone | 写真の色を減らす別の道（ディザ） |
| Kinetic Typography（GSAP・2026-11） | giant-type・type-interleave | 大きな字そのものを動かす |
| On-Scroll 3D Circle Text（2025-02） | edge-text | 縁の字を円や曲線に沿わせる発展 |

FORM / MOTION Library の `sources.json` にある Codrops 6本（wave・glass・kinetic・ghost・parallax・circle-text）とも上の表で対応している。ghost（残像）と parallax（奥行きの層）はまだ Form Kit の部品に無い。

## 5. AI が形を選ぶ手順

1. 画面の目的を1つ決める（見出しの強調・区切り・背景・写真の見せ方）。
2. 色はトークンを1つ選ぶ（`tokens.presets`）。新しく作るなら Color Studio の配色を `{paper, ink, primary, secondary, glowA, glowB}` に入れる。
3. クラシックの形（`classic: true`）で骨組みを作る：module-grid か color-field で面を割り、giant-type か edge-text で字を置く。
4. 新しい形（`classic: false`）を1〜2種だけ足す。光や奥行きが要るなら glass-tiles・extruded・reeded、柔らかさが要るなら blob・shape-mask。
5. 動きは、ヒーローなど1か所だけ。`motion` がある部品を選び、`FormKit.animate` を使う。読む場所の後ろでは動かさない。
6. ざらつきが要るなら Texture Kit の film か grain を 0.06〜0.12 で重ねる。

## 6. Web で調べたこと

- チューリッヒの具体芸術（Concrete Art）の特徴として、スイス国立図書館は線・色・空間が主役であること、正方形・円・三角・長方形の基本形、情報を最小限にすること、非対称の配置を挙げている。https://www.nb.admin.ch/en/the-zurich-concretists
- 2026 年は、幾何学と精度に寄ったデザインが戻ってきている、という見方がある（Studio 2AM）。https://studio2am.co/blogs/news/the-precision-turn-why-minimalist-geometric-design-is-reasserting-itself-in-2026
- Adobe は 2026 年の流行の1つを「Hyper Industrial」と呼び、建築と工学から来る構造と抑制を特徴に挙げている。https://www.adobe.com/express/learn/blog/microtrends-hyper-industrial
- 縦縞ガラス（fluted / reeded glass）は、Paper Shaders・shaders.com・Framer の部品など、画像に掛けるフィルターとして広く出回っている。断面の形（丸・角・波）を選べるものが多い。https://shaders.paper.design/fluted-glass ・ https://shaders.com/docs/components/flutedglass
- ガラスのタイルの背景は、Framer の「Glass Tile Wave Grid」（クリックで衝撃波、上がるほど影が伸びる）や 21st.dev の「Glass Tiles」（WebGL・カーソルが光になる）など、波と組み合わせた部品がある。https://www.framer.com/marketplace/components/glass-tile-wave-grid/ ・ https://21st.dev/@ham7a311/components/glass-tiles
- 網点は、点の方眼を作ってから画像を同じ方眼に合わせて粗くし、明るさで点の大きさを変える、という2段で作れる（Maxime Heckel）。https://blog.maximeheckel.com/posts/shades-of-halftone/
- バウハウス風の幾何学を生成する道具として、四分木で方眼を割ってから形を置く fffuel の qqquad がある。https://fffuel.co/qqquad
- F02 は、カナダの ADCC のアーカイブに、Gauthier による Centre du Théâtre d’Aujourd’hui の 2017-18 シーズンのキャンペーン（ポスター）として載っている。https://theadcc.ca/?p=160366
- F10 の作者 Stephen Kelman は、スイス・スタイルの文字組とグリッドを専門にするデザイナーで、ポスターのグリッドのテンプレートを売っている。https://www.behance.net/stephenkelman

## 7. 未確認・あとでやること

- Web の参照のスクリーンショット：チャットの作業場所からは外のサイトにつながらない（403）。`prompts/form-kit-screenshots.md` を CLI で流す。撮ったものは `references/web/` に縮小版で入れ、`sources.json` の `capture_status` を `done` にする。
- Poster Kit の中にも同じ種類の形（半円・ガラス・縦縞・押し出し）の描き方がある。今は別々。Poster Kit を Form Kit の部品で描くように寄せるかは、あずまが決める。
- extruded の3D版（three.js の InstancedMesh と影）と、CSS だけの押し出し版は未実装。
- arc-module の morph は未実装。
- iPad・Safari の実機は未確認（Chrome で 390px と 1280px は確認）。
- 出典が分からない参照（F01・F05・F06・F07・F08・F09）は「不明」。分かったら `form-kit.js` の `REFS` を直して `spec.json` を書き出し直す。
