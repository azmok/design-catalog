---
author: ChatGPT (Gやん)
created: 2026-12-06
status: independent-research-candidate
language: ja
human_companion: human.html
---

# 情報デザインの本質 — Don Norman × Apple
作成：Gやん（ChatGPT）｜2026-12-06 JST｜状態：独立研究案・未採用
## 00｜概要と研究の位置づけ
情報を伝えることではなく、受信者の理解をつくることを目標とする。ノーマンの認知・行動モデルとAppleの言語・視覚・インタラクション設計を対応づけ、Web、記事、説明資料、インフォグラフィックへ応用する。
本稿の階層、統合12原則、制作手順、評価表はGやん独自の再構成であり、公式分類でも検証済み尺度でもない。各ソースの主張と応用を区別する。既存カタログの正式仕様・タグ・スキルを変更するものではない。クラやんの独立案を読まずに作成した。
### 図・デモ：抽象度の6階層（VIS-levels）
- 表現型: flow
- 意図・視覚的な意味: 上から下へ抽象→具体。下位は上位の目的に従う。
```mermaid
flowchart TD
  n0["01 思想 Philosophy｜目的"]
  n1["02 認知 Cognition｜意味形成"]
  n2["03 原則 Principles｜判断基準"]
  n3["04 構造 Architecture｜関係と順序"]
  n4["05 表現 Expression｜言語と視覚"]
  n5["06 実装 Implementation｜具体化・評価"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n4
  n4 --> n5
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-levels"><figcaption><strong>抽象度の6階層</strong></figcaption><div class="flow"><div class="node">01 思想 Philosophy｜目的</div><span aria-hidden="true" class="arrow">↓</span><div class="node">02 認知 Cognition｜意味形成</div><span aria-hidden="true" class="arrow">↓</span><div class="node">03 原則 Principles｜判断基準</div><span aria-hidden="true" class="arrow">↓</span><div class="node">04 構造 Architecture｜関係と順序</div><span aria-hidden="true" class="arrow">↓</span><div class="node">05 表現 Expression｜言語と視覚</div><span aria-hidden="true" class="arrow">↓</span><div class="node">06 実装 Implementation｜具体化・評価</div></div><p class="sub">上から下へ抽象→具体。下位は上位の目的に従う。</p></figure>
```
| 層 | 問い |
|---|---|
| 1 Philosophy 思想 | 何のために伝えるか |
| 2 Cognition 認知 | どう意味を形成するか |
| 3 Principles 原則 | 何を守るか |
| 4 Architecture 構造 | どう分類し、関係づけ、並べるか |
| 5 Expression 表現 | 言語・文字・色・形・空間でどう伝えるか |
| 6 Implementation 実装 | UI・文章・図・動きでどう実現し、評価するか |
抽象度は設計時の思考の階層であって、脳の処理順序やカタログの granularity タグではない。目的→原則→手段を結びつける。
# PART 01｜Don Norman
## 1.1 ソース別の知見
| ID / 出典 | 主な知見 |
|---|---|
| N1 The Design of Everyday Things（1988、改訂2013） | 概念モデル、システムイメージ、外部知識、行動の7段階、基本設計原則 |
| N2 Emotional Design（2004） | 本能的・行動的・内省的処理 |
| N3 Design as Communication（2008） | 設計者の意図と受信者の理解を製品が媒介する |
| N4 Signifiers, not affordances（2008） | 行動可能性そのものと、それを知らせる手掛かりを区別 |
| N5 Simplicity Is Not the Answer（2008） | 複雑性を排除するより理解可能に構成する |
| N6 Affordances and Design（1999、著者サイト掲載） | 知覚・慣習・制約・行動可能性 |
| N7 Gestural Interfaces（2010） | 不可視の操作に伴う発見可能性の低下 |
| N8 How Apple is Giving Design a Bad Name（2015、Bruce Tognazziniとの共著） | 美しさと操作の明快さの緊張関係 |
## 1.2 思想：デザインはコミュニケーション
設計者の意図は直接伝わらない。ユーザーは製品、説明、外観、配置、挙動などから仕組みを推測する。伝えたつもりではなく、受信者に形成された理解を評価する。[N1,N3]
### 図・デモ：System Image（VIS-system）
- 表現型: flow
- 意図・視覚的な意味: 中央のシステムイメージだけが受信者の直接の手掛かり。
```mermaid
flowchart TD
  n0["Designer｜意図・概念"]
  n1["System Image｜言語・図形・構造・挙動"]
  n2["User｜解釈・メンタルモデル"]
  n0 --> n1
  n1 --> n2
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-system"><figcaption><strong>System Image</strong></figcaption><div class="flow"><div class="node">Designer｜意図・概念</div><span aria-hidden="true" class="arrow">↓</span><div class="node">System Image｜言語・図形・構造・挙動</div><span aria-hidden="true" class="arrow">↓</span><div class="node">User｜解釈・メンタルモデル</div></div><p class="sub">中央のシステムイメージだけが受信者の直接の手掛かり。</p></figure>
```
## 1.3 認知：概念モデルと外部知識
Conceptual model は仕組みを理解するための説明モデル。Designer's model は設計者の想定、system image は外部に現れる情報・挙動、user's mental model はユーザーが形成した理解。すべての技術的事実ではなく、目的に十分で正しく予測できる理解を支援する。クラウド保存の説明にサーバーの全内部構造は不要だが、同期とバックアップの違いは必要なら明示する。[N1,N3]
### 図・デモ：断片と構造の比較（VIS-structure）
- 表現型: compare
- 意図・視覚的な意味: 右側は論理的な役割の模式図。厳密な構成や通信経路を主張しない。
```json
{
  "id": "structure",
  "kind": "compare",
  "items": [
    [
      "断片的",
      "Firebase / Next.js / PostgreSQL / Payload CMS"
    ],
    [
      "構造化",
      "Next.js（表示） ↔ Payload CMS（管理） ↔ PostgreSQL（保存）／Firebase App Hosting（実行基盤）"
    ]
  ],
  "note": "右側は論理的な役割の模式図。厳密な構成や通信経路を主張しない。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-structure"><figcaption><strong>断片と構造の比較</strong></figcaption><div class="tiles"><div class="tile"><strong>断片的</strong><p>Firebase / Next.js / PostgreSQL / Payload CMS</p></div><div class="tile"><strong>構造化</strong><p>Next.js（表示） ↔ Payload CMS（管理） ↔ PostgreSQL（保存）／Firebase App Hosting（実行基盤）</p></div></div><p class="sub">右側は論理的な役割の模式図。厳密な構成や通信経路を主張しない。</p></figure>
```
関係・文脈を明確にする。断片的な用語の羅列より、役割と関係が見える図は情報量が増えても理解を助けうる。図の矢印は関係の種類をラベル化し、実際のデータ経路と誤認させない。
### 図・デモ：知識の所在（VIS-knowledge）
- 表現型: compare
- 意図・視覚的な意味: 必要な知識を利用地点に置く。
```json
{
  "id": "knowledge",
  "kind": "compare",
  "items": [
    [
      "Knowledge in the Head",
      "記憶・経験・学習済み規則"
    ],
    [
      "Knowledge in the World",
      "ラベル・案内・図・操作の手掛かり"
    ]
  ],
  "note": "必要な知識を利用地点に置く。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-knowledge"><figcaption><strong>知識の所在</strong></figcaption><div class="tiles"><div class="tile"><strong>Knowledge in the Head</strong><p>記憶・経験・学習済み規則</p></div><div class="tile"><strong>Knowledge in the World</strong><p>ラベル・案内・図・操作の手掛かり</p></div></div><p class="sub">必要な知識を利用地点に置く。</p></figure>
```
Knowledge in the Head は記憶、経験、学習済みルール。Knowledge in the World はラベル、案内、図、外部の手掛かり。必要な知識を使用地点に置くことで、記憶だけに依存させない。[N1]
## 1.4 認知と感情：Emotional Design
### 図・デモ：感情と認知の3レベル（VIS-emotion）
- 表現型: tiles
- 意図・視覚的な意味: 3レベルは相互作用する。階段状の時系列ではない。
```json
{
  "id": "emotion",
  "kind": "tiles",
  "items": [
    [
      "Visceral 本能的",
      "第一印象：なんかいい"
    ],
    [
      "Behavioral 行動的",
      "使い心地：迷わず使える"
    ],
    [
      "Reflective 内省的",
      "意味：価値観に合う"
    ]
  ],
  "note": "3レベルは相互作用する。階段状の時系列ではない。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-emotion"><figcaption><strong>感情と認知の3レベル</strong></figcaption><div class="tiles"><div class="tile"><strong>Visceral 本能的</strong><p>第一印象：なんかいい</p></div><div class="tile"><strong>Behavioral 行動的</strong><p>使い心地：迷わず使える</p></div><div class="tile"><strong>Reflective 内省的</strong><p>意味：価値観に合う</p></div></div><p class="sub">3レベルは相互作用する。階段状の時系列ではない。</p></figure>
```
Visceral は直感的印象、Behavioral は利用時の機能・使い心地、Reflective は意味や自己像。相互に影響する処理レベルであり、必ずこの順に進むわけではない。美しさだけでも機能だけでも十分とは限らない。[N2]
## 1.5 7つの基本設計原則
| 原則 | ユーザーの疑問 | 設計判断 |
|---|---|---|
| Discoverability 発見可能性 | 何ができる？ | 重要な情報や機能を見つけられるようにする |
| Feedback 反応 | 何が起きた？ | 操作受付、進捗、結果、失敗、次の手段を知らせる |
| Conceptual Model 概念モデル | どういう仕組み？ | 全体と部分、因果、状態を理解可能にする |
| Affordance 行動可能性 | 実際に何ができる？ | 人と対象の関係に成立する行動可能性を設計する |
| Signifier 手掛かり | どうすればいい？ | 知覚できる合図で操作・状態・意味を伝える |
| Mapping 対応関係 | 何が何に対応？ | 空間や意味の対応を自然にする |
| Constraints 制約 | 何ができない？ | 物理・論理・意味・文化的制約を使い誤りを防ぐ |
アフォーダンスはGibsonの知覚心理学に由来する。ボタンらしい見た目はシグニファイアであり、実際に動作することとは別。意味のある制約には必要に応じて理由と代替手段を示す。[N1,N4,N6]
### 図・デモ：Signifier：押す／引く（VIS-door）
- 表現型: door
- 意図・視覚的な意味: 同じドアでも手掛かりを変える。ラベルは意味を補強。
```json
{
  "id": "door",
  "kind": "door",
  "items": [
    [
      "押す",
      "平らなプレート"
    ],
    [
      "引く",
      "握れる取っ手"
    ]
  ],
  "note": "同じドアでも手掛かりを変える。ラベルは意味を補強。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-door"><figcaption><strong>Signifier：押す／引く</strong></figcaption><svg viewBox="0 0 340 180" role="img" aria-label="押すドアには平らなプレート、引くドアには取っ手"><g fill="#cbb89e" fill-opacity=".25" stroke="#99826b" stroke-width="2"><rect x="40" y="8" width="96" height="138"/><rect x="204" y="8" width="96" height="138"/></g><rect x="104" y="65" width="20" height="39" rx="2" fill="#94a3b8"/><path d="M280 65H270Q265 65 265 70V100Q265 105 270 105H280" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><g fill="currentColor" text-anchor="middle" font-size="13"><text x="88" y="166">押す / プレート</text><text x="252" y="166">引く / 取っ手</text></g></svg><p class="sub">同じドアでも手掛かりを変える。ラベルは意味を補強。</p></figure>
```
### 図・デモ：Natural Mapping：2×2の対応（VIS-mapping）
- 表現型: mapping
- 意図・視覚的な意味: コンロと操作子を同じ2×2配置にする。操作子を押すと同じ位置のコンロがON/OFFになる。
```json
{
  "id": "mapping",
  "kind": "mapping",
  "items": [
    "左上",
    "右上",
    "左下",
    "右下"
  ],
  "note": "コンロと操作子を同じ2×2配置にする。操作子を押すと同じ位置のコンロがON/OFFになる。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-mapping"><figcaption><strong>Natural Mapping：2×2の対応</strong></figcaption><div class="tiles"><div><strong>コンロ</strong><div class="mapping"><div class="burner" id="burner0">左上<br>OFF</div><div class="burner" id="burner1">右上<br>OFF</div><div class="burner" id="burner2">左下<br>OFF</div><div class="burner" id="burner3">右下<br>OFF</div></div></div><div><strong>操作子</strong><div class="mapping"><button type="button" class="knob" aria-pressed="false" data-burner="0" data-pos="左上">左上<br>OFF</button><button type="button" class="knob" aria-pressed="false" data-burner="1" data-pos="右上">右上<br>OFF</button><button type="button" class="knob" aria-pressed="false" data-burner="2" data-pos="左下">左下<br>OFF</button><button type="button" class="knob" aria-pressed="false" data-burner="3" data-pos="右下">右下<br>OFF</button></div></div></div><p class="sub">コンロと操作子を同じ2×2配置にする。操作子を押すと同じ位置のコンロがON/OFFになる。</p></figure>
```
### 図・デモ：アップロードの状態（VIS-feedback）
- 表現型: feedback
- 意図・視覚的な意味: 受付だけでなく進捗・完了の意味を示す。
```json
{
  "id": "feedback",
  "kind": "feedback",
  "items": [
    [
      "処理中",
      "68% — 12 MB / 17.6 MB"
    ],
    [
      "完了",
      "ファイルはクラウドに保存されています"
    ]
  ],
  "note": "受付だけでなく進捗・完了の意味を示す。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-feedback"><figcaption><strong>アップロードの状態</strong></figcaption><p><strong>アップロード中</strong>　68%</p><progress value="68" max="100">68%</progress><p class="sub">12 MB / 17.6 MB</p><p><strong>✓ アップロードが完了しました</strong><br>ファイルはクラウドに保存されています。</p><p class="sub">受付だけでなく進捗・完了の意味を示す。</p></figure>
```
## 1.6 行動の7段階と2つの隔たり
### 図・デモ：行動の7段階（VIS-action）
- 表現型: action
- 意図・視覚的な意味: 実行側＝Plan→Specify→Perform、評価側＝Perceive→Interpret→Compare、比較からGoalに戻る。
```mermaid
flowchart TD
 G[Goal 目的] --> P[Plan 計画] --> S[Specify 特定] --> F[Perform 実行] --> W[World 環境の変化] --> V[Perceive 知覚] --> I[Interpret 解釈] --> C[Compare 比較] --> G
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-action"><figcaption><strong>行動の7段階</strong></figcaption><div class="node goal">01 Goal｜目的</div><div class="tiles action"><div><h4>実行の隔たり ↓</h4><div class="node">Plan 計画</div><div class="arrow">↓</div><div class="node">Specify 行動の特定</div><div class="arrow">↓</div><div class="node">Perform 実行</div></div><div><h4>↑ 評価の隔たり</h4><div class="node">Compare 比較</div><div class="arrow">↑</div><div class="node">Interpret 解釈</div><div class="arrow">↑</div><div class="node">Perceive 知覚</div></div></div><div class="node goal">WORLD｜環境・状態の変化 → 評価へ</div><p class="sub">実行側＝Plan→Specify→Perform、評価側＝Perceive→Interpret→Compare、比較からGoalに戻る。</p></figure>
```
Goal → Plan → Specify → Perform → Perceive → Interpret → Compare。モデルは反復・並行を許し、必ず一方向ではない。実行の隔たり（Gulf of Execution）は目的と可能な行動の隔たり。評価の隔たり（Gulf of Evaluation）は実際の状態とその理解の隔たり。画像生成で「どこを押す？」と「今何をしている？」は別の問題。[N1]
## 1.7 言語と視覚への転用（Gやんの応用）
| 認知目的 | 言語 | 視覚 |
|---|---|---|
| 注意 | 見出し・重要語 | サイズ・コントラスト |
| 意味 | 定義・平易な説明 | 図解・アイコン |
| 関係 | 因果・比較・接続詞 | 近接・線・グルーピング |
| 全体 | 概要・文脈 | 構造図 |
| 行動 | 動詞・指示 | ボタン・矢印 |
| 状態 | 進捗・結果・理由 | 進捗表示・状態表示 |
| 誤解防止 | 条件・注意・例外 | 制約・警告・識別 |
複雑さと混乱は異なる。不要な複雑性は取り除き、必要な複雑性は整理する。見た目だけ簡素にして手掛かりを消さない。[N5,N7,N8]
# PART 02｜Apple
## 2.1 ソース別の知見
| ID / 出典 | 主な知見 |
|---|---|
| A1 HIG Design principles（2026時点） / WWDC26 Principles of great design | 8つの基本思想 |
| A2 WWDC22 Writing for interfaces | PACE、言葉を設計の初期から扱う、情報階層 |
| A3 WWDC24 Add personality to your app through UX writing | Voice / Tone、人格と文脈 |
| A4 WWDC25 Make a big impact with small writing changes | 語句の整理、重複排除、理由・価値、語彙統一 |
| A5 WWDC25 Design foundations from idea to interface | 構造・ナビゲーション・コンテンツ・視覚の設計 |
| A6 HIG Writing / Apple Style Guide | 一貫性、具体的な操作語、用語、文体 |
| A7 HIG Typography / Layout / Color / Icons / Accessibility | 階層、可読性、空間、意味、アクセス |
| A8 HIG Charts / Motion | 数値、傾向、状態、変化の説明 |
| A9 Apple公式製品ページ・比較ページ | 製品価値と詳細仕様の提示（観察・分析。公式理論ではない） |
## 2.2 思想：8つの設計原則 [A1]
| 原則 | 意味 |
|---|---|
| Purpose | 人間に意味のある価値と目的 |
| Agency | 自由に選択し行動し、失敗から回復できる主体性 |
| Responsibility | 安全、プライバシー、透明性、信頼 |
| Familiarity | 既存の知識や慣習を利用する |
| Flexibility | 多様な人・状況・環境に適応する |
| Simplicity | 不要なものを取り除き目的を明快にする |
| Craft | 細部まで意図を持って丁寧に設計する |
| Delight | 適切な感情的価値と満足感 |
旧来のClarity・Deference・Depthも参考になるが、現行の包括的な8原則とは区別する。Appleの思想は特定の外見やミニマリズムに還元できない。
## 2.3 言語設計のPACE [A2]
### 図・デモ：PACE（VIS-pace）
- 表現型: tiles
- 意図・視覚的な意味: 2×2の同等な観点。色で区別しても文字を残す。
```json
{
  "id": "pace",
  "kind": "tiles",
  "items": [
    [
      "P — Purpose",
      "何を伝える？"
    ],
    [
      "A — Anticipation",
      "次の疑問は？"
    ],
    [
      "C — Context",
      "どんな状況？"
    ],
    [
      "E — Empathy",
      "どんな知識・感情・事情？"
    ]
  ],
  "note": "2×2の同等な観点。色で区別しても文字を残す。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-pace"><figcaption><strong>PACE</strong></figcaption><div class="tiles"><div class="tile"><strong>P — Purpose</strong><p>何を伝える？</p></div><div class="tile"><strong>A — Anticipation</strong><p>次の疑問は？</p></div><div class="tile"><strong>C — Context</strong><p>どんな状況？</p></div><div class="tile"><strong>E — Empathy</strong><p>どんな知識・感情・事情？</p></div></div><p class="sub">2×2の同等な観点。色で区別しても文字を残す。</p></figure>
```
Purpose：その画面で何を最も伝える必要があるか。Anticipation：ユーザーが次に抱く疑問を予測する。Context：読む状況、タイミング、注意資源を考える。Empathy：知識、感情、文化、能力、事情に配慮する。
### 図・デモ：受信者の疑問から順序を決める（VIS-questions）
- 表現型: pairs
- 意図・視覚的な意味: 左の疑問に右の情報を対応させる。
```json
{
  "id": "questions",
  "kind": "pairs",
  "items": [
    [
      "これは何？",
      "概要・定義"
    ],
    [
      "メリットは？",
      "価値・具体例"
    ],
    [
      "仕組みは？",
      "構造・理由"
    ],
    [
      "どう使う？",
      "手順・選択"
    ],
    [
      "問題が起きたら？",
      "解決方法"
    ]
  ],
  "note": "左の疑問に右の情報を対応させる。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-questions"><figcaption><strong>受信者の疑問から順序を決める</strong></figcaption><div class="pair"><span>これは何？</span><span aria-hidden="true">→</span><strong>概要・定義</strong></div><div class="pair"><span>メリットは？</span><span aria-hidden="true">→</span><strong>価値・具体例</strong></div><div class="pair"><span>仕組みは？</span><span aria-hidden="true">→</span><strong>構造・理由</strong></div><div class="pair"><span>どう使う？</span><span aria-hidden="true">→</span><strong>手順・選択</strong></div><div class="pair"><span>問題が起きたら？</span><span aria-hidden="true">→</span><strong>解決方法</strong></div><p class="sub">左の疑問に右の情報を対応させる。</p></figure>
```
初回は概要と案内、操作中は短く具体的に、比較中は数値と違い、エラー時は原因・影響・解決、学習中は背景と関係、緊急時は重要事項と行動を優先する。これはPACEの応用例。
## 2.4 UX Writing：言語はデザインそのもの [A2,A3,A4,A6]
Clarity（明快）、Simplicity（簡潔）、Friendliness（親しみ）、Helpfulness（役立つこと）を重視。Voice は一貫した人格、Tone は文脈に応じた表現の調整。重大な警告は愛嬌より正確さを優先する。
| 状況 | 表現例 |
|---|---|
| 初回 | ようこそ。さっそく始めましょう。 |
| 操作 | ファイルを選択してアップロードします。 |
| 成功 | 保存が完了しました。 |
| エラー | 接続できません。ネットワーク設定を確認してください。 |
| 警告 | この操作は取り消せません。 |

| 改善前 | 改善後 |
|---|---|
| 認証情報を入力 | ログイン情報を入力（意味が等しい場合） |
| エラーが発生しました | インターネットに接続できません（原因が判明している場合） |
| 保存処理を実行してください | 保存してください |
| OK | ファイルを削除 |
| 画像・写真・ピクチャを混用 | 同一概念は同じ語 |
| ファイルが追加されます | ファイルを追加できます（可能性を伝える場合） |
| カメラを許可してください | QRコードを読み取るためにカメラを許可してください |
| 入力内容が間違っています | メールアドレスの形式を確認してください |
不要語を取り除く、繰り返しを避ける、理由・価値を先にする、用語リストを作る。ただし短さのために条件・不確実性・理由を削らない。上の日本語はGやんの例でありAppleの原文ではない。
## 2.5 情報アーキテクチャ [A2,A5]
### 図・デモ：情報から画面へ（VIS-architecture）
- 表現型: flow
- 意図・視覚的な意味: 上位の判断から下位へ。反復して設計する。
```mermaid
flowchart TD
  n0["Structure｜情報・機能の整理"]
  n1["Navigation｜移動の設計"]
  n2["Content｜意味・優先順位"]
  n3["Visual Design｜視覚化"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-architecture"><figcaption><strong>情報から画面へ</strong></figcaption><div class="flow"><div class="node">Structure｜情報・機能の整理</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Navigation｜移動の設計</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Content｜意味・優先順位</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Visual Design｜視覚化</div></div><p class="sub">上位の判断から下位へ。反復して設計する。</p></figure>
```
構造→ナビゲーション→コンテンツ→視覚設計という整理で、情報の役割と優先度を先に考える（講演を基にした説明用の並び）。
### 図・デモ：情報階層の実例（VIS-hierarchy）
- 表現型: hierarchy
- 意図・視覚的な意味: 主題→価値→補足→行動の順。文字サイズ・ウェイト・余白で役割を示す。
```json
{
  "id": "hierarchy",
  "kind": "hierarchy",
  "items": [
    "写真を、もっと自由に。",
    "どのデバイスからでも、すべての写真にアクセス。",
    "撮影した写真を自動で保存。別の端末から閲覧・編集。",
    "詳しく見る"
  ],
  "note": "主題→価値→補足→行動の順。文字サイズ・ウェイト・余白で役割を示す。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-hierarchy"><figcaption><strong>情報階層の実例</strong></figcaption><div class="example"><div class="hero">写真を、もっと自由に。</div><p><strong>どのデバイスからでも、すべての写真にアクセス。</strong></p><p>撮影した写真を自動で保存。別の端末から閲覧・編集。</p><span class="sample-button">詳しく見る</span><small>（表示例）</small></div><p class="sub">主題→価値→補足→行動の順。文字サイズ・ウェイト・余白で役割を示す。</p></figure>
```
### 図・デモ：段階的開示：AI画像生成（VIS-disclosure）
- 表現型: disclosure
- 意図・視覚的な意味: 主要入力は常時表示。詳細設定は明示的な開閉で表示。生成の実行機能はない。
```json
{
  "id": "disclosure",
  "kind": "disclosure",
  "items": [
    "夕暮れの東京、映画のような風景",
    "Model: SDXL",
    "Resolution: 1024 × 1024",
    "Steps: 28",
    "CFG Scale: 7.0",
    "Sampler: DPM++ 2M",
    "Seed: Random"
  ],
  "note": "主要入力は常時表示。詳細設定は明示的な開閉で表示。生成の実行機能はない。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-disclosure"><figcaption><strong>段階的開示：AI画像生成</strong></figcaption><div class="example"><h4>AI画像生成</h4><p>画像にしたい内容を入力するだけ。</p><div class="node">夕暮れの東京、映画のような風景</div><details><summary>詳細設定</summary><p>Model: SDXL</p><p>Resolution: 1024 × 1024</p><p>Steps: 28</p><p>CFG Scale: 7.0</p><p>Sampler: DPM++ 2M</p><p>Seed: Random</p></details></div><p class="sub">主要入力は常時表示。詳細設定は明示的な開閉で表示。生成の実行機能はない。</p></figure>
```
段階的開示：初心者が主要情報に集中でき、必要な人が詳細に到達できるようにする。重要操作・リスク・価格・条件を隠さない。詳細が存在することも伝える。
## 2.6 視覚設計 [A7,A8]
| 文字の属性 | コミュニケーション上の役割 |
|---|---|
| Size | 重要度・階層 |
| Weight | 強調・役割 |
| Line height | 行の識別と読みやすさ |
| Letter spacing | 文字の識別・印象 |
| Alignment | 読む方向・対応 |
| Typeface | 人格・可読性 |
| Contrast | 認識しやすさ |
書体の種類を抑え、サイズ・ウェイト・空間で階層を構成する。文字サイズの変更、折り返し、読み上げの順序に対応する。
### 図・デモ：文字の階層（VIS-typography）
- 表現型: typography
- 意図・視覚的な意味: 主題最大・見出し次・本文標準・補足小。必要情報は過度に薄くしない。
```json
{
  "id": "typography",
  "kind": "typography",
  "items": [
    "情報の主題",
    "情報のカテゴリー",
    "重要な内容・キーワード",
    "通常の本文。具体的な意味や背景を説明。",
    "補足・条件・メタデータ"
  ],
  "note": "主題最大・見出し次・本文標準・補足小。必要情報は過度に薄くしない。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-typography"><figcaption><strong>文字の階層</strong></figcaption><div class="example"><div class="hero">情報の主題</div><h3>情報のカテゴリー</h3><strong>重要な内容・キーワード</strong><p>通常の本文。具体的な意味や背景を説明。</p><small>補足・条件・メタデータ</small></div><p class="sub">主題最大・見出し次・本文標準・補足小。必要情報は過度に薄くしない。</p></figure>
```
### 図・デモ：空間で関係を示す（VIS-layout）
- 表現型: layout
- 意図・視覚的な意味: 4つの小さな図を2×2で比較する。
```json
{
  "id": "layout",
  "kind": "layout",
  "items": [
    [
      "Alignment",
      "同じ列に整列"
    ],
    [
      "Proximity",
      "群内の間隔を小さく、群間を広く"
    ],
    [
      "Hierarchy",
      "主題を大きく、補足を小さく"
    ],
    [
      "Consistency",
      "同一役割の形と間隔を反復"
    ]
  ],
  "note": "4つの小さな図を2×2で比較する。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-layout"><figcaption><strong>空間で関係を示す</strong></figcaption><div class="tiles"><div class="tile"><svg viewBox="0 0 130 90" role="img" aria-label="同じ列に整列" fill="currentColor"><rect x="10" y="10" width="28" height="15"/><rect x="45" y="12" width="70" height="7"/><rect x="10" y="35" width="28" height="15"/><rect x="45" y="37" width="70" height="7"/><rect x="10" y="60" width="28" height="15"/><rect x="45" y="62" width="70" height="7"/></svg><strong>Alignment</strong><p>同じ列に整列</p></div><div class="tile"><svg viewBox="0 0 130 90" role="img" aria-label="群内の間隔を小さく、群間を広く" fill="currentColor"><path d="M10 10h100M10 20h100M10 30h100M10 60h100M10 70h100M10 80h100" stroke="currentColor" stroke-width="5"/></svg><strong>Proximity</strong><p>群内の間隔を小さく、群間を広く</p></div><div class="tile"><svg viewBox="0 0 130 90" role="img" aria-label="主題を大きく、補足を小さく" fill="currentColor"><rect x="10" y="8" width="110" height="23"/><rect x="10" y="42" width="80" height="12" opacity=".6"/><rect x="10" y="63" width="100" height="5" opacity=".4"/><rect x="10" y="74" width="100" height="5" opacity=".4"/></svg><strong>Hierarchy</strong><p>主題を大きく、補足を小さく</p></div><div class="tile"><svg viewBox="0 0 130 90" role="img" aria-label="同一役割の形と間隔を反復" fill="currentColor"><rect x="10" y="10" width="32" height="30"/><rect x="48" y="10" width="32" height="30"/><rect x="86" y="10" width="32" height="30"/><path d="M10 50h32M48 50h32M86 50h32M10 60h22M48 60h22M86 60h22" stroke="currentColor" stroke-width="4"/></svg><strong>Consistency</strong><p>同一役割の形と間隔を反復</p></div></div><p class="sub">4つの小さな図を2×2で比較する。</p></figure>
```
整列は対応、近接はグループ、大小・濃淡は階層、反復は共通性を示す。これらはApple固有ではなく一般の視覚デザイン・知覚原則にも通じる。
### 図・デモ：色と意味の冗長化（VIS-color）
- 表現型: color
- 意図・視覚的な意味: 一般的な色の例。色だけの緑・赤の点と、文字・形を併用した正常・エラーを対比。
```json
{
  "id": "color",
  "kind": "color",
  "items": [
    [
      "#2563eb",
      "↗ 操作"
    ],
    [
      "#16803c",
      "✓ 正常"
    ],
    [
      "#a16207",
      "! 注意"
    ],
    [
      "#b91c1c",
      "× エラー"
    ],
    [
      "#64748b",
      "補足"
    ]
  ],
  "note": "一般的な色の例。色だけの緑・赤の点と、文字・形を併用した正常・エラーを対比。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-color"><figcaption><strong>色と意味の冗長化</strong></figcaption><div class="swatches"><div><span class="swatch" style="background:#2563eb"></span>↗ 操作</div><div><span class="swatch" style="background:#16803c"></span>✓ 正常</div><div><span class="swatch" style="background:#a16207"></span>! 注意</div><div><span class="swatch" style="background:#b91c1c"></span>× エラー</div><div><span class="swatch" style="background:#64748b"></span>補足</div></div><div class="tiles"><div class="tile">色だけ：<span class="dot" style="background:#16803c"></span> <span class="dot" style="background:#b91c1c"></span></div><div class="tile">形＋言語：<strong>✓ 正常 / × エラー</strong></div></div><p class="sub">一般的な色の例。色だけの緑・赤の点と、文字・形を併用した正常・エラーを対比。</p></figure>
```
色は意味と注意を補強する。青＝操作、緑＝成功、黄・橙＝注意、赤＝エラー・破壊的操作、灰＝補足は一般的な例で、Appleの固定パレットではない。色だけに依存せず文字・形・アイコンを併用し十分なコントラストを確保する。
### 図・デモ：アイコン＋ラベル（VIS-icons）
- 表現型: tiles
- 意図・視覚的な意味: 記号は模式的な代替。実装時は意味の明確なアイコンとアクセシブル名を使う。
```json
{
  "id": "icons",
  "kind": "tiles",
  "items": [
    [
      "⌕",
      "検索"
    ],
    [
      "▤",
      "削除（ごみ箱の意味）"
    ],
    [
      "↓",
      "取得"
    ],
    [
      "⚙",
      "設定"
    ],
    [
      "⌂",
      "ホーム"
    ],
    [
      "▣",
      "保護"
    ],
    [
      "↗",
      "共有"
    ],
    [
      "▱",
      "保存"
    ]
  ],
  "note": "記号は模式的な代替。実装時は意味の明確なアイコンとアクセシブル名を使う。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-icons"><figcaption><strong>アイコン＋ラベル</strong></figcaption><div class="tiles"><div class="tile"><strong>⌕</strong><p>検索</p></div><div class="tile"><strong>▤</strong><p>削除（ごみ箱の意味）</p></div><div class="tile"><strong>↓</strong><p>取得</p></div><div class="tile"><strong>⚙</strong><p>設定</p></div><div class="tile"><strong>⌂</strong><p>ホーム</p></div><div class="tile"><strong>▣</strong><p>保護</p></div><div class="tile"><strong>↗</strong><p>共有</p></div><div class="tile"><strong>▱</strong><p>保存</p></div></div><p class="sub">記号は模式的な代替。実装時は意味の明確なアイコンとアクセシブル名を使う。</p></figure>
```
アイコンは認識しやすく、文化・言語差を考慮。馴染みのない機能・重大操作には名称を併記する。
### 図・デモ：訪問者数：結論＋傾向（VIS-chart）
- 表現型: chart
- 意図・視覚的な意味: 架空データ。11月12,480人、前月比+24.8%。折れ線は時間的変化。0起点の軸。
```json
{
  "id": "chart",
  "kind": "chart",
  "items": [
    [
      "7月",
      4200
    ],
    [
      "8月",
      6100
    ],
    [
      "9月",
      7600
    ],
    [
      "10月",
      10000
    ],
    [
      "11月",
      12480
    ]
  ],
  "note": "架空データ。11月12,480人、前月比+24.8%。折れ線は時間的変化。0起点の軸。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-chart"><figcaption><strong>訪問者数：結論＋傾向</strong></figcaption><strong class="hero">12,480人</strong><p>前月比 +24.8%</p><svg viewBox="0 0 320 186" role="img" aria-label="7月4200、8月6100、9月7600、10月10000、11月12480人"><g fill="currentColor" font-size="10"><text x="3" y="155">0</text><text x="3" y="25">15k</text></g><path d="M28 22V155H294" fill="none" stroke="currentColor" opacity=".4"/><polyline points="36,118.6 98,102.13333333333333 160,89.13333333333333 222,68.33333333333334 284,46.84" fill="none" stroke="#4f46b8" stroke-width="3"/><circle cx="36" cy="118.6" r="4" fill="#4f46b8"/><text x="36" y="173" text-anchor="middle" font-size="10" fill="currentColor">7月</text><circle cx="98" cy="102.13333333333333" r="4" fill="#4f46b8"/><text x="98" y="173" text-anchor="middle" font-size="10" fill="currentColor">8月</text><circle cx="160" cy="89.13333333333333" r="4" fill="#4f46b8"/><text x="160" y="173" text-anchor="middle" font-size="10" fill="currentColor">9月</text><circle cx="222" cy="68.33333333333334" r="4" fill="#4f46b8"/><text x="222" y="173" text-anchor="middle" font-size="10" fill="currentColor">10月</text><circle cx="284" cy="46.84" r="4" fill="#4f46b8"/><text x="284" y="173" text-anchor="middle" font-size="10" fill="currentColor">11月</text></svg><table><thead><tr><th>月</th><th>訪問者（人）</th></tr></thead><tbody><tr><td>7月</td><td>4,200</td></tr><tr><td>8月</td><td>6,100</td></tr><tr><td>9月</td><td>7,600</td></tr><tr><td>10月</td><td>10,000</td></tr><tr><td>11月</td><td>12,480</td></tr></tbody></table><p class="sub">架空データ。11月12,480人、前月比+24.8%。折れ線は時間的変化。0起点の軸。</p></figure>
```
数値で結論、グラフで傾向・関係・文脈を表す。単位、期間、比較基準、軸、出典、代替テキストを示す。例の数値は架空。
| Motion | 伝える意味（応用例） |
|---|---|
| スライド | 方向・位置関係 |
| フェード | 出現・消失 |
| 拡大・縮小 | 注目・階層の変化 |
| モーフィング | 同一対象の形状変化 |
| プログレス | 処理の進行 |
| ボタン反応 | 操作の受理 |
### 図・デモ：状態変化の時間軸（VIS-motion）
- 表現型: flow
- 意図・視覚的な意味: 状態遷移の例。実装時は動きを抑える設定でも文字で同じ意味を示す。
```mermaid
flowchart TD
  n0["押下前：生成"]
  n1["受付：生成中…"]
  n2["進行：処理状況"]
  n3["終了：画像が完成"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-motion"><figcaption><strong>状態変化の時間軸</strong></figcaption><div class="flow"><div class="node">押下前：生成</div><span aria-hidden="true" class="arrow">↓</span><div class="node">受付：生成中…</div><span aria-hidden="true" class="arrow">↓</span><div class="node">進行：処理状況</div><span aria-hidden="true" class="arrow">↓</span><div class="node">終了：画像が完成</div></div><p class="sub">状態遷移の例。実装時は動きを抑える設定でも文字で同じ意味を示す。</p></figure>
```
動きは時間軸のコミュニケーション。装飾を目的化しない。不要な動きを抑え、Reduced Motionに対応し、静止状態でも重要な意味を理解できるようにする。
## 2.7 製品Webサイト（観察からの再構成）[A9]
### 図・デモ：製品ページの情報の流れ（VIS-marketing）
- 表現型: flow
- 意図・視覚的な意味: Apple公式製品ページからの観察モデル。写真そのものは公式参照先で確認。
```mermaid
flowchart TD
  n0["Attention｜製品写真・見出し"]
  n1["Value｜ユーザー価値"]
  n2["Explanation｜機能・理由"]
  n3["Evidence｜数値・仕様"]
  n4["Decision｜価格・比較・選択"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n4
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-marketing"><figcaption><strong>製品ページの情報の流れ</strong></figcaption><div class="flow"><div class="node">Attention｜製品写真・見出し</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Value｜ユーザー価値</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Explanation｜機能・理由</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Evidence｜数値・仕様</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Decision｜価格・比較・選択</div></div><p class="sub">Apple公式製品ページからの観察モデル。写真そのものは公式参照先で確認。</p></figure>
```
Attention → Value → Explanation → Evidence → Decision。製品写真と主題、利用価値、機能・理由、性能データ、比較・価格・選択。これはApple公式の5段階理論ではない。販売促進と利用時のHIGは目的が異なる。参照例は末尾の公式ページ。サイトは更新される。
## 2.8 ノーマンのApple批判 [N7,N8]
2015年の共著論考では、ミニマルな見た目のために手掛かりが失われること、不可視ジェスチャーなどを問題視した。Appleの公式原則・実際の製品・外観の模倣を区別する。美しさと発見可能性が競合するなら受信者の目的・安全・理解で決める。
# PART 03｜統合（Gやん独自案）
## 3.1 比較と役割
| 層 | Norman | Apple |
|---|---|---|
| 思想 | 人間中心・理解可能性 | 意味のある体験・主体性 |
| 認知 | メンタルモデル・感情 | PACE・文脈・共感 |
| 原則 | 発見・対応・制約 | 明快・親和性・柔軟性 |
| 構造 | 概念モデル・因果 | 階層・段階的開示 |
| 言語 | 意味・手掛かり | UX Writing・Voice/Tone |
| 視覚 | Signifier・Mapping | 文字・色・配置 |
| 行動 | 7段階・実行の隔たり | 操作・ナビゲーション |
| 評価 | Feedback・評価の隔たり | 状態・回復 |
Norman＝WHY、Apple＝HOWは学習用の近似。両者とも思想と実践を持つ。
## 3.2 統合コミュニケーションモデル
### 図・デモ：統合コミュニケーションモデル（VIS-integrated）
- 表現型: flow
- 意図・視覚的な意味: FeedbackからSender/Encodingへ戻る。実際の認知は並列的・反復的。
```mermaid
flowchart TD
  n0["SENDER｜発信者の意図・目的"]
  n1["ENCODING｜言語＋視覚＋構造＋インタラクション"]
  n2["DECODING｜注意→知覚→解釈→既存知識との統合→理解"]
  n3["OUTCOME｜判断・行動・確認"]
  n4["FEEDBACK｜修正・再理解"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n4
  n4 -. 修正 .-> n0
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-integrated"><figcaption><strong>統合コミュニケーションモデル</strong></figcaption><div class="flow"><div class="node">SENDER｜発信者の意図・目的</div><span aria-hidden="true" class="arrow">↓</span><div class="node">ENCODING｜言語＋視覚＋構造＋インタラクション</div><span aria-hidden="true" class="arrow">↓</span><div class="node">DECODING｜注意→知覚→解釈→既存知識との統合→理解</div><span aria-hidden="true" class="arrow">↓</span><div class="node">OUTCOME｜判断・行動・確認</div><span aria-hidden="true" class="arrow">↓</span><div class="node">FEEDBACK｜修正・再理解</div></div><p class="sub">↺ フィードバックを上位の設計判断に戻す</p><p class="sub">FeedbackからSender/Encodingへ戻る。実際の認知は並列的・反復的。</p></figure>
```
発信者の目的→符号化（言語、視覚、構造、インタラクション）→受信者の注意・知覚・解釈・既存知識との統合・理解→判断・行動・確認。フィードバックから設計・理解を修正する。直線的な認知過程を実証したモデルではなく設計分析のための枠組み。
## 3.3 言語と視覚の相補性
### 図・デモ：言語と視覚の役割（VIS-channels）
- 表現型: compare
- 意図・視覚的な意味: 対立ではなく相補。得意領域は重複する。
```json
{
  "id": "channels",
  "kind": "compare",
  "items": [
    [
      "Language 言語",
      "定義・理由・条件・指示・抽象概念・正確な値"
    ],
    [
      "Visual 視覚",
      "全体像・位置・大小・優先度・パターン・傾向・動き・印象"
    ]
  ],
  "note": "対立ではなく相補。得意領域は重複する。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-channels"><figcaption><strong>言語と視覚の役割</strong></figcaption><div class="tiles"><div class="tile"><strong>Language 言語</strong><p>定義・理由・条件・指示・抽象概念・正確な値</p></div><div class="tile"><strong>Visual 視覚</strong><p>全体像・位置・大小・優先度・パターン・傾向・動き・印象</p></div></div><p class="sub">対立ではなく相補。得意領域は重複する。</p></figure>
```
言語は定義、理由、条件、例外、具体的指示、抽象概念、正確な値に強い。視覚は全体、位置、大小、優先順位、パターン、傾向、動き、印象に強い。両者の得意領域は重なり、文字そのものも視覚要素。重複は意味の補強やアクセシビリティに必要な場合だけ採用する。
### 図・デモ：同じ数値を3つの形式で（VIS-compare）
- 表現型: comparechart
- 意図・視覚的な意味: 文章だけ＝正確だが比較に読解が必要。図だけ＝大小は分かるが対象・値が不明。統合＝意味と大小を同時に伝える。棒は0起点、比率1:1.248。架空データ。
```json
{
  "id": "compare",
  "kind": "comparechart",
  "items": [
    [
      "10月",
      10000
    ],
    [
      "11月",
      12480
    ]
  ],
  "note": "文章だけ＝正確だが比較に読解が必要。図だけ＝大小は分かるが対象・値が不明。統合＝意味と大小を同時に伝える。棒は0起点、比率1:1.248。架空データ。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-compare"><figcaption><strong>同じ数値を3つの形式で</strong></figcaption><div class="compare-tabs" role="group" aria-label="表示形式"><button type="button" data-mode="0" aria-pressed="false">言語のみ</button><button type="button" data-mode="1" aria-pressed="false">視覚のみ</button><button type="button" data-mode="2" aria-pressed="true">統合</button></div><div data-panel="0" hidden><p>10月10,000人、11月12,480人。2,480人増加、前月比+24.8%。</p></div><div data-panel="1" hidden><svg viewBox="0 0 300 160" role="img" aria-label="2本の棒の大小関係"><path d="M28 135H280" stroke="currentColor" opacity=".4"/><rect x="65" y="55" width="65" height="80" rx="3" fill="#94a3b8"/><rect x="177" y="35.16" width="65" height="99.84" rx="3" fill="#4f46b8"/></svg></div><div data-panel="2"><div class="hero">12,480人</div><p>前月比 +24.8%</p><svg viewBox="0 0 300 160" role="img" aria-label="10月10000人、11月12480人"><path d="M28 135H280" stroke="currentColor" opacity=".4"/><rect x="65" y="55" width="65" height="80" rx="3" fill="#94a3b8"/><rect x="177" y="35.16" width="65" height="99.84" rx="3" fill="#4f46b8"/><g fill="currentColor" font-size="11" text-anchor="middle"><text x="97" y="48">10,000</text><text x="209" y="28">12,480</text><text x="97" y="151">10月</text><text x="209" y="151">11月</text></g></svg></div><p class="sub">文章だけ＝正確だが比較に読解が必要。図だけ＝大小は分かるが対象・値が不明。統合＝意味と大小を同時に伝える。棒は0起点、比率1:1.248。架空データ。</p></figure>
```
## 3.4 統合12原則
| ID | 原則 | 判断基準 | 由来 |
|---|---|---|---|
| P01 | Purpose 目的性 | 何を理解・判断・実行できるようにするか | A1,A2 |
| P02 | Audience 受信者中心 | 知識・状況・感情・能力に適応する | N1,A2 |
| P03 | Clarity 明快性 | 曖昧さを減らし意味を特定する | N4,A2,A6 |
| P04 | Hierarchy 階層性 | 重要度・順序・視覚的強弱を対応させる | A2,A5,A7 |
| P05 | Coherence 構造的整合 | 全体・部分・因果・対応を明確にする | N1,N3 |
| P06 | Discoverability 発見可能性 | 必要な情報・操作を見つけられる | N1,N7 |
| P07 | Familiarity 親和性 | 既存知識・慣習を活かす | N1,A1 |
| P08 | Consistency 一貫性 | 同じ意味を同じ語・形・色・操作で示す | N6,A1,A6 |
| P09 | Economy 必要十分性 | 不要な情報を減らし必要な複雑性を保つ | N5,A1,A4 |
| P10 | Contextuality 文脈適合性 | 適切な場所・タイミングで提示する | A2 |
| P11 | Accessibility アクセス可能性 | 多様な身体・認知・環境で利用可能にする | A1,A7 |
| P12 | Agency & Feedback 主体性と反応 | 判断・行動・結果確認・回復を支援する | N1,A1 |
抽象度による再分類：思想＝P01–02、認知＝P03・P06–07、構造＝P04–05・P09、表現＝P08・P10–11、成果＝P12。横断原則（特にP11）は全層で適用する。責任・安全・プライバシーはP01/P02/P12を含む全層の制約であり、12原則に吸収して省略してはいけない。
# PART 04｜設計と評価
## 4.1 制作の8ステップ
### 図・デモ：制作の8ステップ（VIS-workflow）
- 表現型: flow
- 意図・視覚的な意味: 8から問題のある層へ戻る。
```mermaid
flowchart TD
  n0["目的"]
  n1["受信者"]
  n2["情報分解"]
  n3["優先順位"]
  n4["概念モデル"]
  n5["表現手段"]
  n6["言語・視覚実装"]
  n7["評価・反復"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n4
  n4 --> n5
  n5 --> n6
  n6 --> n7
  n7 -. 修正 .-> n0
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-workflow"><figcaption><strong>制作の8ステップ</strong></figcaption><div class="flow"><div class="node">目的</div><span aria-hidden="true" class="arrow">↓</span><div class="node">受信者</div><span aria-hidden="true" class="arrow">↓</span><div class="node">情報分解</div><span aria-hidden="true" class="arrow">↓</span><div class="node">優先順位</div><span aria-hidden="true" class="arrow">↓</span><div class="node">概念モデル</div><span aria-hidden="true" class="arrow">↓</span><div class="node">表現手段</div><span aria-hidden="true" class="arrow">↓</span><div class="node">言語・視覚実装</div><span aria-hidden="true" class="arrow">↓</span><div class="node">評価・反復</div></div><p class="sub">↺ フィードバックを上位の設計判断に戻す</p><p class="sub">8から問題のある層へ戻る。</p></figure>
```
1. Define Purpose：目的と成果を定義する。
2. Analyze Audience：前提知識・専門性・環境・疑問を把握する。
3. Decompose Information：主題・定義・理由・構造・例・根拠・条件・行動に分解する。
4. Establish Hierarchy：最重要・次・詳細に分類する。
5. Build Mental Model：全体と部分、因果、対応を構造化する。
6. Select Media：情報の性質に適した表現を選ぶ。
7. Design Expression：言語・グリッド・色・文字・UIを設計する。
8. Evaluate & Iterate：理解・行動・回復を検証して上位層から修正する。
## 4.2 表現手段の選択
| 情報の性質 | 適した表現 |
|---|---|
| 概念・定義 | 短文＋例 |
| 全体構造 | 構造図・概念マップ |
| 因果 | ラベル付き矢印の図 |
| 時系列 | タイムライン |
| 分岐のある処理 | フローチャート |
| 人の手順 | 番号付き手順 |
| 複数対象の比較 | 比較表 |
| 数値の大小 | 棒グラフ |
| 時間的な変化 | 折れ線 |
| 構成比 | 積み上げ棒・少数カテゴリなら円 |
| 空間 | 地図・模式図 |
| 外見・質感 | 写真・イラスト |
| 動作・形状変化 | 動画・アニメーション |
| 条件・例外・注意 | 明確な文章・ラベル |
| 行動・選択 | ボタン・入力UI |
先に受信者の疑問、関係の種類、必要な精度、利用状況を特定してから表現を選ぶ。図が増えるだけなら文章の方がよい場合もある。
## 4.3 ケーススタディ：Noe Shiftica（架空の改善案）
### 図・デモ：Web制作のBefore / After（VIS-landing）
- 表現型: landing
- 意図・視覚的な意味: 同じ情報を技術列挙と受信者価値中心の構成で比較。紫はブランドのアクセント例。
```json
{
  "id": "landing",
  "kind": "landing",
  "items": [
    [
      "BEFORE",
      "Web制作サービス",
      "Next.js、TypeScript、Tailwind CSS、Payload CMS、PostgreSQLを使用した高速かつ高品質なサイト。SEOとレスポンシブ対応。",
      "お問い合わせ"
    ],
    [
      "AFTER",
      "育てられる、Webサイト。",
      "公開して終わりではなく、自分で情報を更新し事業に合わせて育てられるサイトを。",
      "快適な表示速度／自分で更新／事業に合わせて拡張",
      "サービスを見る"
    ]
  ],
  "note": "同じ情報を技術列挙と受信者価値中心の構成で比較。紫はブランドのアクセント例。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-landing"><figcaption><strong>Web制作のBefore / After</strong></figcaption><div class="tiles"><div class="example "><small>BEFORE</small><h3>Web制作サービス</h3><p>Next.js、TypeScript、Tailwind CSS、Payload CMS、PostgreSQLを使用した高速かつ高品質なサイト。SEOとレスポンシブ対応。</p><span class="sample-button">お問い合わせ</span></div><div class="example brand"><small>AFTER</small><h3>育てられる、Webサイト。</h3><p>公開して終わりではなく、自分で情報を更新し事業に合わせて育てられるサイトを。</p><p>✓ 快適な表示速度<br>✓ 自分で更新<br>✓ 事業に合わせて拡張</p><span class="sample-button">サービスを見る</span></div></div><p class="sub">同じ情報を技術列挙と受信者価値中心の構成で比較。紫はブランドのアクセント例。</p></figure>
```
左は技術名を列挙。右は自分で更新でき、成長に合わせて育てられるという価値を先に提示。技術の詳細は関心に応じて別の層で提供する。実際のサービスの保証・実績を示すものではない。
## 4.4 評価チェックリスト（23項目）
### 図・デモ：評価チェックリスト（23項目）（VIS-audit）
- 表現型: audit
- 意図・視覚的な意味: チェックは自己評価補助。重要問題を合計で隠さない。
**思想・目的**
- [ ] 伝達目的が明確
- [ ] 受信者の知識・目的・状況を考慮
- [ ] 受信者が得る価値を定義
**情報構造**
- [ ] 最重要情報をすぐに発見
- [ ] 優先順位が明確
- [ ] 関連情報をグループ化
- [ ] 全体像と部分の関係を理解
- [ ] 詳細情報を必要に応じて提示
**言語**
- [ ] 平易で具体的な言葉
- [ ] 専門用語に必要な説明
- [ ] 用語を統一
- [ ] 理由・背景・条件を説明
- [ ] 不要な反復を排除
- [ ] 文脈に適したトーン
**視覚**
- [ ] 視覚的強弱と重要度が一致
- [ ] 余白・整列・グループに意味
- [ ] 色・アイコンの意味が一貫
- [ ] 言語と視覚が補完
- [ ] 色・動きだけに意味を依存させない
**理解・行動・評価**
- [ ] 次の行動が分かる
- [ ] 行動の結果・状態が分かる
- [ ] 問題の対処方法が分かる
- [ ] 実際の受信者が目的を達成できるか検証
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-audit"><figcaption><strong>評価チェックリスト（23項目）</strong></figcaption><p aria-live="polite"><strong id="score">0 / 23</strong></p><progress id="audit-progress" value="0" max="23"></progress><h4>思想・目的</h4><label class="check"><input type="checkbox" data-audit> 伝達目的が明確</label><label class="check"><input type="checkbox" data-audit> 受信者の知識・目的・状況を考慮</label><label class="check"><input type="checkbox" data-audit> 受信者が得る価値を定義</label><h4>情報構造</h4><label class="check"><input type="checkbox" data-audit> 最重要情報をすぐに発見</label><label class="check"><input type="checkbox" data-audit> 優先順位が明確</label><label class="check"><input type="checkbox" data-audit> 関連情報をグループ化</label><label class="check"><input type="checkbox" data-audit> 全体像と部分の関係を理解</label><label class="check"><input type="checkbox" data-audit> 詳細情報を必要に応じて提示</label><h4>言語</h4><label class="check"><input type="checkbox" data-audit> 平易で具体的な言葉</label><label class="check"><input type="checkbox" data-audit> 専門用語に必要な説明</label><label class="check"><input type="checkbox" data-audit> 用語を統一</label><label class="check"><input type="checkbox" data-audit> 理由・背景・条件を説明</label><label class="check"><input type="checkbox" data-audit> 不要な反復を排除</label><label class="check"><input type="checkbox" data-audit> 文脈に適したトーン</label><h4>視覚</h4><label class="check"><input type="checkbox" data-audit> 視覚的強弱と重要度が一致</label><label class="check"><input type="checkbox" data-audit> 余白・整列・グループに意味</label><label class="check"><input type="checkbox" data-audit> 色・アイコンの意味が一貫</label><label class="check"><input type="checkbox" data-audit> 言語と視覚が補完</label><label class="check"><input type="checkbox" data-audit> 色・動きだけに意味を依存させない</label><h4>理解・行動・評価</h4><label class="check"><input type="checkbox" data-audit> 次の行動が分かる</label><label class="check"><input type="checkbox" data-audit> 行動の結果・状態が分かる</label><label class="check"><input type="checkbox" data-audit> 問題の対処方法が分かる</label><label class="check"><input type="checkbox" data-audit> 実際の受信者が目的を達成できるか検証</label><button type="button" id="reset-audit">リセット</button><p class="sub">チェックは自己評価補助。重要問題を合計で隠さない。</p></figure>
```
このチェック数は科学的な評価尺度ではない。重要な失敗を単純合計で相殺しない。実際の読者が自分の言葉で説明できるか、情報を探せるか、操作を達成できるかを観察する。誤解率、タスク成功率、発見までの時間、エラーからの回復、利用者の感想も目的に応じて記録する。
# PART 05｜Swiss Designとカタログへの接続（応用）
### 図・デモ：3つの設計領域（VIS-swiss）
- 表現型: flow
- 意図・視覚的な意味: 学習上の役割分担。領域は重複する。
```mermaid
flowchart TD
  n0["Don Norman｜認知科学・理解の原理"]
  n1["Apple｜コミュニケーション・体験設計"]
  n2["Swiss Design｜グリッド・文字・空間の視覚秩序"]
  n0 --> n1
  n1 --> n2
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-swiss"><figcaption><strong>3つの設計領域</strong></figcaption><div class="flow"><div class="node">Don Norman｜認知科学・理解の原理</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Apple｜コミュニケーション・体験設計</div><span aria-hidden="true" class="arrow">↓</span><div class="node">Swiss Design｜グリッド・文字・空間の視覚秩序</div></div><p class="sub">学習上の役割分担。領域は重複する。</p></figure>
```
Normanは認知の原理、Appleは伝達・体験の設計、Swiss Designは視覚的秩序の文法（グリッド・タイポグラフィ・空間・コントラスト）。互いに重なるが、設計判断の役割分担として有用。
既存design-catalogの4柱への接続候補：info＝静的な情報構造・優先度・伝達形式、visual＝文字・色・形・余白・視覚符号、flow＝行動・ナビゲーション・状態の時間構造、motion＝時間を使った表現。これは既存スキーマの変更提案ではない。抽象原則と再利用可能な具体パターンを混同しない。
# PART 06｜最上位の問い
### 図・デモ：理解をつくる5つの問い（VIS-essence）
- 表現型: tiles
- 意図・視覚的な意味: 独自の最上位チェック。
```json
{
  "id": "essence",
  "kind": "tiles",
  "items": [
    [
      "Meaning",
      "何を意味する？"
    ],
    [
      "Relationship",
      "何と何が関係する？"
    ],
    [
      "Priority",
      "何が最重要？"
    ],
    [
      "Context",
      "なぜ今必要？"
    ],
    [
      "Action",
      "理解した結果何ができる？"
    ]
  ],
  "note": "独自の最上位チェック。"
}
```
**再現用HTML/SVG（静的構造＋操作用属性。人間版に操作スクリプトあり）：**
```html
<figure id="vis-essence"><figcaption><strong>理解をつくる5つの問い</strong></figcaption><div class="tiles"><div class="tile"><strong>Meaning</strong><p>何を意味する？</p></div><div class="tile"><strong>Relationship</strong><p>何と何が関係する？</p></div><div class="tile"><strong>Priority</strong><p>何が最重要？</p></div><div class="tile"><strong>Context</strong><p>なぜ今必要？</p></div><div class="tile"><strong>Action</strong><p>理解した結果何ができる？</p></div></div><p class="sub">独自の最上位チェック。</p></figure>
```
Meaning：何を意味する？ Relationship：何と何が関係する？ Priority：何が最重要？ Context：なぜ今必要？ Action：理解した結果何ができる？
# PART 07｜比較・統合時の申し送り
現時点では独立した研究候補。クラやんの研究資料が揃った後、両者のソースと主張を照合し、共通部分、固有の洞察、矛盾、根拠不足、欠落、既存カタログとの重複を分ける。Gやんとクラやんはそれぞれ独立に統合案を作る。採用の決定はあずま。原資料を上書きしない。
比較単位は原則ID、主張、適用条件、例外、出典、視覚表現、検証方法。新しい公式原則と独自の推論を混同しない。安全・主体性・アクセス可能性・必要な情報を、見た目のために犠牲にしない。
# 出典・原資料
[N1] Don Norman, The Design of Everyday Things, revised and expanded, Basic Books, 2013, ISBN 9780465050659. https://jnd.org/
[N2] Don Norman, Emotional Design, Basic Books, 2004, ISBN 9780465051366. https://jnd.org/
[N3] Design as Communication — https://jnd.org/design-as-communication/
[N4] Signifiers, not affordances — https://jnd.org/signifiers-not-affordances/
[N5] Simplicity Is Not the Answer — https://jnd.org/simplicity-is-not-the-answer/
[N6] Affordances and Design — https://jnd.org/affordances-and-design/
[N7] Gestural Interfaces — https://jnd.org/gestural-interfaces-a-step-backwards-in-usability/
[N8] How Apple is Giving Design a Bad Name — https://jnd.org/how-apple-is-giving-design-a-bad-name/
[A1] HIG Design principles — https://developer.apple.com/design/human-interface-guidelines/design-principles/ ; WWDC26 — https://developer.apple.com/videos/play/wwdc2026/250/
[A2] Writing for interfaces (WWDC22) — https://developer.apple.com/videos/play/wwdc2022/10037/ ; 日本語 — https://developer.apple.com/jp/videos/play/wwdc2022/10037/
[A3] Add personality to your app through UX writing (WWDC24) — https://developer.apple.com/videos/play/wwdc2024/10140/
[A4] Make a big impact with small writing changes (WWDC25) — https://developer.apple.com/videos/play/wwdc2025/404/
[A5] Design foundations from idea to interface (WWDC25) — https://developer.apple.com/videos/play/wwdc2025/359/
[A6] HIG Writing — https://developer.apple.com/design/human-interface-guidelines/writing ; Apple Style Guide — https://support.apple.com/guide/applestyleguide/welcome/web
[A7] HIG Typography — https://developer.apple.com/design/human-interface-guidelines/typography ; Layout — https://developer.apple.com/design/human-interface-guidelines/layout ; Color — https://developer.apple.com/design/human-interface-guidelines/color ; Icons — https://developer.apple.com/design/human-interface-guidelines/icons ; Accessibility — https://developer.apple.com/design/human-interface-guidelines/accessibility
[A8] HIG Charts — https://developer.apple.com/design/human-interface-guidelines/charts ; Motion — https://developer.apple.com/design/human-interface-guidelines/motion
[A9] Apple iPhone — https://www.apple.com/jp/iphone/ ; Compare — https://www.apple.com/jp/iphone/compare/
調査範囲：公開一次資料と著書の参照可能な内容。全著作・非公開規則を網羅していない。保存時にN3–N8の公開論考、A1–A5の公式ページを再確認した（N1/N2は書誌参照、その他は参照先）。会話の画像検索プレビューの画像バイナリや元の対話UIそのものは取得できないため、図解・UI例・関係・配色の意味・数値・操作状態を自作の再現可能な表現に置き換え、写真等の参照先を明記した。

## AI向け実装・統合メモ
- すべての VIS ID を保持し、図のノード・順序・エッジ・ラベル・単位・比較基準・色の意味・操作状態を統合先に移す。HTMLを実行できないモデルもJSON・Mermaid・説明で復元可能。
- 視覚例の色・寸法は例示値であり、正式なデザイントークンではない。
- 制作物が文章だけの場合も、関係・優先度・文脈・行動を失わない。
- ソース原則、Gやんの応用、実測されていない仮説を識別する。出典が未確認ならそのまま未確認とする。
- 現在のカタログは schema / spec が正本。この資料の原則ID・視覚IDをカタログの固定語彙に直接追加しない。
- 同じ研究の人間版には29個の視覚例（図・比較・操作例）と全本文を収録。画像検索のサムネイル原物は未取得。元の会話のUIは再構成であり完全な画面複製ではない。
