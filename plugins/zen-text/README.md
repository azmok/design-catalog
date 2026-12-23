# Zen Text — Zen の仮名を Noto の字間で並べる小さなフォント

作成：クラやん（claude）2026-12-24

記事エディターの書体プリセット「Zen」で、Noto Sans JP で組んだときと1字ずつ同じ位置に字が来るようにする部品。

- 中身：仮名・約物の形は Zen Kaku Gothic New、欧文の形は Noto Sans JP。送り幅・`palt`・`kern` は Noto Sans JP。漢字は入れない（漢字は Google Fonts の Zen を使う）
- 太さ：400・500・700・900。フォント名は `AE Zen Text`
- なぜ要るか：Zen Kaku には `palt` が無く、CSS では字の種類ごとに字間を変えられない
- 使っている所：`apps/article-editor`（`faceZen()`）と、それを組み込む `apps/editorial-studio`

## 作り直す

```bash
uv run plugins/zen-text/build.py            # zen-text.js を作る（Google Fonts から元の TTF を取る）
python scripts/build_apps.py                # アプリに埋める
node --test plugins/zen-text/zen-text.test.cjs
```

`build.py` の `SIZE` は、記事エディターの `ZEN_SIZE` と同じ値にする（テストが比べる）。`zen-text.js` は生成物なので手で直さない。

## ライセンス

元の2書体はどちらも SIL Open Font License 1.1。改変したので元の書体名は使わず、別名を付けている。著作権の表示はフォントの中に残してある。

- Zen Kaku Gothic New：Copyright 2022 The Zen Project Authors（https://github.com/googlefonts/zen-kakugothic）
- Noto Sans JP：(c) 2014-2021 Adobe（http://www.adobe.com/）, with Reserved Font Name 'Source'
- ライセンス全文：https://openfontlicense.org
