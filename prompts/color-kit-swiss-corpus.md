# CLI 向け：Color Kit（swiss）の参考を増やす

> **2026-12-13 17:30：`prompts/color-kit-swiss-recent.md` に置き換えた（2023年以降の受賞作・最新作で作り直す）。これは流さない。**

> 2026-12-13 チャットのクラやんが書いた。チャットの作業場所からは外のサイトにつながらないので、PC かクラウドの Claude Code で流す。

```
azmok/design-catalog の plugins/color-kit の swiss の参考を増やして、分布を作り直して。

読むもの：plugins/color-kit/README.md・swiss/style.json・_src/build.py、ai-brains の CLAUDE.md。

やること：
1. スイス・スタイル（International Typographic Style）のポスターの画像を 100〜200 枚集める。Museum für Gestaltung Zürich の eMuseum、スイス国立図書館のポスター、Müller-Brockmann・Hofmann・Ruder・Vivarelli・Matter など。今の時代のスイス風のポスターは別の印（kind: "contemporary"）を付けて分ける。
2. 画像はリポジトリに入れない（権利のため）。plugins/color-kit/swiss/_corpus-images/ に置き、.gitignore に入れる。出典の URL と作者・年は swiss/sources.json に書く（これはリポジトリに入れる）。
3. _src/build.py を広げる：style.json に "external": {"dir": "_corpus-images", "sources": "sources.json", "weight": 1} があれば、その画像も同じ手順（OKLab の k-means・役割分け）で corpus.json に入れる。画像が無い環境では、入れた数字（corpus.json）をそのまま使い、作り直さない。
4. 紙の黄ばみの補正を足す：紙と判定した色を、明るさはそのまま、鮮やかさを 0.02 以下に寄せる量だけ全体をずらす（白の補正）。直す前と後の数字を報告に書く。
5. python plugins/color-kit/_src/build.py → --check、見本帳（swiss/index.html）を 390px と 1280px で開いて JS のエラー 0 を確かめる。分布がどう変わったか（色相の離れ方・強い色の数・墨）を README の「今の分布から分かったこと」に書き直す。
6. PR を出して、「報告:」「引き継ぎ:」を書いてマージ。ai-brains の design-catalog の log に1件。
```
