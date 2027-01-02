# Swiss Design Multilingual Research Hub (DE / FR / IT / RM)

> **目的**: 英語圏に偏ったステレオタイプ（「Helvetica + 厳格グリッド + 冷徹ミニマリズム」）と日本語二次情報を排し、スイスの4つの公用語——**ドイツ語 (Deutsch)**・**フランス語 (Français)**・**イタリア語 (Italiano)**・**ロマンシュ語 (Rumantsch)**——の一次資料・博物館アーカイブ・学術研究・現行公共デザインシステムから、スイスデザインおよびグリッドシステムの原理原則を再構築・アップデートするための共有リサーチ拠点（コラボスレッド: **`DC#027`**）。

---

## 1. ディレクトリ構成と役割

`research/visual-design/color/` および `research/information-design/` の慣習に合わせ、AIエージェント別の調査ログと統合版を分離して管理する。

```text
research/visual-design/swiss-design/
├── README.md                                        # 本ファイル（全体ハブ・進捗マップ）
├── HANDOFF.md                                       # 他AI向けメイン引き継ぎ書（完了状況・承認待ち・履歴）
├── gemini/                                          # Gemini による Phase 1 多言語調査（2027-01-02）
│   ├── principles-update-2027-01-02.md              # 初回草案 v1.0（訂正6点は integrated/ に反映済み）
│   └── sources-multilingual-catalog.md              # 4言語一次資料・OSS・用語対照表・検索クエリ集
├── chatgpt/                                         # Gやん (gpt) による Track A + C-IT/RM 調査（PR #206）
│   └── 2027-01-02-gpt-public-grids-it-rm.md         # 公共3系統実コード・CD Bund 9.0・IT/RM 検証・4言語幅実測
├── claude/                                          # クラやん (claude-chat) による Track B + C-DE/FR 調査（PR #207）
│   └── 2027-01-02-claude-gap-matrix-de-fr.md        # 現行仕様との差分表・草案訂正4点・DE/FR 原典・適応グリッド照合
└── integrated/                                      # 3者統合版（承認待ち・spec/ai 反映元）
    ├── principles-update-proposal.md                # 実務仕様の変更候補（Add 1・Strengthen 2・Stale-Fix 2・あずま判断3点）
    └── multilingual-evidence-and-corrections.md     # 4言語一次資料まとめ・草案訂正6点・仮説/未検証台帳（別紙）
```

関連プロンプト:
- `prompts/swiss-multilingual-research-handoff.md`

---

## 2. 4言語リサーチ進捗マトリクス（2027-01-02 統合完了時点）

| 言語圏 / トラック | ステータス | 実施担当・主な成果 | 残る未検証（UNVERIFIED / Hypothesis） |
|---|---|---|---|
| **Deutsch (DE)**<br>構成数理・現行仕様差分 | **統合済み** | Gemini（初回マップ）＋クラやん（PR #207：Müller-Brockmann pp.57–58 整数行条件、Gerstner Capital 58・2、Ruder TM 4/2014、Weingart 展示文、現行 `spec/ai/` 差分表・陳腐化2点発見） | Bosshard 数式全文、Gerstner / Hofmann / Ruder 原本、図の上下端と和文文字枠の実測 |
| **Français (FR)**<br>学術研究・普及経路 | **統合済み** | Gemini（SGDTR / Univers / TM-RSI）＋クラやん（PR #207：Ernst Keller 訂正、SGDH 3 Klein & Bischler 確認、TM 1961-1 Univers 特集確認） | SGDTR 全9事例、SGDH 4巻本残部、ECAL / HEAD 現行カリキュラム |
| **Italiano (IT)**<br>ティチーノ × ミラノ軸 | **統合済み** | Gemini（m.a.x. museo / SUPSI / Huber / Monguzzi / Vignelli）＋Gやん（PR #206：m.a.x. museo / AIAP 1948 Monza / Archivio Monguzzi / Vignelli Canon RIT PDF 精査） | Huber 下敷きグリッド再構成、Monguzzi 固定比率有無、Vignelli 伊語版文言 |
| **Rumantsch (RM)**<br>連邦4言語・公共3系統 | **統合済み** | Gemini（BAK / Pro Helvetia / CER）＋Gやん（PR #206：連邦・SBB Lyne 2.1.3・Swiss Post 実コード抽出、CD Bund 9.0 p.18 Web Noto Sans 確認、SBB 1980年訂正、4言語幅実測 1.65×） | 1950年代の4言語→左揃え因果説（`[Hypothesis]` のまま保留）、WCAG / 実機ブラウザ検証 |

---

## 3. リサーチ＆更新の共通ルール

1. **日本語ソース除外・一次資料最優先**: 博物館・連邦機関・大学研究・原著・公式OSSリポジトリを最優先とする。二次解説を使う場合は信頼性の不確実性を明記する。
2. **推測禁止・仮説明示**: 一次資料で確認できなかった数値・因果関係・本文細部は推測で埋めず、`[Hypothesis]` または `UNVERIFIED` として記録する。
3. **既存仕様を直接破壊しない**: `spec/ai/swiss-default.md` や `design-systems/visual-design/swiss-design/` の変更は、`integrated/principles-update-proposal.md` に対するあずまの承認と明示的な CLI 起動（`::run-cli DC#027`）を待ってから実施する。
