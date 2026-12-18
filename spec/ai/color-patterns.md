# 配色の面積の型（あずまの好み）と Swiss Form Kit のバランス合わせ

クラやん（Claude Code）2026-12-18　[人間用](../human/color-patterns.html)

## 何のためか

配色を選んだとき、図のどの色がどれだけの面積を占めるとあずまの好みに合うかを、数字で決める。正本の数字は `plugins/form-kit/swiss/balance.js` の `PATTERNS`。参考のデータは `plugins/form-kit/swiss/research/color-patterns-data.json`。出し直しと照合は `python plugins/form-kit/swiss/research/color_patterns.py --check`。

## 参考と測り方

- 参考 237 枚：Pinterest（indexlove のデザイン6ボード）83、Google ドライブ（スイスデザインのフォルダ）31、Raindrop（`references/<id>/desktop.webp`）15、Color Kit の参考（`plugins/color-kit/swiss/corpus.json` の usage、選んだ配色は除く）108。画像はコミットしない。数字だけ。
- 1枚ずつ `plugins/color-kit/_src/build.py` の `analyze` で測る（長い辺 200px・OKLab k-means k=8・紙・墨・強い色の家族）。面積は紙・墨・主色・副色・その他。
- 型を出すのは平らな図版 162 枚だけ（その他 30% 以下・暗い地でない）。写真・グラデーションの多い参考は、平らな SVG の目標にならないので外した。4つの役割は合計 1 に直す（distribution.js の normalize と同じ）。

## 式

面積を大きい順に並べた k 番目（k=1..4）の割合は、等比の式に合う。162 枚の誤差の中央値は 2.3 ポイント、上位 10% は 8.6 ポイント以上。

```
share_k = (1 − r) · r^(k−1) / (1 − r^4)
```

型は「色の順位（order）」と「r」の2つで決まる。r が小さいほど1位の色が強く、r が 0.5 に近いほど4色が均される。

| id | 名前 | order（面積の大きい順） | r（四分位） | 目標 紙/墨/主/副 % | n |
|---|---|---|---|---|---|
| airy | 余白 Airy | paper > ink > primary > secondary | 0.05（0.02–0.12） | 95.0 / 4.8 / 0.2 / 0.0 | 48 |
| block | 色の面 Block | paper > primary > ink > secondary | 0.39（0.30–0.48） | 62.4 / 9.5 / 24.4 / 3.7 | 51 |
| tritone | 三色 Tri-tone | primary > paper > ink > secondary | 0.485（0.39–0.60） | 26.4 / 12.8 / 54.5 / 6.2 | 26 |
| field | 色の地 Color field | primary > paper > ink > secondary | 0.17（0.11–0.24） | 14.1 / 2.4 / 83.1 / 0.4 | 20 |
| ink | 墨の地 Ink field | ink > paper > primary > secondary | 0.35（0.18–0.54） | 23.1 / 66.0 / 8.1 / 2.8 | 17 |

- 許容 tol は役割ごとに、参考の四分位の幅の半分。ただし 5〜10 ポイント（5 は Color Kit の「複雑な作品」の許容と同じ）。
- 注意：参考は長い辺 200px で測るので、細い字の墨は少なめに出る。墨の目標は「面としての墨」に近い。

## Swiss Form Kit での測り方（balance.js）

1. 配色の7色を4つの役割にまとめる：紙＝paper＋hair、墨＝ink＋mute、主色＝primary、副色＝secondary＋accent。同じ HEX が2つの役割にあれば先の役割にまとめ、目標も足す（例：Basel Ochre は主色＝墨）。
2. SVG を長い辺 200px の絵にし、画素を一番近い色に分ける。OKLab の距離 0.055 未満なら配色の色。そうでなく、2色か3色を sRGB のまま混ぜて作れる色（ブラウザの境目のぼかしと同じ混ぜ方。作った色との OKLab の差 0.03 未満）で、上下左右に違う色がある画素は「境目のぼかし」として元の色に割る（3色は、細い線が2つの面の境に乗るところ）。上下左右が同じ色の混ざり（透明度で薄めた灰色などの面）と、どれでもない色は「配色の外」。なめらかなグラデーションは上下左右が少しずつ違うので境目に数えてしまう。グラデーションと `opacity` はテスト（`test.mjs`）がコードで止める。
3. 判定：配色の外が 1% 超、または墨と紙の明暗差 4.5 未満 → constrained（制約）。全部の役割が tol の中 → matched（一致）。2×tol の中 → approximate（近い）。それ以外 → off（ずれ）。

## バランス合わせ（optimize）

- 試すもの：色の割り当て `ARRANGEMENTS`（base・swap・ink-primary・ink-secondary・rotate・rotate-back・invert・invert-swap）× 形の大きさ `area`（0.8・1・1.2）× 型（自動なら5つ全部）。
- 使わないもの：墨と紙の明暗差が 4.5 未満の割り当て（`arrangeOk`）。元の主色が絵から消える割り当て（1% 未満。Color Kit の preservePrimary と同じ考え）。
- 選び方：`score = Σ(差/tol)² / 4 + (配色の外/1%)²` が一番小さいもの。元のままを得にする（割り当てを変えると +0.15、大きさ +0.05、図形の型 `FORM_PATTERN` 以外の型 +0.3）。幅 120px で比べ、表示は 200px で測り直す。
- `FORM_PATTERN`：12 配色・割り当てなしで測り、一番近い型の多数決。

## 結果（2026-12-18、34図形×12配色＝408枚、シード3）

| | 一致 | 近い | ずれ | 制約 |
|---|---|---|---|---|
| 合わせる前（図形の型） | 97 | 108 | 203 | 0 |
| 合わせた後（自動） | 158 | 137 | 113 | 0 |

- 配色の外の色（同じ測り方で、境目のぼかしを除く）：直す前（main の v1.2.0、おジェの34種）は 408 枚のうち 27 枚が 1% 超（最大 17.1%）。直した後は 0 枚（最大 0.07%）。
- ずれが残る図形（12配色の7割以上）：musica-viva-bars・lohse-vortex・split-inversion・kinetic-slits・quarter-op-grid・still-bleed-poster・beethoven-analysis-plate・duotone-inline-poster・tokyo-mag-editorial・studio-spec-sheet。多くは黒（墨）か2色を2〜4割の「面」として使う構図で、あずまの好みの5つの型のどれにも近くない（参考では墨は字か地のどちらか）。直すなら構図を変える。あずまが決める。

## 守ること

- 色は配色の7色だけで塗る。`opacity`・`mixHex`・固定の `#FFFFFF`/`#111111` を使わない。地の上の文字は `onT`。
- 型の数字を変えたら `color_patterns.py --check` と `node --test plugins/form-kit/swiss/test.mjs` を通す。
