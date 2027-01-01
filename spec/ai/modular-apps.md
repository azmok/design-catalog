# 設計：アプリをモジュールとプラグインに分ける（Editorial Studio）

> 2026-12-10 07:40 クラやん（チャット）が書いた。あずまの依頼「設計はチャットで。実装は CLI のクラやんに」。
> 決まりの正本は ai-brains `common/architecture.md`（モジュール／プラグイン・正本は1か所・1ファイルで配るときは組み立てる）。
> 人間用：`spec/human/modular-apps.html`。作業の指示：`prompts/modular-apps-phase-1.md`。違いの一覧：`prompts/data/article-editor-diff.md`。

## 0. あずまが決めたこと（2026-12-10）

| 項目 | 決定 |
| --- | --- |
| 統合版の名前 | **Editorial Studio**（フォルダ `editorial-studio`） |
| 置き場所 | `apps/`（モジュール＝単体で動くアプリ）と `plugins/`（単体では起動しない部品）に分ける。`templates/` は型だけ（intelligent-report・type-grid-lab） |
| 記事エディターの名前 | `blog-article-editor` → **`article-editor`**（画面の名前 Article Editor とそろえる） |
| Color Studio | `color-studio` のまま。記事エディター無しの単体アプリにする |
| 単体の記事エディターの見た目 | 既定で **Noe Shiftica Journal**（見本の Raster Journal はやめる） |
| 単体版と写しで作りが違う機能 | **全部残して新しい方に**。写しの新しい作りを正本に入れ、単体にだけあるヒーロー画像の読み込み欄も残す |
| 表の部品（実装のとき 2026-12-10） | 記事の中の手写しの短い TableFit をやめ、正本 `plugins/table-fit/table-fit.js`（TableLayout 2.0）を埋め込む |
| 差し込み口の追加（実装のとき 2026-12-10） | 記事エディターに `on('history')`・`setPalette(p)`（と `setColors` の `commit`）。Color Studio に `on('palette')` の `commit`・`setChromeHidden`・ポスターの保存に足す値（`getPosterExtra`／`setPosterExtra`）・`setPhoto`／`setPosterType`・足した画面ごとの Split。下の 3・4 の表に入れた |
| 「記事で編集 →」の場所（実装のとき 2026-12-10） | 今の場所のまま（プレビューの見出しの右）。差し込み口は `export-extra` でなく `preview-actions`。再適用と接続の状態は記事の画面（`views`）の中のまま |

## 1. できあがりの形

```
apps/
  article-editor/      モジュール。単体で動く記事エディター（正本）
    index.html         正本。プラグインの所だけ組み立ての道具が書き換える
    README.md / spec.json
  color-studio/        モジュール。単体で動く配色のアプリ（記事エディター無し）
    index.html         正本。プラグインの所だけ組み立ての道具が書き換える
    README.md / spec.json / review/（今のまま移す）
  editorial-studio/    統合版。Color Studio＋記事エディター＋つなぎ
    index.html         組み立てたもの（直接直さない。先頭に「生成物」の注記）
    src/host-link.js   つなぎ（Color Studio 側）
    src/host-link.html つなぎが Color Studio の差し込み口に入れる画面の部品
    src/host-link.css
    src/editor-link.js つなぎ（記事エディター側）
    src/editor-link.css
    data/noe-posts.json, data/noe-hero/   Noe の記事の写し（color-studio から移す）
    tools/noe_posts.py                    （color-studio から移す）
    README.md / spec.json
plugins/
  poster-kit/  texture-kit/  table-fit/   （templates から移す。中身は変えない）
templates/
  intelligent-report/  type-grid-lab/     型（今のまま）
scripts/
  build_apps.py        組み立ての道具（embed_kits.py と article_doc.py の代わり）
```

- 移すときは `git mv` で（履歴を残す）。
- 古い道具 `templates/color-studio/tools/embed_kits.py`・`article_doc.py` は `build_apps.py` に置き換えて消す。

## 2. 組み立ての道具 `scripts/build_apps.py`

正本はいつも「ふつうに開けて動く HTML」。プラグインは、正本の中の印の間を道具が埋める。

```
<script data-plugin="table-fit">/*<plugin:table-fit>*/ …道具が入れる… /*</plugin:table-fit>*/</script>
```

| コマンド | すること |
| --- | --- |
| `python scripts/build_apps.py` | 1. 各アプリの正本の `data-plugin` の印を、`plugins/<名前>/` の正本で埋め直す 2. `apps/editorial-studio/index.html` を組み立てる |
| `python scripts/build_apps.py --check` | 書き換えずに比べる。違いがあれば 1 で終わる（埋め込みの手直し・組み立て忘れを止める） |

- 埋める表：`apps/article-editor` ← `zen-text`（2026-12-24）・`mixed-type`（2026-12-26）・`table-fit`・`placement`（2027-01-01。host の契約は `plugins/placement/README.md`）・`atlas-grid`（2027-01-01。計算と絵だけで、画面に触らない）。`apps/color-studio` ← `texture-kit`・`poster-kit`（今の `sgcs-kits` の所）。ほかに手で写したプラグインがあれば（`TableLayout` で探す）同じ形にする。
- プラグインのコードに `</script` があれば止める（今の embed_kits.py と同じ）。

### Editorial Studio の組み立て方

1. `apps/color-studio/index.html` を読む。
2. Color Studio の差し込み口（下の 4）に、`src/host-link.html` の部品を入れる。`host-link.css`・`host-link.js` を足す。`data/noe-posts.json` を `<script type="application/json" id="noe-posts">` で足す。
3. `apps/article-editor/index.html` を読み、`<head>` の最初に設定 `window.ARTICLE_EDITOR_CONFIG = {…}`（下の 3）を入れ、最後に `editor-link.css`・`editor-link.js` を足す。
4. 3 を `& < > "` だけ文字参照にして、`<iframe id="article-frame" srcdoc="…">` に入れる（今の srcdoc と同じ形）。
5. 先頭に `<!-- 生成物：scripts/build_apps.py が作る。直さない。正本は apps/… -->` を入れて `apps/editorial-studio/index.html` に書く。

## 3. 記事エディターの差し込み口（`window.ArticleEditor`）

記事エディターの中に、統合版の名前（sgcs・Color Studio・studio）を書かない。統合版の都合は、設定と差し込み口で渡す。

### 設定 `window.ARTICLE_EDITOR_CONFIG`（起動前に置く。無ければ既定）

| 名前 | 既定（単体） | Editorial Studio | 意味 |
| --- | --- | --- | --- |
| `embedded` | `false` | `true` | 親の画面の中で動いている |
| `outerTop` | `0` | `58` | 親の見出しの高さ（px）。今の `--sgcs-outer-top` |
| `heroPhotoPanel` | `true` | `false` | ヒーロー画像の読み込み欄を出す（統合版ではポスターが受け持つ） |
| `startPanels` | `"open"` | `"closed"` | 起動時にドックとオプションを開くか（今の写しは閉じる） |
| `splitView` | `false` | `true` | 「閲覧」と「ページごとに表示」を別のボタンにするか（2026-12-23） |

### 関数とイベント

| 名前 | 向き | 中身 | 今の写しの何を置き換えるか |
| --- | --- | --- | --- |
| `ArticleEditor.on('color', fn(key, hex, {manual}))` | 出る | スウォッチの色が変わった | `studioManual(k,h)` の呼び出し |
| `ArticleEditor.on('layout', fn(layout))` | 出る | 文字組み・レイアウトが変わった | `postMessage({type:'sgcs-type-layout'})` |
| `ArticleEditor.setLayout(layout)` | 入る | 文字組みを外から合わせる | `sgcs-type-layout` の受け取り |
| `ArticleEditor.addStateField(name, {save, restore})` | 入る | 履歴・お気に入り・設定の保存に項目を足す | `sgcs`・`sgcsDark` を状態に入れている所 |
| `ArticleEditor.addExportCSS(fn)` | 入る | CSS の書き出しに足す | `/* SGCS generated palette */` |
| `ArticleEditor.setColors({key: hex}, {silent, commit})` | 入る | 色をまとめて入れる（`silent` なら `color` を出さない。`commit` に名前を入れると履歴に残す） | `studioBusy` で止めている所 |
| `ArticleEditor.setPalette(p \| null)` | 入る | 選んだ要素の色の段に使う外の配色（2026-12-10 追加） | `studioPalette` を読んでいた所 |
| `ArticleEditor.on('history', fn({canUndo, canRedo, label}))` | 出る | 履歴が変わった（2026-12-10 追加） | `sgcs-hist` |
| `ArticleEditor.loadArticle(post \| null)` | 入る | 記事を差し替える（`null` で見本に戻す）。形は今の `sgcsShowArticle` の引数 | `sgcsShowArticle` |
| `ArticleEditor.resetStyles()` | 入る | 記事の CSS を最初に戻す | `sgcs-reset-styles` |
| `ArticleEditor.undo()` / `redo()` / `canUndo()` / `canRedo()` / `historyState()` | 入る | 履歴 | `sgcs-hist-cmd` |
| `ArticleEditor.setChromeHidden(bool)` | 入る | 道具を隠す・出す | `sgcs-chrome` |
| `ArticleEditor.on('chrome-toggle', fn())` | 出る | 2回タップされた（単体では自分で隠す。`embedded` では親に任せる） | `sgcs-toggle-chrome` |
| `ArticleEditor.ready` | — | 起動が済んだら `true`。`on('ready')` も | `sgcs-ready` |

- 差し込み口の形と版は `apps/article-editor/spec.json` に書く。1.1 では `panelState`・`togglePanel`・`on('panels')`、ページの更新を通知する `on('page')`、履歴を追加する `commit`、履歴専用の状態を登録する `historyOnly` を使う。
- `postMessage` の言葉（`sgcs-*`）は、Editorial Studio のつなぎ（`editor-link.js`・`host-link.js`）の中だけに残す。名前は今のままでよい（変えると Color Studio の今の保存データとずれる危険がある）。

## 4. Color Studio の差し込み口（`window.ColorStudio`）

| 名前 | 向き | 中身 |
| --- | --- | --- |
| `ColorStudio.on('palette', fn(tokens, dark, {commit}))` | 出る | 配色が変わった（今の `generated`・`S.dark`。`commit` は確定の操作。2026-12-10 追加） |
| `ColorStudio.on('poster', fn(msg, {force}))` | 出る | ポスター・ノイズ・背景が変わった（`{svg, bare, fig, field, surface, config}`。記事の先頭の絵の `hero`・`heroBg` はつなぎが足す） |
| `ColorStudio.getState()` | 入る | `{tokens, dark, poster}` |
| `ColorStudio.addView({id, label, el, onShow, tab, splitLabel})` | 入る | 上のナビに画面を足す（Article Editor の画面）。`{show(), active}` を返す。Split の ON/OFF は画面ごとに覚える（2026-12-10 追加） |
| `ColorStudio.setHistoryTarget(fn)` | 入る | 元に戻す・やり直しを、今の画面に合わせて回す（記事の画面なら記事の履歴へ）。`fn()` は `{canUndo, canRedo, undo(), redo()}` か `null`。呼ぶとボタンの状態も直す |
| `ColorStudio.on('chrome', fn(hidden))` | 出る | 道具を隠した・出した |
| `ColorStudio.setChromeHidden(bool)` | 入る | 道具を隠す・出す（記事で2回タップされたとき。2026-12-10 追加） |
| `ColorStudio.getPosterExtra(k)` / `setPosterExtra(k, v)` | 入る | ポスターの保存 `sgcs-poster-v1` に足す値（記事の先頭の絵の `hero`・`heroUnit`・`prevType`）。知らない値も消さずに残す（2026-12-10 追加） |
| `ColorStudio.setPhoto(kind, src \| null)` / `setPosterType(type)` | 入る | ポスターの写真（`hero` など）と型を外から変える（別の記事でプレビュー。2026-12-10 追加） |

画面の差し込み口（HTML の印。単体では空のまま）：

| 印 | 場所 | Editorial Studio が入れるもの |
| --- | --- | --- |
| `<div data-slot="header-actions">` | 上の道具バー | Reset CSS（記事の CSS を戻す） |
| `<div data-slot="config-top">` | 設定パネルの一番上 | 別の記事でプレビュー（`article-source`）、端末で見る（`device-set`） |
| `<div data-slot="poster-extra">` | ポスターの設定の中 | 記事の先頭の絵（`hero-set`） |
| `<div data-slot="preview-actions">` | プレビューの見出しの右 | 記事で編集 →（`apply-article`）。再適用（`reapply`）と接続の状態（`article-state`）は記事の画面（`views`）の中のまま（2026-12-10 あずま「今の場所のまま」） |
| `<div data-slot="views">` | 画面の本体 | 記事の画面（`article-host`・`frame-box`・`device-trio`） |

CSS の差し込み口：Color Studio の `<style>` の中の `/*<host-css:N>*/`。統合版の CSS（`host-link.css` の塊 N）を、元の規則の順番の位置に戻すための印（実装のとき 2026-12-10。後ろにまとめて足すと、規則の順番で見た目が変わったため）。

## 5. 何をどこへ動かすか

### 記事エディターの正本（`apps/article-editor/index.html`）

写し（今の Color Studio の srcdoc）を元にする。`python templates/color-studio/tools/article_doc.py extract <出す先>` で取り出せる。

| 入れる | 中身 |
| --- | --- |
| 写しから全部 | 書体の太さ 100〜900・代わりの書体、Google Fonts の書体ライブラリ（Fonts タブ・ダイアログ・書き出しの @import）、スマホでパネルを動かす・大きさを変える（`moved`）、目次と記事内リンクの本番と同じスクロール、数の ± ボタン、はみ出しチェックをヘルプへ、選んだ所の色、Noe Shiftica Journal の見た目（ロゴ・フッター・ナビ・記事内を検索・パンくず・注記を隠す）、ガラスの道具の見た目 |
| 単体版から | ヒーロー画像の読み込み欄（`buildHeroPhoto`・`HP`。`heroPhotoPanel` が `false` なら作らない） |
| 写しから一般化 | `bindStudioNumber` → ± ボタン（クラス名 `num-step` に）。`sgcsTapGesture` → 2回タップで道具を出し入れ。`sgcsShowArticle` → `loadArticle`。`data-sgcs-art` → `data-art`（図版・動画・画像マップの印） |
| 正本に入れない（つなぎへ） | 配色の受け取りと塗り（`receiveStudio`・`studioVars`・`studioCss`・`studioArt`・`sgArtwork` ほか）、ポスターとヒーローの絵（`receivePoster`・`sgcsHeroArt`・`sgcsTone`）、`studioPalette`・`studioDark`・`studioBusy`、`--sgcs-outer-top` の余白 |

### Color Studio の正本（`apps/color-studio/index.html`）

| 残す | 抜く（Editorial Studio の `host-link` へ） |
| --- | --- |
| 配色の画面・プリセット・ピッカー・チェック・書き出し、ポスター（Live composition・サムネイル）、ノイズ・背景、写真の読み込み、Split（Studio の画面）、2回タップで道具を出し入れ | Article Editor のタブ・記事の画面・`article-frame`・端末で見る（3台）、別の記事でプレビュー・`noe-posts`、記事の先頭の絵（`hero-set`・`HERO_DEF`・`heroOf`・`setHero`）、記事に当てる・再適用・Reset CSS、`postArticle` とすべての `sgcs-*` の受け渡し |

### 変えないもの

- 保存のキー（`localStorage` の `sgcs-*`・記事エディターの `UK`・`ART_KEY` など）は変えない。あずまの端末に残っている設定がそのまま使えるように。
- ポスター・ノイズ・表の部品の中身（`plugins/` は置き場所が変わるだけ）。
- 色の数式（エンジン v3）の中身。

## 6. 受け入れの条件（これが全部通ったら終わり）

1. `apps/article-editor/index.html` を単体で開くと動く：JS の例外0、Noe Shiftica Journal の見た目、Fonts タブ、ヒーロー画像の読み込み欄、幅 390px でパネルを動かせる、目次を押すとなめらかに送る。
2. `apps/color-studio/index.html` を単体で開くと動く：JS の例外0、Article Editor のタブ・`article-frame`・`noe-posts` が無い、配色・ピッカー・ポスター・ノイズ・書き出しが前と同じ。
3. `apps/editorial-studio/index.html` が、今の `templates/color-studio/index.html`（main `6d1af42`）と同じに動く。比べる項目は `prompts/modular-apps-phase-1.md` の「同じに動くかの一覧」。幅 1280px と 390px のスクショで前と後を並べる。
4. `python scripts/build_apps.py --check` が 0 で終わる。
5. 参照（README・spec.json・spec/human・research・design-systems・ai-brains の生きている文書）が新しい場所を指す。log・review・報告など過去の記録は書き換えない。
6. 各アプリと統合版に `README.md`（人間用）と `spec.json`（AI 用、版つき）がある。

## 7. あとでやること（今回はやらない）

- 色の計算（エンジン v3）を Color Studio から `plugins/color-engine` に切り出す（記事エディター側にも小さな色の計算が重なっている）。分け方はあずまに聞いてから。
- つなぎの `sgcs-*` の言葉の名前を整える。
