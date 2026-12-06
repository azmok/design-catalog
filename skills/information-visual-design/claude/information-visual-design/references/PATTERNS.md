# 実装レシピ・パターン

## 1. 設計仕様の最小フォーマット

```yaml
purpose: 読者が何を理解・判断・実行するか
audience: 前提知識・端末・利用場面
medium: web | article | print | slides | infographic | app
must_preserve: [必須の事実, 数値, 単位, 条件, 機能]
information_hierarchy:
  L1: 一番重要なメッセージ
  L2: 主要な理由・セクション
  L3: 詳細・根拠
  L4: 補足
relationships: [関係の種類と対応]
visual_direction: swiss-editorial
visual_tension: 45
layout: {columns_desktop: 12, columns_tablet: 8, columns_mobile: 4}
colors: {families: 2, theme: light, strategy: swiss, primary_locked: true}
verification: [content, hierarchy, accessibility, render, interactions]
```
これは入力を整理する内部用の例。ユーザーに毎回入力を要求しない。

## 2. 情報の理解モデル

- Don Normanの行動の7段階：Goal → Plan → Specify → Perform → Perceive → Interpret → Compare → Goal。行動と知覚の間に実世界の状態変化がある。実行側と評価側の両方を設計する。
- Conceptual modelとmental modelは同じではない。システムイメージ（外観・言葉・構造・動作）を介して理解が形成される。取っ手は引く手掛かり（signifier）、実際に引けることはaffordance。見た目だけの偽ボタンを作らない。
- Normanの感情的処理：Visceral（第一印象）、Behavioral（使い心地）、Reflective（意味・価値観）は相互作用し、時系列の固定段階ではない。
- AppleのPACE：Purpose（最重要メッセージ）、Anticipation（次の疑問）、Context（利用状況）、Empathy（事情）。初回は案内、比較中は差・基準、障害時は原因・影響・解決。Voiceは一貫した人格、Toneは状況に応じる表現。
- 製品ページの観察モデル：Attention → Value → Explanation → Evidence → Decision。Appleの公式5段階理論ではない。比較・価格・条件を隠さない。
- 5つの最終質問：Meaning / Relationship / Priority / Context / Action。

## 3. 視覚の方向性と操作変数（独自の初期仮説）

| 戦略 | グリッドと空間 | 文字・色・主役 | テンション初期値 |
|---|---|---|---|
| Swiss | 強い整列、明確な余白、非対称可 | 1〜2色＋ニュートラル、太さとサイズによる階層 | 40 |
| Editorial | 段組、大小のモジュール、余白のリズム | ディスプレイ見出し、写真・図・文章の対話 | 55 |
| Nordic | 静かな整列、広い余白 | 穏やかなトーン、限定アクセント | 20 |
| Avant-garde | グリッドを理解した上で意図的に逸脱 | 大きなスケール差、色面、抽象形状 | 80 |
| Neo-Brutalism | 明確な構造、強い境界 | 高いコントラスト、明快な形、限定された強色 | 75 |

ブランド、閲覧距離、読者、機能によって再設定。戦略名は歴史的定義を厳密に数値化したものではない。テンションは美的な客観尺度ではない。機能の優先度は常に独立させる。

## 4. 配色システムの生成・状態仕様

入力：familyCount 0–3、backgroundMode、theme、strategy、tension 0–100、seed colors、locks、manual overrides。テーマと戦略を同一変数にしない。

1. 既存のブランド/入力色を正規化し、OKLCHまたは他の知覚的空間で扱う。Primaryはデフォルトでlock=true。secondary/tertiaryはfalse。
2. strategyとtensionから候補の色相距離・クロマ・明度関係を決める。例えば低テンションでは近い色相・穏やかなクロマ、中では分離のある対比、高では広い色相距離・アクセントの明度差などを探索する。角度は一律固定せず、用途と最終コントラストで候補を選別する。無彩色ファミリー数0なら有彩色を生成しない。
3. 現在必要な色ファミリーだけを有効にする。ロック済みの有効色は保存、未ロック色の候補は設定変更に追従させる。無効な色は描画・トークン生成から除外し、再有効時の保持方針を明示する。
4. 派生する背景、surface、text、muted、border、action、focus、statusをテーマと用途に基づいて決定。色相分離だけで意味を区別しない。
5. ガマットマッピングして実際の表示色で検査。通常テキスト・大文字・UIのコントラストは別々に計算。ロック色と規格が衝突する場合は、ロックを勝手に外さず文字色・面・役割の代替を提案し、失敗箇所を明記。
6. Automatic（派生生成）、Guided（戦略・テンション・候補）、Professional（OKLCH/HEXの編集・ロック・Undo/Redo）の3段階。タッチ端末では大きなカラーピッカー、明確な現在値・ロック状態・キーボード代替を設ける。
7. 適合度を出す場合は設計上のヒューリスティックと明示し、コントラスト合否など測定可能な値と分離。科学的な美の確率と表現しない。

### 状態遷移例

```text
strategy change → tension default (if auto) → generate unlocked candidates
manual tension → generate unlocked candidates
unlock primary → allow editing; do not silently discard current selection
manual color edit → update seed → regenerate unlocked dependent colors
family count / theme change → rebuild active roles → derive tokens
all changes → gamut map → contrast validate → render preview + state → history
```
テンションをユーザーが手動指定した場合の戦略切替時の扱い（リセット/維持）はUIで明示する。自動値なら戦略に追従。候補更新のたびに乱数で無関係な色に飛ばないよう安定したシードや決定的な生成を使う。

### 配色ツールの受入テスト

- Dual、primary locked、secondary unlocked：SwissからAvant-gardeへ変更し、テンション自動設定と候補・secondaryの再評価が行われる。primaryはビット単位で不変。結果が同じになった場合も候補再計算を確認し、制約理由を表示。
- テンションだけ変更：ロックされていない色を再評価し、派生トークンも一致する。
- secondaryをロック：戦略・テンションを変えてもsecondaryは変わらない。
- primaryのロック解除→手動編集：編集値、プレビュー、派生色が同期。再ロックで値が保たれる。
- Mono→Dual→Triple→Single：有効ファミリー数が一致、不要なアクセントが残らない。
- light↔dark：意味役割を再計算、各テーマでコントラストを検査。
- Undo/Redo実装時：設定・ロック・色・表示結果が整合して復元される。
- タッチ：色選択、ロック切替、候補選択がタッチでも操作でき、hoverのみを前提にしない。

## 5. Before / After の判断例

### LP
- Before: 技術スタックを列挙し、CTAが「詳細」。
- After: 顧客が得る価値→機能・実績の根拠→価格や条件→具体的なCTA。裏付けがない成果は保証しない。技術仕様は必要な層に残す。

### 解説図
- Before: Firebase、Next.js、Payload、Postgresの用語が並ぶ。
- After: 表示・管理・保存・実行基盤の役割と関係をラベル付きで示す。論理的な模式図であるなら実際の通信経路とは区別する。

### スケジュール
- Before: 日付、店舗、作業種別を色だけで表示。
- After: 日付を一定方向、店舗を行、作業種別を文字＋色で区別。準備と配送を区別、記入欄の面積を確保、印刷で全情報を検証。

### UIエラー
- Before: 「エラー」「OK」。
- After: 判明している原因・影響・再試行/変更の手段。原因不明なら断定しない。

### 数値比較
- Before: 装飾的に大きさの異なる円だけ。
- After: 10,000と12,480（架空）を同単位・同期間基準で比較、棒は0起点で比1:1.248、+24.8%を必要に応じて表示。軸と対象名と値を明記する。
