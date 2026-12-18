# zoom-kit — 連続する入れ子ズーム

ピンチ・ホイール・タップだけで、全体からいちばん下の段まで連続して潜り、同じ道を戻る。その計算の部品（正本）と、触れる見本。

- 決まり（AI 用）：[`spec/ai/recursive-zoom.md`](../../spec/ai/recursive-zoom.md)
- 人間用の説明：[`spec/human/recursive-zoom.html`](../../spec/human/recursive-zoom.html)
- 部品の仕様（AI 用）：[`spec.json`](spec.json)
- 計算の正本：[`recursive-zoom.js`](recursive-zoom.js)（描き方に依存しない。ブラウザでも Node でも動く）
- 見本：[`index.html`](index.html)（架空データ・4段。Canvas 2D の点で描く）
- 試験：[`recursive-zoom.test.cjs`](recursive-zoom.test.cjs)（計算）・[`check.cjs`](check.cjs)（見本をブラウザで）

## 使い方

```html
<script src="recursive-zoom.js"></script>
<script>
  const tree = RecursiveZoom.layout({ id: 'root', children: [ { id: 'a', name: 'A', children: [/* … */] } ] })
  const z = RecursiveZoom.create(tree)          // 値を変えるときは第2引数（spec.json の options）
  let view = z.overview({ w: innerWidth, h: innerHeight })
  function draw() {
    for (const s of z.solve(view).values()) {
      if (s.opacity < 0.01 || !s.onScreen) continue
      // s.sx・s.sy・s.sr・s.opacity で、好きな描き方（点・SVG・WebGL）で描く
    }
    // パンくず：z.chain、段の値：z.level、中身の一覧：z.active.children
  }
  // ピンチ・ホイール：view = z.zoomAt(view, k, x, y)
  // タップ：const n = z.pick(x, y); const f = z.flight(view, n); t を 0→1 で view = f.at(t)
</script>
```

Node：`const RecursiveZoom = require('./recursive-zoom.js')`。

## 見本の操作

| 操作 | 何が起きる |
|---|---|
| ピンチ・トラックパッドのピンチ・ホイール | 指・カーソルの下を固定して寄る・引く。寄ると親が透けて子が育ち、画面いっぱいで段が上がる |
| 1本指のドラッグ・2本指の中点の移動・矢印キー | 動かす |
| タップ・クリック | そのノードへ、同じ道を自動で飛ぶ（途中で触ると止まる） |
| 下の一覧のボタン | いまの段の中身へ飛ぶ（ピンチができない人の代わり） |
| パンくず・Esc・Home | 上の段・全体へ戻る |
| ＋ − | 画面の中心で寄る・引く |
| 動き | 飛ぶアニメーションの入れ切り（初期値は端末の「動きの軽減」） |

## 確かめ方

```sh
node --test plugins/zoom-kit/recursive-zoom.test.cjs   # 計算の試験（16件）
node plugins/zoom-kit/check.cjs [画面写真の置き場所]      # 見本のブラウザ確認（Playwright・Chromium）
```

`check.cjs` は 390px・1280px × ライト・ダークで、全体 → ホイールで寄る → 一覧から入る → 画面のタップで入る → 途中まで引く → Esc → Home と動かし、段・パンくず・はみ出し・エラーを見る。スマホ幅ではタッチのピンチ（CDP の `Input.dispatchTouchEvent`）だけで、いちばん下の段まで入って全体まで戻れることを見る。問題があれば終了コード 1。（2026-12-19 クラやん：どちらも通過）

## 独立レビュー（Gやん・Codex、2026-12-19）

- 情報の抽象度、再帰階層、動きは独立に設計する。数学的自己相似性は任意。
- 一意の文字列 ID と有限の木を渡す。重複・循環・共有ノード・親からはみ出す幾何を拒否する。幾何は create 時に固定する。
- 最上位の最後の引きは全体中心へ連続的に戻す。現在の葉の拡大上限、透明な要素の選択禁止、重なる候補の判定を追加。
- 現行 taxonomy.json から実データを組み立て、130ノード・86葉すべての到達と復帰を確認（計算テスト）。
- ブラウザの追加検証は Chromium 実体のある環境で行う。iPad/Safari 実機・実測 FPS は未確認。
