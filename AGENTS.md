# AGENTS.md

デザインカタログのリポジトリ。

1. 全プロジェクト共通のルールは ai-brains（`azmok/ai-brains`。クラウドでは `../ai-brains`）の `CLAUDE.md` から読む。読めないときは黙って進めず、あずまに伝える
2. このリポジトリの仕様は `spec/ai/SPEC.md` を読む
3. 共通の入口は `node scripts/ai-learning.mjs`（`sync`＝教訓と引き継ぎ・`report <報告.oui>`＝報告の HTML・`now`＝日本時間・`record`＝ミスの記録）。noe-shiftica と同じ中身

## 必ずやること

- データを変えたら `python scripts/validate.py` を実行し、エラー 0 で終える（要 `jsonschema`）
- タグの値と意味は `schema/catalog-entry.schema.json` を正本として読む。推測で値を作らない
- 仕様やデータの重要な変更は、AI 用（`spec/ai/`・`schema/`・`data/`）と人間用（`spec/human/`）の両方に反映する
- データ・`spec/ai/taxonomy.json`・`spec/ai/progress.json` を変えたら `python scripts/build_overview.py` で全体像（`spec/human/overview.html`）を作り直す

## 構成

- `spec/ai/SPEC.md` — AI 用の仕様（判断手順と規約）
- `spec/human/` — 人間用の仕様書
- `schema/` — JSON Schema
- `data/` — カタログの項目（柱ごとのフォルダ）
- `scripts/` — 検証スクリプト
- `prompts/` — チャットのクラやんが書いた、Claude Code 向けの作業の指示
