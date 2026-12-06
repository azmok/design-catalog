# Validation — Swiss Web Editorial / Blog v1.0.0

2026-12-06 / ChatGPT（Gやん）

## 実施した検証

原版と異なる文章・SVG・表・コード・引用・見出しを含む index.html を作成。GitHubのステージ済みblobとローカルの実行ファイルの Git SHA-1 が一致することを確認した。外部ネットワークと file URL に制限のある Chromium 環境のため、同一HTMLの外部CSS/JS参照を同一バイト内容のインラインCSS/JSに置き換えて描画。Google Fontsの通信を止めてフォールバック書体を利用。

- style.css: `9ae5950d7d250da7b1a32c99d49640e87b13e250`
- layout.js: `fa0ae8da5529c7cab13bbc18bcf1a66a87e77330`
- index.html: `414754646f3a2fefdfa71e11b1c1713f7ab09c5e`

実行: `python tests/verify.py`（playwright + Chromium）

結果: **PASS: 18 viewport/theme combinations + no-JS**

| 幅 CSS px | 本文幅 px | 図の幅 px | H1 px | 列数 | light/dark |
|---:|---:|---:|---:|---:|---|
| 320 | 280 | 280 | 40 | 4 | PASS / PASS |
| 390 | 350 | 350 | 40 | 4 | PASS / PASS |
| 700 | 560 | 560 | 46.2 | 4 | PASS / PASS |
| 768 | 560 | 560 | 50.688 | 12 | PASS / PASS |
| 900 | 560 | 560 | 59.4 | 12 | PASS / PASS |
| 1024 | 560 | 670 | 67.584 | 12 | PASS / PASS |
| 1100 | 560 | 699 | 72.6 | 12 | PASS / PASS |
| 1180 | 560 | 714 | 77.88 | 12 | PASS / PASS |
| 1440 | 560 | 892 | 84 | 12 | PASS / PASS |

全18ケースで本文16/28、H2 30/42、H3 20/28、H4/H5 16/28、H6 13/28、リード20/28、キャプション13/21の computed style が一致。本文35em上限、主要要素の左右境界、列数・目次sticky・注floatの切り替え、H1の単一性、ライト/ダークの背景色、スクリプトエラー0を確認。見出し上端の14pxスナップ最大誤差0px。JS無効時に本文・3章見出しを確認。

1440、768、390px × light/dark の全ページスクリーンショット6枚を生成。1440px light/darkのヘッダー・本文、390px lightのヘッダー・本文、1440px lightの図・表・引用領域を目視確認。スマホでは表紙SVGが原版の仕様どおり高さ220pxの領域にクロップされる。フォールバック書体では一部改行位置が原版と異なり得る。

抽出対象の8つのCSSブロックおよびメディアレイアウトスクリプトは、並行更新後の main（`43fa3642edcdd343427fb8dad961977425228226`）とも同一であることを比較確認した。

## 未確認・対象外

- Google Fontsの実通信、iPad/Safari/Textastic実機、GitHub Pagesの公開状態、外部CSS/JSのHTTP読込（インライン化により同一内容の描画を検証）。
- 全109種類のHTML要素それぞれの見た目・状態、実際の原版との全ピクセル比較、200%拡大・支援技術・WCAG全項目。テスト対象は再現用記事に登場する要素と主要寸法。
- 個人端末のlocalStorageでのみ保存された調整値、選択中のSGCS配色・テクスチャ・フォント。エディター機能、配色生成、ページめくりは出版向けprofileに含めない。

CSSの抽出と独立した新規記事の再現に合格。ブラウザの違いを含む完全なピクセル一致を保証するものではない。
