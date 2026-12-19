# 配色の提案（5案）— 提案・未確定

> **2026-12-20 更新**：/blog・/dev の配色は **indigo-yellow-duo**（[`indigo-yellow-duo.sgcs-presets.json`](indigo-yellow-duo.sgcs-presets.json)。Color Studio の「JSON読込」で開ける）に決まった。下の Riso Federal の決定は置き換え。くわしくは `../../handoff/decisions.md`。

クラやん・2026-12-12。あずまの依頼「スイスデザイン・Color Studio・Article Editor と、お気に入りのデザインと配色を元に、配色パレットをいくつか提案して」。旧パレット（#37308E / #F7D700 の案を含む）は使わない（あずま 2026-12-12 18:26）。

| 案 | 雰囲気 | 紙 / 墨 / 主色 / 副色 |
|---|---|---|
| 01 Zürich Vermilion（おすすめ） | 朱と生成り、正統なスイス | #F3F0EA / #151515 / #D9381F / #1E2A44 |
| 02 Editorial Continuum | 今の Editorial Studio を継ぐ | #FFFFFF / #111111 / #075056 / #FF5B04 |
| 03 Théâtre Duo | 黒なしの2色刷り | #F4F1EA / #2B2E83 / #F0573F / #2E3192 |
| 04 Ultramarine Glass | ガラスと光 | #F6F7FB / #10131F / #2B37FF / #B6A4FF |
| 05 Signal Concrete | 灰とオレンジ、立体 | #ECEAE6 / #1B1B1B / #FF7417 / #FFFFFF |

- 見本：[`index.html`](index.html)（LP の見本・6色・コントラスト・面積の割合・Hero の波の色・参照画像。ライト／ダーク）
- AI 用（正本）：[`palettes.json`](palettes.json)。Color Studio のスロット（paper・ink・primary・secondary・tertiary・fourth）と Form Kit のトークンにそのまま入る
- 作り直し：`python projects/noe-shiftica-redesign/specs/palettes/_src/build.py`（`--check` でずれとコントラストを確かめる。本文 4.5・大きな字 3.0 を下回る案があると止まる）

## Théâtre Duo のバリエーション（6案）— 提案・未確定

2026-12-12 18:58 あずまが 03 Théâtre Duo を選んだ。その型（黒を使わない・色の付いた墨・反対側の強い1色）のまま、リソグラフのインク色と Pinterest のスイス風2色刷りから6案。

| 案 | 雰囲気 | 紙 / 墨 / 主色 |
|---|---|---|
| 00 Théâtre Duo（元の案） | 青紫×赤橙 | #F4F1EA / #2B2E83 / #F0573F |
| 01 Riso Federal（おすすめ） | 青墨×赤、落ち着き | #F4F1EA / #2F4472 / #F15060 |
| 02 Teal Fluoro | ティール×蛍光ピンク | #F3F1EC / #004F54 / #FF48B0 |
| 03 Nocturne | 反転：深い青の地にオレンジ（ダークが本命） | #13227A / #F6F1E7 / #FF7A3D |
| 04 Emerald Coral | エメラルド×コーラル、2分割 | #F4F0E8 / #0B4D3C / #FF6F5E |
| 05 Bordeaux Cornflower | ボルドー×水色 | #F5F0EA / #5A1F3D / #62A8E5 |
| 06 Mono Bleu | 青1色の濃淡 | #F4F2EE / #24288A / #5A5FD6 |

**決定（2026-12-12 23:05）：サイトの配色は 01 Riso Federal。** 01・02・04・05・06 はプリセットとして保存：Form Kit の配色（`riso-federal` など）と、Color Studio に読み込む [`noe-duo.sgcs-presets.json`](noe-duo.sgcs-presets.json)（Color Studio の「JSON読込」で選ぶ。配色モデルは neutral）。

- 見本：[`duo.html`](duo.html)・AI 用（正本）：[`duo-variations.json`](duo-variations.json)（調べた出どころは `research`）。`_src/build.py` が2ページとも作る

決まったら `handoff/decisions.md` に1行足し、Color Studio のプリセット（sgcs-presets/v1）と Form Kit の配色に入れる。
