# DC#027 統合決定書：スイスデザイン原理原則アップデート（あずま承認済み）

- **作成日**: 2027-01-02 JST（最終決定反映: 2027-01-02 13:26 JST / 奇数ラダー・非対称スパン具体仕様追補: 2027-01-02 13:51 JST）
- **統合担当**: Gemini（`gemini`）
- **統合元の3者台帳**:
  - Gemini（Phase 1 草案）: [`gemini/principles-update-2027-01-02.md`](../gemini/principles-update-2027-01-02.md) / [`gemini/sources-multilingual-catalog.md`](../gemini/sources-multilingual-catalog.md)（PR #203）
  - Gやん（`gpt` / Track A + C-IT/RM）: [`chatgpt/2027-01-02-gpt-public-grids-it-rm.md`](../chatgpt/2027-01-02-gpt-public-grids-it-rm.md)（PR #206, `20162bf`）
  - クラやん（`claude-chat` / Track B + C-DE/FR）: [`claude/2027-01-02-claude-gap-matrix-de-fr.md`](../claude/2027-01-02-claude-gap-matrix-de-fr.md)（PR #207, `f957ed4`）
- **別紙（歴史・一次資料・訂正・未検証台帳）**: [`multilingual-evidence-and-corrections.md`](multilingual-evidence-and-corrections.md)
- **奇数ラダー＆非対称スパン具体設計メモ（Lab 実装正本）**: [`adaptive-grid-odd-asymmetry-design-2027-01-02.md`](../../../../design-systems/visual-design/swiss-design/foundations/adaptive-grid-odd-asymmetry-design-2027-01-02.md)
- **ステータス**: **あずま承認済み・CLI 起動待ち（`::run-cli DC#027` / 予定先: `claude-code` / 未着手）** ＋ Lab 検証プレビュー拡張は Antigravity 担当として責務分離

---

## 1. あずまの最終決定（2027-01-02 13:26 JST ＋ 13:51 JST 具体仕様追補）

1. **仕様変更 5点すべて採用（GO）**: Add 1（原則8 多言語フィット検査）・Strengthen 2（原則2 モジュール面縦整数行、原則3 余白の役割名）・Stale-Fix 2（`tokens.json` `intent.TYPE`、`patterns.json` 影記述）。Relax は 0。
2. **用途別2系統グリッド＋奇数ラダー（`odd`）＆非対称スパンの正統定義（＋横ガター `fixed` 既定）**:
   - **汎用UI・カタログ・ギャラリー等の均等反復面**: 列数丸め既定を **`harmonic`** とし、意図せぬ素数（例: 1184px 以上での 7列固定）による 2分割・3分割不能の事故を防ぐ。
   - **エディトリアル・LP・ブランド表現系**: グローバルに流布した「退屈な均等対称スイス風」を排し、**奇数ラダー（`odd`: スマホ 3列 → タブレット 5列 → PC 7列 / 9列）による構造的アシンメトリー**、または **調和列の上での意図的な非対称スパン**（例: `4:8`・`5:7`・`1:2`）を例外ではなく**正統な主役プリセット**として定義する。
     - **代表エディトリアル・スパン**: 5列 `1:3:空1` / `空1:4`、7列 `2:4:空1` / `空1:4:2` / `2:5`、9列 `2:空1:5:空1` / `空1:5:空1:2`、スマホ3列（本文フル3列＋見出し・メタ `1:2`、キャプション `空1:2`）。
     - **代表 LP セクション構成**: 同一奇数グリッド上でセクションごとにスパンと空列位置を振る（例：9列 Hero `3:空1:5`・Statement `空2:6:空1`・Cases `4:2:3`・CTA `2:空2:5`／7列 Hero `2:5`・Statement `空2:5`・Cases `4:3`・CTA `空1:4:2`）。
     - **空列の鉄則＆1点 Breakout**: 余白は `padding` の微調整ではなく 1〜2列の空列（Active Void）で作り、両端同幅の対称空列（例：9列の `2:5:2`）や安易な 50:50 均等対称を避ける。図版や特大見出しのみ右端の Rest 空列へ 1列突き抜ける **1点 Breakout** を正統な緊張表現として許容する。
   - **横ガター既定**: **`fixed`**（縦ガターは本文行送り `L` の整数、横ガターは文字と図版から独立決定。なお奇数ラダーでスマホ3列→PC7/9列を1本の式から自動遷移させる場合は `fluid` ガター `clamp(12, 0.02V, 28)` の選択を許容する）。
3. **図の説明・表の行送り（現在 `21px`）は据え置き**: 密度のコントラスト維持を優先し、今回は変更しない（将来、実機目視比較後に再判断）。

---

## 2. 確定した仕様変更テーブル（CLI 実装スコープ）

| 区分 | 対象原則 | 対象ファイル（正本） | 反映するルール・修正内容 | 根拠の印 | 検証方法 |
|---|---|---|---|---|---|
| **Add** | 原則8<br>多言語・公共性 | `spec/ai/swiss-default.md`<br>`spec/ai/swiss-check.md` | 実際に使う言語（JA / EN / 必要時の DE・FR・IT・RM 等）の実文字列・長大無分割語・200%ズーム・サイドパネル併用時で、はみ出し・切れを検査する（4言語一律の必須化はしない）。文字縮小の前に折り返しまたはスパン拡張を許容。視覚整列とクリップ／タスク失敗を分離記録。 | `[Primary]` 連邦・SBB・Post 実コード比較<br>`[Measured]` Noto Sans 16px 4言語幅実測（156.63–258.83px、比 1.65×） | 境界幅（599/600, 767/768, 779/780, 1023/1024, 1439/1440px）で viewport と利用可能コンテナ幅を併記確認。 |
| **Strengthen** | 原則2<br>グリッド・行送り・奇数ラダー＆非対称2系統 | `spec/ai/swiss-default.md`<br>`design-systems/visual-design/swiss-design/foundations/adaptive-grid-algorithm-gemini-2027-01-02.md`<br>（Lab プレビュー詳細拡張は別設計メモ [`adaptive-grid-odd-asymmetry-design-2027-01-02.md`](../../../../design-systems/visual-design/swiss-design/foundations/adaptive-grid-odd-asymmetry-design-2027-01-02.md) により Antigravity で実施） | ① **モジュールを使う面だけ**、区画高さ `m` と行ガター `k` を本文行送り `L` の整数倍とし、版面総行数を `n×m + (n-1)×k` に揃える（端数は区画ではなく版面高さで調整。本文流し込み面には強制しない）。<br>② **用途別2系統の列数規定**: 汎用UI・カタログ系＝`harmonic` 既定／エディトリアル・LP・表現系＝**奇数ラダー（`odd`: 3/5/7/9列）＋非対称スパン（`2:4:空1`、`空1:4:2`、`2:空1:5:空1`、LP 4セクション構成、1点 Breakout）**または調和列上の意図的非対称スパンを正統主役とし、両端対称空列（`2:5:2` 等）や安易な 50:50 対称を避ける。<br>③ **横ガター既定は `fixed`**（縦ガターと同値を強制しない。奇数ラダー自動遷移時は `fluid` も選択可）。 | `[Primary]` Müller-Brockmann『Rastersysteme』pp. 57–58・p. 11<br>`[Primary]` Gerstner Capital 58・2<br>`[Primary]` Ruder 非対称構成（TM 4/2014）<br>`[Decision]` あずま 2027-01-02 | `plugins/atlas-grid/test.mjs` および適応グリッドの計算・表示確認（`harmonic` / `odd` 3→5→7→9 / 非対称スパン / `fixed`・`fluid` / 整数行整合）。 |
| **Strengthen** | 原則3<br>余白の能動性 | `spec/ai/swiss-default.md` | 既存の `--b` 倍数ルールは変えず、余白の役割に **「区切る（Separation）・目立たせる（Emphasis）・休ませる（Rest）」** の名前を明文化する。奇数グリッドでは 1〜2列の空列（Active Void）で役割を表現し（1列＝区切る/休ませる、2列＝目立たせる）、写真内部の白とページ余白マージンを区別する。 | `[Primary]` Emil Ruder（TM 4/2014 p. 7）<br>`[Primary]` Archivio Bruno Monguzzi | 仕様およびレイアウト型記述の整合レビュー。 |
| **Stale-Fix 1** | 原則5 関連<br>（陳腐化修正） | `design-systems/visual-design/swiss-design/default/tokens.json`（`intent.TYPE`） | 古い説明 `Noto Sans JP / Inter Tight` を、現行正本（Article Editor / `plugins/mixed-type/tokens.json`）の `Roboto Mono ＋ Zen Kaku Gothic New` へ揃える。 | `[Measured]` Track B 実ファイル照合 | `default/tokens.json` と `plugins/mixed-type/tokens.json` の一致確認、`python3 scripts/build_apps.py --check`。 |
| **Stale-Fix 2** | 既定見た目<br>（陳腐化修正） | `templates/swiss-layouts/patterns.json`（`fixed`） | 古い記述「影なし」を、現行 `swiss-default.md` の既定（影あり／`data-neu="soft"` 準拠）へ揃える。 | `[Measured]` Track B 実ファイル照合 | `patterns.json` と `swiss-default.md` の照合および既存テスト通過。 |

---

## 3. 現行仕様で「維持（Keep）」と確定した原則

| 原則 | 維持の理由と運用上の補足 |
|---|---|
| **原則1（解を生むプログラム）** | 型6つ（P01〜P06）・6配色・変更可否表・選択理由 `<meta>` で既に体現済み。パラメータ表を書く際は選択肢だけでなく **「どの条件でどれを選ぶか」** の決定条件を必ず添える。 |
| **原則4（明快なコントラスト）** | 現行のサイズ跳躍（13 / 16 / 20 / 30 / 見出し大・「新しいサイズを足さない」・アクセント1点）を維持。※Hofmann 原典本文は `UNVERIFIED`。 |
| **原則5（多次元パラメータ座標系）** | `mixed-type/tokens.json` の 19役割 × 3幅 × サイズ・行・太さ・字間マトリクスを維持。Stale-Fix 1 のみ実施。 |
| **原則6（意味・統語・語用）** | `spec/ai/design-strategy.md` の 5＋1 を維持。Vignelli の3語（Semantica / Sintattica / Pragmatica）は新しい層を増やさず参照別名として添えるのみ。 |
| **原則7（意図的逸脱）** | `spec/ai/swiss-check-exceptions.json` を維持し検査は緩めない。原理の定義は Weingart 一次展示文の **「何を残すかを先に決めた逸脱」** とし、表現の幅は例外追加ではなく「型」の追加で拡張する。 |

---

## 4. 今回のスコープ外（据え置き・変更禁止）

- **図の説明・表の行送り（`21px`）**: 据え置き（変更しない）。
- **図の上下端と文字枠の揃え（クラやん §4-D）**: 和文・欧文の文字枠実測前のため対象外。
- **`apps/article-editor/`・`apps/editorial-studio/`・`plugins/atlas-grid/`・`plugins/placement/`**: `DC#026` 領域のため今回は触らない。
- **`spec/ai/swiss-check-exceptions.json`**: 例外台帳の緩和・自動追加は行わない。
- **歴史的因果説の断定**: 4言語並列組版による左揃え起源説は `[Hypothesis]` のまま仕様根拠に使わない。
