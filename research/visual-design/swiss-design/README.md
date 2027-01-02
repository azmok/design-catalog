# Swiss Design Multilingual Research Hub (DE / FR / IT / RM)

> **目的**: 英語圏に偏ったステレオタイプ（「Helvetica + 厳格グリッド + 冷徹ミニマリズム」）と日本語二次情報を排し、スイスの4つの公用語——**ドイツ語 (Deutsch)**・**フランス語 (Français)**・**イタリア語 (Italiano)**・**ロマンシュ語 (Rumantsch)**——の一次資料・博物館アーカイブ・学術研究・現行公共デザインシステムから、スイスデザインおよびグリッドシステムの原理原則を再構築・アップデートするための共有リサーチ拠点。

---

## 1. ディレクトリ構成と役割

`research/visual-design/color/` および `research/information-design/` の慣習に合わせ、AIエージェント別の調査ログと統合版を分離して管理する。

```text
research/visual-design/swiss-design/
├── README.md                                   # 本ファイル（全体ハブ・進捗マップ）
├── HANDOFF.md                                  # 他AI向けメイン引き継ぎ書（未検証タスク・統合手順）
├── gemini/                                     # Gemini による初回多言語調査（2027-01-02）
│   ├── principles-update-2027-01-02.md         # 4言語統合・原理原則アップデート草案 (v1.0)
│   └── sources-multilingual-catalog.md         # 4言語一次資料・OSS・用語対照表・検索クエリ集
├── claude/                                     # (予定) Claude による深掘り・コードベース照合
├── chatgpt/                                    # (予定) ChatGPT 等による追加一次資料調査
└── integrated/                                 # (予定) 複数AIの査読・統合済み確定版（spec/ai反映元）
```

関連する他AI向け実行プロンプト:
- `prompts/swiss-multilingual-research-handoff.md`

---

## 2. 4言語リサーチ進捗マトリクス（2027-01-02 時点）

| 言語圏 | ステータス | 初回カバー領域（Gemini） | 次のAIへの主要バトン |
|---|---|---|---|
| **Deutsch (DE)**<br>ドイツ語圏（チューリッヒ／バーゼル／ベルン） | Phase 1 完了 | Zürcher vs Basler Schule、Müller-Brockmann、Ruder、Gerstner、Bosshard、Neue Grafik、Weingart、Norm、Museum für Gestaltung (eMuseum)、CD Bund、SBB Lyne | `CD-Bund-Manual_DE_2026.pdf` の実数値抽出、`swiss/designsystem` と `swisspost/design-system` のトークン/グリッド実コード解析、Bosshard の比例計算式詳細 |
| **Français (FR)**<br>フランス語圏（ロマンディ：ローザンヌ／ジュネーブ） | Phase 1 完了 | SGDTR (FNS/SNSF 大学横断研究)、TM-RSI (`Revue Suisse de l'Imprimerie`)、Adrian Frutiger (`Univers` 21書体番号体系)、Armin Hofmann 仏語版、ECAL / HEAD Genève、François Rappo / Optimo | `sgdtr.ch` の全9ケーススタディ要約、TM-RSI の論争テーマ抽出、ECAL/HEAD Genève の現代タイプ・グリッド論 |
| **Italiano (IT)**<br>イタリア語圏（ティチーノ州 × ミラノ軸） | Phase 1 完了 | Max Huber、Bruno Monguzzi、Lora Lamm、Massimo Vignelli (`Il Canone Vignelli` 3層論)、`m.a.x. museo` (Chiasso)、SUPSI (Mendrisio)、Studio Boggeri | ティチーノ州（CSIA / SUPSI / m.a.x. museo）の一次展示カタログ深掘り、Vignelli Canon のグリッド数値規定、Monguzzi の余白・写真比率論 |
| **Rumantsch (RM)**<br>ロマンシュ語圏（グラウビュンデン州・連邦4言語） | Phase 1 完了 | `Uffizi federal da cultura` (BAK)、`Premis svizzers da design`、Pro Helvetia (RM)、`Chasa Editura Rumantscha` (CER)、`Chanzlia federala` (CF)、4言語並列組版（Mehrsprachigkeit / Multilinguitad）とグリッドの必然性 | グラウビュンデン州の書籍・公共サイン実例調査、Rumantsch Grischun と5イディオムの語長・分綴（ハイフネーション）仕様、CD Bund 4言語レイアウト規定の一次確認 |

---

## 3. リサーチ＆更新の共通ルール

1. **日本語ソース除外・一次資料最優先**: 博物館・連邦機関・大学研究・原著・公式OSSリポジトリを最優先とする。二次解説を使う場合は信頼性の不確実性を明記する。
2. **推測禁止・仮説明示**: 一次資料で確認できなかった数値・因果関係・本文細部は推測で埋めず、`[Hypothesis]` または `UNVERIFIED` として記録する。
3. **既存仕様を直接破壊しない**: `spec/ai/swiss-default.md` や `design-systems/visual-design/swiss-design/` を直接書き換える前に、`research/visual-design/swiss-design/integrated/` で複数AIの照合・差分レビューを経てから反映する。
