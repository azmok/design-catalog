# CLI 向け：Color Kit（swiss）を最近の作品で作り直し、見本の組を作る

> 2026-12-13 17:30 チャットのクラやんが書いた。チャットの作業場所からは外のサイトにつながらないので、PC かクラウドの Claude Code で流す。
> 前の `prompts/color-kit-swiss-corpus.md`（昔のポスター中心）はこれに置き換える。あずま：「昔の配色はあまり使いたくない。アワードや最新のスイス・スタイルの配色と色の使われ方を参考にしたい」。期間は 2023 年以降。

```
azmok/design-catalog の plugins/color-kit/swiss を、2023年以降の受賞作・最新のスイス・スタイルで作り直して、その配色を使った「図形と文字の組」の見本を作って。

読むもの：ai-brains の CLAUDE.md（共通の決まり）、design-catalog の AGENTS.md、plugins/color-kit/README.md・swiss/style.json・_src/build.py・_src/template.html、plugins/poster-kit/README.md、plugins/form-kit/README.md、design-systems/visual-design/favorite-forms/README.md（あずまの好きな形 F01–F10）。

## A. 参考を集める（2023年以降だけ）
1. 集める先（一次の出典を優先。作品ページの URL・作者・年・賞を必ず控える）：
   - Swiss Design Awards（swissdesignawards.ch の 2023・2024・2025・2026 の Graphic Design）
   - 100 Beste Plakate（100-beste-plakate.de の 23・24・25。スイスの作品を中心に、ドイツ・オーストリアもスイス・スタイルのものは入れる）
   - Weltformat Graphic Design Festival（Luzern）、European Design Awards、Tokyo TDC・Type Directors Club の受賞作
   - Web：Awwwards の Site of the Day・Honorable Mention・Typography Honors（2023年以降）で、方眼・グロテスク・非対称・抑えた色のもの
   - あずまの Raindrop.io のブックマーク（Raindrop の道具が使えるなら）
2. 「スイス・スタイルか」を各作品で判定して残す：方眼が見える／グロテスク体／左揃え・非対称／色が3色以内。理由を一言 sources.json に書く。合わないものは入れない。目標 80〜150 点（ポスター・紙もの 6 割、Web 4 割）。
3. 画像はリポジトリに入れない（権利のため）。plugins/color-kit/swiss/_corpus-images/ に置き、.gitignore に入れる。Web は Playwright で 1440×900 の最初の画面を撮る。ポスターは作品ページの画像を使う（写真の照明で紙が黄ばむものは補正、下の B-3）。
4. 出典は swiss/sources.json（リポジトリに入れる）：{id, url, title, author, year, award, kind: "poster"|"print"|"web", swiss: 理由}。

## B. 数え方を広げる（_src/build.py）
1. style.json に "external": {"dir": "_corpus-images", "sources": "sources.json"} を足し、その画像も今と同じ手順（OKLab の k-means・役割分け）で corpus.json に入れる。画像が無い環境では、入っている数字（corpus.json）をそのまま使う（--check が通ること）。
2. 新しさの重み：2026=1.0、2025=0.9、2024=0.8、2023=0.7。いまの F01–F10 と chosen（あずまが選んだ配色）は重みを残す（あずまの好み）。2022年以前のものは入れない。
3. 紙の黄ばみの補正：紙と判定した色の鮮やかさが 0.02 を超えるとき、明るさはそのまま、全体を同じ量だけずらして紙を 0.02 以下にする。直す前と後の数字を README に書く。
4. 「色の使われ方」も数える（新しく usage として model.json に入れる）：
   - 面積の割合（紙・墨・主色・副色が画面の何 % か）
   - 主色が「文字」に使われるか「面・図形」に使われるか（文字の色の判定は、色の領域が細い線の集まりかどうかで分ける。分けられないときは "unknown" にして推測しない）
   - 墨が色付きか、黒か
   - 背景が紙か、色の面か（色の面を背景にする作品の割合）
5. 生成（core/engine.js）に面積の割合を渡す：generate の結果に area: {paper, ink, primary, secondary}（その配色で使うと「らしい」面積の目安）を足す。式は corpus の分布から。

## C. 見本の組を作る（図形と文字の組）
1. 目的：エンジンが作った配色を、特殊な図形ではなく、ふつうに使う形で見て、配色のバランスを判断する。A で集めた作品の「色の使われ方」（B-4）に合わせて組む。写しは作らず、構図の型だけ借りる。
2. 8〜12 組。各組は「図形＋文字組み」1枚（600×840 と 1440×900 の2つの大きさ）。例：大きな題＋色の面、方眼の上の段組＋細い罫、写真なしの見出しだけ、記事のヒーロー、Web の最初の画面（ナビ・題・ボタン）、データの表と数字。
3. 部品は今あるものを使う：Form Kit（plugins/form-kit/form-kit.js）・Poster Kit（plugins/poster-kit/poster.js）・Swiss Default の文字の型（design-systems/visual-design/swiss-design/default/head-lite.html）。足りない形だけ新しく作る。
4. 置き場所：plugins/color-kit/swiss/sets/（sets.js＝描く関数、sets.json＝AI 用の説明：組の名前・参考にした作品の id・使う役割と面積）。plugins/ のほかのキットと apps/ は直さない（読むだけ）。
5. 見本帳（_src/template.html）の「プレビュー」に「見本の組」のタブを足し、いちばん左に置く。枠（タブ・配色の選び方）はチャットのクラやんが作ったものを使う：ポスター 10種・図形 18種・記事の文字組み・画面の部品。役割の決まり：本文の文字は墨。大きい字と印は主色（紙との比が 3 以上のときだけ）。帯・リンクは副色。
6. 文字は見本（仮）とわかる文言にする。実在の会社名・人名・ロゴは入れない。

## D. 確かめる・残す
1. python plugins/color-kit/_src/build.py → --check、python scripts/validate.py（エラー 0）、python scripts/build_apps.py --check。
2. 見本帳を 390px と 1280px で開いて、5つのタブすべてで JS のエラー 0・横にはみ出さない・図が描けていることを画面写真で確かめる。
3. README（plugins/color-kit/README.md）の「今の分布から分かったこと」を書き直す：昔の参考だけのときと比べて、色相の離れ方・強い色の数・墨・面積がどう変わったか。数字で。
4. design-catalog の README の「あずま用サンプル（見本）」の Swiss Palette Engine の行を更新（Claude で開くリンクは、公開し直したら差し替え）。
5. PR を出して、本文に「報告:」「引き継ぎ:」を書いてマージ。ai-brains の projects/design-catalog/handoff/log に1件（時刻は node scripts/ai-learning.mjs now で取る。推測で書かない）。

あずまに聞くこと（作業の前に、質問形式で）：A-1 の集める先で足したいところ・外したいところがあるか。
```
