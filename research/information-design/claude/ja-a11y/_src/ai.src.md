---
author: Claude (クラやん)
created: 2026-12-06
status: implementation-prep-candidate
language: ja
parent: ../ai.md
human_companion: human.html
files:
  - spec.json（規則・言い換え・部品の仕様。機械が読む正本）
  - tokens.json（色・文字・大きさ・動きのトークンの正本）
  - tokens.css（トークンを CSS 変数にしたもの。4つのモード）
  - base.css（日本語の文字組みとアクセシビリティの土台の CSS）
  - tailwind-theme.css（Tailwind v4 の @theme。shadcn と一緒に使う）
  - components.html（部品の見本。そのまま開いて触れる）
origin: クラやん版（../ai.md）の弱点3つを補う追加調査。親ファイルは書き換えない
---

# 日本語の UI 文 × アクセシビリティ｜実装の準備仕様
作成：クラやん（Claude）｜2026-12-06 JST｜状態：実装準備の候補・未採用

## 00｜この資料の位置づけ

結論：親資料（`../ai.md`）で足りなかった3つ ── 日本語の UI 文の書き方、Apple Style Guide の中身、HIG のアクセシビリティ ── を一次情報で読み直し、そのまま実装に使える形（規則 ID、値、言い換え辞書、部品の仕様、トークン、見本の画面）にした。

- 補った弱点
  1. 日本語の UI 文の書き方：Apple は日本語のスタイルガイドを公開していない（J3）。そこで、Apple の日本語版の実例（J1・J2）、文化審議会「公用文作成の考え方」（K1）、W3C の日本語組版の要件（K2）、デジタル庁デザインシステム（K3）を組み合わせた
  2. Apple Style Guide：英語の PDF（S1）を最初から最後まで読み、UI の言葉・誰も置いていかない書き方・国際的な表記を、日本語の UI に置き換えた
  3. HIG のアクセシビリティ：Accessibility・VoiceOver・Inclusion（H1〜H3）の全文を読み、WCAG 2.2（W1・W2）の数値と合わせた
- 実装の前提はあずまと決めた「Web（HTML/CSS ＋ React・Tailwind 向けの仕様）」。Noe Shiftica の構成（Next.js・Tailwind・shadcn）に合わせて、shadcn の部品ごとに上書きする点を書いた
- 規則の根拠は3種類に分けて書く：**src**＝出典どおり、**adapt**＝英語や他の媒体の規則を日本語の UI に置き換えた（置き換えはクラやんの解釈）、**judge**＝出典がなく、クラやんが判断した
- 規則・言い換え・部品の表は `spec.json` と同じデータ（`_src/data.py`）から作っている。この資料と `spec.json` は直接直さず、`_src/` を直して作り直す
- 既存カタログの正式な仕様・タグ・データ（`schema/`・`spec/`・`data/`）は変えない
- この見本の画面（`components.html`）には、ai-brains の共通 UI のうち「ライト／ダークの切り替え」を入れた。「言語の切り替え」は入れていない：見本の中身が日本語の書き方そのもので、英語版を作る意味がないため。「GUI 編集モード」は、サイトではなく見本なので入れていない

## 01｜全体像：3つの元資料 → 4つの規則 → 実装の部品

### 図：資料から実装までのつながり（VIS-jaa-map）
- 表現型: flow（左から右へ、根拠 → 規則 → 実装）
- 意図・視覚的な意味: どの規則も元資料までたどれ、どの部品も規則の ID で説明できる。真ん中の4つの規則の群れが、この資料の本体

```mermaid
flowchart LR
  subgraph SRC[元資料]
    A1[Apple：HIG 3ページ・Style Guide・日本語版の実例]
    A2[日本の公的資料：公用文作成の考え方・JLReq・デジタル庁]
    A3[W3C：WCAG 2.2]
  end
  subgraph RULE[規則の群れ]
    JW[JW 日本語の UI 文 30]
    IN[IN 誰も置いていかない言葉 8]
    JT[JT 日本語の文字組み 14]
    AX[AX アクセシビリティ 27]
  end
  subgraph IMPL[実装]
    T[tokens.json / tokens.css / tailwind-theme.css]
    B[base.css]
    C[部品の仕様 10 ＋ components.html]
    S[spec.json]
  end
  A1 --> JW & IN & AX
  A2 --> JW & JT & AX
  A3 --> AX & JT
  JW & IN --> C
  JT --> B & T
  AX --> T & B & C
  RULE --> S
```

{{SVG_MAP}}

**構造化データ（JSON）：**

```json
{
  "id": "VIS-jaa-map",
  "sources": ["Apple（H1〜H4・S1・J1・J2）", "日本の公的資料（K1〜K3）", "W3C（W1・W2）"],
  "rule_families": {"JW": 30, "IN": 8, "JT": 14, "AX": 27},
  "outputs": ["tokens.json", "tokens.css", "tailwind-theme.css", "base.css", "spec.json", "components.html"],
  "reading_order_for_implementers": ["10 チェックリスト", "07 トークン", "08 base.css", "09 部品"]
}
```

### 実装する人の読む順番

1. 「10 チェックリスト」で、守ることの全体を見る
2. `tokens.css`・`base.css`・`tailwind-theme.css` を入れる（07・08）
3. 部品を作るときは「09 部品の仕様」の該当の節と、`components.html` の見本を見る
4. 文言を書くときは「02 日本語の UI 文」と「06 言い換え辞書」を見る

## 02｜日本語の UI 文（JW）

### なぜこの組み合わせか

- Apple は iOS の日本語スタイルガイドを公開していない。開発者の質問に対して、実質的なものはないので HIG を見るように、という回答がある（J3）。翻訳の用語集（J4）はあるが、ログインが要るので今回は読めていない
- そこで「Apple の日本語版がどう書いているか」（J1・J2）を実例として観察し、規則の骨組みは文化審議会の「公用文作成の考え方」（K1）から取った。K1 は文書を「告示・通知等」「記録・公開資料等」「解説・広報等」に分け、解説・広報では読みやすさを優先した書き方を認めている。UI の文はこの「解説・広報等」にあたる、というのがクラやんの読み
- Apple Style Guide（S1）の UI の言葉の決まりは英語向けなので、日本語に置き換えた（adapt）

### Apple の日本語版で観察した書き方

{{T_APPLE_JA}}

読み取れること：Apple の日本語版は、要素名を「」で囲む・和欧間に空白を入れない・手順は「〜します」で書く、という点で一貫している。一方、語末の長音（ユーザガイド／ジェスチャー）と「障害／障がい」は、同じ会社の中でもゆれている。この2つはあずまが決める項目にした（12）。

### 規則

{{T_RULES_JW}}

### 操作の言葉（Apple Style Guide → 日本語）

{{T_TERMS}}

### エラーの文の組み立て（VIS-jaa-message）
- 表現型: anatomy（文の部品の順番）
- 意図・視覚的な意味: 1文目で「何が起きたか」、2文目で「どうすればよいか」。理由は、読み手の行動が変わるときだけ足す。謝罪とユーモアは原則入れない

```mermaid
flowchart LR
  W["何が起きたか<br>（過去形・主語なし）<br>保存できませんでした"] --> Y["理由（行動が変わるときだけ）<br>通信が切れています"] --> H["どうすればよいか<br>（してください）<br>接続を確かめて、もう一度お試しください"] --> A["次の一手のボタン<br>（動詞）<br>もう一度試す"]
```

{{SVG_MESSAGE}}

| 場面 | 1文目（何が起きたか） | 2文目（どうすればよいか） | ボタン |
|---|---|---|---|
| 通信の失敗 | 保存できませんでした。 | 通信の状態を確かめて、もう一度お試しください。 | もう一度試す |
| 入力の形 | 郵便番号の形が違います。 | 7桁の数字で入力してください（例：1500001）。 | — |
| 権限がない | この操作はできません。 | 管理者に権限を頼んでください。 | 管理者に連絡 |
| 製品の不具合 | 問題が起きたため、表示できませんでした。 | 数分たってから、もう一度お試しください。 | 再読み込み |
| 取り消せない操作の確認 | この下書きを削除しますか？ | 削除すると元に戻せません。 | キャンセル／削除 |

## 03｜誰も置いていかない言葉（IN）

HIG の Inclusion（H3）と Apple Style Guide の「Writing inclusively」（S1）を日本語に置き換えた。H3 は、読み手を「you」で呼び「the user」と呼ばないこと、「we」は会社やソフトの側を指すときだけ使うこと、障害を「人が先」の言い方で書くこと、障害は一時的・状況的なものも含む連続したものだと捉えることを求めている。S1 はさらに、本人の好みで「人が先」か「障害が先」かを選ぶこと、「勇気がある」「感動的」と持ち上げないこと、「normal」「able-bodied」で対比しないことを書いている。

{{T_RULES_IN}}

## 04｜日本語の文字組み（JT）

W3C の JLReq（K2）は印刷の要件で、CSS の規則ではないと自分で断っている。そこで、JLReq の数値（横組みの1行は最大40字、35字を超える行は行間を全角1つ近く、本文はベタ組み、閉じ括弧と句読点は行頭に置かない）を、CSS で実現できる形に置き換えた。デジタル庁の決まり（本文の行の高さ150%以上）と WCAG 1.4.12（行の高さ1.5倍などに広げても崩れない）を下限にした。

{{T_RULES_JT}}

## 05｜アクセシビリティ（AX）

HIG の Accessibility（H1）は、良い設計の性質として「直感的」「知覚できる」「合わせられる」の3つを挙げ、文字の拡大（200%、watchOS は140%）、コントラスト（Accessibility Inspector で WCAG AA を確かめる）、色だけに頼らない、押せる大きさ（iOS 44×44pt、最小28×28pt）、ジェスチャの代わりを画面に用意する、時間で消える UI を減らす、「視差効果を減らす」への対応、を求めている。VoiceOver（H2）は、重要な要素にラベル、意味のある画像だけに説明、飾りは読ませない、見出しを中身どおりに、配置が変わったら知らせる、を求めている。これらを、Web で測れる WCAG 2.2 の達成基準（W1・W2）と組み合わせた。WCAG 2.2 で増えた項目（フォーカスを隠さない、ドラッグの代わり、押せる大きさ、ヘルプの位置をそろえる、同じ入力を繰り返させない、ログインで記憶を強制しない）も入れてある。

{{T_RULES_AX}}

## 06｜言い換え辞書（避ける → 使う）

{{T_COPY}}

## 07｜トークン（色・文字・大きさ・動き）

正本は `tokens.json`。CSS 変数は `tokens.css`（`--ja-` で始まる名前）、Tailwind v4 は `tailwind-theme.css`。色は4つのモードを持つ：ライト、ダーク、それぞれの「コントラストを上げる」（`prefers-contrast: more`）。

### コントラストの計算結果（AX-01・AX-02・AX-22・AX-25）

WCAG の相対輝度の式で計算した（作成スクリプトの中で毎回計算し直す）。文字は4.5:1、部品の輪郭とアイコンは3:1を基準にした。

{{T_CONTRAST}}

### 文字

| トークン | 値 | 使う所 | 根拠 |
|---|---|---|---|
| `--ja-font-size-base` | 1rem（16px） | 本文・入力欄 | JT-02、D5 |
| `--ja-font-size-sm` | 0.875rem（14px） | 補助 | JT-02 |
| `--ja-font-size-xs` | 0.75rem（12px） | 注記の最小。本文に使わない | JT-02 |
| `--ja-leading-body` | 1.7 | 本文 | JT-03（DADS は150%以上、JLReq は35字を超える行で行間を全角1つ近くに） |
| `--ja-leading-tight` | 1.4 | 見出し | JT-03 |
| `--ja-measure-body` | 40em | 本文の1行の上限 | JT-04（JLReq：横組みは最大40字） |
| `--ja-tracking-body` | 0 | 本文はベタ組み | JT-05 |
| `--ja-tracking-heading` | −0.01em ＋ palt | 見出し | JT-05 |

### 大きさ

| トークン | 値 | 根拠 |
|---|---|---|
| `--ja-target-min` | 24px | AX-04（WCAG 2.5.8） |
| `--ja-target-touch` | 44px | AX-04（HIG iOS 44×44pt） |
| `--ja-field` | 48px | 入力欄の高さ（DADS の md 相当、二次情報 K4） |
| `--ja-gap-bezel` / `--ja-gap-plain` | 12px / 24px | AX-05（HIG） |
| `--ja-focus-width` / `--ja-focus-offset` | 2px / 2px | AX-06 |

### 押せる大きさ（VIS-jaa-target）
- 表現型: comparison（同じ縮尺で3つの大きさを並べる）
- 意図・視覚的な意味: 44px が指で使う既定、24px が下限。24px より小さい部品は、中心に置いた直径24pxの円どうしが重ならなければよい

{{SVG_TARGET}}

```json
{
  "id": "VIS-jaa-target",
  "items": [
    {"name": "指で使う既定", "size_px": 44, "source": "HIG iOS 44×44pt（最小 28×28pt）／WCAG 2.5.5 は 44×44 CSS px"},
    {"name": "下限", "size_px": 24, "source": "WCAG 2.5.8（AA）"},
    {"name": "小さい部品の例外", "size_px": 16, "rule": "中心に直径24pxの円を置き、ほかの部品と重ならない"}
  ],
  "spacing": {"bezel_px": 12, "plain_px": 24, "source": "HIG"}
}
```

## 08｜base.css：日本語の文字組みとアクセシビリティの土台

`base.css` の中身。`tokens.css` のあとに読み込む。

```css
{{BASE_CSS}}
```

## 09｜部品の仕様（React ＋ Tailwind ＋ shadcn）

各部品は「shadcn の部品をそのまま使い、下の点を上書きする」前提で書いた。props は TypeScript の型、Tailwind の class は v4 の書き方（`tailwind-theme.css` の変数を使う）。見本は `components.html`。

### 入力欄のつながり（VIS-jaa-field）
- 表現型: anatomy ＋ wiring（見た目の部品と、読み上げのための属性のつながり）
- 意図・視覚的な意味: 見えるラベル・補足・エラーが、id と aria 属性で入力欄に結ばれている。読み上げは「ラベル → 必須 → エラー → 補足」の順になる

{{SVG_FIELD}}

```json
{
  "id": "VIS-jaa-field",
  "parts": [
    {"part": "ラベル", "element": "label for=postal", "text": "郵便番号"},
    {"part": "必須の印", "element": "span（ラベルの中）", "text": "必須"},
    {"part": "入力欄", "element": "input id=postal", "attrs": {"inputmode": "numeric", "autocomplete": "postal-code", "aria-invalid": "true（エラーのときだけ）", "aria-describedby": "postal-error postal-hint"}},
    {"part": "補足", "element": "p id=postal-hint", "text": "ハイフンはあってもなくても大丈夫です"},
    {"part": "エラー", "element": "p id=postal-error", "text": "7桁の数字で入力してください（例：1500001）", "icon": "注意の形のアイコン（aria-hidden）"}
  ],
  "screen_reader_order": ["ラベル", "必須", "エラー", "補足"]
}
```

{{COMPONENTS}}

## 10｜チェックリスト（実装と確認のとき）

必ず守る（must）の規則を、確かめる場面ごとにまとめた。ID から上の表に戻れる。

### 文言を書いたとき
- [ ] 語尾が「です・ます」で、過剰な敬語がない（JW-01）
- [ ] ボタンとメニューが動詞（サ変名詞）で、取り消せない操作に「OK」「はい」がない（JW-06）
- [ ] エラーの文に「どうすればよいか」がある（JW-10）
- [ ] 読み手を「ユーザー」と呼んでいない、製品を「私たち」と呼んでいない（JW-04・JW-05）
- [ ] 同じものを同じ語で書いている（JW-13）。決めた表記（12）に合っている
- [ ] 数字・日付・金額の表記（JW-15〜17）
- [ ] 手で入れた和欧間の空白がない（JW-21）
- [ ] リンクの文字だけで行き先が分かる（JW-26）
- [ ] 見える・聞こえることを前提にした指示がない（IN-03）

### 画面を作ったとき
- [ ] `<html lang="ja">`、ページごとの `<title>`、見出しの階層（JT-01・AX-17）
- [ ] 文字のコントラスト4.5:1、部品の輪郭3:1を、ライトとダークの両方で（AX-01・AX-02・AX-25）
- [ ] 色を消しても意味が分かる（AX-03）
- [ ] 押せる範囲が24px以上、指で使う部品は44px（AX-04）
- [ ] Tab キーだけで最後まで操作でき、フォーカスの印が見えて隠れない（AX-06）
- [ ] 入力欄に見えるラベル、必須は文字で、エラーは文字とアイコンで、送信時に要約（AX-07〜09）
- [ ] 全角の数字やハイフン付きの入力を受け付ける（AX-10）
- [ ] 状態の変化が role="status" で読まれる（AX-13）
- [ ] 取り消せない操作に確認があり、最初のフォーカスは「キャンセル」（AX-14）
- [ ] 200%拡大と幅320pxで、切れない・重ならない・横スクロールが出ない（JT-13）
- [ ] 「視差効果を減らす」で移動の動きが止まる（AX-18）
- [ ] 操作ボタンの付いた通知が自動で消えない（AX-20）
- [ ] ドラッグしなくても同じことができる（AX-21）

### 支援技術で確かめるとき
- [ ] VoiceOver（Mac：Command-F5、iPhone：「設定」>「アクセシビリティ」>「VoiceOver」）で、見出しの一覧と入力欄の読み上げ順を聞く
- [ ] macOS の「キーボード操作」（Full Keyboard Access）で操作する
- [ ] macOS／iOS の「コントラストを上げる」「視差効果を減らす」を入れて見る
- [ ] Chrome の開発者ツールの Lighthouse と、axe などの自動チェックを通す（自動チェックで見つかるのは一部だけなので、上の手作業を省かない）

## 11｜作り方の決まり（ファイルの関係）

- 手で直すファイル：`tokens.json`（色と大きさの正本）、`base.css`、`_src/data.py`（規則・言い換え・操作の言葉・部品の仕様・決める項目・出典の正本）、`_src/ai.src.md`（この資料の地の文）、`_src/components.src.html`（見本の画面）、`_src/page.css`（人間用 HTML の見た目）
- 作られるファイル（直さない）：`ai.md`、`human.html`、`components.html`、`spec.json`、`tokens.css`、`tailwind-theme.css`
- 作り直す：`python3 research/information-design/claude/ja-a11y/_src/build.py`（要 `markdown`）。コントラストの表は毎回計算し直す
- `components.html` は `tokens.css` と `base.css` の中身を取り込んだ1ファイルなので、そのまま開ける
- Next.js に入れるときは、`tokens.css` と `base.css` を `app/globals.css` の先頭で読み込み、`tailwind-theme.css` の中身を同じファイルの `@import "tailwindcss";` のあとに置く

## 12｜あずまが決める項目

既定の値を入れて作ってあるので、決めなくても実装は進められる。変えるときは `_src/data.py`（と必要なら `tokens.json`）を直して作り直す。

{{T_DECISIONS}}

## 13｜出典

「一次」は規則や仕様を出している本人の資料、「二次」はそれ以外。取得ツールの要約を通して読んだ資料は、語の細部を原文で確かめる余地がある。

{{T_SOURCES}}

## AI 向け申し送り

- 親資料（`../ai.md`）の L4（パターン・規則）と L5（具体表現・仕様）を、日本語と Web の実装で埋める資料。統合案（`../../integrated/claude/`）のチェックリストと重なる項目は、こちらの ID を優先して参照してよい
- 規則を足すときは、ID を続き番号で振り、根拠の種類（src／adapt／judge）と出典 ID を必ず付ける。judge を src と書かない
- Apple 日本語版の「長押し」の訳語（touch and hold）は確かめられていない（不明）。Apple の翻訳用語集（J4）を、あずまのアカウントで開けるなら確かめる
- DADS の専用サイトの本文（コンポーネントごとの文言の決まり）は今回読めていない。DADS の値は、公式の説明資料（K3・K3b）で確かめた分と、二次情報（K4）の分を分けて書いた
- 実装に移るときは、`components.html` の素の JavaScript を React に移す。挙動（フォーカスの移動、読み上げ、消えない通知）は見本のとおりにする
