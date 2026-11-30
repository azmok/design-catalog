# design-catalog（FORM / ARCHIVE.）

AI がこのリポジトリで働くときの入口。決まりの正本は ai-brains（`azmok/ai-brains`。クラウドでは `../ai-brains`）。

1. ai-brains の `CLAUDE.md` と、そこから読む共通ルール（`common/rules.md`・`common/workflow.md`・`common/reporting.md`・`common/ui-standards.md`）を読む。
2. ai-brains の `projects/design-catalog/`（`README.md`・`handoff/tasks.md`・`handoff/decisions.md`・`handoff/context.md`）を読む。
3. このリポジトリの `START_HERE.md` から仕様書を読む。

- フェーズは Phase 2.5 から Claude（Claude Code）が進める。作業場所は Claude Code のクラウド環境 `ai-brains`（`azmok/ai-brains` と `azmok/design-catalog` を入れる）。
- 不明なことは、設計・実装の前にあずまに聞く。推測で決めない。
- デプロイ先は、このプロジェクト専用の Firebase App Hosting だけ。ほかのプロジェクトのものには触らない。
- ai-brains が読めないときは、黙って進めずあずまに伝える。
