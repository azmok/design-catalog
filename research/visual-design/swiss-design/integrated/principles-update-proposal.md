# DC#027 統合提案：スイスデザイン原理原則の更新候補（承認待ち）

- **作成日**: 2027-01-02 JST
- **統合担当**: Gemini（`gemini`）
- **統合元の3者台帳**:
  - Gemini（Phase 1 草案）: [`gemini/principles-update-2027-01-02.md`](../gemini/principles-update-2027-01-02.md) / [`gemini/sources-multilingual-catalog.md`](../gemini/sources-multilingual-catalog.md)（PR #203）
  - Gやん（`gpt` / Track A + C-IT/RM）: [`chatgpt/2027-01-02-gpt-public-grids-it-rm.md`](../chatgpt/2027-01-02-gpt-public-grids-it-rm.md)（PR #206, `20162bf`）
  - クラやん（`claude-chat` / Track B + C-DE/FR）: [`claude/2027-01-02-claude-gap-matrix-de-fr.md`](../claude/2027-01-02-claude-gap-matrix-de-fr.md)（PR #207, `f957ed4`）
- **別紙（歴史・一次資料・訂正・未検証台帳）**: [`multilingual-evidence-and-corrections.md`](multilingual-evidence-and-corrections.md)
- **ステータス**: **研究統合済み・あずま承認待ち**（`spec/ai/swiss-default.md`・`swiss-check.md`・トークン・アプリ・CLI 実装は未変更）

---

## 1. 3者合意の結論

1. **全面書き直しは不要、Relax は 0**: 現行の `design-catalog` 仕様はすでに英語圏ステレオタイプ（Helvetica 固定・全面格子・無彩色＋赤のみ）を脱しており、8原則のうち **5原則（1・4・5・6・7）は維持（Keep）** で整合する。例外台帳（`swiss-check-exceptions.json`）が存在するため、検査を緩める必要もない。
2. **設計入力と適用層の分離**: 現代スイス公共3系統（連邦・SBB Lyne・Swiss Post）の実装がそれぞれ異なるグリッド戦略を採る事実と、連邦マーク規定（CD Bund §§1.9–1.10）のスコープ確認に基づき、**「使える幅・コンテンツ収まり・整列」を独立した設計入力**とし、国家アイデンティティ・サービス提供範囲・記事レイアウトを混同しない。
3. **仕様変更候補は 5点に絞る**: **Add 1（原則8）・Strengthen 2（原則2・3）・既存ファイルの陳腐化修正 2**。歴史的背景や4言語一次資料の精査・Phase 1 草案への訂正 6点は別紙（[`multilingual-evidence-and-corrections.md`](multilingual-evidence-and-corrections.md)）に分離した。

---

## 2. 仕様変更候補テーブル（1行1候補）

| 区分 | 対象原則 | 現行仕様の場所 | 変更案（入れる文・ルール） | 根拠の印 | 確かめ方 |
|---|---|---|---|---|---|
| **Add** | 原則8<br>多言語・公共性 | `spec/ai/swiss-default.md`<br>`spec/ai/swiss-check.md` | 実際に使う言語（JA / EN / 必要時の DE・FR・IT・RM 等）の実文字列・長大無分割語・200%ズーム・サイドパネル併用時で、はみ出し・切れを検査する。4言語一律の必須化はしない。文字縮小の前に折り返しまたはスパン拡張を許容する。 | `[Primary]` 連邦・SBB・Post 実コード比較<br>`[Measured]` Noto Sans 16px 4言語幅実測（156.63–258.83px、比 1.65×） | 境界幅（599/600, 767/768, 779/780, 1023/1024, 1439/1440px）で viewport と利用可能コンテナ幅を併記し、クリップ・タスク失敗を視覚整列と別に記録。 |
| **Strengthen** | 原則2<br>グリッドと行送り | `spec/ai/swiss-default.md`<br>`design-systems/visual-design/swiss-design/foundations/adaptive-grid-algorithm-gemini-2027-01-02.md` | 区画（モジュール）を使う面に限り、区画高さ `m` と行ガター `k` を本文行送り `L` の整数倍とし、版面総行数を `n×m + (n-1)×k` に揃える（端数は区画ではなく版面高さで調整。本文流し込み面には強制しない）。横ガターは文字と図版で決め、縦ガターと同値を強制しない。 | `[Primary]` Müller-Brockmann『Rastersysteme』pp. 57–58（57行→4×13＋3＝55行）・p. 11<br>`[Measured]` `atlas-grid.js` の `rowLSync` | モジュール面において `rowLines`・`gapLines`・版面総行数の整数整合をユニットテスト（`plugins/atlas-grid/test.mjs` 等）で確認。 |
| **Strengthen** | 原則3<br>余白の能動性 | `spec/ai/swiss-default.md` | 既存の `--b` 倍数ルールは変えず、余白の役割に **「区切る（Separation）・目立たせる（Emphasis）・休ませる（Rest）」** の名前を明文化する。写真内部の白とページ余白マージンを区別する。 | `[Primary]` Emil Ruder（TM 4/2014 p. 7）<br>`[Primary]` Archivio Bruno Monguzzi | 仕様およびレイアウト型（P01〜P06 等）の記述に余白の役割が明記されているかレビュー確認。 |
| **Stale-Fix 1** | 原則5 関連<br>（陳腐化修正） | `design-systems/visual-design/swiss-design/default/tokens.json`（`intent.TYPE`） | 古い説明 `Noto Sans JP / Inter Tight` を、現行正本（Article Editor / `mixed-type/tokens.json`）の `Roboto Mono ＋ Zen Kaku Gothic New` へ揃える。 | `[Measured]` Track B 実ファイル照合（クラやん） | `default/tokens.json` と `plugins/mixed-type/tokens.json` の一致確認、`python3 scripts/build_apps.py --check`。 |
| **Stale-Fix 2** | 既定見た目<br>（陳腐化修正） | `templates/swiss-layouts/patterns.json`（`fixed`） | 古い記述「影なし」を、現行 `swiss-default.md` の既定（影あり／`data-neu="soft"` 準拠）へ揃える。 | `[Measured]` Track B 実ファイル照合（クラやん） | `patterns.json` と `swiss-default.md` の照合および既存テスト通過。 |

---

## 3. 現行仕様で「維持（Keep）」と確定した原則

| 原則 | 維持の理由と運用上の補足 |
|---|---|
| **原則1（解を生むプログラム）** | 型6つ（P01〜P06）・6配色・変更可否表・選択理由 `<meta>` で既に体現済み。今後パラメータ表（Gerstner 的整理）を書く際は選択肢を並べるだけでなく **「どの条件でどれを選ぶか」** の決定条件を必ず添える。 |
| **原則4（明快なコントラスト）** | 現行のサイズ跳躍（13 / 16 / 20 / 30 / 見出し大・「新しいサイズを足さない」・アクセント1点）を維持。※Hofmann 原典本文は未読のため根拠欄は `UNVERIFIED` のまま残す。 |
| **原則5（多次元パラメータ座標系）** | `mixed-type/tokens.json` の 19役割 × 3幅 × サイズ・行・太さ・字間マトリクスを維持。Stale-Fix 1 のみ実施。 |
| **原則6（意味・統語・語用）** | `spec/ai/design-strategy.md` の 5＋1 が既に読者と成功条件を先行させている。Vignelli の3語（Semantica / Sintattica / Pragmatica）は新しい層を増やさず 5＋1 の参照別名として添えるのみ（言語スイッチャー等の点検観点として活用可）。 |
| **原則7（意図的逸脱）** | `spec/ai/swiss-check-exceptions.json`（場所・規則・理由・決定文・承認者が必須、AI 単独追加不可）を維持し検査は緩めない。原理の定義は Weingart 一次展示文の **「何を残すかを先に決めた逸脱」** に改め、表現の幅は例外追加ではなく「型」の追加で拡張する。 |

---

## 4. あずまが決めること（承認・選択待ち）

以下の3点についてあずまの判断を仰ぐ。承認があるまで `spec/ai/`・トークン・アプリ・CLI 実装（`::run-cli DC#027`、予定先 `claude-code`）は着手しない。

1. **上記 §2 の 5点（Add 1・Strengthen 2・Stale-Fix 2）を仕様・正本へ反映するか**
   - 承認された場合、対象範囲を固定した CLI 実装指示書（`::run-cli DC#027`）を確定して `claude-code` へ渡す。
2. **幅ベース適応グリッド（`adaptive-grid-algorithm`）の既定設定を変えるか**
   - **列数の丸め方**: 現行試作の初期値（`cwMin=135`, `gap=24`, `any`）は 1184px 以上で **7列**（2分割も3分割もできない素数）になる `[Measured]`。既定を **`harmonic`**（同幅で6列）にし、`any` は非対称狙いの選択肢として残す提案（クラやん §4-B）。
   - **横ガター方式**: 縦は行整数・横は文字と図版で決める原典区分に合わせ、既定を **`fixed`** とする提案（クラやん §4-C）。
3. **図の説明・表の行送り（現在 `21px`）を変更するか**
   - 本文の行送り（幅ごとに `24 / 28 / 30px`）と次に揃うのは **7行 / 3行 / 7行** 後（計算値）。周期を短くするなら本文の半分または同値にする案があるが、表の密度が変わるため実機・目視で判断する。
   - （補足・将来検討）図の上下端を文字の上端／下端に揃える Müller-Brockmann 型オプション（クラやん §4-D）は、和文・欧文の枠差を実測してから別途判断する。
