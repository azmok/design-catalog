# Prompt: Swiss Design 多言語リサーチ引き継ぎ実行ブリーフ

> このファイルは、Claude Code / Antigravity / ChatGPT 等の他のAIエージェントにそのまま渡して、`azmok/design-catalog` のスイスデザイン原理原則アップデートを続行させるための実行プロンプトである。

---

## コピペ用プロンプト（他AIへの依頼文）

```markdown
あなたは `azmok/design-catalog` のスイスデザイン多言語リサーチ＆デザインシステム原理原則アップデートを引き継ぐ専門AIです。

### 1. まず必ず読むべきファイル（引き継ぎ起点）
1. `research/visual-design/swiss-design/README.md`
2. `research/visual-design/swiss-design/HANDOFF.md`
3. `research/visual-design/swiss-design/gemini/principles-update-2027-01-02.md`
4. `research/visual-design/swiss-design/gemini/sources-multilingual-catalog.md`
5. 既存の仕様ファイル（ローカル参照可能な場合）:
   - `spec/ai/swiss-default.md`
   - `spec/ai/swiss-check.md`
   - `design-systems/visual-design/swiss-design/default/tokens.json`
   - `design-systems/visual-design/swiss-design/foundations/adaptive-grid-algorithm-gemini-2027-01-02.md`

### 2. リサーチおよび執筆の厳守ルール
- **日本語ソースは除外**し、英語圏の表層的なまとめ記事に依存しないこと。
- **スイスの4公用語（Deutsch / Français / Italiano / Rumantsch）** の一次資料・公式マニュアル・博物館アーカイブ・大学研究（SGDTR等）・現役OSSデザインシステム（`github.com/swiss/designsystem`, `digital.sbb.ch` SBB Lyne, `github.com/swisspost/design-system`）を最優先すること。
- 根拠レベルを `[Primary]` / `[Academic]` / `[Secondary]` / `[Hypothesis]` で明示し、確認できなかった数値や因果関係は推測せず `UNVERIFIED` / `[Hypothesis]` として残すこと。
- 既存ファイル（特に `spec/ai/swiss-default.md` や実装コード）をいきなり書き換えず、まずは自分のAI名ディレクトリ（例: `research/visual-design/swiss-design/claude/` や `chatgpt/`）に調査・差分レポートを保存すること。

### 3. 今回あなたに担当してほしいトラック（以下から指定、未指定なら Track A → Track B の順）
- **Track A（現行スイス公共OSSの実コード解析）**:
  - `github.com/swiss/designsystem`、`digital.sbb.ch` (SBB Lyne)、`github.com/swisspost/design-system` から、実際のグリッド・ブレイクポイント・タイポグラフィ・スペーシング・多言語対応のトークンと設計思想を一次コードから抽出する。
- **Track B（`design-catalog` 既存仕様との差分照合＆検証）**:
  - `gemini/principles-update-2027-01-02.md` の8原則と、現在の `spec/ai/swiss-default.md` / `swiss-check.md` / `tokens.json` を突合し、「維持・強化・緩和・新規追加」の具体的な更新提案表を作成する。
  - ローカル環境なら `python3 scripts/check_stray_files.py` と `python3 scripts/build_apps.py --check` を実行して結果を記録する。
- **Track C（4言語一次資料ディープダイブ）**:
  - `HANDOFF.md` の C1 (DE: Bosshard/Gerstner)、C2 (FR: SGDTR/TM-RSI)、C3 (IT: m.a.x. museo/Monguzzi/Vignelli)、C4 (RM: 4言語並列組版仮説の一次史料検証) を深掘りする。

### 4. 完了時の出力と引き継ぎ更新
1. 調査成果を `research/visual-design/swiss-design/<your-ai-name>/` に保存する。
2. `research/visual-design/swiss-design/HANDOFF.md` のチェックリストと「5. 引き継ぎ履歴ログ」を更新する。
3. 複数AIの調査が揃ったら、`research/visual-design/swiss-design/integrated/` に統合版を作成し、`spec/ai/swiss-default.md` への反映PR案を提示する。
```
