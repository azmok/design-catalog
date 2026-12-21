# Editorial Studio（editorial-studio）

> 書いた人：クラやん（Claude Code）・2026-12-10。設計：`spec/ai/modular-apps.md`（チャットのクラやん）

Color Studio（配色）と記事エディターを1つにした統合版。前の `templates/color-studio/index.html`（main `6d1af42`）と同じに動く。

- 開く：`index.html`（ブラウザで開くだけ。1ファイル）。
- **`index.html` は生成物。手で直さない。** 直すのは正本と、このフォルダの `src/`・`data/`。直したら `python scripts/build_apps.py` を流す（`--check` で組み立て忘れが分かる）。

## 何でできているか

| 部品 | 置き場所 | 役目 |
| --- | --- | --- |
| Color Studio | `apps/color-studio/index.html` | 本体。差し込み口 `window.ColorStudio` と `data-slot` を持つ |
| 記事エディター | `apps/article-editor/index.html` | iframe（`#article-frame`）の srcdoc に入る。設定 `{embedded:true, outerTop:58, heroPhotoPanel:false, startPanels:"closed"}` |
| つなぎ（Color Studio 側） | `src/host-link.js`・`.html`・`.css` | 記事の画面のタブ・端末で見る・別の記事でプレビュー・記事の先頭の絵・Reset CSS・再適用。`.html` の部品は Color Studio の `data-slot` に、`.css` の塊は CSS の印 `/*<host-css:N>*/` の所に入る |
| つなぎ（記事エディター側） | `src/editor-link.js`・`.css` | 配色を記事に塗る（`--sgcs-*`）・ポスターと記事の先頭の絵・履歴や道具の出し入れの受け渡し |
| Noe の記事 | `data/noe-posts.json`・`data/noe-hero/*.jpg` | 「別の記事でプレビュー」。組み立てのとき画像を data URL にして埋め込む |
| プラグイン | `plugins/poster-kit`・`texture-kit`・`table-fit` | 各アプリの正本に埋め込まれて入る |

```
apps/color-studio/index.html ──┐
src/host-link.html・.css・.js ─┼─ scripts/build_apps.py ─→ apps/editorial-studio/index.html
data/noe-posts.json＋noe-hero ─┤
apps/article-editor/index.html ┴─（＋設定＋editor-link）→ #article-frame の srcdoc
```

- 親と記事のあいだの言葉（`sgcs-palette`・`sgcs-poster` など `sgcs-*`）は、つなぎの中だけにある。名前は前のまま。
- 保存のキー（`sgcs-*`・`swiss-blog-*`）は前のまま。前の Color Studio の設定がそのまま使える。

## ポスターと編集パネル

- マージン・パディング・図の上下の余白は 1px 刻み。
- Color Studio と Article Editor は、文字・飾り・ノイズを含む同じポスターを表示する。
- 「アップロード画像のみ」は「2色刷りの人物と大きい字」と同じく、今のプライマリーの濃淡（濃い色→Primary→地）のモノトーンで、縦横比を保って画像全体を表示する。サムネイル直下の「プレーン画像」でファイルを選ぶとこの型に切り替わり、画像は開いている間だけ使う。明るい側の色は「地と墨の明るい方」なので、ダークにしても写真の明暗は逆にならない（2026-12-20）。人物と建物のアップロードも同じ場所にある。

- 「記事の先頭の絵」の置き方・位置・大きさ・回転・題の色は、ポスターの型ごとに、縦向きと横向きで別々に覚える（2026-12-20）。向きは記事の画面の縦横で決まり、見出しの型名の横に「縦向き／横向き」と出る。縦向きをまだ触っていない型は横向きと同じ。「この型の初期値に戻す」は今の向きだけを戻す。保存は `sgcs-poster-v1` の hero[型]（横向き）と hero[型].p（縦向き）。
- Noe の記事を選んだときの「記事のヒーロー画像」は画像だけ（上と下の文字は入れない）。記事では「位置を指定」の既定で、題と説明の下に本文の幅いっぱい・16:9 の枠に置き、画像は枠の中で縦横とも中央（Noe の画像は 1200×675 でぴったり）。横・縦・大きさの調整はこの位置からずらす。前に調整した値が残っているときは「この型の初期値に戻す」で既定に戻る（2026-12-20）。
- 「記事の先頭の絵」の「大きさの基準点」（大きさのすぐ下の 3×3 の点）で、大きさを変えるときに止まる点を、左上・上・右上・左・中央・右・左下・下・右下の9か所から選べる（2026-12-21）。既定は今までどおり：「位置を指定」の型は右上、「背景いっぱい」と Noe の記事のヒーロー画像は中央。基準点を変えても絵はその場から動かない（今の大きさ・回転のまま、横・縦位置をずらして合わせる。計算は今の画面の大きさで行うので、ほかの画面幅では少しずれることがある）。回転の中心は前のまま。ほかの値と同じく、型ごと・縦向き／横向きごとに覚える（保存は hero[型].a）。
- 「記事の先頭の絵」で横・縦位置のスライダーは 0.5px 刻み（ドラッグ 1px で 0.5px 動く）、大きさは 0.5 ポイント刻みで最大 500% にできる。表紙の調整は Article Editor の Undo／Redo で戻せる。
- ポスターノイズは「なし」または名前付きの6種類から選ぶ。保存済みの「いつもの」は「細かい粒」になる。「2色刷りの人物と大きい字」は表紙の人物にもノイズがかかる。
- 最上部のナビにサイドパネル、ツールバー、プロパティパネルの表示切り替えがある。ツールバーとプロパティパネルのアイコンは Article Editor の編集画面に表示する。各アイコンはいつでも対応するパネルだけを開閉する（ほかのパネルは閉じない。2026-12-11）。開いているアイコンは、3つとも同じ黒い枠線で示す。
- iPad・iPhone の Safari でツールバーとプロパティパネルのアイコンが効かなかったのを直した（2026-12-20）。原因：`'use strict'` の中で `postMessage` を末尾で呼ぶ（`()=>w.postMessage(...)`）と、Safari（WebKit）は送り主を記事側の窓と取り違え、記事側の「親から来たか」の確かめで捨てられていた。つなぎから記事へ送るときは `toFrame()`（中括弧で包んだ関数）を使う。見出しの取り消し・やり直し（記事の画面）も同じ原因で直った。
- 全画面（••• が出ている間）は、右上の ••• の左に「縦に全部／ページごと」（目／本）とライト／ダーク（☾／☀）のボタンが出る（2026-12-20）。絵と働きは、記事の縦長の道具バーの閲覧ボタンと、上の見出しのテーマのボタンと同じ。「縦に全部／ページごと」は記事の画面のときだけ。

- 記事の書体は、既定で **Zen Kaku 300/500**（和文 Zen Kaku Gothic New 本文 300／見出し 500、欧文は Noto Sans JP の元の太さ）。今までの書体は「Original」プリセットとして残っていて、記事の「レイアウト」パネル先頭の「書体プリセット」でいつでも戻せる（2026-12-21・#015）。仕組みは `apps/article-editor/README.md` の「書体プリセット」。

## Noe の記事を取り直す

`python apps/editorial-studio/tools/noe_posts.py <記事の JSON> <画像の JSON>` → `python apps/editorial-studio/tools/noe_posts.py heroes` → `python scripts/build_apps.py`（くわしくは道具の先頭の説明）。

## 確かめたこと（2026-12-10・Chromium）

- 前の Color Studio（main `6d1af42`）と、幅 1280px・390px の 9 場面（Studio・設定・Split・記事・記事の設定・記事の Split・スマホ・3台同時・戻る）で、外側の全要素の位置と見た目が一致。画面の写真も記事の画面まで画素で一致（違いは表の組み方：TableLayout 2.0 にしたため）。
- 配色を変える・Split を画面ごとに覚える・記事で手で色を変えて再適用・取り消しとやり直し（両方の画面）・Reset CSS・ポスターの型・記事の先頭の絵・別の記事でプレビュー・お気に入りと書き出しに配色が入る・ページめくりの全画面・書体ライブラリ・2回タップ・パネルの移動：前と同じ結果。JS の例外 0。
- iPad・iPhone の Safari：未確認。
