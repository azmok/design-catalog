# 人間用の仕様書

- 正本（いつも最新）：[デザインカタログ 仕様書 v0](https://claude.ai/artifact/E7nsLqNw5E4DgGVGxiN3F4)
- 全体像と進み具合：`overview.html`（`scripts/build_overview.py` で作る。手で直さない）
- このフォルダには、上のドキュメントを Export メニューから PDF で書き出したものを置く（例：`design-catalog-spec-v0.pdf`）

AI 用の仕様（`spec/ai/SPEC.md`・`schema/`）と内容が食い違った場合は、AI 用が正しい。

## ページの型と道具

`templates/` に、カタログの考え方で組んだページの型と編集の道具を置く。1つのフォルダに `index.html`（開いて使う）・`README.md`（説明）・`spec.json`（AI 用）。

- `templates/blog-article-editor/` — ブログ記事エディタ（スイスデザインのブログ記事の型＋文字組み・色・余白の編集と CSS 書き出し）
