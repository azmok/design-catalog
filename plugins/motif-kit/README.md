# Motif Kit — 造形（モチーフ）を差し替える部品（v0.1.0）

作成：クラやん（claude-chat）2026-12-26。原画：Gやん「09-Journal-A-G」の7枚（非公開の Drive。索引は ai-brains `projects/noe-shiftica/handoff/gpt-journal-art-direction-20261225.md`）。採用案は未決定で、これは比べるための試作。

骨格（巨大な題・年月の軸・傾いた3枚の板）は共通で、板に載る造形だけを差し替える。画像は使わず、全部その場で描く。だから配色・記事番号・動きを変えられる。

| 記号 | 造形 | 動きの位置（0〜1）で変わるもの |
|---|---|---|
| A | 動く文字 | 番号の飛び出しと残像の長さ |
| B | 製図 | 分解図の層の開き（寸法の数字も変わる） |
| C | 静かな建築 | 展示室に差す光の向き |
| D | 錯視 | ふくらみの位置と強さ |
| E | デジタルの素材 | 膜の伸び |
| F | 計算の造形 | 立体の回転（形は記事番号から計算） |
| G | 印刷の実験 | 網点の版のずれ |

```js
const m = MotifKit.mount(el, { motif: 'A', tokens, type, articles, index: 1, onSelect(i) {} });
m.set({ t: 0.5 });      // 動きだけ：描き直しが軽い
m.set({ tokens });      // 配色・書体・記事・造形を変える
m.destroy();
```

- **色と書体は持たない**。`tokens`（paper・surface・ink・form・accent・accentText・dark）と `type` を受け取る。形は [`spec.json`](spec.json)
- 記事が何件でも、`index` の1件が手前、前後の2件が上下に並ぶ（端は一周する）
- 自動では動かない。再生は使う側のアプリが受け持つ
- 新しい造形の足し方：`MOTIFS` に1件（四隅 `QUADS`・板の厚み `EDGE`・描く関数 `art(c, w, h, o, t)`）を足す
- 試験：`node --test plugins/motif-kit/motif-kit.test.cjs`
