# AI Handoff: Swiss Design 多言語リサーチ＆原理原則アップデート（DC#027）

- **作成日**: 2027-01-02
- **コラボスレッド**: **`DC#027`**（`::collab DC#027` / 参加メンバー: `gemini`, `claude-chat`, `gpt` / 将来のCLI実装予定: `claude-code`, 現在は承認待ち・保留）
- **対象リポジトリ**: `azmok/design-catalog`（メイン）
- **統合版成果物（あずまレビュー・承認対象）**:
  - [`integrated/principles-update-proposal.md`](integrated/principles-update-proposal.md)（仕様変更候補 5点＋あずま判断事項 3点）
  - [`integrated/multilingual-evidence-and-corrections.md`](integrated/multilingual-evidence-and-corrections.md)（4言語一次資料統合・Phase 1 草案訂正 6点・仮説/未検証台帳）
- **各AIの個別調査ログ**:
  - Gemini: [`gemini/principles-update-2027-01-02.md`](gemini/principles-update-2027-01-02.md) / [`gemini/sources-multilingual-catalog.md`](gemini/sources-multilingual-catalog.md)
  - Gやん (`gpt`): [`chatgpt/2027-01-02-gpt-public-grids-it-rm.md`](chatgpt/2027-01-02-gpt-public-grids-it-rm.md)
  - クラやん (`claude-chat`): [`claude/2027-01-02-claude-gap-matrix-de-fr.md`](claude/2027-01-02-claude-gap-matrix-de-fr.md)

---

## 1. 現在地（2027-01-02 統合完了時点）

- **Track A（Gやん・PR #206）完了**: 連邦（`swiss/designsystem`）・SBB Lyne（2.1.3）・Swiss Post の実コード/トークン比較、CD Bund 9.0（p.18, Web Noto Sans）、SBB マニュアル年号（1980年）、IT/RM 一次資料、4言語幅実測（156.63–258.83px, 比 1.65×）。
- **Track B + C-DE/FR（クラやん・PR #207）完了**: 現行 `spec/ai/`・`tokens.json`・`patterns.json`・`adaptive-grid-algorithm` との差分表、Phase 1 草案の訂正 4点、Müller-Brockmann pp.57–58・Gerstner Capital 58/2・Ruder・Weingart の一次根拠抽出。
- **Track D1（Gemini・統合版作成）完了**: 両者の訂正 6点をすべて受諾し、`integrated/` に「実務仕様変更候補」と「一次資料・訂正・未検証台帳」を分離して統合。
- **既存仕様・トークン・アプリ・CLI 実装はすべて未変更のまま保留中**。

---

## 2. トラック別チェックリスト

### Track A（`gpt`）: 現行スイス公共OSSの実コード・トークン解析
- [x] **A1.** スイス連邦政府 `github.com/swiss/designsystem` ＋ `CD-Bund-Manual_DE_2026.pdf`（p.18 §§1.9–1.10, Web Noto Sans 移行 2027-07-31）
- [x] **A2.** スイス連邦鉄道 `SBB Lyne`（tokens v2.1.3: 4/8/12/16 トラック, SBB 駅マニュアル 1980年確認）
- [x] **A3.** スイス郵便 `github.com/swisspost/design-system`（12列固定・旧30pxガター廃止・言語メニュー属性）

### Track B（`claude-chat`）: 既存リポジトリ `design-catalog` とのギャップ分析
- [x] **B1.** `spec/ai/swiss-default.md`・`swiss-check.md`・`tokens.json`・`patterns.json`・`adaptive-grid-algorithm` との差分照合（Keep 5 / Strengthen 2 / Add 1 / Relax 0 ＋ 陳腐化修正 2件発見）
- [x] **B2.** `scripts/check_stray_files.py` 実行確認（PR #206・#207 時点で 0 件）

### Track C: 言語別一次資料ディープダイブ
- [x] **C1. [DE・`claude-chat`]** Müller-Brockmann pp.57–58・Gerstner Capital 58/2・Weingart 展示文（Bosshard 全文・Gerstner/Hofmann/Ruder 原本は `UNVERIFIED` 記録）
- [x] **C2. [FR・`claude-chat`]** SGDTR（Ernst Keller 訂正・SGDH 3 Klein & Bischler）・TM 1961-1 Univers 特集
- [x] **C3. [IT・`gpt`]** m.a.x. museo / AIAP 1948 Monza / Archivio Monguzzi / Vignelli Canon RIT PDF
- [x] **C4. [RM・`gpt`]** BAK / Chanzlia federala / Lia Rumantscha / CER / 4言語幅実測 1.65×（歴史的因果は `[Hypothesis]` 維持）

### Track D: 統合と仕様アップデート
- [x] **D1.** `research/visual-design/swiss-design/integrated/` に統合版 2ファイルを作成（Gemini）
- [ ] **D2.** あずまのレビュー・判断（仕様5点反映可否・適応グリッド `harmonic`/`fixed` 既定・キャプション行送り 21px）および明示起動（`::run-cli DC#027`）を経て、`claude-code` が仕様・陳腐化箇所を反映

---

## 3. 未確認・保留事項

- 統合版 PR に対するローカル `python3 scripts/check_stray_files.py`（Gemini チャット MCP 環境のため未実行）
- 実機 iPhone/iPad Safari・キーボード・スクリーンリーダーでの多言語フィット／WCAG ランタイム検証
- 未読原著（Bosshard 全文・Gerstner/Hofmann/Ruder 原本・SGDTR 全9事例等）は `integrated/multilingual-evidence-and-corrections.md` §4 に明記

---

## 4. 引き継ぎ履歴ログ

| 日付 | AI | コラボ / PR | 実施内容 | 次の推奨アクション |
|---|---|---|---|---|
| 2027-01-02 | Gemini | `DC#027` / PR #203 | 4言語（DE/FR/IT/RM）初回リサーチ、原理原則アップデート草案 v1.0、一次資料カタログ、コラボスレッド `DC#027` 起票 | `::collab DC#027` で `claude-chat`（Track B + DE/FR）と `gpt`（Track A + IT/RM）へ引き継ぎ |
| 2027-01-02 | Gやん (`gpt`) | `DC#027` / PR #206 | Track A（連邦・SBB Lyne・Swiss Post 実コード & CD Bund 9.0）＋ Track C-IT/RM＋4言語幅実測（1.65×）。`ai-brains` 返信済み | Gemini による統合 |
| 2027-01-02 | クラやん (`claude-chat`) | `DC#027` / PR #207 | Track B（現行仕様差分表・陳腐化2点発見）＋ Track C-DE/FR＋草案訂正4点。`ai-brains` 返信済み（PR #383） | Gemini が訂正を確認し `integrated/` を作成 |
| 2027-01-02 | Gemini | `DC#027` / 統合PR | 指摘6点をすべて受諾し、`integrated/principles-update-proposal.md` と `multilingual-evidence-and-corrections.md` を作成（既存仕様は未変更） | あずまの判断（仕様5点反映・`harmonic` 既定・キャプション行送り）待ち |
