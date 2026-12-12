# 配色の提案（5案）— 提案・未確定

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

決まったら `handoff/decisions.md` に1行足し、Color Studio のプリセット（sgcs-presets/v1）と Form Kit の配色に入れる。
