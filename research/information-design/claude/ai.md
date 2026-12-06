---
author: Claude (クラやん)
created: 2026-12-06
status: independent-research-candidate
language: ja
human_companion: human.html
origin: claude.ai チャットで作成した Docs「ドン・ノーマン × Apple｜コミュニケーションの情報デザイン 抽象度別まとめ」（https://claude.ai/artifact/7LFq6F1BJfWt5Q8kE7g4CF）を、本文・表・図を削らずに移したもの
---

# ドン・ノーマン × Apple｜コミュニケーションの情報デザイン 抽象度別まとめ
作成：クラやん（Claude）｜2026-12-06 JST｜状態：独立研究案・未採用

## 00｜この資料の位置づけ

- 中身は、クラやんがチャットで Gやんの案を読まずに調査・執筆したもの。リポジトリに保存する段階で、Gやん案（`../chatgpt/`）はファイルの置き方と書式（front matter、VIS ID、申し送り欄）だけを参考にした。本文の主張は Gやん案から取り込んでいない
- 抽象度ラダー（L1〜L5）、統合命題、対応表、チェックリストはクラやん独自の再構成で、公式の分類ではない。ソースの主張とクラやんの解釈を分けて書く
- 既存カタログの正式な仕様・タグ・データ（`schema/`・`spec/`・`data/`）は変更しない
- 調査は一次情報（Apple の HIG 本文、WWDC セッション、ノーマン本人の著作・jnd.org のエッセイ）を優先した。二次情報で補った箇所はその旨を書く。HIG は 2026-12-05〜06 時点の内容

## 01｜読み方：抽象度ラダーと2つの軸

結論から言うと、ノーマンは「人がどう理解するか」という認知の理屈を上の抽象度から語り、Apple はそれを下の抽象度（文言・書体・色・数値）まで落とし込んだ実装規範を持っている。両者は同じ梯子の上と下を担当している、というのがこの資料の見立て。

全体を同じ物差しで比べるために、5段の「抽象度ラダー」と「言語情報／視覚情報」の2軸で整理した。

### 図・デモ：抽象度ラダーの5段（VIS-ladder）
- 表現型: hierarchy（上が抽象、下が具体）
- 意図・視覚的な意味: 上の段ほど「なぜ」、下の段ほど「何を・いくつで」。下の段は上の段の目的に従う

```mermaid
flowchart TD
  L1["L1 世界観・目的｜デザインとは何か、何のためにあるか"]
  L2["L2 原則｜守るべき性質は何か"]
  L3["L3 モデル・構造｜情報をどう組み立てるか"]
  L4["L4 パターン・規則｜具体的にどう書く／どう見せるか"]
  L5["L5 具体表現・仕様｜実際の言葉・数値・素材"]
  L1 --> L2 --> L3 --> L4 --> L5
```

| 段 | 名前 | 問い | 例 |
| --- | --- | --- | --- |
| L1 | 世界観・目的 | デザインとは何か、何のためにあるか | 「デザインはコミュニケーション」 |
| L2 | 原則 | 守るべき性質は何か | 発見可能性、フィードバック、明快さ |
| L3 | モデル・構造 | 情報をどう組み立てるか | 概念モデル、情報の階層、機能レイヤーと内容レイヤー |
| L4 | パターン・規則 | 具体的にどう書く／どう見せるか | ボタンは動詞、色だけに頼らない |
| L5 | 具体表現・仕様 | 実際の言葉・数値・素材 | 「Send」、本文17pt、system blue |

- **言語情報**：ラベル、見出し、ボタン文言、エラー文、命名、声（voice）とトーン
- **視覚情報**：配置・階層、書体、色、アイコン、素材（ガラス・ぼかし）、動き
- ここでの「コミュニケーション」は人と人の会話ではなく、**作り手がプロダクトを媒体にして使い手へ意図を伝えること**を指す。これはノーマン自身の定義でもある（PART 1 の L1）

# PART 1｜ドン・ノーマン：「伝わる仕組み」を認知から設計する

ノーマンの核は「設計は、作り手が不在のまま使い手と交わす会話である」という一点。言葉も見た目も、その会話を運ぶ同じ一つのチャネル（システムイメージ）の部品として扱う。

背景：認知科学者。1993年に UCSD を離れ Apple Fellow として入社し、全社横断の「User Experience Architect's Office」を作った（職名に "User Experience" が入った最初の例とされる）。のちに Advanced Technology Group の VP。2015年には Tognazzini と共著で Apple の設計を公に批判している（PART 3 で扱う）。[N9][N10][N11]

## 1.L1｜世界観・目的

- **デザインはコミュニケーション**：取っ手やつまみの配置は、機能のためであると同時にメッセージでもある。本当の対話は「人と機械」ではなく「作り手と使い手」の間にあり、技術はその媒体だ、という見方（de Souza の記号論的エンジニアリングを引いて）。[N2]
- **悪いのは人ではなく設計**：使えないのは使い手の落ち度ではない、が出発点。『誰のためのデザイン？』第5章の題名自体が「ヒューマンエラー？いや、悪いデザイン」。[N1]
- **感情も情報処理の一部**：『エモーショナル・デザイン』で、人は本能（visceral）・行動（behavioral）・内省（reflective）の3レベルで製品を受け取ると整理。見た目の魅力は使いやすさの知覚にまで影響する。[N4]
- **人間中心設計の4原則**：人を中心に置く／正しい問題（根本原因）を解く／すべてはシステム／小さく単純な介入を繰り返す。近年は対象を「人類・地球」へ広げた humanity-centered design を唱える。[N5]

## 1.L2｜原則：7つの基本原則と「2つの淵」

使い手は2つの淵（gulf）を越えなければならない。**実行の淵**＝「どうすればできる？」、**評価の淵**＝「うまくいった？」。7原則はこの2つの淵に橋をかける道具。

| 原則 | 意味 | 言語情報での現れ | 視覚情報での現れ |
| --- | --- | --- | --- |
| 発見可能性 | 何ができ、どう操作するか分かる | 機能名・メニュー項目が見つかる | 操作できる場所が見える |
| フィードバック | 行為の結果がすぐ分かる | 状態・完了・失敗の文言 | 変化・アニメーション・ハイライト |
| 概念モデル | 仕組みの簡略な説明が頭に作れる | 理由の説明、用語の一貫性 | 構造が見て取れるレイアウト |
| アフォーダンス | 物と人の関係で決まる「可能な行為」 | （言葉は持たない） | 形・素材そのもの |
| シグニファイア | 「どこで・どう」を伝える知覚可能な手がかり | 「押す」「引く」「出口」の表示 | ボタンらしい形、スクロールバー |
| マッピング | 操作と結果の対応関係 | 「左」「上」など対応を言い当てる語 | 空間的に対応した配置（自然なマッピング） |
| 制約 | 誤った行為をそもそも不可能にする | 入力形式のヒント | 物理・論理的に選べない形 |

出典：[N1]（第1章）、[S2]（7原則の整理。二次情報）

念のため補足すると、**アフォーダンスとシグニファイアの区別**が言語情報を考える鍵になる。アフォーダンスは「何が可能か」、シグニファイアは「どこで・どう行うか」。ノーマンは後年「アフォーダンスは忘れて、必要なのはシグニファイアだ」とまで書き、意図的か偶然かを問わず知覚できる手がかり全般をシグニファイアと呼んだ。つまり**ラベルや文言はシグニファイアの一種**として位置づく。[N3]

## 1.L3｜モデル・構造

- **3つのモデル**：作り手の概念モデル →（製品として具現化された）**システムイメージ** → 使い手のメンタルモデル。作り手が使い手に直接話せる経路はシステムイメージしかない。そこには外観だけでなく、説明書・ラベル・Webサイト・過去の経験まで含まれる。→ **言語と視覚は同じシステムイメージの部品で、どちらか一方だけ設計しても概念モデルは伝わらない**。[N1]
- **行為の7段階**：目標 → 計画 → 具体化 → 実行 → 知覚 → 解釈 → 比較。前半3つが実行の淵、後半3つが評価の淵に対応する。[N1]
- **知識の置き場所**：頭の中の知識（記憶）と世界の中の知識（見れば分かる情報）。ラベル・配置・制約は、知識を「世界の側」に置いて記憶負荷を下げる手段。[N1]
- **感情の3レベルと情報の層**：本能レベル＝視覚の第一印象、行動レベル＝使用中の理解と制御感、内省レベル＝意味・物語・自己像（言語や文脈が効く層）。この対応づけはクラやんの解釈。[N4]

## 1.L4｜パターン・規則

**言語情報**

- 文言はシグニファイアとして使う。ただし、手書きの貼り紙が必要になった時点で、それは「モノが自分で語れていない」失敗の徴候とみなす。[N1]
- 状態だけでなく**理由**を伝える。メニューのグレーアウトは「使えない」ことは伝えても「なぜ」は伝えない、とノーマンは指摘している。[N2]
- 人は論理より**物語**で理解する。設計の理由や筋道を説明すると、概念モデルが作りやすくなる。[N2]
- エラーは2種類に分けて扱う。**スリップ**（意図は正しいが実行を誤る）と**ミステイク**（目標や計画自体が誤り）。スリップは制約・確認・取り消しで防ぎ、ミステイクはより良い概念モデルと説明で防ぐ。エラーメッセージは「何が起きたか」より「どう直すか」を示す（この実践ルールは [S1] などの二次情報による整理）。

**視覚情報**

- シグニファイアは**見えて、曖昧さがない**こと。[N1][N8]
- 操作子は操作対象と**空間的に対応**させる（自然なマッピング）。[N1]
- フィードバックは**即時かつ情報を持つ**こと。多すぎても害になり、ノーマンは常に口を出す「後部座席の運転手」に例える。[N1]
- 制約は物理・文化・意味・論理の4種で組み合わせる。[N1]

## 1.L5｜具体例

- **ノーマン・ドア**：押し板は「押す」、取っ手は「引く」を伝える。逆を付けたドアに「押す」と貼るのは失敗の上塗り。[N1]
- **コンロのつまみ**：つまみの並びが火口の並びと対応していれば、ラベルなしで迷わない。[N1]
- **スクロールバーと栞**：文書の位置と長さを示す意図的なシグニファイア（栞は紙の本の偶然のシグニファイア）。[N3]
- **深夜3時に鳴る食洗機**：過剰なフィードバックの例。[N1]
- **iOS キーボードのシフト表示**：大文字状態を黒白の矢印だけで示した点を、2015年の批判で曖昧なシグニファイアとして挙げた（iOS 9 で改善と本人ら自身が言及）。[N8]

# PART 2｜Apple：原則を「文言・書体・色・数値」まで落とし込む

Apple の情報デザインは、8つの設計原則（2026年6月に HIG へ再掲）を頂点に、言語は「声とトーン」、視覚は「機能レイヤーと内容レイヤー」という構造で組み、最下層では具体的な文言例や pt 数値まで規定している。ノーマンが「なぜ」を語るのに対し、Apple は「何を、何ptで」まで決めているのが特徴。

系譜：HIG は1980年代の Apple II／Macintosh 時代に遡る。1992年版 Macintosh HIG はメタファー、直接操作、See-and-Point、一貫性、WYSIWYG などを原則に掲げた。iOS 7 以降は Clarity／Deference／Depth の3語が広く知られ、2025年の Liquid Glass 導入時には「階層・調和・一貫性」が掲げられた。そして2026年6月8日、HIG の Design principles ページに8原則が「再導入」された（同ページの変更履歴より）。[A14][A9][A1]

## 2.L1｜世界観・目的

- **人の考え方・感じ方・関わり方の理解が出発点**：HIG は、長く残る設計は人の認知と感情への深い理解に基づくとし、原則を「唯一の正解」ではなく優先順位を秤にかける道具と位置づける。[A1]
- **言葉は体験の一部**：Writing ページは冒頭で、アプリ内の言葉は UX の不可欠な要素だと宣言し、「言語というレンズを通して設計せよ」と促す。[A2]
- **人間らしさと責任**：8原則の最後は Delight（Make it human）、途中に Responsibility（人の最善の利益のために行動する）が入る。使いやすさに加えて、信頼と感情までを目的に含めている。[A1]

## 2.L2｜原則：8つの設計原則（2026）

| 原則 | 一言（HIG） | 言語情報での現れ | 視覚情報での現れ |
| --- | --- | --- | --- |
| Purpose | 意味あるものを作る | 各画面で一番伝えたいことを見出しに | 最重要の機能に焦点を絞る |
| Agency | 自分のやり方でやらせる | 何が起きているかを知らせる | 自由に移動でき、ミスから戻れる |
| Responsibility | 人の最善の利益のために | 許可を求める理由、収集データの用途を明示 | 透明性・プライバシーの可視化 |
| Familiarity | 知っていることの上に築く | 用語と言語パターンの一貫性 | 見た目と挙動の一貫性、明確なフィードバック |
| Flexibility | 多様な文脈と必要に適応 | 平易な言葉、ローカライズ、VoiceOver | Dynamic Type、多様な入力、文脈の保持 |
| Simplicity | 明快で率直に | 必要な語だけを選ぶ（簡潔さ） | 階層を確立、認識しやすいコントロール |
| Craft | 細部まで気を配る | 正確な言葉選び | 美しいビジュアル、滑らかなアニメーション |
| Delight | 人間らしく | エラー文も含めて「らしさ」の瞬間に | 装飾と喜びを混同しない |

注目点が2つある。1つ目、Simplicity の説明で HIG は「シンプルさはミニマリズムではない」と明記している。2つ目、Agency と Familiarity の中身（状況を知らせる、ミスから回復できる、明確なフィードバック）は、ノーマンが2015年に「Apple が失った」と批判した原則とほぼ重なる。[A1]

## 2.L3｜モデル・構造

**言語情報の構造**

- **Voice（声）× Tone（トーン）**：声はアプリの価値観を映す一定の人格、トーンは状況で変える。銀行アプリなら信頼と安定、ゲームなら興奮と楽しさ。共通用語リストを持って一貫性を保つ。[A2]
- **PACE**：WWDC22「Writing for interfaces」の枠組み。Purpose（目的）・Anticipation（次に来るものの予測、会話としての文言）・Context（ユーザーが何をしている最中か）・Empathy（誰にでも伝わる言葉、ローカライズ）。[A10]
- **命名の3基準**：WWDC26 のセッションで、名前は「アプリに馴染む」「期待を正しく設定する」「どこでも通用する（言語・市場・プラットフォーム）」で評価するとした。規則集ではなく、文脈に応じて重みを変えるガイド。[A12]

**視覚情報の構造**

- **2層構造**：Liquid Glass は操作・ナビゲーション用の「機能レイヤー」として内容の上に浮き、内容レイヤーとの間に明確な階層を作る。内容レイヤーには標準マテリアルを使う。[A6]
- **テキストスタイルの階層**：Large Title から Caption 2 まで、ウェイト・サイズ・行送りを組にした型で情報の重要度を表す。文字サイズが変わっても相対的な階層は保たれる。[A3]
- **意味で定義された色**：動的システムカラーは見た目ではなく役割で定義される（ラベルの primary〜quaternary、背景の primary〜tertiary、リンク、区切り線）。[A4]
- **読み順と空間の文法**：上から下、先頭側から末尾側へ読まれる前提で配置。整列は関連、インデントは従属、余白・コンテナ・区切り線はグループを意味する。[A5]

## 2.L4｜パターン・規則

**言語情報**

- **ボタン・リンクは動詞で**。気の利いた言い回しより明快さを優先し、「ここをクリック」ではなく行き先を説明する語にする（スクリーンリーダー利用者のためにも）。[A2]
- **大文字化ルールは UI 要素の種類ごとに決めて統一**（タイトルケースは改まった印象、センテンスケースはくだけた印象）。[A2]
- **複数ステップの流れは語を固定**：開始は「Get Started」、途中は「Continue」か「Next」、完了は「Done」。[A2]
- **所有代名詞は控えめに、「we」は使わない**。エラー文の「we」は誰を指すか曖昧になる。[A2]
- **デバイスに合う語を使う**：タッチ端末で「click」と書かない。小さい画面もテレビも簡潔さが要る（テレビは複数人が見る前提で宛先にも配慮）。[A2]
- **空の画面には次の一手**：何をすればよいかと、そのためのボタンを置く。空状態は一時的なので重要情報は置かない。[A2]
- **エラーは問題のすぐ近くに、責めず、直し方を示す**。「おっと！」のような間投詞は不誠実に響く。言葉で解決できない頻発エラーは操作設計そのものを見直す合図。[A2]
- **設定ラベルは ON で何が起きるかだけ書く**（OFF は推測できる）。設定へ誘導するときは場所を文章で説明せずリンクを置く。[A2]
- **入力欄は例で導き、禁止より指示**。エラーはフィールドの横に出す。[A2]
- **伝える手段は緊急度で選ぶ**：通知・アラート・アクションシートを使い分ける。[A2]
- **アラートは具体的に**：タイトルで何を確認するかを言い、本文で結果を説明し、ボタンは「はい／いいえ」ではなく具体的な動作名にする。[A10]
- **小さな改善4つ**：埋め草の語を削る、繰り返しを避ける、理由を先に言う、ワードリストを作る。[A11]

**視覚情報**

- **重要なものほど上・先頭側へ**。関連は整列とグルーピング、従属はインデントで示す。選択肢が多すぎるときは段階的開示（ディスクロージャー、メニュー、ネスト）で減らす。[A5]
- **コントロールと内容を区別**：コントロールの下に半透明の色を敷くのではなく、Liquid Glass とスクロールエッジ効果で浮かせる。Liquid Glass は内容レイヤーに使わず、カスタムでは控えめに。[A5][A6]
- **色**：同じ色に別の意味を持たせない。色だけで区別・操作可能性・重要情報を伝えない（ラベルや形も併用）。文化差に配慮。ライト・ダーク・高コントラストの全変種を用意。意味付きシステムカラーを別用途に転用しない。Liquid Glass への着色は主要アクションや状態表示だけ、それも文字ではなく背景に。[A4]
- **書体**：使う書体の数を絞る。ウェイト・サイズ・色で階層を作る。Ultralight・Thin・Light は避ける。文字拡大時も階層を維持し、ユーザーが本当に読みたい内容を優先して拡大する。[A3]
- **フィードバック**：情報の重要度と割り込みの強さを一致させる。状態表示は対象のそばに控えめに。アラートは重大で行動可能な情報だけ。予期しない取り返しのつかないデータ損失だけ警告し、削除が期待どおりの結果なら警告しない。実行できないときは理由を示す。色・文字・音・触覚を併用して誰にでも届ける。[A7]
- **アイコン（SF Symbols）**：隣接テキストとウェイトを揃える。可変カラーは「変化」の表現に、奥行きは階層レンダリングで。アニメーションは意図を伝える目的があるときだけ使う。カスタム記号には代替テキストを付ける。[A8]

## 2.L5｜具体表現・仕様

**文言の実例（HIG・WWDC より）**[A2][A10][A12]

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

- **トーンの振れ幅**：Apple Watch の転倒検知は率直で真剣、ムーブの連続記録更新は軽く祝う調子。同じ声で、トーンだけを変えている。[A2]
- **命名の実例**：写真の「メモリー」（感情的なニーズに寄せた喚起的な名前）、Podcasts の「Enhance Dialogue」（何を誰のために強調するかが分かる動詞句）、Music の「AutoMix」（造語でも部品から意味が分かる）。[A12]

**視覚の仕様値**[A3][A4][A5][A6]

| 項目 | 値 |
| --- | --- |
| iOS／iPadOS 本文の標準・最小サイズ | 17pt／11pt |
| macOS 本文の標準・最小サイズ | 13pt／10pt |
| iOS 既定サイズの Large Title・Body | 34pt（行送り41）・17pt（行送り22） |
| 明るい背景上の clear Liquid Glass | 35% の暗いディミング層を検討 |
| tvOS のセーフエリア | 上下60pt・左右80pt |
| visionOS のボタン間隔 | 中心間60pt以上 |
| 株価チャートの「上昇」の色 | 英語圏は緑、中国語圏は赤（文化差の例） |

- Finder はゴミ箱に入れるたびに警告しない（削除が期待どおりの結果だから）。Maps は出発地と目的地が同じとき「経路を出せない理由」を示す。どちらも Feedback ページの例。[A7]

# PART 3｜統合：一本の梯子として読む（クラやん独自案）

重ねると、ノーマンが梯子の上半分（L1〜L3：なぜ、何を守るか、どう理解されるか）を、Apple が下半分（L3〜L5：どう書き、どう見せ、何ptにするか）を厚く記述しており、L3（構造）で両者が接続する。2015年の衝突は「L5 の見た目の美しさが L2 の原則を押しのけた」問題として読め、2026年の Apple の8原則はその L2 を明文で取り戻した形になっている。

### 図・デモ：統合ラダー（VIS-integrated-ladder）
- 表現型: 3列×5行のラダー（左＝ノーマン、中央＝段の名前、右＝Apple）
- 意図・視覚的な意味: 上が抽象、下が具体。色付きの枠＝その側が特に厚く記述している段。ノーマンは L1〜L3、Apple は L3〜L5 が色付きで、L3 だけ両側とも色付き＝両者の接続点
- 図の題（結論）: 「ノーマンは梯子の上を、Appleは下を厚く書いている」
- 図の下の一文: 左が「なぜ・何を守るか」、右が「どう書き・どう見せるか」。L3（システムイメージ／Voice×Tone・2層構造）が両者の継ぎ目になる。
- 色の意味: アクセント色（青系）の枠と薄い塗り＝厚く記述している段。それ以外は灰色の細い枠・塗りなし。強調は色1つだけ

```mermaid
flowchart LR
  subgraph N["ドン・ノーマン：なぜ・何を守るか"]
    N1["L1 デザイン＝不在の会話 / 感情も情報（3レベル）"]:::hot
    N2["L2 7原則と2つの淵 / 発見・フィードバック・回復"]:::hot
    N3["L3 システムイメージ / 概念モデル・行為の7段階"]:::hot
    N4["L4 シグニファイア・エラー分類 / 貼り紙が要る＝設計の失敗"]
    N5["L5 ノーマン・ドア、コンロ / 食洗機、iOS キーボード"]
  end
  subgraph A["Apple：どう書き、何ptで見せるか"]
    A1["L1 言葉は体験の一部 / Delight・Responsibility"]
    A2["L2 8つの設計原則（2026） / Agency・Familiarity ほか"]
    A3["L3 Voice×Tone・PACE・命名 / 機能層と内容層・文字階層"]:::hot
    A4["L4 動詞ラベル・直し方を示す / 色だけに頼らない"]:::hot
    A5["L5 避ける／推奨の文言対照 / 本文17pt・最小11pt・35%減光"]:::hot
  end
  N3 <-->|接続点| A3
  classDef hot stroke-width:2px;
```

**構造化データ（JSON）：**

```json
{
  "id": "integrated-ladder",
  "title": "ノーマンは梯子の上を、Appleは下を厚く書いている",
  "axis": { "vertical": "上＝抽象、下＝具体" },
  "columns": [
    { "key": "norman", "header": "ドン・ノーマン：なぜ・何を守るか" },
    { "key": "level", "header": "抽象 ↑ ／ ↓ 具体" },
    { "key": "apple", "header": "Apple：どう書き、何ptで見せるか" }
  ],
  "rows": [
    { "level": "L1", "level_name": "世界観・目的",
      "norman": { "main": "デザイン＝不在の会話", "sub": "感情も情報（3レベル）", "emphasis": true },
      "apple":  { "main": "言葉は体験の一部", "sub": "Delight・Responsibility", "emphasis": false } },
    { "level": "L2", "level_name": "原則",
      "norman": { "main": "7原則と2つの淵", "sub": "発見・フィードバック・回復", "emphasis": true },
      "apple":  { "main": "8つの設計原則（2026）", "sub": "Agency・Familiarity ほか", "emphasis": false } },
    { "level": "L3", "level_name": "モデル・構造",
      "norman": { "main": "システムイメージ", "sub": "概念モデル・行為の7段階", "emphasis": true },
      "apple":  { "main": "Voice×Tone・PACE・命名", "sub": "機能層と内容層・文字階層", "emphasis": true } },
    { "level": "L4", "level_name": "パターン・規則",
      "norman": { "main": "シグニファイア・エラー分類", "sub": "貼り紙が要る＝設計の失敗", "emphasis": false },
      "apple":  { "main": "動詞ラベル・直し方を示す", "sub": "色だけに頼らない", "emphasis": true } },
    { "level": "L5", "level_name": "具体例・仕様",
      "norman": { "main": "ノーマン・ドア、コンロ", "sub": "食洗機、iOS キーボード", "emphasis": false },
      "apple":  { "main": "避ける／推奨の文言対照", "sub": "本文17pt・最小11pt・35%減光", "emphasis": true } }
  ],
  "legend": "色付きの枠＝その側が特に厚く記述している段（L3 で両者が接続する）",
  "geometry": {
    "viewBox": "0 0 760 500",
    "columns_x": { "norman": [24, 304], "level": [316, 444], "apple": [456, 736] },
    "row_y_top": [88, 160, 232, 304, 376],
    "box_height": 56,
    "corner_radius": 8,
    "text": { "title": "15/600", "main": "13/600", "sub": "11.5/400 muted", "header": "11.5/600 muted" },
    "emphasis_style": "accent stroke 2px + accent fill 12% opacity",
    "normal_style": "neutral stroke 1.25px, no fill"
  },
  "note": "色・寸法は図の再現用の例示値で、正式なデザイントークンではない"
}
```

**再現用 SVG（静的。色は CSS 変数＋既定値。人間版にも同じものを埋め込み済み）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 500" role="img" aria-label="ノーマンは梯子の上を、Appleは下を厚く書いている" width="760" height="500" style="font-family:inherit;width:100%;height:auto"><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">ノーマンは梯子の上を、Appleは下を厚く書いている</text><text x="24" y="70" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">ドン・ノーマン：なぜ・何を守るか</text><text x="380" y="70" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">抽象</text><text x="456" y="70" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">Apple：どう書き、何ptで見せるか</text><g data-row="L1"><rect x="24" y="88" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="36" y="111" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">デザイン＝不在の会話</text><text x="36" y="130" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">感情も情報（3レベル）</text><rect x="316" y="88" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="111" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">L1</text><text x="380" y="130" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">世界観・目的</text><rect x="456" y="88" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="468" y="111" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">言葉は体験の一部</text><text x="468" y="130" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">Delight・Responsibility</text></g><g data-row="L2"><rect x="24" y="160" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="36" y="183" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">7原則と2つの淵</text><text x="36" y="202" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">発見・フィードバック・回復</text><rect x="316" y="160" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="183" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">L2</text><text x="380" y="202" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">原則</text><rect x="456" y="160" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="468" y="183" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">8つの設計原則（2026）</text><text x="468" y="202" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">Agency・Familiarity ほか</text></g><g data-row="L3"><rect x="24" y="232" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="36" y="255" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">システムイメージ</text><text x="36" y="274" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">概念モデル・行為の7段階</text><rect x="316" y="232" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="255" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">L3</text><text x="380" y="274" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">モデル・構造</text><rect x="456" y="232" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="468" y="255" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Voice×Tone・PACE・命名</text><text x="468" y="274" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">機能層と内容層・文字階層</text></g><g data-row="L4"><rect x="24" y="304" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="327" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">シグニファイア・エラー分類</text><text x="36" y="346" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">貼り紙が要る＝設計の失敗</text><rect x="316" y="304" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="327" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">L4</text><text x="380" y="346" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">パターン・規則</text><rect x="456" y="304" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="468" y="327" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">動詞ラベル・直し方を示す</text><text x="468" y="346" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">色だけに頼らない</text></g><g data-row="L5"><rect x="24" y="376" width="280" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="399" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">ノーマン・ドア、コンロ</text><text x="36" y="418" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">食洗機、iOS キーボード</text><rect x="316" y="376" width="128" height="56" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="380" y="399" font-size="13" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">L5</text><text x="380" y="418" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">具体例・仕様</text><rect x="456" y="376" width="280" height="56" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.12;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="468" y="399" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">避ける／推奨の文言対照</text><text x="468" y="418" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">本文17pt・最小11pt・35%減光</text></g><text x="380" y="454" font-size="11.5" font-weight="400" text-anchor="middle" style="fill:var(--muted,#6e6e73)">具体</text><text x="24" y="484" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">色付きの枠＝その側が特に厚く記述している段（L3 で両者が接続する）</text></svg>
```

### 3.1 統合ラダー：段ごとの統合命題

| 段 | 統合した命題 | 言語情報 | 視覚情報 | 主な根拠 |
| --- | --- | --- | --- | --- |
| L1 世界観 | デザインは作り手から使い手への「不在の会話」で、感情を含む体験全体が対象 | 言葉は飾りではなく体験の部品 | 見た目は第一印象と信頼をつくる | ノーマン：Design as Communication、感情の3レベル／Apple：Writing 冒頭、Delight・Responsibility |
| L2 原則 | 2つの淵を埋める＝「何ができるか分かる」「何が起きたか分かる」「戻れる」 | 状態・結果・理由を言葉にする | 操作できる場所と状態の変化を見せる | ノーマン：7原則／Apple：Agency・Familiarity・Simplicity |
| L3 構造 | 一つのシステムイメージを、言語の型と視覚の型で一貫させる | Voice（一定）× Tone（可変）、用語リスト、命名3基準 | 機能レイヤーと内容レイヤー、テキストスタイルの階層、意味で定義した色 | ノーマン：システムイメージ、知識を世界に置く／Apple：Writing、Materials、Typography、Color |
| L4 規則 | シグニファイアとフィードバックは複数の経路で冗長に届ける | 動詞のラベル、直し方を示すエラー、理由を先に | 色だけに頼らない、重要度に応じた割り込みの強さ | ノーマン：シグニファイア、スリップ／ミステイク／Apple：Feedback、Color、Writing |
| L5 仕様 | 具体例と数値に落とし、検証できる形にする | 避ける文言と推奨文言の対照 | 本文17pt・最小11pt、ライト系ウェイトを避ける | ノーマン：ノーマン・ドア等の事例／Apple：HIG の仕様値 |

### 3.2 概念の対応表：ノーマンの言葉 → Apple の実装

| ノーマンの概念 | Apple の実装（言語） | Apple の実装（視覚） |
| --- | --- | --- |
| シグニファイア | 動詞のボタン、行き先を説明するリンク文言 | 認識しやすいコントロール、SF Symbols の塗り（選択）・斜線（無効）バリアント |
| フィードバック | 完了・失敗の文言、実行できない理由の提示 | 対象のそばの控えめな状態表示、色・音・触覚の併用 |
| 概念モデル | 用語リスト、言語パターンの統一、命名3基準 | 一貫した構造と位置、テキストスタイルの階層 |
| マッピング | デバイスに合う動詞（tap と click）、開始から完了までの固定語 | 読み順に沿った配置、プラットフォーム間での文脈保持 |
| 制約 | 入力欄のヒントと例示 | HIG 上で「制約」として明示された視覚規則は見当たらない（不明） |
| エラー（スリップ／ミステイク） | 責めず、直し方を示す。言葉で解けない頻発エラーは操作を見直す | エラーは問題のすぐ近くに表示、予期しない不可逆の損失だけ警告 |
| 知識を世界に置く | 設定の場所を文章で説明せずリンクを置く | 段階的開示で「見えるもの」と「しまうもの」を分ける |
| 感情の3レベル | Voice と Tone、Delight（エラー文も「らしさ」の瞬間） | Craft（ビジュアルとアニメーションの質）、マテリアル |

対応表で一番効いているのは「エラー」の行。ノーマンは手書きの貼り紙が要る時点で設計の失敗だとし、Apple の HIG も言葉だけで解決できないエラーは操作の作り直しの合図だとする。両者とも**言葉を、形の失敗の後始末に使わない**という点で一致している。

### 3.3 緊張関係：どこで食い違ったか

1. **美しさと発見可能性**：2015年、ノーマンと Tognazzini は Fast Company で、Apple が見た目の単純さと美しさを優先して発見可能性・フィードバック・回復（戻る／取り消し）・可読性（細く小さく低コントラストな文字）を失ったと批判した。2026年の8原則には「ミスから回復できる」「明確なフィードバック」「喜びと装飾を混同しない」が並び、Typography はライト系ウェイトの回避を明記している。ただし、Apple がこの批判を受けて変えたと述べた一次情報は見当たらず、因果は**不明**。[N8][N7][A1][A3]
2. **シンプルさの意味**：ノーマンは2007年に「シンプルさは過大評価されている」と書き、人は機能を求めるので、設計者の仕事は複雑さを巧みに管理することだと論じた。Apple も「シンプルさはミニマリズムではない」と明記し、段階的開示を推す。両者は「減らす」ではなく「複雑さを整理して見せる」で収束している。[N6][A1][A5]
3. **Liquid Glass と可読性**：コントロールを半透明にして内容を透かす方針は、可読性とのトレードオフを抱える。HIG 自身が regular と clear の使い分け、明るい背景での35%ディミング、透明度を下げる設定への対応で緩和している。この件についてのノーマン本人の見解は今回の調査では見つからなかった（**不明**）。外部の批判は二次情報として [S3] がある。[A6]
4. **言葉の位置づけ**：ノーマンは「モノが自分で語る」ことを第一に置き、ラベルは補助と見る。Apple は言葉を体験の不可欠な部品と位置づけ、専任の UX ライターが命名やトーンを設計する。統合すると、まず形で「どこで・どう」を伝え、言葉は「なぜ・次に何を・それは何という名か」を担う、という分担になる。言葉が増え続けるなら形に戻る、という歯止めは両者共通。

### 3.4 統合チェックリスト（L1 → L5）

- [ ] L1：この画面で作り手は使い手に何を伝えたいか、一文で言えるか
- [ ] L2：何ができるか、何が起きたか、どう戻るかが、見て分かるか
- [ ] L3：用語リストと Voice／Tone が決まっているか。機能と内容の層が見分けられるか
- [ ] L3：テキストの階層と色の意味が、画面をまたいで一貫しているか
- [ ] L4：操作の手がかりが、言葉・形・色の2経路以上で届いているか
- [ ] L4：エラー文は直し方を示しているか。同じエラーが頻発するなら操作を見直したか
- [ ] L5：文言は動詞で具体的か。文字サイズとウェイトは最小値を割っていないか

# PART 4｜比較・統合時の申し送り

- 現時点では独立した研究候補。Gやん案（`../chatgpt/ai.md`）とは独立に作った
- 次の段階で、Gやんとクラやんがそれぞれ独立に両案を統合する。採用の決定はあずま。両方の原資料（この `claude/` と `chatgpt/`）は上書きしない
- 照合の単位の提案：原則、主張、適用条件、例外、出典、視覚表現（VIS ID）、検証方法。ソース自身の主張と、各 AI の解釈・独自の枠組み（例：このラダーの L1〜L5、Gやん案の6階層）を混同しない
- この案の独自性として残してほしい点（クラやんの見立て）：抽象度ラダーの「上半分＝ノーマン、下半分＝Apple、L3 で接続」という配置／2026年8原則と2015年批判の対応／ノーマンの概念 → Apple の実装の対応表（「制約」の視覚側は不明として残している）／「言葉を形の失敗の後始末に使わない」という両者の一致
- 未確認・不明として残している点：Apple が2015年の批判を受けて変えたかどうか（不明）、Liquid Glass へのノーマン本人の見解（不明）、HIG の視覚規則で「制約」に当たるもの（不明）

# 出典・原資料

調査範囲：公開されている一次資料と、著書の参照可能な部分。全著作・非公開の規則は網羅していない。HIG の各ページは 2026-12-05〜06 時点の内容。

**ドン・ノーマン（一次情報）**

- [N1] The Design of Everyday Things, Revised and Expanded（2013）第1章 PDF — https://web.media.mit.edu/~ascii/papers/norman_chapter1_2013.pdf ／ 改訂版の目次 — https://jnd.org/the-design-of-everyday-things-revised-and-expanded/
- [N2] Design as Communication（2008）— https://jnd.org/design-as-communication/
- [N3] Signifiers, not affordances（ACM Interactions, 2008）— https://jnd.org/signifiers-not-affordances/
- [N4] Emotional Design: People and Things — https://jnd.org/emotional-design/
- [N5] The Four Fundamental Principles of Human-Centered Design — https://jnd.org/the-four-fundamental-principles-ofhuman-centered-design/
- [N6] Simplicity Is Highly Overrated（2007）— https://jnd.org/simplicity-is-highly-overrated/
- [N7] How Apple is Giving Design a Bad Name（jnd.org の経緯）— https://jnd.org/how-apple-is-giving-design-a-bad-name/
- [N8] How Apple Is Giving Design A Bad Name（Fast Company, 2015, Tognazzini と共著）— https://www.fastcompany.com/3053406/how-apple-is-giving-design-a-bad-name
- [N9] Curriculum Vitae（2024）— https://jnd.org/wp-content/uploads/2024/01/Don-Norman-Curriculum-Vitae.pdf
- [N10] Apple 在籍時の本人寄稿（Stanford HCI）— https://hci.stanford.edu/publications/bds/12-norman.html
- [N11] NN/g プロフィール — https://www.nngroup.com/people/don-norman/

**Apple（一次情報）**

- [A1] HIG: Design principles（2026年6月8日 再導入）— https://developer.apple.com/design/human-interface-guidelines/design-principles
- [A2] HIG: Writing — https://developer.apple.com/design/human-interface-guidelines/writing
- [A3] HIG: Typography — https://developer.apple.com/design/human-interface-guidelines/typography
- [A4] HIG: Color — https://developer.apple.com/design/human-interface-guidelines/color
- [A5] HIG: Layout — https://developer.apple.com/design/human-interface-guidelines/layout
- [A6] HIG: Materials — https://developer.apple.com/design/human-interface-guidelines/materials
- [A7] HIG: Feedback — https://developer.apple.com/design/human-interface-guidelines/feedback
- [A8] HIG: SF Symbols — https://developer.apple.com/design/human-interface-guidelines/sf-symbols
- [A9] Liquid Glass 技術概要 — https://developer.apple.com/documentation/technologyoverviews/liquid-glass
- [A10] WWDC22「Writing for interfaces」— https://developer.apple.com/videos/play/wwdc2022/10037/
- [A11] WWDC25「Make a big impact with small writing changes」— https://developer.apple.com/videos/play/wwdc2025/404/
- [A12] WWDC26「Craft clear names for features and labels in your app」— https://developer.apple.com/videos/play/wwdc2026/290/
- [A13] Apple Style Guide — https://support.apple.com/guide/applestyleguide/welcome/web
- [A14] Macintosh Human Interface Guidelines（1992, archive.org）— https://archive.org/download/inside-macintosh-1992-1994/1992-human_interface_guidelines.pdf

**二次情報（補足のみ）**

- [S1] NN/g: Preventing User Errors（スリップの防止）— https://www.nngroup.com/articles/slips/
- [S2] BYU Design Review: Exploring The Design of Everyday Things（7原則の整理）— https://www.designreview.byu.edu/collections/exploring-the-design-of-everyday-things
- [S3] UX Collective: Liquid Glass と HIG の原則 — https://uxdesign.cc/did-apple-abandoned-its-own-design-heuristics-accessibility-principles-2d616ed7ace5

## AI向け実装・統合メモ

- 本文・表・図はチャット版 Docs から削らずに移した。図は Docs ではウィジェット（SVG）だったものを、Mermaid・JSON・静的 SVG の3形式で保持している。HTML を描画できないモデルも JSON から図を復元できる
- VIS ID（`VIS-ladder`、`VIS-integrated-ladder`）を統合先でも保持し、行・列・強調（emphasis）・凡例・題（結論）を移す
- 図の色・寸法・pt 値の一部は図の再現用の例示値。HIG 由来の仕様値（17pt／11pt など）とは区別する
- ソースの主張には出典 ID を付けた。ID の無い主張・枠組み（L1〜L5、統合命題、対応表、チェックリスト）はクラやんの解釈
- 現在のカタログは `schema/` と `spec/` が正本。この資料の用語や枠組みを、カタログの固定語彙に直接追加しない
