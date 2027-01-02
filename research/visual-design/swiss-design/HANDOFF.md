# AI Handoff: Swiss Design 多言語リサーチ＆原理原則アップデート

- **作成日**: 2027-01-02
- **作成担当**: Gemini（顧問統括・初回多言語リサーチ担当）
- **対象リポジトリ**: `azmok/design-catalog`（メイン）
- **関連成果物**:
  - `research/visual-design/swiss-design/README.md`
  - `research/visual-design/swiss-design/gemini/principles-update-2027-01-02.md`
  - `research/visual-design/swiss-design/gemini/sources-multilingual-catalog.md`
  - `prompts/swiss-multilingual-research-handoff.md`

---

## 1. この引き継ぎの目的（Why）

あずまの方針により、英語圏の簡略化された「スイスデザイン像」と日本語二次情報を脱し、**スイスの4公用語（ドイツ語・フランス語・イタリア語・ロマンシュ語）**の一次資料からスイスデザイン・グリッドシステム・デザインシステムの原理原則をアップデートする。

本タスクは単一AIで完結させず、**複数のAI（Claude / Antigravity / ChatGPT 等）がバトンを受け取り、言語別・一次資料別・OSSコード別に深掘り・相互検証した上で、`spec/ai/swiss-default.md` および `design-systems/visual-design/swiss-design/` へ統合する**ことを前提に設計している。

---

## 2. Phase 1（Gemini）で完了したこと

1. **4言語の一次情報マップ作成**（`gemini/sources-multilingual-catalog.md`）
   - 独・仏・伊・ロマンシュ語の主要一次資料、博物館アーカイブ（Museum für Gestaltung Zürich / eMuseum、`m.a.x. museo` Chiasso）、スイス国立科学財団（FNS/SNSF）支援の大型大学横断研究 **SGDTR (`sgdtr.ch`)**、および現役の公共オープンソース・デザインシステム3つ（`swiss/designsystem`、`SBB Lyne`、`swisspost/design-system`）を特定・整理。
   - 4言語＋英日の専門用語対照表、および他AIが即実行できる言語別検索クエリ集を作成。
2. **原理原則アップデート草案 v1.0 の執筆**（`gemini/principles-update-2027-01-02.md`）
   - 英語圏の単一ステレオタイプを解体し、4極構造（チューリッヒ派 / バーゼル派 / ティチーノ＝ミラノ軸 / ロマンシュ・連邦多言語軸）に基づく **8つのアップデート原理原則** を定義。
   - 根拠レベル（`[Primary]` / `[Academic]` / `[Secondary]` / `[Hypothesis]`）を分離し、未検証項目を明示。
3. **リポジトリ既存構造との整合配置**
   - `research/visual-design/swiss-design/` と `prompts/swiss-multilingual-research-handoff.md` を新設（既存ファイル・既存デモ・`spec/ai/swiss-default.md` は未変更）。

---

## 3. 次に引き継ぐAIへの優先タスク・バックログ

後続のAIは、以下のタスクから1つ以上を選んで担当し、自分のディレクトリ（例: `research/visual-design/swiss-design/claude/` または `chatgpt/`）に調査レポートを保存し、本ファイル末尾のログを追記すること。

### Track A: 現行スイス公共OSSデザインシステムの「実コード・トークン」解析（最優先・実務直結）
> 理論だけでなく、現代スイスの公共機関が CSS / Design Tokens / Grid をどう実装しているかを一次コードから抽出する。

- [ ] **A1. スイス連邦政府 `github.com/swiss/designsystem` の解析**
  - `css/` や `app/` 配下のブレイクポイント、グリッド定義、タイポグラフィスケール、スペーシングトークン、多言語（DE/FR/IT/RM）対応の実装パターンを抽出。
  - `bk.admin.ch` の `CD-Bund-Manual_DE_2026.pdf`（連邦官房マニュアル）で規定されている Frutiger 書体・トラッキング・4言語並列表記ルールを一次確認。
- [ ] **A2. スイス連邦鉄道 `SBB Lyne` (`digital.sbb.ch`) の解析**
  - `digital.sbb.ch` の Design Tokens（タイポグラフィスケール `12px–64px`、letter-spacing `0em` / `0.03em`、line-height 最大 `1.75`、グリッド・スペーシング・アクセシビリティ基準）と、SBB の歴史的グリッド/サインシステム（Josef Müller-Brockmann の1970年代 SBB マニュアル）との連続性・変化を比較。
- [ ] **A3. スイス郵便 `github.com/swisspost/design-system` の解析**
  - `packages/` 配下のトークン・グリッド・SCSS/CSS Custom Properties 設計、多言語＆WCAGアクセシビリティ実装を抽出。

### Track B: 既存リポジトリ `design-catalog` とのギャップ分析（Claude Code / Antigravity 推奨）
> ローカル環境で全ファイルを読めるAIが最も強い領域。

- [ ] **B1. `spec/ai/swiss-default.md` および `spec/ai/swiss-check.md` との差分照合**
  - `gemini/principles-update-2027-01-02.md` の8原則と、現在の `spec/ai/swiss-default.md` / `design-systems/visual-design/swiss-design/default/tokens.json` / `foundations/adaptive-grid-algorithm-gemini-2027-01-02.md` を突合。
  - 「すでに実装されている原則」「英語圏ステレオタイプに偏っているルール」「新規追加・緩和すべきルール（例: バーゼル派の余白リズム、Weingart 的な意図的逸脱の許容枠、多言語長文耐性）」を一覧化。
- [ ] **B2. `scripts/check_stray_files.py` 等の整合性検証**
  - 本リサーチ追加後に `python3 scripts/check_stray_files.py` および `python3 scripts/build_apps.py --check` を実行し、リポジトリ規約違反がないか確認（Gemini は GitHub MCP 経由のためローカルスクリプト未実行）。

### Track C: 言語別の一次資料ディープダイブ（Webリサーチ特化AI推奨）
- [ ] **C1. [DE] Hans Rudolf Bosshard『Der typografische Raster』＆ Karl Gerstner『Programme entwerfen』の定量モデル抽出**
  - Bosshard のベースライングリッド（`Grundlinienraster`）とモジュール高さ・ガターの厳密な数式関係を確認し、`foundations/adaptive-grid-algorithm-gemini-2027-01-02.md` の数式と照合。
  - Gerstner の「形態学的ボックス（`Morphologischer Kasten`）」を現代の Design Token / Component Variant Matrix に翻訳。
- [ ] **C2. [FR] SGDTR (`sgdtr.ch`) 9つのケーススタディ＆ TM-RSI 深掘り**
  - `Principles of Education` / `Networks of Practice` / `Strategies of Dissemination` の3サブプロジェクトの主要発見をフランス語・ドイツ語ページから抽出し、「教育・実践・メディアがどうスイススタイルを構築したか」を整理。
  - `Typographische Monatsblätter / Revue Suisse de l'Imprimerie` (TM-RSI) におけるチューリッヒ vs バーゼルの論争、および Wolfgang Weingart の転換点を一次文献ベースで補強。
- [ ] **C3. [IT] ティチーノ州（`m.a.x. museo` / SUPSI / CSIA）× ミラノ軸の原理抽出**
  - Max Huber の動的グリッド（回転・透視・螺旋）、Bruno Monguzzi の写真×余白×タイポグラフィ対話、Massimo Vignelli『Il Canone Vignelli』の3層（Semantica / Sintattica / Pragmatica）とグリッド設計規範をイタリア語一次資料から具体化。
- [ ] **C4. [RM] ロマンシュ語圏の出版・多言語組版の実証調査**
  - `Chasa Editura Rumantscha` (CER)、`Lia Rumantscha`、`RTR`、`Pro Helvetia (RM)`、`Uffizi federal da cultura` の実制作物・ガイドラインを調査。
  - **仮説検証**: 「4言語並列組版（DE/FR/IT/RM の語長差）がスイスの左揃え・モジュールグリッド発達を加速させた」という仮説について、一次史料（連邦印刷物、SBB時刻表、EXPO 64、スイスパスポート等）の裏付けを収集・反証チェックする。

### Track D: 統合と仕様アップデート（複数AI完了後）
- [ ] **D1. `research/visual-design/swiss-design/integrated/` に統合版ドキュメント（AI向け `.md` ＋ 人間向け `.html`）を作成**
- [ ] **D2. あずまのレビューを経て `spec/ai/swiss-default.md` および `design-systems/visual-design/swiss-design/` を正式アップデート**

---

## 4. 未確認・制約事項（Phase 1 時点）

- **GitHub MCP 環境制約**: Gemini（Web/MCP環境）ではローカルの `python3 scripts/check_stray_files.py` や `scripts/build_apps.py --check`、および `spec/ai/swiss-default.md` 本文全文のテキスト読み出しが未実施（ディレクトリ構造・PR履歴・公開OSSリポジトリ構造は確認済み）。Track B のAIが最優先で突合すること。
- **PDF本文の未精読**: `CD-Bund-Manual_DE_2026.pdf` や各大学学術PDF（OAPEN / FreiDok / UQAM）は検索スニペットおよび書誌レベルの確認にとどまるため、本文の一次数値は Track A/C で直接精読すること。

---

## 5. 引き継ぎ履歴ログ

| 日付 | AI | ブランチ / PR | 実施内容 | 次の推奨アクション |
|---|---|---|---|---|
| 2027-01-02 | Gemini | `gemini/swiss-multilingual-research-2027-01-02` | 4言語（DE/FR/IT/RM）初回リサーチ、原理原則アップデート草案 v1.0、一次資料カタログ、引き継ぎ基盤・プロンプトを作成 | Track A（`swiss/designsystem` / `SBB Lyne` / `swisspost` の実コード解析）または Track B（`spec/ai/swiss-default.md` との差分照合） |
