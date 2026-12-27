# Mixed Type — あずまのデフォルトの文字設定（v2.1.0）

作成：クラやん（claude-code）2026-12-26・ai-brains #007（あずま 2026-12-26 承認）

「俺のデフォルト」「いつものタイポグラフィ」の正本。文字だけを決める。余白・段組み・記事の幅は含まない。

| プリセット | 欧文 | 和文 | 記事エディターでの名前 |
|---|---|---|---|
| `azuma-default`（既定） | Roboto Mono | Zen Kaku Gothic New | Zen（`roboto-zen`） |

2026-12-27（ai-brains #008）に、前の既定 JetBrains Mono＋Zen と「Atlas」をこの1つにまとめた。`jetbrains-zen` で保存した記事は、開くと `roboto-zen` になる（`legacyFaces`）。同じ日に、書体プリセットを Zen と Noto の2つに統一したので（あずま）、`journal` と前の `zen`（欧文 Noto Sans JP）で保存した記事も `roboto-zen` で開く。題（900）の欧文は、Roboto Mono に 800 以上が無いので 700。

## 値を使う

[`tokens.json`](tokens.json) を読む。

- `roles`：役割ごとの大きさ・行の高さ・太さ・字間。スマホ・タブレット・PC の3段。記事エディターの実際の表示から測った値
- `latin`・`japanese`：書体、太さの割り当て、控えの書体、Zen の大きさの補正
- 版：値を変えたら `version` と `updated` を上げる

`roles` の `spacing` は、本来の字間。Zen の漢字は 3.6〜5% 大きくしてあるので、画面ではそこから `compensationEm` を引く。

## 部品として使う

`mixed-type.js` は `window.MixedType` を出す。通信はしない。

- `family(id)`：`font-family` の値。欧文 → 仮名・約物（`AE Zen Text`）→ 漢字（`AE Zen`）→ 控え
- `latinCSS(id)`：埋め込みの欧文の `@font-face`
- `PROPERTY`・`LS`・`comp(太さ)`：字間の式 `--ae-ls − --ae-c × 1em` に使う

欧文のフォントは、補正で引かれる分だけ送り幅を足してある。だから英数字は、等幅の欧文だけで組んだときと同じ幅で並ぶ。合字（`->` など）は入れていない。
仮名・約物は [`plugins/zen-text`](../zen-text/README.md)、漢字は Google Fonts の Zen を使う。

## 作り直す

```bash
uv run plugins/mixed-type/build.py     # tokens.json と mixed-type.core.js から mixed-type.js を作る
python scripts/build_apps.py           # アプリに埋める
python scripts/test_mixed_type.py      # 確認。BROWSER=webkit で WebKit、LIVE_FONTS=1 で本物の Google Fonts
```

`mixed-type.js` は生成物なので手で直さない。

## ライセンス

Roboto Mono・Zen Kaku Gothic New は、どちらも SIL Open Font License 1.1。送り幅を変えたので別名（`AE Latin …`）を付けた。著作権の表示はフォントの中に残してある。全文：https://openfontlicense.org
