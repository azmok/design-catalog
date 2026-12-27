# 人間用の仕様書

- 正本（いつも最新）：[デザインカタログ 仕様書 v0](https://claude.ai/artifact/E7nsLqNw5E4DgGVGxiN3F4)
- 部品の実物：`library/index.html`（Design Library。正本は `spec/ai/library/`。手で直さない）
- 全体像と進み具合：`overview.html`（`scripts/build_overview.py` で作る。手で直さない）
- このフォルダには、上のドキュメントを Export メニューから PDF で書き出したものを置く（例：`design-catalog-spec-v0.pdf`）

AI 用の仕様（`spec/ai/SPEC.md`・`schema/`）と内容が食い違った場合は、AI 用が正しい。

## アプリ・部品・ページの型

1つのフォルダに `index.html`（開いて使う）・`README.md`（説明）・`spec.json`（AI 用）。分け方の設計は `modular-apps.html`（AI 用は `spec/ai/modular-apps.md`）。

- `apps/article-editor/` — 記事エディター（スイスデザインのブログ記事の型＋文字組み・色・余白の編集と CSS 書き出し。単体で動く正本）
- `apps/color-studio/` — Color Studio（配色・ポスター・ノイズ。単体で動く）
- `apps/editorial-studio/` — Editorial Studio（上の2つの統合版。`python scripts/build_apps.py` で組み立てる）
- `plugins/` — 部品（`poster-kit`・`texture-kit`・`table-fit`）。アプリに埋め込まれて動く
- `templates/` — ページの型（`intelligent-report`・`type-grid-lab`）
