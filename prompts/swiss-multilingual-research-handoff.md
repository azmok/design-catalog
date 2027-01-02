# Prompt: Swiss Design 多言語リサーチ引き継ぎ実行ブリーフ（DC#027）

> このファイルは、`claude-chat` / `gpt` 等のコラボ参加AIが `azmok/design-catalog` のスイスデザイン原理原則アップデートを続行するための補助プロンプトである。コラボの正本スレッドは **`DC#027`**（`::collab DC#027`）。

---

## コラボコマンド（標準）

- チャットでの調査・設計コラボ: **`::collab DC#027`**（参加: `gemini`, `claude-chat`, `gpt`）
- 合意・承認後のCLI実装（現在は保留）: **`::run-cli DC#027`**（予定先: `claude-code`）

---

## 補足ブリーフ（必要に応じて併用）

```markdown
::collab DC#027

`azmok/design-catalog` の以下の初回調査成果もあわせて確認し、担当トラックの調査・差分検証を進めてください。
1. `research/visual-design/swiss-design/README.md`
2. `research/visual-design/swiss-design/HANDOFF.md`
3. `research/visual-design/swiss-design/gemini/principles-update-2027-01-02.md`
4. `research/visual-design/swiss-design/gemini/sources-multilingual-catalog.md`

### 厳守ルール
- 日本語ソースは除外し、スイス4公用語（DE / FR / IT / RM）の一次資料・公式マニュアル・博物館アーカイブ・大学研究（SGDTR等）・現役公共OSS（`swiss/designsystem`, SBB Lyne, `swisspost/design-system`）を最優先すること。
- 根拠レベル（`[Primary]` / `[Academic]` / `[Secondary]` / `[Hypothesis]`）を明示し、未確認事項は推測せず `UNVERIFIED` とすること。
- `spec/ai/swiss-default.md` 等の既存仕様は直接変更せず、成果物を `research/visual-design/swiss-design/<claude|chatgpt>/` に保存し、`DC#027` スレッドへ返信すること。
```
