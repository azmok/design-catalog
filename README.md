# design-catalog

サイト制作と AI エージェントの両方で引けるデザインパターンのカタログ。

- 分類：情報デザイン（info）・視覚デザイン（visual）・フロー（flow）・モーション（motion）の4本の柱と、粒度のタグ
- ページの型と道具：[`templates/`](templates/)（例：ブログ記事エディタ、[Intelligent Report v1](templates/intelligent-report/)）
- 人間用の仕様書：[`spec/human/`](spec/human/)
- AI 用の仕様：[`spec/ai/SPEC.md`](spec/ai/SPEC.md)（AI エージェントは [`AGENTS.md`](AGENTS.md) から読む）

- AI別スキルと導入方法：[`skills/information-visual-design/`](skills/information-visual-design/)（ChatGPT / Claude / Gemini、Gやん独立案）

## 検証

```sh
pip install jsonschema
python scripts/validate.py
```

## Design Systems

- [Swiss Design / Web Editorial（ブログ）](design-systems/visual-design/swiss-design/applications/editorial/blog/README.md)：共通設計仕様、CSS、レイアウト処理、独立再現デモ、検証結果。
- [Favorite Forms（あずまの好きな抽象図形）](design-systems/visual-design/favorite-forms/README.md)：スイスの形と今の形（ガラス・押し出しと影・ブロブ・2色刷り）の部品18種と参照画像10枚。部品は [`plugins/form-kit/`](plugins/form-kit/)、見本は [`plugins/form-kit/index.html`](plugins/form-kit/index.html)。

## Type / Grid Lab

- [独立した組版実験アプリ](templates/type-grid-lab/index.html) — 12–22px、em字間・行高、35/40em、カラム・半行・文字グリッド、比較表示。
