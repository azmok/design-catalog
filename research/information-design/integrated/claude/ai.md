---
author: Claude (クラやん)
created: 2026-12-06
status: integration-candidate
language: ja
human_companion: human.html
inputs:
  - ../../chatgpt/ai.md（Gやん案・551cc59）
  - ../../claude/ai.md（クラやん案・72a5608）
---

# 情報デザインの統合案 — Don Norman × Apple（クラやん版）
作成：クラやん（Claude）｜2026-12-06 JST｜状態：統合案・未採用（Gやん版の統合案と並べて、あずまが採用を決める）

## 00｜結論と読み方

- 結論：ノーマンは「受け手がどう理解するか」（思想・認知・原則）を、Apple は「それをどう組み、どう書き、どう見せるか」（構造・表現・仕様）を厚く書いている。両案ともこの見立てで一致しており、統合案では Gやん案の6層の梯子を土台に、クラやん案の「ノーマン＝上、Apple＝下、原則の段で重なる」という配置を重ねた
- 統合で足したもの：両案の照合表、6層の統合ラダー、送り手から受け手までの統合モデル、統合12原則（Gやん案の12原則とクラやん案の対応表を組み直したもの）、6層で並べたチェックリスト、両案の扱いの記録
- 原資料（`../../chatgpt/`・`../../claude/`）は変えていない。Gやん案の29個の視覚例は、付録Aにデータ（JSON・Mermaid）を全部移した。再現用の HTML は Gやん案の原本にある
- 出所の印：本文の `[N1]` などは出典 ID（末尾の一覧）。解釈や独自の枠組みには、どちらの案から来たかを〔G〕〔C〕〔統合〕で付けた。〔統合〕はこの統合案で新しく組んだもの
- 一次情報の確認：Gやん案だけが引いていた出典のうち、WWDC24「Add personality…」、WWDC25「Design foundations…」、WWDC26「Principles of great design」（文字起こし）、HIG の Charting data と Motion、ノーマンとニールセンの「Gestural Interfaces」（2010）は、統合の前にクラやんが読んで確かめた。読めていない出典は末尾に書いた

## 01｜照合の結果

### 1.1 共通部分（両案が同じことを言っている）

| 項目 | 両案の主張 | 出典 |
| --- | --- | --- |
| デザインはコミュニケーション | 作り手の意図は製品（システムイメージ）を通してしか受け手に届かない | [N1][N3] |
| 7つの基本原則 | 発見可能性・フィードバック・概念モデル・アフォーダンス・シグニファイア・マッピング・制約 | [N1][N4] |
| 行為の7段階と2つの淵 | 実行の淵（どうすれば）と評価の淵（うまくいった？） | [N1] |
| 感情の3レベル | 本能・行動・内省。順番に進むものではなく相互に作用する | [N2] |
| Apple の8原則 | 2026年の HIG の Purpose〜Delight。旧来の Clarity・Deference・Depth とは分けて扱う | [A1][A2] |
| PACE | Purpose・Anticipation・Context・Empathy | [A4] |
| Voice と Tone | 声は一定、トーンは状況で変える | [A3][A5] |
| 書き方の小さな改善 | 埋め草を削る、繰り返さない、理由を先に、用語リスト | [A6] |
| 文字・色の規則 | 書体を絞り、サイズ・ウェイトで階層。色だけに頼らない | [A9][A10] |
| 2015年の批判 | 美しさのために手がかり・発見可能性が失われたという批判 | [N9] |
| 抽象度の役割分担 | ノーマン＝なぜ、Apple＝どう、は学習用の近似で、両者とも思想と実践を持つ | 〔G〕〔C〕 |

### 1.2 Gやん案だけにあったもの（統合案に採った）

- 認知の層を独立させた6層の梯子（クラやん案は認知を「構造」の段に入れていて、分け方があいまいだった）〔G〕
- 送り手→符号化→解読→結果→フィードバックの統合コミュニケーションモデル〔G〕
- 言語と視覚の得意分野の比較（言語＝定義・理由・条件・正確な値、視覚＝全体・位置・大小・傾向）と、同じ数値を3形式で見せる比較〔G〕
- 統合12原則、制作の8ステップ、表現手段の選択表、23項目のチェックリスト、最上位の5つの問い〔G〕
- ノーマンとニールセンの2010年の論考（技術に依存しない7原則）[N8]、WWDC24 の Voice の4性質（明快・簡潔・親しみ・役立つ）[A5]、WWDC25 の 構造→ナビゲーション→内容→視覚 の順 [A8]、HIG の Charts／Motion [A15][A16]
- Apple の製品ページの情報の流れ（観察からの再構成。公式理論ではない）〔G〕[A20]
- スイスデザインとカタログの4本の柱への接続案〔G〕
- 日本語の文言例（Gやんの作例。Apple の原文ではない）〔G〕

### 1.3 クラやん案だけにあったもの（統合案に採った）

- 2026年の8原則のうち Agency・Familiarity の中身が、2015年の批判点（回復・フィードバック）と重なるという対応。ただし因果は不明〔C〕
- ノーマンの概念 → Apple の実装（言語・視覚）の対応表〔C〕
- 「言葉を形の失敗の後始末に使わない」という両者の一致（ノーマンの貼り紙の話と、HIG の「言葉で解けない頻発エラーは操作を見直す」）〔C〕
- HIG の具体値（本文17pt／最小11pt、35%のディミングなど）と、避ける文言／推奨文言の対照表（英語・Apple 原文）[A3][A4][A7][A9][A12]
- Liquid Glass の機能レイヤーと内容レイヤーの2層構造、意味で定義された色 [A10][A12][A17]
- WWDC26 の命名の3基準 [A7]、HIG Feedback の具体例 [A13]
- ノーマンの Apple 在籍（1993年〜）と、2007年の「シンプルさは過大評価」論 [N5][N11]
- 人間中心設計の4原則 [N10]

### 1.4 食い違いと、統合案での扱い

| 論点 | Gやん案 | クラやん案 | 統合案での扱い |
| --- | --- | --- | --- |
| 梯子の段数 | 6層（思想・認知・原則・構造・表現・実装） | 5段（世界観・原則・構造・規則・仕様） | 6層を採る。認知を独立させた方が、ノーマンの中心（概念モデル・7段階・2つの淵）の居場所がはっきりする。名前は「目的・思想／認知／原則／構造／表現／仕様と評価」に揃えた〔統合〕 |
| 両者の重なる段 | 「Norman＝WHY、Apple＝HOW は近似」とだけ書く | 「L3（構造）で接続」 | 6層では「原則」の段で重なる、に直した。ノーマンの7原則と Apple の8原則がどちらも厚い〔統合〕 |
| フィードバックの居場所（Apple） | Agency に回復、ほかに Feedback の項 | HIG では Familiarity に「明確なフィードバック」 | どちらも正しい。HIG の文面は Familiarity の下、WWDC26 の講演では Craft の「すぐ返る自然なフィードバック」として語られる [A1][A2] |
| シンプルさの出典 | 「Simplicity Is Not the Answer」（2008） | 「Simplicity Is Highly Overrated」（2007） | 両方を残す。2007年の主張を2008年に補った続き [N5][N6] |
| 色の例 | 一般的な配色（Apple 固有ではないと明記） | Apple のシステムカラーと意味で定義された色 | 両方を残し、役割を分けた。意味の割り当ては一般例、値は Apple のシステムカラーを使う |
| 折れ線グラフの軸 | VIS-chart に「0起点の軸」 | 記述なし | 棒グラフは0起点が前提、折れ線は変化を見せるため0起点でなくてよい、というのが一般的な可視化の慣習。一次出典は未確認なので、統合案では「棒は0起点、折れ線は範囲を明示」と書くだけにした〔統合〕 |

### 1.5 根拠が弱いところ

- Gやん案の [N1][N2]（本の内容）は書誌参照のみ。統合案では、ノーマン本人のエッセイと DOET 第1章で確かめられる主張を優先した
- Gやん案の [A7] に含まれる HIG の Icons・Accessibility、Apple の製品ページ [A20] は、統合のときにクラやんは読み直していない（未確認）
- 抽象度の梯子、統合12原則、チェックリスト、5つの問いは、どれも独自の枠組みで、検証された尺度ではない（両案とも明記）

### 1.6 両案とも足りないところ

- 日本語の UI 文の書き方（Apple の日本語版スタイルガイドや、日本語の HIG）を読んでいない。あずまの制作は日本語が中心なので、次に調べる価値が高い
- Apple Style Guide は名前を挙げただけで、中身を読んでいない
- HIG の Accessibility のページを、どちらも細かく読んでいない
- ノーマンの『Design for a Better World』（2023）を一次情報で読んでいない

## 02｜統合ラダー（6層）

上ほど抽象（なぜ）、下ほど具体（何を・いくつで）。下の層は上の層の目的に従う。抽象度は設計の考え方の階層で、脳の処理の順番でも、カタログの粒度タグでもない〔G〕。

### 図・デモ：統合ラダー（VIS-ladder6）
- 表現型: 3列×6行のラダー（左＝ノーマン、中央＝層の名前、右＝Apple）
- 意図・視覚的な意味: 色付きの枠＝その側が特に厚く書いている層。ノーマンは上の3層、Apple は下の3層が色付きで、「原則」の層だけ両側が色付き＝重なり
- 図の題（結論）: 「ノーマンは上の3層、Appleは下の3層を厚く書く。原則の層で重なる」

```mermaid
flowchart LR
  subgraph N["ドン・ノーマン"]
    N1["1 目的・思想：デザイン＝不在の会話 / 悪いのは人ではなく設計"]:::hot
    N2["2 認知：概念モデル・システムイメージ / 7段階・2つの淵・感情3レベル"]:::hot
    N3["3 原則：7原則 / ジェスチャー論の7原則"]:::hot
    N4["4 構造：知識を世界に置く / 制約とマッピング"]
    N5["5 表現：シグニファイア / エラーの2分類"]
    N6["6 仕様と評価：ドア・コンロの事例 / 実際の人で確かめる"]
  end
  subgraph A["Apple"]
    A1["1 目的・思想：Purpose・Responsibility / 言葉は体験の一部"]
    A2["2 認知：PACE（状況と共感） / Voice×Tone"]
    A3["3 原則：8つの設計原則（2026）/ 回復・フィードバック"]:::hot
    A4["4 構造：構造→ナビ→内容→視覚 / 機能層と内容層"]:::hot
    A5["5 表現：動詞のラベル・直し方を示す / 文字の階層・色だけに頼らない"]:::hot
    A6["6 仕様と評価：本文17pt・最小11pt / 避ける／推奨の文言対照"]:::hot
  end
  N3 <-->|重なり| A3
  classDef hot stroke-width:2px;
```

**構造化データ（JSON）：**

```json
{
  "id": "ladder6",
  "title": "ノーマンは上の3層、Appleは下の3層を厚く書く。原則の層で重なる",
  "axis": { "vertical": "上＝抽象、下＝具体" },
  "rows": [
    { "level": 1, "name": "目的・思想", "question": "何のために伝えるか",
      "norman": { "main": "デザイン＝不在の会話", "sub": "悪いのは人ではなく設計", "emphasis": true },
      "apple":  { "main": "Purpose・Responsibility", "sub": "言葉は体験の一部", "emphasis": false } },
    { "level": 2, "name": "認知", "question": "受け手はどう意味をつくるか",
      "norman": { "main": "概念モデル・システムイメージ", "sub": "7段階・2つの淵・感情3レベル", "emphasis": true },
      "apple":  { "main": "PACE（状況と共感）", "sub": "Voice×Tone", "emphasis": false } },
    { "level": 3, "name": "原則", "question": "何を守るか",
      "norman": { "main": "7原則", "sub": "ジェスチャー論の7原則", "emphasis": true },
      "apple":  { "main": "8つの設計原則（2026）", "sub": "回復・フィードバック", "emphasis": true } },
    { "level": 4, "name": "構造", "question": "どう分け、関係づけ、並べるか",
      "norman": { "main": "知識を世界に置く", "sub": "制約とマッピング", "emphasis": false },
      "apple":  { "main": "構造→ナビ→内容→視覚", "sub": "機能層と内容層", "emphasis": true } },
    { "level": 5, "name": "表現", "question": "言語・文字・色・形でどう伝えるか",
      "norman": { "main": "シグニファイア", "sub": "エラーの2分類", "emphasis": false },
      "apple":  { "main": "動詞のラベル・直し方を示す", "sub": "文字の階層・色だけに頼らない", "emphasis": true } },
    { "level": 6, "name": "仕様と評価", "question": "いくつで作り、どう確かめるか",
      "norman": { "main": "ドア・コンロの事例", "sub": "実際の人で確かめる", "emphasis": false },
      "apple":  { "main": "本文17pt・最小11pt", "sub": "避ける／推奨の文言対照", "emphasis": true } }
  ],
  "legend": "色付きの枠＝その側が特に厚く書いている層（原則の層で重なる）",
  "geometry": { "viewBox": "0 0 760 572", "columns_x": { "norman": [24, 304], "level": [316, 444], "apple": [456, 736] }, "row_y_top_first": 88, "row_step": 72, "box_height": 56 },
  "note": "色・寸法は図の再現用の例示値。正式なデザイントークンではない"
}
```

**再現用 SVG（静的）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 572" width="760" height="572" role="img" aria-label="ノーマンは上の3層、Appleは下の3層を厚く書く。原則の層で重なる" style="font-family:inherit;width:100%;height:auto"><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">ノーマンは上の3層、Appleは下の3層を厚く書く。原則の層で重なる</text><text x="24" y="70" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">ドン・ノーマン</text><text x="380" y="70" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">抽象</text><text x="456" y="70" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">Apple</text><g data-row="1"><rect x="24" y="88" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="36" y="111" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">デザイン＝不在の会話</text><text x="36" y="130" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">悪いのは人ではなく設計</text><rect x="316" y="88" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="111" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">1</text><text x="380" y="130" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">目的・思想</text><rect x="456" y="88" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="468" y="111" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Purpose・Responsibility</text><text x="468" y="130" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">言葉は体験の一部</text></g><g data-row="2"><rect x="24" y="160" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="36" y="183" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">概念モデル・システムイメージ</text><text x="36" y="202" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">7段階・2つの淵・感情3レベル</text><rect x="316" y="160" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="183" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">2</text><text x="380" y="202" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">認知</text><rect x="456" y="160" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="468" y="183" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">PACE（状況と共感）</text><text x="468" y="202" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">Voice×Tone</text></g><g data-row="3"><rect x="24" y="232" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="36" y="255" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">7原則</text><text x="36" y="274" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">ジェスチャー論の7原則</text><rect x="316" y="232" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="255" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">3</text><text x="380" y="274" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">原則</text><rect x="456" y="232" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="468" y="255" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">8つの設計原則（2026）</text><text x="468" y="274" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">回復・フィードバック</text></g><g data-row="4"><rect x="24" y="304" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="327" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">知識を世界に置く</text><text x="36" y="346" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">制約とマッピング</text><rect x="316" y="304" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="327" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">4</text><text x="380" y="346" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">構造</text><rect x="456" y="304" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="468" y="327" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">構造→ナビ→内容→視覚</text><text x="468" y="346" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">機能層と内容層</text></g><g data-row="5"><rect x="24" y="376" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="399" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">シグニファイア</text><text x="36" y="418" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">エラーの2分類</text><rect x="316" y="376" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="399" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">5</text><text x="380" y="418" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">表現</text><rect x="456" y="376" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="468" y="399" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">動詞のラベル・直し方を示す</text><text x="468" y="418" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">文字の階層・色だけに頼らない</text></g><g data-row="6"><rect x="24" y="448" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="471" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">ドア・コンロの事例</text><text x="36" y="490" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">実際の人で確かめる</text><rect x="316" y="448" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="471" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">6</text><text x="380" y="490" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">仕様と評価</text><rect x="456" y="448" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="468" y="471" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">本文17pt・最小11pt</text><text x="468" y="490" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">避ける／推奨の文言対照</text></g><text x="380" y="526" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">具体</text><text x="24" y="556" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">色付きの枠＝その側が特に厚く書いている層（原則の層で重なる）</text></svg>
```

| 層 | 問い | ノーマン | Apple | 言語情報 | 視覚情報 |
| --- | --- | --- | --- | --- | --- |
| 1 目的・思想 | 何のために伝えるか | デザインはコミュニケーション、悪いのは人でなく設計、人間中心設計 [N1][N3][N10] | Purpose・Responsibility・Delight、言葉は体験の一部 [A1][A3] | 伝えたいことを1文で言えるか | 第一印象と信頼 |
| 2 認知 | 受け手はどう意味をつくるか | 概念モデル、システムイメージ、行為の7段階、2つの淵、知識の置き場所、感情の3レベル [N1][N2] | PACE、Voice と Tone、利用の状況 [A4][A5] | 受け手の疑問の順に並べる | 注意を引く順に並べる |
| 3 原則 | 何を守るか | 7原則、技術に依存しない7原則 [N1][N8] | 8つの設計原則 [A1][A2] | 状態・結果・理由を言葉に | 操作できる場所と状態の変化を見せる |
| 4 構造 | どう分け、関係づけ、並べるか | 知識を世界に置く、制約、マッピング [N1] | 構造→ナビゲーション→内容→視覚、機能レイヤーと内容レイヤー、段階的開示 [A8][A11][A12] | 用語リスト、命名、流れの語の固定 | 読み順、整列、グループ、階層 |
| 5 表現 | 言語・文字・色・形でどう伝えるか | シグニファイア、エラーの2分類 [N1][N4] | 動詞のラベル、直し方を示すエラー、文字の階層、色だけに頼らない [A3][A9][A10] | 動詞・具体語・理由を先に | 書体を絞る、意味で定義した色、アイコン＋ラベル |
| 6 仕様と評価 | いくつで作り、どう確かめるか | 事例、実際の人で確かめる [N1][N10] | 本文17pt・最小11pt、文言の対照、変更履歴 [A3][A9] | 避ける／推奨の文言対照 | pt・色・余白の具体値 |

## 03｜統合モデル：送り手から受け手まで

Gやん案の「送り手→符号化→解読→結果→フィードバック」〔G〕と、ノーマンのシステムイメージと2つの淵 [N1] を1枚にした〔統合〕。作り手が受け手に話せる経路はシステムイメージ（言語・視覚・構造・挙動）しかない。受け手はそこから「どうすれば？」と「うまくいった？」を読み取り、作り手は結果を見て作り直す。

### 図・デモ：統合コミュニケーションモデル（VIS-model）
- 表現型: 左から右への流れ＋2本の淵＋下の反復ループ
- 意図・視覚的な意味: 色付きの枠（システムイメージ）だけが受け手との接点。実行の淵は左→右、評価の淵は右→左。点線は作り手の反復
- 図の題（結論）: 「受け手に届くのはシステムイメージだけ。2つの淵を埋めるのも、そこに置いた手がかり」

```mermaid
flowchart LR
  S["送り手｜目的・概念モデル"] --> I["システムイメージ｜言語・視覚・構造・挙動"]:::hot
  I --> R["受け手｜注意→知覚→解釈→理解"]
  R --> O["行動と結果｜判断・操作・確認"]
  I -. "実行の淵：どうすればできる？（手がかり・対応・制約）" .-> O
  O -. "評価の淵：うまくいった？（フィードバック・概念モデル）" .-> I
  O -. "作り手は結果を見て、目的と表現を直す（反復）" .-> S
  classDef hot stroke-width:2px;
```

**構造化データ（JSON）：**

```json
{
  "id": "model",
  "title": "受け手に届くのはシステムイメージだけ。2つの淵を埋めるのも、そこに置いた手がかり",
  "nodes": [
    { "key": "sender", "main": "送り手", "sub": ["目的・概念モデル"] },
    { "key": "image", "main": "システムイメージ", "sub": ["言語・視覚", "構造・挙動"], "emphasis": true },
    { "key": "receiver", "main": "受け手", "sub": ["注意→知覚", "→解釈→理解"] },
    { "key": "outcome", "main": "行動と結果", "sub": ["判断・操作", "・確認"] }
  ],
  "edges": [
    { "from": "sender", "to": "image", "kind": "flow" },
    { "from": "image", "to": "receiver", "kind": "flow" },
    { "from": "receiver", "to": "outcome", "kind": "flow" },
    { "from": "image", "to": "outcome", "kind": "gulf-execution", "label": "実行の淵：どうすればできる？（手がかり・対応・制約）" },
    { "from": "outcome", "to": "image", "kind": "gulf-evaluation", "label": "評価の淵：うまくいった？（フィードバック・概念モデル）" },
    { "from": "outcome", "to": "sender", "kind": "iteration", "style": "dashed", "label": "作り手は結果を見て、目的と表現を直す（反復）" }
  ],
  "note": "直線的な認知過程を実証したモデルではなく、設計を見直すための枠組み〔G〕"
}
```

**再現用 SVG（静的）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 330" width="760" height="330" role="img" aria-label="受け手に届くのはシステムイメージだけ。2つの淵を埋めるのも、そこに置いた手がかり" style="font-family:inherit;width:100%;height:auto"><defs><marker id="m-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted,#6e6e73)"/></marker><marker id="m-arrow-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--accent,#0a66d8)"/></marker></defs><text x="24" y="32" font-size="14" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">受け手に届くのはシステムイメージだけ。2つの淵を埋めるのも、そこに置いた手がかり</text><rect x="24" y="72" width="154" height="88" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="101.0" y="102" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">送り手</text><text x="101.0" y="124" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">目的・概念モデル</text><rect x="210" y="72" width="154" height="88" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="287.0" y="102" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">システムイメージ</text><text x="287.0" y="124" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">言語・視覚</text><text x="287.0" y="142" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">構造・挙動</text><rect x="396" y="72" width="154" height="88" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="473.0" y="102" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">受け手</text><text x="473.0" y="124" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">注意→知覚</text><text x="473.0" y="142" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">→解釈→理解</text><rect x="582" y="72" width="154" height="88" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="659.0" y="102" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">行動と結果</text><text x="659.0" y="124" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">判断・操作</text><text x="659.0" y="142" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">・確認</text><path d="M180 116.0L208 116.0" style="fill:none;stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#m-arrow)"/><path d="M366 116.0L394 116.0" style="fill:none;stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#m-arrow)"/><path d="M552 116.0L580 116.0" style="fill:none;stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#m-arrow)"/><text x="473.0" y="186" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">実行の淵：どうすればできる？（手がかり・対応・制約）</text><path d="M287.0 198L659.0 198" style="fill:none;stroke:var(--accent,#0a66d8);stroke-width:1.25" marker-end="url(#m-arrow-acc)"/><text x="473.0" y="236" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">評価の淵：うまくいった？（フィードバック・概念モデル）</text><path d="M659.0 248L287.0 248" style="fill:none;stroke:var(--accent,#0a66d8);stroke-width:1.25" marker-end="url(#m-arrow-acc)"/><path d="M699.0 160V284H101.0V164" style="fill:none;stroke:var(--muted,#6e6e73);stroke-width:1.25;stroke-dasharray:4 4" marker-end="url(#m-arrow)"/><text x="380" y="306" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">作り手は結果を見て、目的と表現を直す（反復）</text></svg>
```

### 3.1 言語と視覚の分担

- 得意分野〔G〕：言語は定義・理由・条件・例外・具体的な指示・抽象概念・正確な値に強い。視覚は全体像・位置・大小・優先度・パターン・傾向・動き・印象に強い。重なる部分も大きく、文字そのものも視覚の要素（VIS-channels、VIS-compare）
- 分担の原則〔C〕：まず形で「どこで・どう」を伝え、言葉は「なぜ・次に何を・それは何という名か」を担う。手書きの貼り紙が要る時点で設計の失敗とみなすノーマン [N1] と、言葉で解けない頻発エラーは操作を見直す合図とする HIG [A3] は、どちらも**言葉を、形の失敗の後始末に使わない**という点で一致する
- 冗長化〔統合〕：状態・操作可能性・危険は、言葉・形・色・音・触覚のうち2経路以上で届ける。色や動きだけに意味を持たせない [A10][A13][A16]

# PART 1｜ドン・ノーマン（層ごと）

背景：認知科学者。1993年に UCSD を離れて Apple Fellow として入社し、全社横断の「User Experience Architect's Office」を作った（職名に "User Experience" が入った最初の例とされる）。のちに Advanced Technology Group の VP [N11]。

## 1-1｜目的・思想

- **デザインはコミュニケーション**：取っ手やつまみの配置は、機能であると同時にメッセージ。本当の対話は作り手と使い手の間にあり、技術はその媒体（de Souza の記号論的エンジニアリングを引いて）[N3]
- **伝えたつもりではなく、受け手にできた理解で評価する**〔G〕[N1][N3]
- **悪いのは人ではなく設計**：DOET 第5章の題は「ヒューマンエラー？いや、悪いデザイン」[N1]
- **人間中心設計の4原則**：人を中心に置く／正しい問題（根本原因）を解く／すべてはシステム／小さく単純な介入を繰り返す。近年は humanity-centered design を唱える [N10]

## 1-2｜認知

- **3つのモデル**：作り手の概念モデル →（製品になった）システムイメージ → 使い手のメンタルモデル。システムイメージには外観だけでなく、説明書・ラベル・Webサイト・過去の経験まで入る [N1]（VIS-system）
- **概念モデルは「目的に十分で、正しく予測できる」ことが大事**。技術の事実を全部見せる必要はない。たとえばクラウド保存の説明にサーバーの内部は要らないが、同期とバックアップの違いは必要なら書く〔G〕[N1]（VIS-structure）
- **知識の置き場所**：頭の中の知識（記憶・経験）と世界の中の知識（ラベル・案内・図・手がかり）。必要な知識を使う場所に置き、記憶だけに頼らせない [N1]（VIS-knowledge）
- **行為の7段階と2つの淵**：目標 → 計画 → 特定 → 実行 → 知覚 → 解釈 → 比較。前半が実行の淵、後半が評価の淵。必ず一方向に進むわけではない [N1]（VIS-action）。画像生成で「どこを押す？」と「今何をしている？」は別の問題〔G〕
- **感情の3レベル**：本能（第一印象）・行動（使い心地）・内省（意味・自己像）。互いに作用し、この順に進むとは限らない [N2]（VIS-emotion）

## 1-3｜原則

| 原則 | 受け手の疑問〔G〕 | 言語情報での現れ〔C〕 | 視覚情報での現れ〔C〕 |
| --- | --- | --- | --- |
| 発見可能性 | 何ができる？ | 機能名・メニュー項目が見つかる | 操作できる場所が見える |
| フィードバック | 何が起きた？ | 受付・進捗・結果・失敗・次の手を言う | 変化・アニメーション・ハイライト |
| 概念モデル | どういう仕組み？ | 理由の説明、用語の一貫性 | 全体と部分・因果が見えるレイアウト |
| アフォーダンス | 実際に何ができる？ | （言葉は持たない） | 形・素材そのもの |
| シグニファイア | どうすればいい？ | 「押す」「引く」「出口」の表示 | ボタンらしい形、スクロールバー |
| マッピング | 何が何に対応？ | 「左」「上」など対応を言い当てる語 | 空間的に対応した配置 |
| 制約 | 何ができない？ | 入力形式のヒント、制約の理由と代わりの手段 | 物理・論理的に選べない形 |

- **アフォーダンスとシグニファイアを分ける**：アフォーダンスは「何が可能か」、シグニファイアは「どこで・どう行うか」。ノーマンは後年、必要なのはシグニファイアだと書き、意図的か偶然かを問わず知覚できる手がかり全般をそう呼んだ。**ラベルや文言はシグニファイアの一種** [N4]。ボタンらしい見た目（シグニファイア）と、実際に押せること（アフォーダンス）は別〔G〕
- **技術に依存しない7原則**（ノーマンとニールセン、2010年）：見えること（シグニファイア）、フィードバック、一貫性（標準に従う）、取り返しがつく操作（取り消し）、発見可能性（メニューを順に見ればすべての操作が見つかる）、画面の大小をまたいで使えること、確実に動くこと。ジェスチャー中心の操作は見えない、標準がない、取り消しにくい、と批判した [N8]
- **複雑さと混乱は別**：不要な複雑さは取り除き、必要な複雑さは整理する。見た目だけ簡素にして手がかりを消さない〔G〕[N5][N6]

（VIS-door、VIS-mapping、VIS-feedback）

## 1-4｜構造

- 知識を世界の側に置く（ラベル・配置・制約）と、記憶の負担が下がる [N1]
- 操作子は操作対象と空間的に対応させる（自然なマッピング）[N1]
- 制約は物理・文化・意味・論理の4種で組み合わせる [N1]
- 人は論理より物語で理解する。設計の理由や筋道を説明すると概念モデルが作りやすい [N3]

## 1-5｜表現

- 文言はシグニファイアとして使う。ただし手書きの貼り紙が必要になったら、モノが自分で語れていない徴候 [N1]
- 状態だけでなく理由を伝える。メニューのグレーアウトは「使えない」は伝えても「なぜ」は伝えない [N3]
- フィードバックは即時で情報を持つこと。多すぎても害（常に口を出す「後部座席の運転手」）[N1]
- エラーは**スリップ**（意図は正しいが実行を誤る）と**ミステイク**（目標・計画が誤り）に分ける。スリップは制約・確認・取り消しで、ミステイクはより良い概念モデルと説明で防ぐ。エラー文は「どう直すか」を示す（実践ルールは [S1] などの二次情報による整理）

## 1-6｜仕様と評価（事例）

- ノーマン・ドア：押し板は「押す」、取っ手は「引く」を伝える。逆を付けて「押す」と貼るのは失敗の上塗り [N1]（VIS-door）
- コンロのつまみ：並びが火口と対応していればラベルなしで迷わない [N1]（VIS-mapping）
- スクロールバーと栞：位置と長さを示すシグニファイア（栞は偶然のもの）[N4]
- 深夜3時に鳴る食洗機：過剰なフィードバック [N1]
- iOS キーボードのシフト表示：大文字状態を黒白の矢印だけで示した点を、2015年に曖昧なシグニファイアとして批判（iOS 9 で改善と本人らが言及）[N9]
- 評価は、実際の受け手が自分の言葉で説明できるか、探せるか、操作を終えられるかを観察する〔G〕[N10]

# PART 2｜Apple（層ごと）

系譜：1992年版 Macintosh HIG はメタファー・直接操作・See-and-Point・一貫性・WYSIWYG などを原則にした [A19]。iOS 7 以降は Clarity／Deference／Depth が広く知られ、2025年の Liquid Glass では「階層・調和・一貫性」が掲げられた [A17]。2026年6月8日に HIG の Design principles に8原則が再導入された [A1]。

## 2-1｜目的・思想

- 長く残る設計は、人の考え方・感じ方・関わり方への深い理解に基づく。原則は唯一の正解ではなく、優先順位を秤にかける道具 [A1]
- 言葉は UX の不可欠な要素。言語というレンズで設計する [A3]
- 設計とは意図を持って作ること。機能はどれも利用者の時間・注意・信頼を使うので、何を作るかは何を作らないかの選択でもある [A2]
- Responsibility：プライバシーと安全。許可は起動直後ではなく、理由が分かる場面で、必要な分だけ、目的を添えて求める。機能がどう悪用され、誰が傷つきうるかを考える [A1][A2]

## 2-2｜認知

- **PACE**：Purpose（その画面で最も伝えるべきこと）・Anticipation（次に来る疑問と行動）・Context（何をしている最中か、注意がどれだけ残っているか）・Empathy（平易な言葉、文化・能力・ローカライズ）[A4]（VIS-pace）
- **受け手の疑問から順番を決める**：これは何？→メリットは？→仕組みは？→どう使う？→問題が起きたら？〔G〕（VIS-questions）。場面ごとの優先も変わる：初回は概要と案内、操作中は短く具体的に、エラー時は原因・影響・解決〔G〕
- **Voice と Tone**：声はブランドと価値観の一定の表現、トーンは状況に合わせた調整。Apple 自身の声の4性質は明快・簡潔・親しみ・役立つで、場面に応じて強弱をつける（例：通信が切れた通知は明快さと役立ちを上げ、親しみを下げる）[A5]。声を決める手順は、アプリを人に見立てて形容詞を出し、まとめて主な属性を選ぶ [A5]

## 2-3｜原則：8つの設計原則（2026）

| 原則 | 一言（HIG） | 言語情報での現れ | 視覚情報での現れ | 講演での補足 [A2] |
| --- | --- | --- | --- | --- |
| Purpose | 意味あるものを作る | 各画面で一番伝えたいことを見出しに | 最重要の機能に焦点を絞る | 作る前に目的を確かめる |
| Agency | 自分のやり方でやらせる | 何が起きているかを知らせる | 自由に移動でき、ミスから戻れる | 取り消しやすくして「許す」。割り込みは破壊的な操作の確認に絞る |
| Responsibility | 人の最善の利益のために | 許可の理由、データの用途を明示 | 透明性・プライバシーの可視化 | 許可はタイミングと必要性。悪用を想定する |
| Familiarity | 知っていることの上に築く | 用語と言語パターンの一貫性 | 見た目と挙動の一貫性、明確なフィードバック | メタファーは具体すぎず抽象すぎず。見知ったアイコンを別の意味に使わない |
| Flexibility | 多様な文脈と必要に適応 | 平易な言葉、ローカライズ、VoiceOver | Dynamic Type、多様な入力、文脈の保持 | 家・ランニング・運転で操作を変える。並べ替え・非表示を許す |
| Simplicity | 明快で率直に | 必要な語だけ選ぶ | 階層を確立、認識しやすいコントロール | シンプル≠ミニマル。文脈を足すことがシンプルになる場合もある |
| Craft | 細部まで気を配る | 正確な言葉 | 美しいビジュアル、滑らかな動き | すぐ返る自然なフィードバック。ずれ・もたつきは手抜きの徴 |
| Delight | 人間らしく | エラー文も「らしさ」の瞬間 | 装飾と喜びを混同しない | 紙吹雪を足すことではない。感じてほしい感情を決めて設計で支える |

- HIG は Simplicity の説明で「シンプルさはミニマリズムではない」と明記している [A1]
- Agency・Familiarity・Craft の中身（状況を知らせる、回復できる、明確ですぐ返るフィードバック）は、ノーマンが2015年に「Apple が失った」と批判した原則とほぼ重なる。Apple が批判を受けて変えたと述べた一次情報は無く、因果は不明〔C〕[N9][A1][A2]

## 2-4｜構造

- **構造 → ナビゲーション → 内容 → 視覚** の順で考える（WWDC25 の講演の順番）[A8]（VIS-architecture）
  - 構造：どの画面も「今どこ？」「何ができる？」「次にどこへ？」に答える。機能と流れを全部書き出し、要らないものを削り、分かりにくい名前を直し、まとめる
  - ナビゲーション：タブは移動のためで、操作のためではない。タブを増やすほど判断が増える。画面ごとの題と、必要な操作だけのツールバー
  - 内容：種類の違う内容は分ける。段階的開示で最初は少しだけ見せる。時期・進み具合・傾向でまとめる
  - 視覚：一番大事なものに目が行く「視覚の錨」をサイズとコントラストで作る
- **読み順と空間の文法**：上から下、先頭側から末尾側。整列は関連、インデントは従属、余白・コンテナ・区切り線はグループ [A11]（VIS-layout）
- **段階的開示**：選択肢が多すぎるときは、ディスクロージャー・メニュー・ネストで減らす [A11]。ただし重要な操作・リスク・価格・条件は隠さず、詳細があることも伝える〔G〕（VIS-disclosure）
- **2層構造**：Liquid Glass は操作とナビゲーションの「機能レイヤー」として内容の上に浮く。内容レイヤーには標準マテリアルを使い、Liquid Glass を使わない [A12]
- **意味で定義された色**：システムカラーは見た目ではなく役割で決まる（ラベルの primary〜quaternary、背景の primary〜tertiary、リンク、区切り線）。意味を別の用途に転用しない [A10]
- **命名の3基準**：アプリに馴染む／期待を正しく設定する／どこでも通用する。文脈で重みを変える [A7]
- **製品ページの流れ**（観察からの再構成。公式理論ではない）：注目 → 価値 → 説明 → 証拠 → 決定〔G〕[A20]（VIS-marketing）

## 2-5｜表現

**言語情報**

- ボタン・リンクは動詞で。気の利いた言い回しより明快さ。「ここをクリック」ではなく行き先を説明する [A3]
- 大文字化の規則は UI 要素の種類ごとに決めて統一 [A3]
- 流れの語を固定：開始「Get Started」、途中「Continue」か「Next」、完了「Done」[A3]
- 所有代名詞は控えめに、「we」は使わない [A3]
- デバイスに合う語（タッチ端末で「click」と書かない）[A3]
- 空の画面には次の一手とボタン [A3]
- エラーは問題のすぐ近くに、責めず、直し方を示す。「おっと！」は不誠実に響く。言葉で解けない頻発エラーは操作を見直す [A3][A4]
- 設定ラベルは ON で何が起きるかだけ書く。設定の場所は文章で説明せずリンクを置く [A3]
- 入力欄は例で導き、禁止より指示 [A3]
- 伝える手段（通知・アラート・アクションシート）は緊急度で選ぶ [A3]
- アラートは具体的な題、本文で結果、ボタンは具体的な動作名 [A4]
- 埋め草を削る、繰り返さない、理由を先に、ワードリストを作る [A6]。ただし短さのために条件・不確実性・理由を削らない〔G〕

**視覚情報**

- 文字：書体の数を絞り、サイズ・ウェイト・色で階層を作る。Ultralight・Thin・Light は避ける。システムのテキストスタイルを使うと Dynamic Type に対応でき、拡大しても階層が保たれる [A9][A8]（VIS-typography）
- 画像の上の文字は、読みにくいときに薄いグラデーションかぼかしを敷く [A8]
- 色：同じ色に別の意味を持たせない。色だけで区別・操作可能性・重要情報を伝えない。文化差に配慮。ライト・ダーク・高コントラストを全部用意。Liquid Glass への着色は主要アクションや状態だけ、文字ではなく背景に。アクセントカラーは控えめに [A10][A8]（VIS-color）
- アイコン：見知った記号を使い、馴染みのない機能や重大な操作には名前を併記 [A8]〔G〕（VIS-icons）。SF Symbols は隣のテキストとウェイトを揃え、可変カラーは変化に、奥行きは階層レンダリングで [A14]
- グラフ：一般的な種類（棒・折れ線）を優先。題・副題・注釈で一番大事なことを言葉にする。すべてのデータをグラフにする必要はなく、分析を助けないなら一覧や表にする。同じ目的のグラフは様式を揃える [A15]（VIS-chart、VIS-compare）
- 動き：目的のある動きだけ。動きを唯一の伝達手段にしない（触覚・音で補う）。フィードバックの動きは短く正確に、操作の向きに合わせる。頻繁な操作には動きを足さない。動きの終わりを待たせない [A16]（VIS-motion）
- フィードバック：重要度と割り込みの強さを一致させる。状態は対象のそばに控えめに。予期しない取り返しのつかない損失だけ警告し、期待どおりの削除は警告しない。実行できないときは理由を示す [A13]

## 2-6｜仕様と評価

**文言の実例（Apple の英語原文）**[A3][A4][A7]

| 場面 | 避ける | 推奨 |
| --- | --- | --- |
| ボタン | Let's do it! | Send |
| ナビゲーション名 | Your Favorites | Favorites |
| 読み込み失敗 | We're having trouble loading this content. | Unable to load content |
| パスワード | That password is too short | Choose a password with at least 8 characters |
| 名前入力 | Don't use numbers or symbols／Invalid name | Use only letters for your name |
| 確認アラートの題 | Confirm Cancellation | Cancel Platinum Subscription? |
| 確認アラートのボタン | Yes／No | Cancel Subscription／Keep Subscription |
| 残高の名称（Apple Cash） | Spending Power／Current Funds | Balance |

**日本語の作例（Gやんの作例。Apple の原文ではない）**〔G〕

| 改善前 | 改善後 |
| --- | --- |
| エラーが発生しました | インターネットに接続できません（原因が分かっている場合） |
| 保存処理を実行してください | 保存してください |
| OK | ファイルを削除 |
| 画像・写真・ピクチャを混用 | 同じ概念は同じ語 |
| カメラを許可してください | QRコードを読み取るためにカメラを許可してください |
| 入力内容が間違っています | メールアドレスの形式を確認してください |

**トーンの例**：転倒検知は率直で真剣、ムーブの記録更新は軽く祝う [A3]。フィットネスの達成は親しみを上げ、心拍の警告は明快さを上げる [A5]

**視覚の仕様値** [A9][A10][A11][A12]

| 項目 | 値 |
| --- | --- |
| iOS／iPadOS 本文の標準・最小サイズ | 17pt／11pt |
| macOS 本文の標準・最小サイズ | 13pt／10pt |
| iOS 既定サイズの Large Title・Body | 34pt（行送り41）・17pt（行送り22） |
| 明るい背景上の clear Liquid Glass | 35% の暗いディミング層を検討 |
| tvOS のセーフエリア | 上下60pt・左右80pt |
| visionOS のボタン間隔 | 中心間60pt以上 |
| 株価チャートの「上昇」の色 | 英語圏は緑、中国語圏は赤（文化差の例） |

# PART 3｜統合の提案（クラやん版）

## 3.1 統合12原則

Gやん案の12原則〔G〕を土台に、クラやん案の対応表〔C〕と2026年の8原則・ノーマンの7原則・2010年の7原則を当てて組み直した〔統合〕。Gやん案との違い：責任（Responsibility）を横断の制約から独立した原則にした／フィードバックと回復を分けた／「明快性」と「必要十分性」を「必要十分と明快」にまとめた。

| ID | 原則 | 判断基準 | 言語での実装 | 視覚での実装 | 主な層 | 由来 |
| --- | --- | --- | --- | --- | --- | --- |
| IP01 | 目的 | 何を理解・判断・実行できるようにするかを1文で言える | 見出しが一番伝えたいこと | 視覚の錨が一番大事なもの | 1 | A1 Purpose、A4 Purpose、G P01 |
| IP02 | 受け手と文脈 | 知識・状況・感情・能力・注意の残量に合っている | 疑問の順に並べる、平易な語 | 状況に合う量と大きさ | 2 | N11、A4、A1 Flexibility、G P02・P10 |
| IP03 | 見つけられる | 必要な情報と操作が、探さずに見つかる | 機能名・メニュー項目 | 操作できる場所が見える | 3 | N1、N8、G P06 |
| IP04 | 手がかりが明確 | 「どこで・どう」が曖昧でない | 動詞のラベル、行き先を言うリンク | ボタンらしい形、アイコン＋ラベル | 5 | N4、A3、G P03 |
| IP05 | 仕組みが分かる | 全体と部分、因果、対応が予測できる | 理由・筋道の説明 | 対応した配置、関係の見える図 | 2・4 | N1、N3、G P05 |
| IP06 | 慣習と一貫性 | 同じ意味は同じ語・形・色・操作。見知ったものの意味を変えない | 用語リスト、流れの語の固定 | 同じ見た目は同じ挙動、同じ位置 | 4 | A1 Familiarity、N8、G P07・P08 |
| IP07 | 階層 | 重要度と、順番・強弱が一致している | 重要なことを先に | サイズ・ウェイト・コントラスト・余白 | 4・5 | A8、A9、A11、G P04 |
| IP08 | 必要十分と明快 | 要らないものは削り、要る複雑さは整理する。シンプル≠ミニマル | 埋め草を削る、条件と理由は残す | 段階的開示、ただし重要なことは隠さない | 4・5 | A1 Simplicity、N5、N6、A6、G P03・P09 |
| IP09 | フィードバック | 受付・進捗・結果・失敗・理由が、重要度に合った強さで返る | 状態・結果・理由の文言 | 対象のそばの状態表示、短く正確な動き | 3・5 | N1、A13、A2 Craft、G P12 |
| IP10 | 回復と主体性 | 自由に動け、取り消せ、誤りは防がれ、起きても直し方が分かる | 責めずに直し方を示すエラー | 取り消し・戻る、破壊的操作の確認 | 3 | A1 Agency、N8、N1（スリップ／ミステイク）、G P12 |
| IP11 | 誰にでも届く | 色・動き・音だけに頼らず、2経路以上で届く。文字の拡大でも崩れない | VoiceOver の説明、代替テキスト | Dynamic Type、コントラスト、触覚・音 | 全層 | A1 Flexibility、A10、A16、G P11 |
| IP12 | 責任と誠実さ | 安全・プライバシー・透明性を見た目のために犠牲にしない。喜びを装飾と混同しない | 許可の理由、データの用途 | 誇張しない、紙吹雪で飾らない | 1・全層 | A1 Responsibility・Delight・Craft、N2、G P01・P12 の注記 |

Gやん案の P01〜P12 との対応：P01→IP01／P02→IP02／P03→IP04・IP08／P04→IP07／P05→IP05／P06→IP03／P07→IP06／P08→IP06／P09→IP08／P10→IP02／P11→IP11／P12→IP09・IP10。Gやん案が「全層の制約」とした責任・安全・プライバシーは IP12 として独立させた。

## 3.2 制作の手順

Gやん案の8ステップ〔G〕に、WWDC25 の 構造→ナビゲーション→内容→視覚 [A8] と、各ステップで見る原則を重ねた〔統合〕（VIS-workflow）。8 で問題が見つかったら、問題のある層まで戻る。

1. **目的を決める**（層1・IP01）：受け手が理解・判断・実行できるようになることを1文で
2. **受け手を知る**（層2・IP02）：前提知識・専門性・環境・注意の残量・次の疑問
3. **情報を分ける**（層4・IP05）：主題・定義・理由・構造・例・根拠・条件・行動。機能と流れを全部書き出して削り、名前を直し、まとめる [A8]
4. **優先順位と構造を決める**（層4・IP07）：最重要・次・詳細。ナビゲーションの骨組み [A8]
5. **概念モデルを組む**（層2・4・IP05）：全体と部分、因果、対応
6. **表現手段を選ぶ**（層5・3.3 の表）
7. **言語と視覚を作る**（層5・6・IP04・IP06・IP11）：文言、文字の階層、色、グリッド、UI
8. **確かめて直す**（層6・IP09・IP10）：実際の受け手で、理解・行動・回復を観察する

## 3.3 表現手段の選び方

先に受け手の疑問、関係の種類、必要な精度、利用の状況を決めてから選ぶ。図が増えるだけなら文章の方がよいこともある〔G〕。

| 情報の性質 | 合う表現 | 補足 |
| --- | --- | --- |
| 概念・定義 | 短い文＋例 | |
| 全体構造 | 構造図・概念マップ | |
| 因果 | ラベル付き矢印の図 | 矢印は関係の種類を書き、データの経路と誤解させない〔G〕 |
| 時系列 | タイムライン | |
| 分岐のある処理 | フローチャート | |
| 人の手順 | 番号付きの手順 | |
| 複数対象の比較 | 比較表 | |
| 数値の大小 | 棒グラフ | 棒は0起点 |
| 時間的な変化 | 折れ線 | 一般的な種類を優先 [A15] |
| 構成比 | 積み上げ棒、項目が少なければ円 | |
| 空間 | 地図・模式図 | |
| 外見・質感 | 写真・イラスト | |
| 動作・形の変化 | 動画・アニメーション | 動きだけに意味を持たせない [A16] |
| 条件・例外・注意 | はっきりした文章・ラベル | |
| 行動・選択 | ボタン・入力欄 | 動詞のラベル [A3] |
| 分析を助けない一覧 | 一覧や表（並べ替え・検索できる形） | すべてのデータをグラフにしない [A15] |

## 3.4 両者の緊張関係

1. **美しさと発見可能性**：2010年にノーマンとニールセンはジェスチャー中心の操作を「使いやすさの後退」と呼び [N8]、2015年にはノーマンと Tognazzini が、Apple は見た目の単純さを優先して発見可能性・フィードバック・回復・可読性を失ったと批判した [N9]。2026年の8原則と講演には、回復・明確なフィードバック・装飾と喜びの区別が並ぶ [A1][A2]。両者が競合したら、受け手の目的・安全・理解で決める〔G〕
2. **シンプルさの意味**：ノーマンは2007〜2008年に、人は機能を求めるので設計者の仕事は複雑さを管理することだと論じた [N5][N6]。Apple も「シンプル≠ミニマル」と明記し、機能を1か所に隠すのはミニマルに見えてもシンプルではないと講演で言う [A1][A2]。両者は「減らす」ではなく「複雑さを整理して見せる」で一致する
3. **Liquid Glass と可読性**：半透明のコントロールは可読性とのトレードオフを抱える。HIG は regular／clear の使い分け、35%のディミング、透明度を下げる設定への対応で緩和している [A12]。ノーマン本人の見解は見つからなかった（不明）。外部の批判は [S3]（二次情報）
4. **言葉の位置づけ**：ノーマンはモノが自分で語ることを第一に置き、Apple は言葉を体験の部品として UX ライターが設計する。統合すると「形で『どこで・どう』、言葉で『なぜ・次に・名前』。言葉が増え続けるなら形に戻る」〔C〕

## 3.5 チェックリスト（6層・24項目）

Gやん案の23項目〔G〕とクラやん案の7項目〔C〕を6層で並べ直し、重なりをまとめた〔統合〕。点数ではない。重要な失敗を合計で相殺しない〔G〕。

**1 目的・思想**

- [ ] 受け手が何を理解・判断・実行できるようになるか、1文で言える（IP01）
- [ ] 受け手が得る価値が決まっている（IP01）
- [ ] 安全・プライバシー・必要な情報を、見た目のために削っていない（IP12）

**2 認知**

- [ ] 受け手の知識・目的・状況・注意の残量を考えた（IP02）
- [ ] 受け手の疑問の順に並んでいる（IP02）
- [ ] 全体と部分の関係が分かる（IP05）

**3 原則**

- [ ] 何ができるか、何が起きたか、どう戻るかが見て分かる（IP03・IP09・IP10）
- [ ] 取り消しや確認がある。割り込みは破壊的な操作だけ（IP10）

**4 構造**

- [ ] 最重要の情報がすぐ見つかる（IP03・IP07）
- [ ] 関連する情報がまとまっている（IP07）
- [ ] 詳しい情報は必要なときに出せる。ただし重要な条件は隠れていない（IP08）
- [ ] 用語リストと Voice／Tone が決まっている（IP06）
- [ ] 機能（操作）と内容の層が見分けられる（IP06・IP07）

**5 表現**

- [ ] 平易で具体的な言葉。専門用語には説明がある（IP02・IP04）
- [ ] 同じ概念は同じ語。不要な繰り返しが無い（IP06・IP08）
- [ ] 理由・背景・条件を書いた（IP05・IP08）
- [ ] 場面に合ったトーン（IP02）
- [ ] 視覚の強弱と重要度が一致している（IP07）
- [ ] 余白・整列・グループに意味がある（IP07）
- [ ] 色・アイコンの意味が一貫していて、色や動きだけに意味を頼っていない（IP06・IP11）
- [ ] 操作の手がかりが、言葉・形・色の2経路以上で届く（IP04・IP11）

**6 仕様と評価**

- [ ] 文言は動詞で具体的。エラー文は直し方を示す（IP04・IP10）
- [ ] 文字サイズとウェイトが最小値を割っていない。拡大しても崩れない（IP11）
- [ ] 実際の受け手が目的を達成できるか確かめた。同じエラーが続くなら操作を見直した（IP09・IP10）

## 3.6 最上位の6つの問い

Gやん案の5つの問い〔G〕に、ノーマンの評価の淵と回復から1つ足した〔統合〕（VIS-essence を拡張）。

| 問い | 中身 | 主な原則 |
| --- | --- | --- |
| Meaning | 何を意味する？ | IP04・IP05 |
| Relationship | 何と何が関係する？ | IP05・IP07 |
| Priority | 何が最重要？ | IP01・IP07 |
| Context | なぜ今必要？ | IP02 |
| Action | 理解した結果、何ができる？ | IP03・IP04 |
| Recovery | うまくいったか分かる？違ったら戻れる？ | IP09・IP10 |

## 3.7 スイスデザインとカタログへの接続（提案）

- 役割分担〔G〕：ノーマン＝理解の原理、Apple＝伝達と体験の設計、スイスデザイン＝グリッド・文字・空間の視覚の秩序。重なりはあるが、判断の分担として使える（VIS-swiss）
- 6層との対応〔統合〕：スイスデザインは主に層5（表現の視覚側）と層6（グリッドや文字の具体値）を担う。あずまの決定（2026-12-06）でスイスデザインが土台になったので、層5・6の視覚の既定値はスイスデザイン、層1〜4の判断はこの統合原則、という分け方を提案する
- カタログの4本の柱への接続候補〔G〕：info＝静的な情報構造・優先度・伝え方、visual＝文字・色・形・余白、flow＝行動・ナビゲーション・状態、motion＝時間を使った表現。スキーマの変更提案ではない。抽象原則（IP01〜IP12）と、再利用できる具体パターン（カタログの項目）を混同しない

# PART 4｜両案の扱いの記録

| 項目 | 出所 | 統合案での扱い |
| --- | --- | --- |
| 抽象度の6層 | G | 採用。名前を揃え、各層にノーマン／Apple／言語／視覚の列を付けた |
| 抽象度の5段（L1〜L5） | C | 6層に吸収。「L3 で接続」は「原則の層で重なる」に修正 |
| 統合ラダー図 | C | 6層で描き直した（VIS-ladder6） |
| 統合コミュニケーションモデル | G | 採用。システムイメージと2つの淵を重ねて1枚にした（VIS-model） |
| 言語と視覚の相補性 | G | 採用。クラやん案の「後始末に使わない」と冗長化の原則を足した |
| 統合12原則 | G | 組み直して IP01〜IP12 に。対応は 3.1 |
| 概念→実装の対応表 | C | 12原則の「言語での実装／視覚での実装」の列に吸収 |
| 制作の8ステップ | G | 採用。WWDC25 の順と各ステップの原則を足した |
| 表現手段の選択表 | G | 採用。HIG Charting data の注意を足した |
| チェックリスト | G 23項目＋C 7項目 | 6層・24項目にまとめた |
| 最上位の5つの問い | G | 採用。Recovery を足して6つに |
| 文言の対照（英語・Apple 原文） | C | そのまま採用 |
| 日本語の作例 | G | 採用。Apple の原文ではないと明記したまま |
| 視覚の仕様値 | C | そのまま採用 |
| 2015年批判と2026年8原則の対応 | C | 採用。因果は不明のまま |
| 製品ページの流れ | G | 採用。観察からの再構成と明記したまま |
| スイスデザイン・4本の柱への接続 | G | 採用。6層との対応を足した |
| Noe Shiftica の Before／After（架空の改善案） | G | 統合案の本文からは外し、付録Aに視覚例のデータとして残した。原則の説明ではなく応用例なので |
| VIS-chart の「0起点」 | G | 棒は0起点、折れ線は範囲を明示、に書き換えた |

# PART 5｜未確認・不明

- Apple が2015年の批判を受けて変えたか（不明）
- Liquid Glass へのノーマン本人の見解（不明）
- HIG の視覚規則で「制約」に当たるもの（見当たらない。不明）
- [N7]「Affordances and Design」、[A20] Apple の製品ページ、HIG の Icons・Accessibility は、統合のときにクラやんは読み直していない（Gやん案の引用のまま）
- WWDC26「Principles of great design」は、Apple のページの要約と、文字起こしを載せた外部の索引サイトで確かめた。講演の映像そのものは見ていない
- 日本語 UI の書き方の一次情報（未調査。1.6 参照）

# PART 6｜申し送り

- これはクラやん版の統合案。Gやん版の統合案と並べて、あずまが採用を決める。原資料（`chatgpt/`・`claude/`）は上書きしない
- 採用後は「原則とスキルにまとめる」タスクに進む。その時、IP01〜IP12 をそのままカタログの固定語彙に入れず、スキーマの規約（`schema/catalog-entry.schema.json` が正本）に従って提案する
- Gやん版と比べるときの単位の提案：層の分け方、原則の一覧と由来、モデル図、チェックリスト、未確認の扱い

# 出典・原資料

調査範囲：公開されている一次資料と、著書の参照可能な部分。HIG の各ページは 2026-12-05〜06 時点の内容。

**ドン・ノーマン**

- [N1] The Design of Everyday Things, Revised and Expanded（2013）。第1章 PDF — https://web.media.mit.edu/~ascii/papers/norman_chapter1_2013.pdf ／ 目次 — https://jnd.org/the-design-of-everyday-things-revised-and-expanded/
- [N2] Emotional Design（2004）／ Emotional Design: People and Things — https://jnd.org/emotional-design/
- [N3] Design as Communication（2008）— https://jnd.org/design-as-communication/
- [N4] Signifiers, not affordances（2008）— https://jnd.org/signifiers-not-affordances/
- [N5] Simplicity Is Highly Overrated（2007）— https://jnd.org/simplicity-is-highly-overrated/
- [N6] Simplicity Is Not the Answer（2008）— https://jnd.org/simplicity-is-not-the-answer/
- [N7] Affordances and Design — https://jnd.org/affordances-and-design/（Gやん案の引用。クラやん未読）
- [N8] Gestural Interfaces: A Step Backwards In Usability（Interactions 17(5), 2010、ニールセンと共著）— https://jnd.org/gestural-interfaces-a-step-backwards-in-usability/
- [N9] How Apple Is Giving Design A Bad Name（Fast Company, 2015、Tognazzini と共著）— https://www.fastcompany.com/3053406/how-apple-is-giving-design-a-bad-name ／ 経緯 — https://jnd.org/how-apple-is-giving-design-a-bad-name/
- [N10] The Four Fundamental Principles of Human-Centered Design — https://jnd.org/the-four-fundamental-principles-ofhuman-centered-design/
- [N11] 経歴：Curriculum Vitae（2024）— https://jnd.org/wp-content/uploads/2024/01/Don-Norman-Curriculum-Vitae.pdf ／ Stanford HCI 収録の本人寄稿 — https://hci.stanford.edu/publications/bds/12-norman.html ／ NN/g プロフィール — https://www.nngroup.com/people/don-norman/

**Apple**

- [A1] HIG: Design principles（2026-06-08 再導入）— https://developer.apple.com/design/human-interface-guidelines/design-principles
- [A2] WWDC26「Principles of great design」— https://developer.apple.com/videos/play/wwdc2026/250/
- [A3] HIG: Writing — https://developer.apple.com/design/human-interface-guidelines/writing
- [A4] WWDC22「Writing for interfaces」— https://developer.apple.com/videos/play/wwdc2022/10037/
- [A5] WWDC24「Add personality to your app through UX writing」— https://developer.apple.com/videos/play/wwdc2024/10140/
- [A6] WWDC25「Make a big impact with small writing changes」— https://developer.apple.com/videos/play/wwdc2025/404/
- [A7] WWDC26「Craft clear names for features and labels in your app」— https://developer.apple.com/videos/play/wwdc2026/290/
- [A8] WWDC25「Design foundations from idea to interface」— https://developer.apple.com/videos/play/wwdc2025/359/
- [A9] HIG: Typography — https://developer.apple.com/design/human-interface-guidelines/typography
- [A10] HIG: Color — https://developer.apple.com/design/human-interface-guidelines/color
- [A11] HIG: Layout — https://developer.apple.com/design/human-interface-guidelines/layout
- [A12] HIG: Materials — https://developer.apple.com/design/human-interface-guidelines/materials
- [A13] HIG: Feedback — https://developer.apple.com/design/human-interface-guidelines/feedback
- [A14] HIG: SF Symbols — https://developer.apple.com/design/human-interface-guidelines/sf-symbols
- [A15] HIG: Charting data — https://developer.apple.com/design/human-interface-guidelines/charting-data
- [A16] HIG: Motion — https://developer.apple.com/design/human-interface-guidelines/motion
- [A17] Liquid Glass 技術概要 — https://developer.apple.com/documentation/technologyoverviews/liquid-glass
- [A18] Apple Style Guide — https://support.apple.com/guide/applestyleguide/welcome/web
- [A19] Macintosh Human Interface Guidelines（1992）— https://archive.org/download/inside-macintosh-1992-1994/1992-human_interface_guidelines.pdf
- [A20] Apple の製品ページ（観察の対象。Gやん案の引用）— https://www.apple.com/jp/iphone/ ／ https://www.apple.com/jp/iphone/compare/

**二次情報（補足のみ）**

- [S1] NN/g: Preventing User Errors — https://www.nngroup.com/articles/slips/
- [S2] BYU Design Review: Exploring The Design of Everyday Things — https://www.designreview.byu.edu/collections/exploring-the-design-of-everyday-things
- [S3] UX Collective: Liquid Glass と HIG の原則 — https://uxdesign.cc/did-apple-abandoned-its-own-design-heuristics-accessibility-principles-2d616ed7ace5

**原案との番号の対応**：この統合案の ID は新しく振り直した。Gやん案の N5（Simplicity Is Not the Answer）＝ここの N6、N6（Affordances）＝N7、N7（Gestural）＝N8、N8（2015）＝N9。Gやん案の A1〜A9 とクラやん案の A1〜A14 は、ここの A1〜A20 にまとめた。

# 付録A｜視覚例のデータ（Gやん案の VIS 29件）

Gやん案の視覚例を、意図と構造化データ（JSON・Mermaid・チェックリスト）ごと移した。再現用の HTML／SVG と操作できるデモは、Gやん案の原本（`../../chatgpt/ai.md`・`human.html`）にある。統合案で使っている VIS ID は本文から参照している。色・寸法・数値は例示値で、数値は架空のものを含む（各項目の意図の欄に書いてある）。

### A-01 図・デモ：抽象度の6階層（VIS-levels）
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

### A-02 図・デモ：System Image（VIS-system）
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

### A-03 図・デモ：断片と構造の比較（VIS-structure）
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

### A-04 図・デモ：知識の所在（VIS-knowledge）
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

### A-05 図・デモ：感情と認知の3レベル（VIS-emotion）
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

### A-06 図・デモ：Signifier：押す／引く（VIS-door）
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

### A-07 図・デモ：Natural Mapping：2×2の対応（VIS-mapping）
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

### A-08 図・デモ：アップロードの状態（VIS-feedback）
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

### A-09 図・デモ：行動の7段階（VIS-action）
- 表現型: action
- 意図・視覚的な意味: 実行側＝Plan→Specify→Perform、評価側＝Perceive→Interpret→Compare、比較からGoalに戻る。
```mermaid
flowchart TD
 G[Goal 目的] --> P[Plan 計画] --> S[Specify 特定] --> F[Perform 実行] --> W[World 環境の変化] --> V[Perceive 知覚] --> I[Interpret 解釈] --> C[Compare 比較] --> G
```

### A-10 図・デモ：PACE（VIS-pace）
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

### A-11 図・デモ：受信者の疑問から順序を決める（VIS-questions）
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

### A-12 図・デモ：情報から画面へ（VIS-architecture）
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

### A-13 図・デモ：情報階層の実例（VIS-hierarchy）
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

### A-14 図・デモ：段階的開示：AI画像生成（VIS-disclosure）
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

### A-15 図・デモ：文字の階層（VIS-typography）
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

### A-16 図・デモ：空間で関係を示す（VIS-layout）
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

### A-17 図・デモ：色と意味の冗長化（VIS-color）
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

### A-18 図・デモ：アイコン＋ラベル（VIS-icons）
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

### A-19 図・デモ：訪問者数：結論＋傾向（VIS-chart）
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

### A-20 図・デモ：状態変化の時間軸（VIS-motion）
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

### A-21 図・デモ：製品ページの情報の流れ（VIS-marketing）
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

### A-22 図・デモ：統合コミュニケーションモデル（VIS-integrated）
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

### A-23 図・デモ：言語と視覚の役割（VIS-channels）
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

### A-24 図・デモ：同じ数値を3つの形式で（VIS-compare）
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

### A-25 図・デモ：制作の8ステップ（VIS-workflow）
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

### A-26 図・デモ：Web制作のBefore / After（VIS-landing）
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

### A-27 図・デモ：評価チェックリスト（23項目）（VIS-audit）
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

### A-28 図・デモ：3つの設計領域（VIS-swiss）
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

### A-29 図・デモ：理解をつくる5つの問い（VIS-essence）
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

## AI向け実装・統合メモ

- この統合案の VIS ID：新しく描いたのは `VIS-ladder6`（統合ラダー）と `VIS-model`（統合モデル）。Gやん案の29件は付録Aに元の ID のまま。クラやん案の `VIS-ladder`・`VIS-integrated-ladder` は `VIS-ladder6` に置き換えた（原案には残っている）
- 図の色・寸法・pt 値の一部は図の再現用の例示値。HIG 由来の仕様値（17pt／11pt など）とは区別する
- 出所の印：`[ID]` はソースの主張、〔G〕〔C〕は各案の解釈、〔統合〕はこの統合案の新しい組み立て。統合先でもこの区別を保つ
- 原則 ID（IP01〜IP12）と VIS ID を、カタログのスキーマの固定語彙に直接足さない
