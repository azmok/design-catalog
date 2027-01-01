# atlas-grid — Atlas の区画と線を計算して描く部品

Swiss Grid System Atlas の Module・Column・Row・Gutter・Subdivision Line・Baseline Grid を、数字から計算して SVG の文字列にする。画面（DOM）は読まない・書かない。単体では起動しない。用語の正本は [Atlas](../../design-systems/visual-design/swiss-design/foundations/README.md#grid-system--atlas)。

作成：クラやん（claude-code）2027-01-01・DC#026 Phase 1

## 使い方

```js
const g=AtlasGrid.layout({left,top,bottom,width,n:12,gap:28,L:32,rowLines:8,gapLines:1});   // 組めない数なら null
host.innerHTML=AtlasGrid.svg(g,{module:true,columnGutter:false,rowGutter:false,x:4,y:8,text:true,through:true,preview:0},{width,height,d:devicePixelRatio});
AtlasGrid.score(g,y);      // いちばん近い Baseline {k,target,error}。正は下
AtlasGrid.startOf(g,x);    // いちばん近い Column の左端 {col,target,error}。正は右
```

| 名前 | 中身 |
|---|---|
| `columns` `rows` | 区画。最後の Row は版面の下端で切る |
| `xLines(g,X)` `yLines(g,Y)` | Subdivision Line と Baseline Grid (Row Y)。Gutter の中には引かない |
| `textLines(g,through)` | Baseline Grid (Text)＝版面の上端から L ごと。Row で数え直さない。`through:false` は Row Gutter の内側だけ外す |
| `density(g,X,scale,reveal)` | X の1つの幅と、8px（`MIN_X`）未満で隠すか |
| `svg` | 絵。層の名前は `data-layer`：`module` `column-gutter` `row-gutter` `row-y` `sub-x` `text` `preview` `preview-label` |

## 決まり

- 単位はページの CSS px。丸めるのは描くときだけで、`score` などの数は丸めない。
- 合否の目標は L の線だけ。Row Y や 1B（L の何分の1か）の線に乗っていても、L に乗っていなければずれとして返す。
- `preview`（6 Columns など）は見本の絵。測定にも吸着にも使わない。「PREVIEW … not this layout」と必ず書く。
- 線を変えても中身を動かさない。動かすかどうかは載せる側が決める。

## 試験

`node --test plugins/atlas-grid/test.mjs`（計算と絵）／`scripts/test_atlas_grid.py`（記事エディターに載せた画面）
