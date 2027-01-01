# placement — 選んだ部品を動かす・並べ替える・余白を変える

> クラやん（claude-code）・2027-01-01・ai-brains DC#024。仕様の正本：ai-brains `projects/design-catalog/handoff/specs/2027-01-01-gpt-visual-placement.md`（採用設計 v2）

紙の上で切り抜きをずらすように、選んだ部品を指・マウス・矢印キーで動かす部品。**単体では起動しない**。どの部品を動かせるか・どう保存するか・履歴をどう積むかは、載せる側（host）が決める。最初の載せ先は記事エディター（`apps/article-editor`、統合版も同じ物）。

| ファイル | 中身 |
| --- | --- |
| `placement-core.js`（`window.PlacementCore`） | 計算とデータだけ。画面に触らない。部品の目印、原文との照合、検査（validate）、CSS、線への吸着、並び順を DOM に当てる処理、公開ページ用の小さな処理 |
| `placement.js`（`window.PlacementKit`） | 操作と画面。`mount(host)` |
| `placement.css` | 枠・線・ハンドル・調整欄。色は `--pl-accent`・`--pl-on-accent`・`--pl-surface`・`--pl-ink`、重なりは `--pl-z` |
| `test.mjs` | 計算の試験。`node --test plugins/placement/test.mjs` |

## 動きの決まり

- **自由移動**（初めの状態）：元の場所は空けたまま。後ろの部品は動かない。CSS は `translate` だけ。
- **並べ替え**：同じ親の中で順番を入れ替える。DOM の順ごと変えるので、読み上げと Tab の順も見た目と同じ。見出しは章ごと動く。
- **余白**（2027-01-01 追加）：部品の上の余白（`margin-top`）を変える。上へ動かすと減り（マイナスにもなる）、下へ動かすと増え、**後ろの部品も一緒に動く**。
  - リストの1つ目の項目（とリスト自身）＝リスト全体の上の余白。2つ目から後ろ＝項目の間を全部まとめて。`ul`・`ol`・`dl`、入れ子も同じ。
  - k 番目をつかんだら、間1つあたり 1/k ずつ変える。つかんだ項目が指に付いてくる。上の項目を越えて重ねることはできない。
  - 前の部品の余白と重なる分（相殺）は、越えた値を書く。調整欄の数字は、CSS に書く値そのもの。
  - 線に吸着して決めた値は、あとの揃え直しでも線に乗せる（`grid:true`）。矢印・微調整・数字で決めた値は、そのまま使う（`grid:false`）。左右には動かない。
- 幅は スマホ ≤700／タブレット >700〜1100／PC >1100 の3つ。**触っていない幅は、元の位置・元の順のまま**。
- 線に吸着：オンのとき、見えている線のうち、離した所に近い縦の線・横の線（1行目の基準線）に合わせる。元の位置と、つかんだときの位置も候補。
- ハンドル（44×44px）：微調整は 4px 動かして 1px（**4:1 は仮**。2:1・8:1 も選べる。実機で確かめて決める）。微調整の間は吸着しない。
- 矢印キー 1px、Shift で次の線まで。並べ替えでは矢印で場所を選び、Enter で確定、Esc でやめる。
- 動き始め：マウス 4px・指 8px。高さが画面の 60% を超える部品と、中を送れる部品は、指ではハンドルだけ（なぞると画面が送れる）。
- 途中で取り消すもの：Esc・2本目の指・pointercancel・つかみの喪失・選択や幅や記事の変化。
- 1回の操作＝履歴1つ。続けた矢印は、同じ部品・同じ幅なら1つにまとめる（host に `key` を渡す）。

## 載せ方

```js
const kit = PlacementKit.mount(host);   // setMode('free'|'order'|'space')・cancel()・reset('position'|'order'|'space')・refresh()・state()・dispose()
```

`dispose()` で、聞いている操作・枠・調整欄・目印（`data-pl-grab`）が全部消える。**保存したデータには触らない**。付け直しても二重に動かない。

| host に要る物 | 中身 |
| --- | --- |
| `layer` | 枠とハンドルを置く要素（記事の外） |
| `panel` | 調整欄を入れる要素（無くてもよい） |
| `selection()` | 無ければ `null`。あれば `{documentId, width, widthLabel, id, node, label, reason, offset:{x,y}, siblings, styled, order}`。`reason` が空でないと動かせない（理由を出す）。`styled` は見た目を直す相手（動かす相手と違うとき、点線の枠を出す） |
| `selection().order` | `{id, node, label, parentId, parent, nodes, list, lock, custom, reason}`。`lock` は先頭に固定する数（章の見出しなら 1） |
| `selection().space` | 余白で動かす相手。`{id, key:'top'\|'gap', node, grab, factor, label, short, value, custom, grid, fields:[{id,key,label,value,custom,grid}], siblings, reason}`。`grab` はつかむ所、`factor` は間の何番目か、`fields` は調整欄の数字 |
| `geometry('space')` | `{top, zero, free, base, min, scale, lines}`。`zero`＝余白 0 のときの上端、`free`＝前の余白と重なって動かない分、`min`＝これより上へは行かない位置 |
| `geometry()` | `{width, scale, left, top, base, lines:{x:[…], y:{origin,step}\|[…]\|null}, name?}`。`lines` には**いま見えていて吸着してよい線だけ**を入れる（1.2.0。`y` は等間隔なら `{origin,step}`、ばらばらなら配列、無ければ `null`）。`name(軸,位置)` を渡すと、動かしている間、吸着した線の名前を出す。**動かす前**の位置（ページの座標）。`scale` は host が自分で掛けた拡大率だけ（指の拡大は入れない）。`base` は1行目の基準線、無ければ `null`（上端で合わせる） |
| `preview(change)` | 仮の表示。`{type:'offset', width, id, x, y}`・`{type:'space', width, id, key, px}` |
| `commit(before, after, {key})` | 確定して履歴を1つ。できなければ理由の文を返す。`after.type` は `'offset'`・`'order'`・`'space'`（`{id, key, value:{px,grid}\|null}`）。`'order'` は `{parent, list}`（`list` が `null` なら元の順） |
| `rollback()` | 仮の表示を消す |
| `claimGesture(pointerId, 'move'\|'drag')` | 動かし始めた知らせ。`move` は「2回タップの候補ではない」、`drag` は「続くクリックも止める」 |
| `onChange(fn)` → 解除 | `fn('selection'\|'width'\|'document'\|'state'\|'view')`。`view` は表示の位置が変わっただけ |
| `excluded(el)`・`avoid()`・`settings`・`ui`・`text` | 任意。つかまない要素／避ける面の矩形／つまみの保存（`get`・`set`）／既存の部品の class／文言の差し替え（英語にするときも） |

計算側（`PlacementCore`）：`describe`（部品の目印）・`resolve`（原文と照合。言い切れない物は `held` に理由つきで残す）・`validate`・`serialize`・`toCSS`・`spaceCSS`（余白。揃える計算の間も外さないので `toCSS` と別）・`applyOrder`・`runtime`。

## 保存の形（`swiss-blog/v1` の `placement`）

`{version:1, documentId, sourceHash, nodes:{<id>:{root,path,tag,hash,n,…}}, widths:{desktop:{offsets:{<id>:{x,y}}, orders:{<親の id>:[…]}, spaces:{<id>:{top:{px,grid}, gap:{px,grid}}}}}}`。値は CSS px、元の位置からのずれ。知らない版・別の記事・壊れた形は全部断り、いまの状態を変えない。

## 分かっている限界

- CSS だけの書き出しでは、並べ替えを表せない（その旨をコメントで書く）。幅ごとの並びには、`runtime()` の小さなスクリプトか、幅を固定した HTML が要る。
- 埋め込み（iframe）を含む並びは、`moveBefore` の無いブラウザでは並べ替えない（読み直しが起きるため）。
- 実機（iPhone・iPad）では未確認。WebKit は WebKitGTK の短い検査（`scripts/test_placement_webkit.py`）だけ。実機での確かめ方は下。

## 実機での確かめ方（未確認の分）

1. 記事エディターを開き、段落を1回押して選ぶ。そのままなぞる → 部品だけが動き、画面は送られない。道具が消えない。
2. 5px くらいの小さな動きを続けて3回 → 道具が消えない（2回タップと間違えない）。2回すばやく押す → 今までどおり道具が消える。
3. 2本の指で拡大 → 動きは取り消され、拡大できる。拡大したままなぞる → 指の下に付いてくる。
4. 微調整の倍率：2:1・4:1・8:1 で、1・3・8・20px 先へ各5回（順番は混ぜる）。9割以上が 1px 以内で、8px 以下はつかみ直しなし、を満たす一番小さい倍率にする。
