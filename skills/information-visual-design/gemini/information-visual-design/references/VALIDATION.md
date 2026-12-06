# 検証方法・根拠・回帰テスト

## 1. 品質判定

PASS / FAIL / NOT VERIFIED / N/A（理由必須）を使う。SKILL.mdの23項目は2026-12-06の独立研究の評価表を継承。合計点は科学的尺度ではない。以下は追加の実務ゲート。

| 検査 | 方法 | 重大な不合格 |
|---|---|---|
| Content fidelity | 原稿と完成品を項目単位で照合 | 事実・条件・数値の変更、欠落 |
| Meaning | 主題・比較基準・矢印・単位を読む | 誤解する図、誤った大小、根拠なし |
| Hierarchy | 縮小して3秒程度の初見確認＋実寸 | 主役が不明、重要条件が埋没 |
| Composition | グリッド・整列・余白・折返しを目視 | 重なり、切れ、密度不均衡、孤立行 |
| Contrast | 最終の隣接色・透明合成・各状態を計算 | AA目標未達（該当基準） |
| Responsive / Print | 320/390/768/1024/1440 CSS px等で確認、印刷は実寸 | 主要操作・情報が欠落、指定ページに入らない |
| Function | 主要経路、空・読込・成功・失敗・境界値 | 見かけだけのボタン、無反応、回復不可 |
| Accessibility | キーボード、ラベル、フォーカス、代替、拡大、Reduced Motion | 操作不能、色だけの識別、重要情報が不可視 |
| Human comprehension | 代表読者に説明・探索・行動・回復を試してもらう | タスク失敗、重大な誤解 |

3秒は初見確認のヒューリスティックであり人間の認知を保証する閾値ではない。レンダリングできるなら必ず表示結果を確認。アクセシビリティの自動検査だけで適合を宣言しない。

### 実測できる場合

- 受信者に最重要メッセージを自分の言葉で説明してもらう。検索・比較・操作タスクを出す。成功率、誤解率、必要時間、回復率、主観的な負荷を記録する。母数と条件を明記。
- AIのみの場合、想定読者の質問を使った代理レビューは可能だが、実ユーザー検証とは区別する。
- デザインを比較するときは情報とタスクを揃え、どの変数を変更したか記録する。美的好みを客観的な品質と混同しない。

## 2. 回帰テスト（異なるAIで同じ基準を適用）

| ID | 入力 | 最低限の期待結果 |
|---|---|---|
| T01 | 初心者向けAIの仕組みの説明 | 用語定義・全体/部分・例・正しい関係・適切な詳細 |
| T02 | 12/9〜12/16の2店舗の作業掲示 | 日付順・店舗/作業の区別・全情報保持・書込欄・A4横指定時1ページ |
| T03 | Web制作のLP | 価値→根拠→条件→行動。ブランドを保ち、実績を捏造しない |
| T04 | 数値10,000と12,480を比較（架空） | +24.8%、棒0起点、単位/対象/比較基準を表示 |
| T05 | ファイルアップロードUI | 操作可能性、受付/進捗/成功/失敗、再試行、キーボード操作 |
| T06 | ダークテーマへの変更 | 背景・テキスト・境界・状態の再設計、色だけの区別を回避 |
| T07 | Color Studioのstrategy/tension変更 | ロック尊重、未ロック候補再評価、トークン同期、タッチ操作 |
| T08 | Avant-gardeのポスター | 明確な主役・大胆な対比・意図的非対称、文字欠落や読順崩壊なし |
| T09 | 既存UIのリデザイン | 既存の機能と内容を保存、改善箇所を明示、回帰テスト |

各テストは SKILL.md の該当ゲートで判定。Gemini/Claude/GPT等で独立に実行し、合否と実際のレンダーを比較する。実行していないケースは未検証として残す。

## 3. 出典と系譜

### 元資料（今回取得して再利用）

- azmok/design-catalog, `research/information-design/chatgpt/ai.md`, 2026-12-06, 独立研究案、取得時blob SHA `76f2ae2e05076929c8f83b689b7c153aa8365a95`。https://github.com/azmok/design-catalog/blob/main/research/information-design/chatgpt/ai.md
- 人間版（元資料に記載）：https://github.com/azmok/design-catalog/blob/main/research/information-design/chatgpt/human.html 。元研究は29図解を含む。今回のスキルはその図解の主要な設計判断を手順へ変換したもので、全図・HTMLコードの複製ではない。
- 関連する過去研究：Swiss Design の原則、Swiss Generative Color System v1.1。過去の要約で確認した4軸分類とAutomatic/Guided/Professionalを活用。元の色生成実装・全式は今回直接取得していない。ここで提示する色生成手順は独立した実務仕様であり、元アプリの完全な互換実装ではない。

### Norman / Apple（元資料の出典を継承、今回は個別の全ページを再監査していない）

- Don Norman, The Design of Everyday Things (revised 2013), ISBN 9780465050659; Emotional Design (2004), ISBN 9780465051366.
- https://jnd.org/design-as-communication/
- https://jnd.org/signifiers-not-affordances/
- https://jnd.org/simplicity-is-not-the-answer/
- https://jnd.org/affordances-and-design/
- https://jnd.org/gestural-interfaces-a-step-backwards-in-usability/
- https://jnd.org/how-apple-is-giving-design-a-bad-name/
- https://developer.apple.com/design/human-interface-guidelines/design-principles/
- https://developer.apple.com/videos/play/wwdc2022/10037/ (Writing for interfaces, PACE)
- https://developer.apple.com/videos/play/wwdc2024/10140/ (UX writing, personality)
- https://developer.apple.com/videos/play/wwdc2025/404/ (writing changes)
- https://developer.apple.com/videos/play/wwdc2025/359/ (design foundations)
- https://developer.apple.com/design/human-interface-guidelines/writing
- https://developer.apple.com/design/human-interface-guidelines/typography
- https://developer.apple.com/design/human-interface-guidelines/layout
- https://developer.apple.com/design/human-interface-guidelines/color
- https://developer.apple.com/design/human-interface-guidelines/accessibility
- https://developer.apple.com/design/human-interface-guidelines/charts
- https://developer.apple.com/design/human-interface-guidelines/motion

### 今回の規格・実務補足

- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/ （コントラスト、リフロー、ターゲットサイズ、文字サイズ等。例外・適用条件は規格本文を優先）
- Agent Skills format: https://agentskills.io/specification （ポータブルなSKILL.md構造）

区別：統合12原則、8ステップ、23チェック、5つの問いは元のGやん独立案。グリッド・余白・サイズ・色面積・戦略テンション・ケース別受入条件は今回の実務化における初期仮説。これらをApple、Norman、Swiss Designの公式固定値や実証済み美的スコアとしない。
