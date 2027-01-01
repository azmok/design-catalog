# Swiss Default — AI 用カード

> 2026-12-13 16:10 クラやん（Claude Code・クラウド）。人間向け HTML を作る AI は、まずこの1枚を読む。人間用：[`spec/human/swiss-default.html`](../human/swiss-default.html)。プラン：[`swiss-default-plan.md`](swiss-default-plan.md)。
> **あずまの既定（書体・影・配色・UI）は [`azuma-defaults.json`](azuma-defaults.json) が先。** この紙はページの組み方。2026-12-27 に、書体を Roboto Mono＋Zen に、影を「既定で入れる」に変えた（あずま）。
> **部品は [Design Library](library/README.md) で探してから作る**（要素・部品・構成・型の実物と、写す HTML）。
> 対象：仕様書・見本・資料・報告・アプリの説明ページ。独自ブランドの本番サイト（Noe Shiftica など）は対象外。
> **報告も同じ見た目**：Editorial の既定で作り、配色は内容に合わせて選ぶ（あずま 2026-12-27。2026-12-13 の「報告はレイアウト固定・配色だけ変える」を置きかえた）。タブ・スワイプ・明暗の切り替えは、用途に要る範囲で残す。ai-brains の `tools/report` は、文字・段組みと、押せる物（タブ・選択肢・ボタン）のニューモーフィズムまで移した。本文は平らなまま（あずま 2026-12-29）。

> Grid の用語・視覚・細分割の参照は [Swiss Grid System / Atlas](../../design-systems/visual-design/swiss-design/foundations/README.md#grid-system--atlas)。図解の列数・寸法は媒体に応じて使い分ける。

## ① 固定する所（どの AI でも同じ）

- **土台をそのまま使う**：[`design-systems/visual-design/swiss-design/default/`](../../design-systems/visual-design/swiss-design/default/README.md) の CSS・JS（Article Editor から書き出した生成物）。値を写して書き直さない。
- **グリッド**は利用可能な版面幅に応じて列数を調整する。現行テンプレートの12列（スマホ4列）は初期値。Atlasの6列も図解例。外枠は `.wrap.g12`。段の使い方（組み方）は ② のレイアウトの型から選ぶ（記事の型なら「目次 3｜本文 6｜注 3」、本文は `.prose`）。
- **縦の単位は `--b`**（半行）。`swiss-default.js` が画面幅から計算する（PC で 14px、スマホで 12px など）。14px に固定して書かない。余白は `var(--b)`・`var(--B)` の倍数。
- **文字**：和文 Zen Kaku Gothic New ＋ 欧文 Roboto Mono（見出し・本文・数字とも）。段階は 13 / 16 / 20 / 30 / 見出し大。`font-size` は `var(--fz13)` などの変数、行送りは土台の計算。新しいサイズを足さない。
- **組み**：左揃え・右なりゆき。本文の中央揃え・両端揃えなし。強調はサイズ・太さ・位置で。グラデーション・飾りの枠なし。罫は `box-shadow: inset` の細線。
- **影は既定で入れる**：図・写真・紙面は `--sh-2`、表・コード・カードは `--sh-1`、1画面に1つの主役は `--sh-3`。文字・見出し・罫には付けない。土台の CSS が図・表・コードには自動で付ける。
- **ページが2つ以上あるとき**：[neu-swiss-pages](../../templates/neu-swiss-pages/README.md) から始める。段のタブ・目次・パンくず・関係の分かる動き（[階層の移動](hierarchy-transitions.md)）が最初から入っている。
- **ページの中に操作があるとき**：ボタンや切り替えは [Neu Kit](../../plugins/neu-kit/README.md) の部品を使う。
- **色の役割**：地 `--bg`・文字 `--ink`・補助 `--mute`・罫 `--hair`・面 `--soft`・主色 `--band`・リンク `--gr`（`--band` から自動）・アクセント `--or`。**アクセントは1画面に1点**（いちばん大事な1つ）。

## ② 変えてよい所

| つまみ | 範囲 |
|---|---|
| レイアウトの型 | [`templates/swiss-layouts/`](../../templates/swiss-layouts/README.md) の型（記事・大余白・モジュール・巨大文字・左右分割・索引カード）から内容で選ぶ。迷ったら前回と違う型（あずま：毎回同じだと飽きる）。`<meta name="swiss:layout" content="P0x 理由">` に残す |
| 配色 | スイスの6配色から、内容に合わせて毎回選ぶ（⑥） |
| 冒頭の図 | 内容から作る（データの図・構造の図・巨大な文字）。内容と関係ない図形は使わない。無くてもよい |
| 密度 | 行長 35em / 40em（`.art{--m:40}`） |
| 用途の型 | 計画／マップ・比較表など（`html-routes.json`）。レイアウトの型と組み合わせる |
| テーマ | ライト / ダーク。両方で読めること（土台は `light-dark()` で両方持つ） |

## ③ 情報の手順

1. **棚卸し**：伝えることを全部書き出す。読者・目的・成功条件を1行ずつ。
2. **1位は1つ**：最初に気づくべき1つを決め、題の直下か冒頭に置く（アクセントはここに使う）。
3. **内容の形を選ぶ**：比べる → 表、順番 → 番号つきの手順、構成 → 図、進み具合 → 計画／マップ、説明 → 見出しと段落。箇条書きだけで終わらせない。
4. **型に入れる**：② のレイアウトの型を選び、土台の変数（文字の段階・`--b`・色の役割）で組む。

## ④ Design Strategy の5原則（本文：[`design-strategy.md`](design-strategy.md)）

1. 前提を先に伝える（表は行からも列からも読める）。
2. 重要度を守る（大事な判断・警告を飾りより先に見つけられる）。
3. 同時に見える印を区別する（色だけに頼らない）。
4. 読める・押せる条件を守る（文字サイズ・明暗差・操作の大きさ）。
5. 判断材料を操作の位置に置く。

## ⑤ 使い方

- **CLI（Python が動く）**：読み物・設計書は `python3 scripts/article_html.py body.html --title "題" --subtitle "副題" --out page.html`。それ以外は土台のファイルを読み込む。
- **チャット**：`head-lite.html` を `<head>` に丸ごと貼る。表があれば `table-fit.html` と `figures.html`、図（`figure`）やコード（`pre`）だけなら `figures.html` を続けて貼る（`figures.html` が図・表・コードの幅を決める）。大きさは [README](../../design-systems/visual-design/swiss-design/default/README.md) の表。
- **本文の形**：

```html
<header class="hero"><div class="wrap g12"><hgroup><h1>題<span>.</span></h1><p>副題（結論を1文）</p></hgroup></div></header>
<main class="wrap g12 art">
  <aside class="rail"><nav class="toc"><h2>目次</h2><ol><li><a href="#a">…</a></li></ol></nav></aside>
  <article class="prose">
    <section id="a"><h2>見出し</h2><p>…</p>
      <div class="tbl" tabindex="0"><table><caption>…</caption><thead>…</thead><tbody>…</tbody></table></div>
      <aside class="note"><b>1</b> 注（PC は右の3段に浮く）</aside>
    </section>
  </article>
</main>
```

- 見本：[`templates/swiss-default/example-compare.html`](../../templates/swiss-default/example-compare.html)（このカードだけで作った比較表のページ）。
- 数字の列は `<td class="n">`（右揃え）。表の見出しは `<th scope="col">`・行の見出しは `<th scope="row">`。

## ⑥ 配色の選び方

1. 内容の持つ色を考え（製品・題材・季節・データの意味）、6配色（[`tokens.json`](../../design-systems/visual-design/swiss-design/default/tokens.json) の `color.palettes`）からいちばん合うものを選ぶ。どれも合わないときだけ、配色エンジン（[`plugins/color-kit/swiss`](../../plugins/color-kit/README.md)）で作る。
2. 主色（`--band`：題の帯・リンクのもと）を1つ、アクセント（`--or`：1点だけ）を1つ選ぶ。白地で主色の明暗差は 4.5:1 以上。
3. `:root` で上書きする：`<style>:root{--band:#2F4472;--or:#F15060}</style>`（`--gr` は自動）。
4. 選んだ色と理由を残す：`<meta name="swiss:palette" content="riso-federal 理由">`。

## ⑦ 確かめる

- スマホ 390px・PC 1280px、ライト・ダークで開き、はみ出しと JS のエラーが無いこと。
- 検証項目：[`VALIDATION.md`](../../skills/information-visual-design/chatgpt/information-visual-design/references/VALIDATION.md)。
- 機械の確認：`uv run --no-project --with playwright python scripts/swiss_check.py --target <HTML> --profile article --strict`。PASS 以外は「合格」と書かない（[swiss-check](swiss-check.md)）。
- 書いた AI と日時をページの末尾か冒頭に小さく残す。
