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

**再現用 SVG（VIS-jaa-map）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 370" role="img" aria-label="元資料から規則の群れ、実装の部品へのつながり" width="780" height="370" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">元資料 → 規則の群れ → 実装の部品</text><text x="24" y="62" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">元資料</text><text x="290" y="62" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">規則の群れ</text><text x="556" y="62" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">実装</text><rect x="24" y="76" width="230" height="64" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="102" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Apple</text><text x="36" y="122" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">HIG 3ページ・Style Guide・日本語版の実例</text><rect x="24" y="162" width="230" height="64" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="188" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">日本の公的資料</text><text x="36" y="208" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">公用文作成の考え方・JLReq・デジタル庁</text><rect x="24" y="248" width="230" height="64" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="274" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">W3C</text><text x="36" y="294" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">WCAG 2.2（2.5.8 ほか）</text><rect x="290" y="76" width="230" height="50" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="98" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">JW｜日本語の UI 文</text><text x="302" y="116" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">30 個の規則</text><rect x="290" y="140" width="230" height="50" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="162" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">IN｜誰も置いていかない言葉</text><text x="302" y="180" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">8 個の規則</text><rect x="290" y="204" width="230" height="50" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="226" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">JT｜日本語の文字組み</text><text x="302" y="244" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">14 個の規則</text><rect x="290" y="268" width="230" height="50" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="290" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">AX｜アクセシビリティ</text><text x="302" y="308" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">27 個の規則</text><rect x="556" y="76" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="98" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">tokens.json / .css</text><text x="568" y="116" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">色・文字・大きさ・動き</text><rect x="556" y="140" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="162" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">base.css</text><text x="568" y="180" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">文字組みとフォーカスの土台</text><rect x="556" y="204" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="226" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">部品の仕様 10</text><text x="568" y="244" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">React ＋ Tailwind ＋ shadcn</text><rect x="556" y="268" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="290" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">components.html</text><text x="568" y="308" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">触れる見本</text><line x1="254" y1="108" x2="288" y2="101" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="108" x2="288" y2="165" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="108" x2="288" y2="293" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="194" x2="288" y2="101" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="194" x2="288" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="194" x2="288" y2="293" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="280" x2="288" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="280" x2="288" y2="293" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="101" x2="554" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="165" x2="554" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="229" x2="554" y2="101" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="229" x2="554" y2="165" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="293" x2="554" y2="101" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="293" x2="554" y2="165" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="293" x2="554" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><text x="24" y="352" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">線＝その元資料・規則が、どの部品の根拠になっているか。spec.json は4つの群れをすべて持つ</text></svg>
```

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

| 書き方 | 実例 | 出典 |
|---|---|---|
| 画面の要素名は「」で囲み、階層は > でつなぐ | 「設定」>「アクセシビリティ」>「VoiceOver」と選択し、 | J1 |
| ボタン名も「」で囲む | 「VoiceOverチュートリアル」をタップして始めます | J1 |
| 和文と英字の間に空白を入れない | 「VoiceOverがオンのときに」 | J1 |
| 手順は「〜します」で書く（「〜してください」ではない） | 「アクセシビリティ」をタップしてから、「リーダーと読み上げ」をタップします | J1 |
| 選択肢の前置きは「次のいずれか」 | 「次のいずれかをオンにしてカスタマイズします」 | J1 |
| 切り替えは「オン」「オフ」 | 「VoiceOverのオン/オフを切り替える」 | J1 |
| サポート文書は語末の長音を省く例がある | 「iPhoneユーザガイド／ジェスチャ」 | J1 |
| 製品紹介ページは長音を付ける例がある（同じ会社の中でもゆれる） | 「シンプルなジェスチャー」 | J2 |
| 状態を具体的に書く例 | 「目が見えない人向けにまわりにあるものを説明したり」 | J1 |
| 製品紹介ページでは「障がい」の表記 | 「視覚に障がいのある方のために」 | J2 |


読み取れること：Apple の日本語版は、要素名を「」で囲む・和欧間に空白を入れない・手順は「〜します」で書く、という点で一貫している。一方、語末の長音（ユーザガイド／ジェスチャー）と「障害／障がい」は、同じ会社の中でもゆれている。この2つはあずまが決める項目にした（12）。

### 規則

| ID | 強さ | 規則 | 根拠 | 出典 | 確かめ方 |
|---|---|---|---|---|---|
| **JW-01** | 必ず | 文体は「です・ます」に統一する。「ございます」「申します」「させていただきます」は使わない | src | K1 | 画面の文言を一覧にして、語尾と過剰な敬語を検索する |
| **JW-02** | 必ず | 一文に言いたいことは1つ。1文は50〜60字までを目安にする。ラベル・ボタン・見出しは文にしない | src | K1 | 60字を超える文を数える |
| **JW-03** | 必ず | 結論を先に書く：何が起きたか、何をすればよいかを文の頭に置く | src | K1・H4 | メッセージの1文目だけ読んで行動できるか |
| **JW-04** | 必ず | 読み手を「ユーザー」と呼ばない。日本語は主語を省くのが基本。「ユーザーは〜できます」→「〜できます」 | adapt | S1・H3 | 画面の文言で「ユーザー」を検索する |
| **JW-05** | 必ず | 製品の動きを「私たち」「弊社」「当社」を主語にして語らない。主語を省くか、製品名を主語にする | adapt | S1・H3 | 「私たち」「弊社」「当社」を検索する |
| **JW-06** | 必ず | ボタンとメニューの名前は、押すと起きることを表す語にする（「保存」「削除」「送信」）。取り消せない操作に「OK」「はい」「いいえ」を使わない | adapt | H4・S1 | ダイアログのボタンだけ読んで、何が起きるか分かるか |
| **JW-07** | 必ず | 画面の要素は、画面に出ている語のまま「」で囲む。階層は「設定」>「アクセシビリティ」のように > でつなぐ | adapt | J1・S1 | 手順の文で、要素名と画面の表示が一字一句同じか |
| **JW-08** | 必ず | 操作の動詞をそろえる：クリック（マウス）、タップ（指）、押す（キーや本体のボタン）、選択（項目・チェックボックス）、入力（文字）、ドラッグ。「上をクリック」「タップ・オン」のような重ねた言い方をしない | adapt | S1 | 動詞の一覧と照らす（下の「操作の言葉」の表） |
| **JW-09** | 必ず | 機能の切り替えは「オンにする」「オフにする」。「有効にする」は、あとの操作をできるようにする設定にだけ使う。押せない状態は「使用できません」 | adapt | S1・J1 | 「有効」「無効」を検索して、言い換えられるか |
| **JW-10** | 必ず | エラーの文は「何が起きたか」＋「どうすればよいか」の2つを入れる。「エラーが発生しました」だけで終わらせない。読み手を責める語（不正、無効、違反）を使わない | adapt | H4・W2 | エラーの文ごとに、直し方が書いてあるか |
| **JW-11** | 基本 | 謝るのは、製品の側の問題で読み手の作業を止めたときだけ。短く1回にする | judge | — | 「申し訳」「すみません」の数と場面 |
| **JW-12** | 必ず | 漢字は常用漢字表の範囲で書く。補助動詞と形式名詞は仮名にする（ください、〜こと、〜とき、〜ところ、できる） | src | K1 | 「下さい」「事」「時」「出来る」を検索する |
| **JW-13** | 必ず | 1つの製品の中で、同じものを同じ語で書く（例：「ログイン」と「サインイン」を混ぜない） | src | K1 | 用語の一覧を作って、ゆれを検索する |
| **JW-14** | 必ず | カタカナ語は「外来語の表記」に従い、語末の長音を付ける（ユーザー、サーバー、フォルダー）。Apple の日本語サポートは「ユーザガイド」「ジェスチャ」と省く例があるので、どちらにするかはあずまが決める（既定は付ける） | src | K1・J1 | 語末が「ー」で終わる語の一覧 |
| **JW-15** | 必ず | 数字は半角の算用数字。4桁以上は3桁ごとにコンマ（1,200円）。万・億は漢字（3万2,000人）。「か所」「か月」は平仮名 | src | K1 | 全角数字と「ヶ月」「ケ所」を検索する |
| **JW-16** | 必ず | 日付と時刻はコードで整える（Intl.DateTimeFormat の ja-JP）。画面では「2026年12月6日（日）」「14:30」（24時間制）。機械向け・海外向けのデータは ISO 8601（2026-12-06） | adapt | S1・K1 | 日付を文字列で組み立てているコードを探す |
| **JW-17** | 基本 | 金額は「1,200円」。海外向けは「1,200 JPY」（ISO 4217 の3文字）。記号の「¥」だけに頼らない | adapt | S1・K1 | 金額の表示を一覧にする |
| **JW-18** | 必ず | 句読点は「、」「。」。ボタン・ラベル・見出し・短い項目の終わりには句点を付けない。2文以上のメッセージには付ける | adapt | K1 | ボタンとラベルの末尾の「。」を検索する |
| **JW-19** | 基本 | 「？」「！」は案内の文でだけ使う。「！」は1画面に1つまで | adapt | K1 | 「！」の数 |
| **JW-20** | 必ず | 括弧と記号は全角を基本にし、製品の中でそろえる（（）「」…）。三点リーダーは「…」1字。ボタン名に付いている「…」は、本文で名前を書くときには付けない | adapt | K1・S1 | 半角括弧と「...」を検索する |
| **JW-21** | 必ず | 和文と英数字の間に、手で空白を入れない（Apple 日本語版の実例：「VoiceOverがオンのとき」）。間を空けたいときは CSS の text-autospace に任せる | adapt | J1・J3・C2 | 「日本語 英字」の形の半角空白を正規表現で探す |
| **JW-22** | 必ず | 専門用語とカタカナ語は、日常の言葉に言い換えられるなら言い換える。できないときは初めて出る所で短く説明する。略語は初出で正式な名前を書く | src | K1・H3 | 初出の専門用語に説明があるか |
| **JW-23** | 必ず | 役所の言葉を使わない：「及び」→「と」、「又は」→「または」、「等」→「など」（例を挙げてから）、「当該」→「この」 | src | K1 | 「及び」「又は」「等」「当該」を検索する |
| **JW-24** | 必ず | 二重否定と受け身の重ねを避ける（「〜できないわけではありません」→「〜できます」） | src | K1 | 「ない」が2回出る文 |
| **JW-25** | 基本 | 「簡単に」「すぐに」「〜するだけ」で、手間を決めつけない | judge | — | 「簡単」「だけで」を検索する |
| **JW-26** | 必ず | リンクの文字は行き先が分かる語にする。「こちら」「詳しくはこちら」だけのリンクにしない | src | W2 | リンク文の一覧で「こちら」を探す |
| **JW-27** | 基本 | 流行語・内輪の冗談・擬音を UI に入れない。失敗や待ち時間の場面で冗談を言わない | adapt | H3・S1 | エラーと読み込み中の文言を読む |
| **JW-28** | 必ず | 止まった状態は「応答していません」と書く（「固まる」「落ちる」を使わない）。止める操作は「強制終了」「停止」「キャンセル」 | adapt | S1 | 「固ま」「落ち」「kill」を検索する |
| **JW-29** | 基本 | ヘルプの手順は「〜をタップします」「〜と選択します」のように「〜します」で書く（Apple 日本語版の書き方）。画面の中で読み手に頼むとき（エラーの直し方など）は「〜してください」 | adapt | J1 | 手順の文の語尾 |
| **JW-30** | 必ず | 読み手が打つ文字は「」で囲む（斜体にしない）。例：検索欄に「請求書」と入力します | adapt | S1 | 入力例の書き方 |


### 操作の言葉（Apple Style Guide → 日本語）

| 英語（Apple Style Guide） | 日本語の UI | 注意 |
|---|---|---|
| click | クリック | マウス・トラックパッドで押して離す。「click on」は使わない |
| double-click | ダブルクリック |  |
| tap | タップ | 指で軽く触れて離す。「tap on」は使わない |
| double-tap | ダブルタップ |  |
| touch and hold | 長押し（Apple 日本語版の訳語は不明） | 英語版は「tap and hold」「long press」を避ける |
| swipe | スワイプ | 向きが要るときは書く（左にスワイプ）。全体を動かすのは「スクロール」 |
| drag | ドラッグ | 「click and drag」「press and drag」は使わない |
| press | 押す | キーと本体のボタン。画面の部品には使わない |
| press and hold | 押したままにする | キーや本体のボタンを押し続ける |
| choose | 選択（メニューの項目） | メニューの項目は choose、物は select と分ける。日本語ではどちらも「選択」でよい |
| select | 選択 | チェックボックス・ラジオボタン・テキスト。「check」「uncheck」は使わない |
| deselect | 選択を解除 | 「uncheck」「unselect」は使わない |
| enter | 入力 | 方法を問わず文字を入れる |
| type | タイプ／入力 | キーで文字を打つ。打つ文字は「」で囲む |
| turn on / turn off | オンにする／オフにする | 「activate」「enable」より優先 |
| unavailable / dimmed | 使用できません／淡色表示 | 「grayed」「disabled」は使わない |
| quit | 終了 | アプリを終えるのは quit（exit は使わない） |
| force quit | 強制終了 | 「kill」は使わない |
| open | 開く | アプリを開くのに「launch」を使わない |
| sign in / sign out | サインイン／サインアウト | アカウントとサービスに sign in。サーバーには log in |
| appear | 表示されます | 「display」を自動詞として使わない（The dialog appears） |
| dialog | ダイアログ | 「dialog box」「sheet」は利用者向けに使わない |
| shortcut menu | ショートカットメニュー | 「contextual menu」は利用者向けに使わない |
| help tag | ヘルプタグ（開発者向けは tooltip） | マウスを重ねると出る説明 |
| menu | メニュー | 「drop-down menu」は使わない。項目は「メニューの中」にある |
| stops responding | 応答していません | 「freeze」「hang」は使わない |


### エラーの文の組み立て（VIS-jaa-message）
- 表現型: anatomy（文の部品の順番）
- 意図・視覚的な意味: 1文目で「何が起きたか」、2文目で「どうすればよいか」。理由は、読み手の行動が変わるときだけ足す。謝罪とユーモアは原則入れない

```mermaid
flowchart LR
  W["何が起きたか<br>（過去形・主語なし）<br>保存できませんでした"] --> Y["理由（行動が変わるときだけ）<br>通信が切れています"] --> H["どうすればよいか<br>（してください）<br>接続を確かめて、もう一度お試しください"] --> A["次の一手のボタン<br>（動詞）<br>もう一度試す"]
```

**再現用 SVG（VIS-jaa-message）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" role="img" aria-label="エラーの文の組み立て：何が起きたか、理由、どうすればよいか、次の一手" width="800" height="200" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">エラーの文は「何が起きたか」→「どうすればよいか」</text><rect x="24" y="56" width="160" height="92" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="36" y="80" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">1  何が起きたか</text><text x="36" y="108" font-size="12" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">保存できませんでした。</text><text x="36" y="132" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">主語なし・過去形</text><rect x="198" y="56" width="160" height="92" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25;stroke-dasharray:4 3"/><text x="210" y="80" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">2  理由（必要なときだけ）</text><text x="210" y="108" font-size="12" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">通信が切れています。</text><text x="210" y="132" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">行動が変わるなら書く</text><rect x="372" y="56" width="240" height="92" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="384" y="80" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">3  どうすればよいか</text><text x="384" y="108" font-size="12" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">接続を確かめて、もう一度お試しください。</text><text x="384" y="132" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">「〜してください」で頼む</text><rect x="626" y="56" width="140" height="92" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="638" y="80" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">4  次の一手</text><text x="638" y="108" font-size="12" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">［もう一度試す］</text><text x="638" y="132" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">ボタンは動詞</text><text x="24" y="182" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">入れないもの：</text><text x="112" y="182" font-size="12" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">「エラーが発生しました」だけ・責める語（不正・無効）・冗談・何度も謝る</text></svg>
```

| 場面 | 1文目（何が起きたか） | 2文目（どうすればよいか） | ボタン |
|---|---|---|---|
| 通信の失敗 | 保存できませんでした。 | 通信の状態を確かめて、もう一度お試しください。 | もう一度試す |
| 入力の形 | 郵便番号の形が違います。 | 7桁の数字で入力してください（例：1500001）。 | — |
| 権限がない | この操作はできません。 | 管理者に権限を頼んでください。 | 管理者に連絡 |
| 製品の不具合 | 問題が起きたため、表示できませんでした。 | 数分たってから、もう一度お試しください。 | 再読み込み |
| 取り消せない操作の確認 | この下書きを削除しますか？ | 削除すると元に戻せません。 | キャンセル／削除 |

## 03｜誰も置いていかない言葉（IN）

HIG の Inclusion（H3）と Apple Style Guide の「Writing inclusively」（S1）を日本語に置き換えた。H3 は、読み手を「you」で呼び「the user」と呼ばないこと、「we」は会社やソフトの側を指すときだけ使うこと、障害を「人が先」の言い方で書くこと、障害は一時的・状況的なものも含む連続したものだと捉えることを求めている。S1 はさらに、本人の好みで「人が先」か「障害が先」かを選ぶこと、「勇気がある」「感動的」と持ち上げないこと、「normal」「able-bodied」で対比しないことを書いている。

| ID | 強さ | 規則 | 根拠 | 出典 | 確かめ方 |
|---|---|---|---|---|---|
| **IN-01** | 必ず | 障害に触れるのは、必要なときだけ。「健常者」「普通の人」と対比しない（→「障害のない人」）。「勇気がある」「感動的」と持ち上げない | adapt | S1・H3 | 「健常」「普通の人」を検索する |
| **IN-02** | 必ず | 状態を具体的に書く：「目が見えない人」「見えにくい人」「耳が聞こえない人・聞こえにくい人」「車いすを使う人」。「目の不自由な方」「障害者向け」でひとまとめにしない | adapt | S1・H3・J1 | 「不自由」「障害者向け」を検索する |
| **IN-03** | 必ず | 見える・聞こえることを前提にした指示をしない。「赤い文字を見てください」→「エラーの内容は各項目の下にあります」 | adapt | S1・H1 | 「見て」「聞いて」「赤い」「右の」を検索する |
| **IN-04** | 必ず | 性別を決めつけない。性別の欄は本当に必要なときだけ置き、「回答しない」と自由に書ける欄を用意する。「ご主人」「奥様」→「パートナー」「ご家族」 | adapt | H3・S1 | 性別の欄と呼び方を確かめる |
| **IN-05** | 必ず | 例に出す名前・家族の形・行事・食べ物・暮らしぶりを偏らせない | src | S1 | サンプルの人名と例文を一覧にする |
| **IN-06** | 必ず | 色で良し悪しを表す語・主従の語・暴力の語を使わない：「ブラックリスト」→「ブロックリスト」、「ホワイトリスト」→「許可リスト」、「マスター／スレーブ」→「プライマリ／レプリカ」、「サニティチェック」→「簡易チェック」 | src | S1 | 該当語を検索する |
| **IN-07** | 基本 | 色の意味は文化によって違う（例：白は国によって死、または純潔）。色の意味だけに頼らず、文字とアイコンでも伝える | src | H3・H1 | 色だけで状態を示している所 |
| **IN-08** | 必ず | 「障害」と「障がい」はどちらかに統一する。どちらにするかはあずまが決める（公用文は常用漢字の「障害」、Apple の日本語の製品ページは「障がい」の例がある） | adapt | K1・J2 | 両方の表記を検索する |


## 04｜日本語の文字組み（JT）

W3C の JLReq（K2）は印刷の要件で、CSS の規則ではないと自分で断っている。そこで、JLReq の数値（横組みの1行は最大40字、35字を超える行は行間を全角1つ近く、本文はベタ組み、閉じ括弧と句読点は行頭に置かない）を、CSS で実現できる形に置き換えた。デジタル庁の決まり（本文の行の高さ150%以上）と WCAG 1.4.12（行の高さ1.5倍などに広げても崩れない）を下限にした。

| ID | 強さ | 規則 | 根拠 | 出典 | 確かめ方 |
|---|---|---|---|---|---|
| **JT-01** | 必ず | `<html lang="ja">`を必ず付ける。英語だけの段落・語句には lang="en" を付ける（固有名詞と技術用語は要らない） | src | W2・C1 | html 要素の lang 属性 |
| **JT-02** | 必ず | 本文は16px（1rem）以上。補助の文字は14pxまで、注記の最小は12px | adapt | K4・H1 | 計算後の font-size が12px未満の要素を探す |
| **JT-03** | 必ず | 本文の行の高さは1.7（下限1.5）。見出しは1.4。行の高さを1.5倍、段落の間を2倍、字間を0.12倍に広げても崩れない | src | K3b・W2・K2 | WCAG 1.4.12 の値をブックマークレットで当てて確かめる |
| **JT-04** | 基本 | 本文の1行は40字くらいまで（max-inline-size: 40em） | adapt | K2 | 本文の幅を em で測る |
| **JT-05** | 必ず | 本文はベタ組み（字間0、palt なし）。見出しと短いラベルだけ詰める（palt と −0.01em） | adapt | K2 | 本文に palt と letter-spacing が当たっていないか |
| **JT-06** | 必ず | 禁則を厳しめにする（line-break: strict）。閉じ括弧・句読点・小さい仮名・長音を行頭に置かない | src | K2 | 狭い幅で行頭を見る |
| **JT-07** | 基本 | 見出し・ボタン・短い文は、文節で折り返す（word-break: auto-phrase、lang="ja" が要る）。見出しは text-wrap: balance も使う | src | C1 | 狭い幅で見出しが単語の途中で切れないか |
| **JT-08** | 必ず | URL と長い英数字は overflow-wrap: anywhere で折り返す（横にはみ出さない） | judge | — | 幅320pxで横スクロールが出ないか |
| **JT-09** | 基本 | 和文と英数字の間は text-autospace: normal に任せる（Safari 18.4 から。ブラウザによって効き方が違うので、効かなくても困らない作りにする） | src | C2・C3 | Safari と Chrome で並べて見る |
| **JT-10** | 必ず | 日本語の強調に斜体を使わない（日本語の書体には斜体がなく、機械的に傾けた形になる）。強調は太字（600〜700） | judge | — | em・i 要素の font-style を確かめる |
| **JT-11** | 基本 | 数字を縦にそろえたい所（表・金額・時刻）は font-variant-numeric: tabular-nums | judge | — | 表の数字の桁がそろうか |
| **JT-12** | 基本 | 読みにくい漢字・固有名詞には `<ruby>` で読みを付けてよい（案内の文脈で） | src | K1・K2 | — |
| **JT-13** | 必ず | 文字の大きさは rem で指定し、200%に拡大しても切れない・重ならないようにする（高さを固定しない）。幅320pxで横スクロールを出さない | src | W2・H1 | ブラウザで200%表示と幅320pxを試す |
| **JT-14** | 必ず | 書体は端末の日本語書体（ヒラギノ角ゴ、Noto Sans JP、游ゴシック UI）を優先する。Web フォントを読むなら font-display: swap とサブセットにする | judge | — | 読み込み中に文字が消えないか |


## 05｜アクセシビリティ（AX）

HIG の Accessibility（H1）は、良い設計の性質として「直感的」「知覚できる」「合わせられる」の3つを挙げ、文字の拡大（200%、watchOS は140%）、コントラスト（Accessibility Inspector で WCAG AA を確かめる）、色だけに頼らない、押せる大きさ（iOS 44×44pt、最小28×28pt）、ジェスチャの代わりを画面に用意する、時間で消える UI を減らす、「視差効果を減らす」への対応、を求めている。VoiceOver（H2）は、重要な要素にラベル、意味のある画像だけに説明、飾りは読ませない、見出しを中身どおりに、配置が変わったら知らせる、を求めている。これらを、Web で測れる WCAG 2.2 の達成基準（W1・W2）と組み合わせた。WCAG 2.2 で増えた項目（フォーカスを隠さない、ドラッグの代わり、押せる大きさ、ヘルプの位置をそろえる、同じ入力を繰り返させない、ログインで記憶を強制しない）も入れてある。

| ID | 強さ | 規則 | 根拠 | 出典 | 確かめ方 |
|---|---|---|---|---|---|
| **AX-01** | 必ず | 文字のコントラストは4.5:1以上。大きい文字（24px以上、または18.66px以上の太字）は3:1以上。ライトとダークの両方で測る | src | W2・H1 | tokens の組み合わせを計算する（下の表） |
| **AX-02** | 必ず | 部品の輪郭・状態・フォーカスの印は、隣の色と3:1以上。影だけで区切らず、枠線を引く | src | W2・K3b | 入力欄の枠とスイッチの地の色を測る |
| **AX-03** | 必ず | 色だけで意味を伝えない。エラー・必須・状態は、文字とアイコン（形）でも示す | src | W2・H1 | 画面を白黒にして意味が残るか |
| **AX-04** | 必ず | 押せる大きさは最小24×24px（WCAG 2.5.8、AA）。主に指で使う部品は44×44px（HIG の iOS の既定）。24pxより小さくするなら、中心に置いた直径24pxの円がほかの部品と重ならない間隔を空ける | src | W1・H1 | 開発者ツールで部品の大きさを測る |
| **AX-05** | 基本 | 部品の間隔は、枠のある部品どうしで約12px、枠のない部品どうしで約24px | src | H1 | 隣り合うボタンの間隔を測る |
| **AX-06** | 必ず | キーボードだけで全部操作できる。フォーカスの印が見える（2pxの線と2pxのすき間、隣の色と3:1以上）。固定ヘッダーなどでフォーカスを完全に隠さない | src | W2・H1 | Tab キーだけで最後まで操作する |
| **AX-07** | 必ず | 入力欄には見えるラベルを付ける。プレースホルダーをラベルの代わりにしない。補足の説明は aria-describedby でつなぐ | src | W2・H2 | 読み上げで、ラベル→補足の順に聞こえるか |
| **AX-08** | 必ず | 必須は「必須」と文字で書く（* や色だけにしない）。必須でない項目が少ないフォームは、逆に「任意」と書く | adapt | W2 | 画面を読み上げて、必須が伝わるか |
| **AX-09** | 必ず | 入力のエラーは項目の下に文字で出し、aria-invalid="true" と aria-describedby でつなぐ。送信したときは先頭に「エラーの要約」を出してフォーカスを移し、各項目へのリンクを置く | src | W2 | わざと間違えて送信し、読み上げとフォーカスの動きを確かめる |
| **AX-10** | 必ず | 日本語の入力は寛容に受け付ける。全角と半角、ハイフンの有無、前後の空白は、エラーにせずコードで直す（郵便番号・電話番号・カード番号など） | adapt | W2 | 全角数字・ハイフン付きで入れても通るか |
| **AX-11** | 必ず | 同じ手続きの中で、一度入れた情報をもう一度入れさせない（自動で入れるか、選べるようにする） | src | W2 | 手続きを通しでやって、同じ入力が2回ないか |
| **AX-12** | 必ず | ログインで記憶やパズルを強制しない。パスワード欄への貼り付けとパスワード管理を妨げない（autocomplete を正しく付ける） | src | W2 | パスワードを貼り付けられるか |
| **AX-13** | 必ず | 状態の変化（保存しました、件数が変わった など）は role="status"（aria-live="polite"）で読み上げる。急ぐ警告だけ role="alert" | src | W2・H2 | VoiceOver で、フォーカスを動かさずに読み上げられるか |
| **AX-14** | 必ず | 取り消せない操作・お金・データを変える操作は、確認するか、あとで取り消せるようにする。確認ダイアログのボタンは動詞（「削除」）にし、最初のフォーカスは安全な側（「キャンセル」）に置く | src | W2・H1・H4 | 削除の流れを Enter キーの連打で進めても消えないか |
| **AX-15** | 必ず | ダイアログは `<dialog>` の showModal() で開く。Esc で閉じ、閉じたら開いたボタンにフォーカスを戻す。見出しを aria-labelledby、本文を aria-describedby でつなぐ | adapt | W2 | 開く→Esc→フォーカスの戻り先 |
| **AX-16** | 必ず | 意味のある画像には alt を付ける。飾りの画像は alt=""（読み上げない）。アイコンだけのボタンには aria-label | src | H2・W2 | 画像の alt を一覧にする |
| **AX-17** | 必ず | ページごとに中身が分かる `<title>` を付ける。見出しは中身どおりにし、階層を飛ばさない | src | W2・H2 | 見出しの一覧（ローター）だけで内容が分かるか |
| **AX-18** | 必ず | 「視差効果を減らす」設定（prefers-reduced-motion: reduce）のときは、移動・拡大・奥行き・ぼかしの動きをやめ、フェードに置き換える。視差を止める | src | H1 | OS の設定を入れて動きを見る |
| **AX-19** | 必ず | 1秒に3回を超えて点滅させない。自動で再生する動きは止められるようにする（5秒を超えるなら停止ボタン） | src | W2・H1 | 自動再生の要素を一覧にする |
| **AX-20** | 必ず | 時間の制限を避ける。操作ボタンの付いた通知は、自動で消さない | src | W2・H1 | 通知に操作ボタンがあるか、消える時間 |
| **AX-21** | 必ず | ドラッグやスワイプでしかできない操作を作らない。1回押すだけでできる代わり（ボタンなど）を用意する | src | W2・H1 | ドラッグを使わずに同じことができるか |
| **AX-22** | 基本 | 「コントラストを上げる」設定（prefers-contrast: more）のときは、薄い文字と枠を濃くする | src | H1 | OS の設定を入れて見る |
| **AX-23** | 必ず | オンとオフの切り替えは role="switch" と aria-checked にする。色だけでなく、つまみの位置でも状態が分かるようにする | src | W2・H1 | 白黒で状態が分かるか、読み上げで「オン」「オフ」と言うか |
| **AX-24** | 必ず | ヘルプと問い合わせへの入口は、どのページでも同じ位置に置く | src | W2 | ページを移って位置を比べる |
| **AX-25** | 必ず | ライトとダークは OS の設定に合わせ、両方で AX-01 と AX-02 を満たす | src | H1 | 両方のテーマでコントラストの表を計算する |
| **AX-26** | 基本 | ページの最初に「本文へ移動」のリンクを置く（フォーカスしたときだけ見える） | src | W2 | Tab を1回押して出るか |
| **AX-27** | 基本 | 動画には字幕を付け、音声だけの情報は文字起こしを用意する | src | H1 | — |


## 06｜言い換え辞書（避ける → 使う）

| 避ける | 使う | 理由 | 規則 |
|---|---|---|---|
| エラーが発生しました | 保存できませんでした。通信の状態を確かめて、もう一度お試しください | 何が起きたか＋どうすればよいか | JW-10 |
| 不正な値です | 郵便番号は7桁の数字で入力してください | 責める語をやめ、正しい形を示す | JW-10 |
| 入力内容に誤りがあります | 2つの項目を直してください（下にリンク） | どこを直すかを示す | AX-09 |
| ユーザーは設定を変更できます | 設定はいつでも変えられます | 読み手を「ユーザー」と呼ばない | JW-04 |
| 弊社では個人情報を大切に扱います | 入力した情報は、この手続きにだけ使います | 製品を主語にしない・具体的に | JW-05 |
| OK（削除の確認で） | 削除 | 押すと何が起きるかを書く | JW-06・AX-14 |
| はい／いいえ | 公開する／下書きに戻す | 選んだ結果が分かる語に | JW-06 |
| 〜させていただきます | 〜します | 過剰な敬語をやめる | JW-01 |
| 〜でございます | 〜です | 過剰な敬語をやめる | JW-01 |
| ご入力下さい | 入力してください | 補助動詞は仮名 | JW-12 |
| 出来ます | できます | 補助的な用法は仮名 | JW-12 |
| 〜する事ができます | 〜できます | 形式名詞は仮名、さらに短く | JW-12・JW-02 |
| 有効にする（機能を今すぐ動かすとき） | オンにする | 切り替えはオン／オフ | JW-09 |
| 無効になっています（押せない状態） | 使用できません（理由を添える） | 使えない理由を書く | JW-09 |
| 〜をクリックオンします／〜の上をクリック | 〜をクリックします | 重ねた言い方をしない | JW-08 |
| 長押し／タップアンドホールド | Apple の日本語版の表記は今回確かめられなかった（不明）。製品の中ではどちらかに統一する | Apple の英語版は「touch and hold」を使い、「long press」「tap and hold」を避ける | JW-08・JW-13 |
| 固まりました／落ちました | 応答していません | Apple は freeze・hang を避ける | JW-28 |
| アプリをkillする | アプリを強制終了する | 暴力の語をやめる | JW-28・IN-06 |
| 詳しくはこちら | アクセシビリティの方針を読む | リンク先が分かる語に | JW-26 |
| 簡単に設定できます！ | 3つの手順で設定できます | 手間を決めつけない・具体的に | JW-25・JW-19 |
| 及び／又は／等 | と／または／など | 役所の言葉をやめる | JW-23 |
| 3ヶ月 | 3か月 | 「か」は平仮名 | JW-15 |
| １２００円 | 1,200円 | 半角数字と3桁のコンマ | JW-15 |
| Apple ID でサインイン（和欧間に空白） | Apple IDでサインイン | 手で空白を入れない（必要なら CSS） | JW-21 |
| ファイル名を入力... | ファイル名を入力… | 三点リーダーは1字 | JW-20 |
| 健常者の方と同じように | 障害のない人と同じように | 対比の語を変える | IN-01 |
| 目の不自由な方向けの機能 | 目が見えない人や見えにくい人のための機能 | 状態を具体的に | IN-02 |
| 赤字の項目を確認してください | 各項目の下にある説明を確かめてください | 色と見た目を前提にしない | IN-03・AX-03 |
| ご主人様のお名前 | パートナーのお名前 | 性別と立場を決めつけない | IN-04 |
| ブラックリスト／ホワイトリスト | ブロックリスト／許可リスト | 色で良し悪しを表さない | IN-06 |
| マスター／スレーブ | プライマリ／レプリカ | 主従の語をやめる | IN-06 |
| バグが見つかりました | 問題が見つかりました | Apple は利用者向けに「bug」を避ける | JW-22 |
| エラーメッセージが表示されます | メッセージが表示されます | Apple は利用者向けに「error message」を避ける | JW-10 |
| 申し訳ございません。エラーです。申し訳ございません | （製品の不具合のときだけ）ご不便をおかけしています。数分たってからもう一度お試しください | 謝るのは1回、直し方を添える | JW-11・JW-10 |


## 07｜トークン（色・文字・大きさ・動き）

正本は `tokens.json`。CSS 変数は `tokens.css`（`--ja-` で始まる名前）、Tailwind v4 は `tailwind-theme.css`。色は4つのモードを持つ：ライト、ダーク、それぞれの「コントラストを上げる」（`prefers-contrast: more`）。

### コントラストの計算結果（AX-01・AX-02・AX-22・AX-25）

WCAG の相対輝度の式で計算した（作成スクリプトの中で毎回計算し直す）。文字は4.5:1、部品の輪郭とアイコンは3:1を基準にした。

| 前景 | 背景 | 種類 | 使う所 | ライト | ダーク | ライト＋濃く | ダーク＋濃く |
|---|---|---|---|---|---|---|---|
| `ink` | `bg` | 文字 4.5 | 本文 | 16.83 | 16.90 | 21.00 | 21.00 |
| `ink` | `surface` | 文字 4.5 | 面の上の本文 | 15.46 | 15.10 | 18.78 | 17.38 |
| `ink-muted` | `bg` | 文字 4.5 | 補足の文字 | 6.63 | 7.78 | 11.30 | 14.23 |
| `ink-muted` | `surface` | 文字 4.5 | 面の上の補足 | 6.09 | 6.95 | 10.10 | 11.77 |
| `accent` | `bg` | 文字 4.5 | リンクの文字 | 5.38 | 6.52 | 7.65 | 10.59 |
| `on-accent` | `accent` | 文字 4.5 | 主ボタンの文字 | 5.38 | 6.63 | 7.65 | 10.59 |
| `on-danger` | `danger` | 文字 4.5 | 削除ボタンの文字 | 6.04 | 7.09 | 8.16 | 10.34 |
| `danger` | `bg` | 文字 4.5 | エラー文の文字（使うなら） | 6.04 | 6.63 | 8.16 | 10.34 |
| `ink` | `danger-surface` | 文字 4.5 | エラーの面の文字 | 14.73 | 14.02 | 17.27 | 17.87 |
| `ink` | `warning-surface` | 文字 4.5 | 注意の面の文字 | 15.36 | 12.21 | 18.38 | 16.05 |
| `ink` | `success-surface` | 文字 4.5 | 完了の面の文字 | 14.82 | 13.08 | 17.49 | 16.74 |
| `ink` | `info-surface` | 文字 4.5 | 案内の面の文字 | 14.77 | 13.86 | 17.39 | 17.48 |
| `border-control` | `bg` | 部品 3.0 | 入力欄の枠 | 3.67 | 4.50 | 8.80 | 10.18 |
| `border-control` | `surface` | 部品 3.0 | 面の上の入力欄の枠 | 3.37 | 4.02 | 7.87 | 8.42 |
| `focus` | `bg` | 部品 3.0 | フォーカスの線 | 5.38 | 8.73 | 7.65 | 13.09 |
| `accent` | `bg` | 部品 3.0 | スイッチ（オン）の地 | 5.38 | 6.52 | 7.65 | 10.59 |
| `danger` | `bg` | 部品 3.0 | エラーの枠・アイコン | 6.04 | 6.63 | 8.16 | 10.34 |
| `warning` | `bg` | 部品 3.0 | 注意のアイコン | 5.10 | 10.28 | 7.27 | 14.75 |
| `success` | `bg` | 部品 3.0 | 完了のアイコン | 5.08 | 8.31 | 7.58 | 13.19 |

全 19 組 × 4 モード＝76 通りのうち、基準に届かないものは 0 通り。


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

**再現用 SVG（VIS-jaa-target）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 262" role="img" aria-label="押せる大きさ：44px、24px、24px未満の部品の間隔の例外" width="800" height="262" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">押せる大きさ（同じ縮尺）</text><rect x="40" y="70" width="88.0" height="88.0" rx="10" style="fill:var(--accent,#0a66d8);fill-opacity:0.18;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="40" y="188" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">44px：指で使う既定</text><text x="40" y="206" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">HIG iOS／WCAG 2.5.5</text><rect x="240" y="70" width="48.0" height="48.0" rx="10" style="fill:var(--accent,#0a66d8);fill-opacity:0.1;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="240" y="188" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">24px：下限</text><text x="240" y="206" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">WCAG 2.5.8（AA）</text><circle cx="470.0" cy="114" r="24.0" style="fill:none;stroke:var(--muted,#6e6e73);stroke-width:1;stroke-dasharray:3 3"/><rect x="454.0" y="98.0" width="32.0" height="32.0" rx="4" style="fill:var(--accent,#0a66d8);fill-opacity:.25;stroke:var(--accent,#0a66d8);stroke-width:1.5"/><circle cx="522.0" cy="114" r="24.0" style="fill:none;stroke:var(--muted,#6e6e73);stroke-width:1;stroke-dasharray:3 3"/><rect x="506.0" y="98.0" width="32.0" height="32.0" rx="4" style="fill:var(--accent,#0a66d8);fill-opacity:.25;stroke:var(--accent,#0a66d8);stroke-width:1.5"/><circle cx="574.0" cy="114" r="24.0" style="fill:none;stroke:var(--muted,#6e6e73);stroke-width:1;stroke-dasharray:3 3"/><rect x="558.0" y="98.0" width="32.0" height="32.0" rx="4" style="fill:var(--accent,#0a66d8);fill-opacity:.25;stroke:var(--accent,#0a66d8);stroke-width:1.5"/><text x="440" y="188" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">16px の部品を3つ並べる場合</text><text x="440" y="206" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">直径24pxの円（点線）が重ならなければよい</text><text x="24" y="246" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">部品の間隔：枠のある部品どうしは約12px、枠のない部品どうしは約24px（HIG）</text></svg>
```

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
/* ja-a11y base.css — 日本語の文字組みとアクセシビリティの土台。tokens.css のあとに読み込む。
   規則 ID はクラやん版 ja-a11y/ai.md を参照。 */

*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }

/* JT-13：文字の大きさは rem。ルートは利用者の設定（ブラウザの文字サイズ）を尊重して指定しない */
html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  color-scheme: light dark;
}

body {
  margin: 0;
  background: var(--ja-bg);
  color: var(--ja-ink);
  font-family: var(--ja-font-sans);
  font-size: var(--ja-font-size-base);   /* JT-02 */
  line-height: var(--ja-leading-body);   /* JT-03 */
  letter-spacing: var(--ja-tracking-body); /* JT-05：本文はベタ組み */
  line-break: strict;                    /* JT-06 */
  overflow-wrap: anywhere;               /* JT-08 */
  text-autospace: normal;                /* JT-09：対応ブラウザだけ効く */
  -webkit-font-smoothing: antialiased;
}

/* JT-04：読む本文の1行の長さ */
.ja-prose { max-inline-size: var(--ja-measure-body); }
.ja-prose p { margin-block: 0 1em; }

/* JT-05・JT-07：見出しは詰めて、文節で折り返す */
h1, h2, h3, h4, h5, h6 {
  line-height: var(--ja-leading-tight);
  letter-spacing: var(--ja-tracking-heading);
  font-feature-settings: "palt";
  font-weight: var(--ja-weight-heading);
  word-break: auto-phrase;               /* Chrome 119+、lang="ja" が要る */
  text-wrap: balance;
}
button, .ja-label { word-break: auto-phrase; }

/* JT-10：日本語の強調に斜体を使わない */
em, i, cite, var, dfn { font-style: normal; }
em, strong { font-weight: var(--ja-weight-strong); }

/* JT-11 */
.ja-num, table td.num { font-variant-numeric: tabular-nums; }

/* JT-12 */
ruby rt { font-size: 0.5em; }

/* AX-06：フォーカスの印（2px の線と 2px のすき間） */
:focus { outline: none; }
:focus-visible {
  outline: var(--ja-focus-width) solid var(--ja-focus);
  outline-offset: var(--ja-focus-offset);
}
/* AX-06：固定ヘッダーの下にフォーカスが隠れないように（ヘッダーの高さに合わせる） */
html { scroll-padding-block-start: 5rem; }

/* AX-26 */
.ja-skip {
  position: absolute; inset-inline-start: 1rem; inset-block-start: -10rem;
  padding: .5rem 1rem; background: var(--ja-bg); color: var(--ja-ink);
  border: 2px solid var(--ja-focus); border-radius: var(--ja-radius-md); z-index: 100;
}
.ja-skip:focus { inset-block-start: 1rem; }

/* 読み上げだけに出す文字 */
.ja-sr-only {
  position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

/* JW-26・AX-03：本文の中のリンクは下線を付ける */
a { color: var(--ja-accent); text-underline-offset: .2em; text-decoration-thickness: 1px; }
a:hover { text-decoration-thickness: 2px; }

/* AX-18：動きを減らす設定。移動・拡大・ぼかしをやめ、フェードだけにする */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 150ms !important;
    animation-iteration-count: 1 !important;
    transition-property: opacity, color, background-color, border-color !important;
    transition-duration: 150ms !important;
    scroll-behavior: auto !important;
  }
}

/* AX-22：コントラストを上げる設定。tokens.css 側で色を差し替える。ここでは線を太くする */
@media (prefers-contrast: more) {
  :focus-visible { outline-width: 3px; }
}

/* Windows の「ハイコントラスト」（forced-colors）：枠を残す */
@media (forced-colors: active) {
  button, input, select, textarea, [role="switch"] { border: 1px solid ButtonText; }
}
```

## 09｜部品の仕様（React ＋ Tailwind ＋ shadcn）

各部品は「shadcn の部品をそのまま使い、下の点を上書きする」前提で書いた。props は TypeScript の型、Tailwind の class は v4 の書き方（`tailwind-theme.css` の変数を使う）。見本は `components.html`。

### 入力欄のつながり（VIS-jaa-field）
- 表現型: anatomy ＋ wiring（見た目の部品と、読み上げのための属性のつながり）
- 意図・視覚的な意味: 見えるラベル・補足・エラーが、id と aria 属性で入力欄に結ばれている。読み上げは「ラベル → 必須 → エラー → 補足」の順になる

**再現用 SVG（VIS-jaa-field）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 310" role="img" aria-label="入力欄のラベル、補足、エラーが id と aria 属性で結ばれている図" width="800" height="310" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">入力欄：見える部品と、読み上げのためのつながり</text><text x="40" y="74" font-size="14" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">郵便番号</text><rect x="108" y="60" width="38" height="20" rx="4" style="fill:none;stroke:var(--ink,#1d1d1f);stroke-width:1"/><text x="127" y="75" font-size="11" font-weight="600" text-anchor="middle" style="fill:var(--ink,#1d1d1f)">必須</text><text x="40" y="98" font-size="12" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">ハイフンはあってもなくても大丈夫です</text><rect x="40" y="108" width="300" height="48" rx="8" style="fill:none;stroke:var(--danger,#c4161c);stroke-width:2"/><text x="54" y="138" font-size="15" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">150-000</text><path d="M48 172 l8 -14 l8 14 z" style="fill:none;stroke:var(--danger,#c4161c);stroke-width:1.5"/><text x="56" y="169.5" font-size="9" font-weight="700" text-anchor="middle" style="fill:var(--danger,#c4161c)">!</text><text x="72" y="172" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">7桁の数字で入力してください（例：1500001）</text><line x1="350" y1="64" x2="420" y2="64" style="stroke:var(--muted,#6e6e73);stroke-width:1.25;stroke-dasharray:4 3" /><text x="428" y="66" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--accent,#0a66d8)">label for=&quot;postal&quot;</text><text x="428" y="82" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">AX-07</text><line x1="350" y1="96" x2="420" y2="96" style="stroke:var(--muted,#6e6e73);stroke-width:1.25;stroke-dasharray:4 3" /><text x="428" y="98" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--accent,#0a66d8)">p id=&quot;postal-hint&quot;</text><text x="428" y="114" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">補足</text><line x1="350" y1="128" x2="420" y2="128" style="stroke:var(--muted,#6e6e73);stroke-width:1.25;stroke-dasharray:4 3" /><text x="428" y="130" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--accent,#0a66d8)">input id=&quot;postal&quot; aria-invalid=&quot;true&quot;</text><text x="428" y="146" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">AX-09</text><line x1="350" y1="166" x2="420" y2="166" style="stroke:var(--muted,#6e6e73);stroke-width:1.25;stroke-dasharray:4 3" /><text x="428" y="168" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--accent,#0a66d8)">p id=&quot;postal-error&quot;</text><text x="428" y="184" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">文字＋形（AX-03）</text><rect x="24" y="206" width="752" height="64" rx="10" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="40" y="230" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--accent,#0a66d8)">aria-describedby=&quot;postal-error postal-hint&quot;</text><text x="40" y="254" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">読み上げの順：「郵便番号、必須、編集中、無効なデータ、7桁の数字で入力してください、ハイフンはあってもなくても…」</text><text x="24" y="296" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">見た目の順（ラベル → 補足 → 欄 → エラー）と、読み上げの順（ラベル → エラー → 補足）は違ってよい。直すことを先に聞かせる</text></svg>
```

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

### Button｜押すと1つの動作が起きる部品

- shadcn：Button（@/components/ui/button）を使い、下の上書きを当てる
- 文言の規則：JW-06・JW-18・JW-20
- 大きさと色：高さ md=44px（2.75rem）、sm=32px（2rem、押せる範囲は24px以上）。角丸 8px。文字 16px／600
- キーボード：Enter と Space で押せる（button 要素の既定）
- 状態：通常／マウスを重ねた／フォーカス／押している／読み込み中／使用できない（理由付き）
- アクセシビリティ：
  - button 要素を使う（div に onClick を付けない）
  - 押せないときは disabled ではなく aria-disabled="true" にしてフォーカスを残し、理由を aria-describedby で読ませる（理由がない一時的な状態だけ disabled）
  - 読み込み中は aria-busy="true"、ラベルを loadingLabel（例：保存中…）に替える
  - アイコンだけのボタンは aria-label 必須（AX-16）
- 確かめること：
  - [ ] Tab で届き、フォーカスの印が見える
  - [ ] ラベルだけで何が起きるか分かる
  - [ ] 使用できない理由が読み上げられる
  - [ ] 44px（sm は 24px 以上）

```ts
type ButtonProps = {
  variant: 'primary' | 'secondary' | 'destructive' | 'ghost';
  size: 'md' | 'sm';
  children: string /* 動詞のラベル（JW-06）*/;
  loading?: boolean;
  loadingLabel?: string /* 例：保存中… */;
  unavailableReason?: string /* 押せない理由。あれば aria-disabled にして説明を出す */;
  icon?: ReactNode;
  iconOnlyLabel?: string /* アイコンだけのとき必須 */;
  onClick: () => void
}
```

Tailwind の class：

```text
inline-flex items-center justify-center gap-2 min-h-11 min-w-11 px-4 rounded-md font-semibold text-base leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ja-focus)] aria-disabled:opacity-60 aria-disabled:cursor-not-allowed
```

### TextField｜1行の文字を入れる欄。ラベル・補足・エラーを1つの部品にまとめる

- shadcn：Label ＋ Input（＋ react-hook-form を使うなら Form）。補足とエラーの id を自分でつなぐ
- 文言の規則：JW-10・JW-02・AX-10・JW-15
- 大きさと色：高さ 48px（3rem）、枠 1px（地と3:1以上の --ja-border-control）、角丸 8px、文字 16px（iOS で入力時に拡大されない）
- キーボード：通常の入力。Enter で送信するフォームでは、送信のときに最初のエラーの要約へフォーカスを移す
- 状態：空／入力中／フォーカス／エラー／読み取り専用
- アクセシビリティ：
  - label 要素の for と input の id をつなぐ（AX-07）
  - 必須は見出しの横に「必須」と文字で出す。required 属性も付ける（AX-08）
  - 補足 id と エラー id を aria-describedby に並べる（エラー → 補足 の順）
  - エラーのときだけ aria-invalid="true"。エラー文は入力欄の下、アイコン＋文字（AX-03・AX-09）
  - エラーは入力中に出さない。欄を離れたとき（blur）か送信したときに出す
  - autocomplete を正しく付ける（AX-11・AX-12）
- 確かめること：
  - [ ] 読み上げ：ラベル→必須→補足の順
  - [ ] 全角の数字・ハイフン付きで入れても通る
  - [ ] エラーが文字とアイコンで出て、色を消しても分かる
  - [ ] 200%拡大でラベルと欄が重ならない

```ts
type TextFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'password';
  inputMode?: 'text' | 'numeric' | 'tel' | 'email';
  autoComplete: string /* 例：postal-code, email, tel, name */;
  normalize?: (raw: string) => string /* 全角→半角など（AX-10）*/;
  value: string;
  onChange: (v: string) => void
}
```

Tailwind の class：

```text
block w-full min-h-12 px-3 rounded-md border border-[var(--ja-border-control)] bg-[var(--ja-bg)] text-base aria-invalid:border-[var(--ja-danger)] aria-invalid:border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ja-focus)]
```

### ErrorSummary｜送信したときに、直す項目をフォームの先頭にまとめて示す

- shadcn：Alert（variant=destructive）をもとに、中にリンクの一覧を置く
- 文言の規則：JW-10・AX-09
- 大きさと色：左に4pxの帯（--ja-danger）＋アイコン。地は --ja-danger-surface
- キーボード：リンクは Tab でたどれ、Enter で欄に移る
- 状態：非表示／表示（エラー1つ以上）
- アクセシビリティ：
  - 出したら要約の見出しへフォーカスを移す（tabIndex=-1）。role="alert" は付けない（フォーカス移動と二重に読まれるため）
  - 各エラーは該当の入力欄へのリンク（href="#fieldId"）。押したら欄にフォーカスする
  - 項目の下のエラー文と同じ文を使う
- 確かめること：
  - [ ] 送信後にフォーカスが要約に移る
  - [ ] リンクから欄に飛べる
  - [ ] 直して再送信すると消える

```ts
type ErrorSummaryProps = {
  title?: string /* 既定：「{n}つの項目を直してください」*/;
  errors: {
  fieldId: string;
  message: string
}[]
}
```

Tailwind の class：

```text
rounded-lg border-l-4 border-[var(--ja-danger)] bg-[var(--ja-danger-surface)] p-4
```

### ConfirmDialog｜取り消せない操作の前に、何が起きるかを確かめる

- shadcn：AlertDialog（Radix）。ネイティブで作るなら `<dialog>` と showModal()
- 文言の規則：JW-06・JW-03・JW-19
- 大きさと色：幅は最大 28rem。ボタンは右寄せで「キャンセル」「削除」の順（削除は赤）
- キーボード：Tab はダイアログの中だけを回る。Esc で閉じる
- 状態：閉じている／開いている／実行中（ボタンを読み込み中に）
- アクセシビリティ：
  - 見出しを aria-labelledby、説明を aria-describedby でつなぐ（AX-15）
  - 開いたとき、最初のフォーカスは「キャンセル」（AX-14）
  - Esc で閉じる。閉じたら開いたボタンへフォーカスを戻す
  - 後ろの画面は操作できない（showModal で inert になる）
- 確かめること：
  - [ ] Enter の連打で削除されない
  - [ ] Esc で閉じてフォーカスが戻る
  - [ ] ボタンだけ読んで結果が分かる

```ts
type ConfirmDialogProps = {
  open: boolean;
  title: string /* 質問の形：「この下書きを削除しますか？」*/;
  description: string /* 結果：「削除すると元に戻せません。」*/;
  confirmLabel: string /* 動詞：「削除」*/;
  cancelLabel?: string /* 既定「キャンセル」*/;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void
}
```

Tailwind の class：

```text
rounded-xl bg-[var(--ja-bg)] p-6 shadow-xl border border-[var(--ja-border-subtle)] max-w-md w-[calc(100%-2rem)] backdrop:bg-black/40
```

### Toast｜終わった操作の結果を、作業を止めずに知らせる

- shadcn：Sonner（toast）。読み上げの設定と消える時間を下のとおり上書きする
- 文言の規則：JW-18・JW-03
- 大きさと色：画面の下・中央。動きは「動きを減らす」でフェードだけ（AX-18）
- キーボード：操作ボタンと閉じるボタンに Tab で届く
- 状態：非表示／表示／操作つき（自動で消えない）
- アクセシビリティ：
  - 入れ物は最初から DOM に置いた role="status"（aria-live="polite"）。中身を差し替えて読ませる（AX-13）
  - エラーで急ぐものだけ role="alert"
  - 操作ボタンがある通知は自動で消さない。閉じるボタンを付ける（AX-20）
  - 操作ボタンがない通知は 6 秒以上表示する。マウスを重ねる・フォーカスしている間は止める
  - フォーカスを奪わない
- 確かめること：
  - [ ] VoiceOver でフォーカスを動かさずに読まれる
  - [ ] 操作つきの通知が消えない
  - [ ] 動きを減らす設定で移動しない

```ts
type ToastProps = {
  message: string /* 過去形で短く：「下書きを保存しました」*/;
  action?: {
  label: string /* 「元に戻す」*/;
  onClick: () => void
};
  tone?: 'neutral' | 'success' | 'error'
}
```

Tailwind の class：

```text
fixed inset-x-0 bottom-4 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-lg px-4 py-3 bg-[var(--ja-ink)] text-[var(--ja-bg)] shadow-lg motion-safe:animate-[toast-in_200ms_ease-out] motion-reduce:animate-[fade-in_150ms]
```

### Switch｜設定をすぐにオンかオフにする

- shadcn：Switch（Radix、role=switch を出す）
- 文言の規則：JW-09
- 大きさと色：つまみの部品は 51×31px（iOS 相当）、押せる範囲は行全体で 44px 以上。地の色はオン＝--ja-accent、オフ＝--ja-border-control（地と3:1以上）
- キーボード：Space で切り替え（Enter も可）
- 状態：オフ／オン／フォーカス／使用できない
- アクセシビリティ：
  - button に role="switch" と aria-checked（AX-23）
  - ラベルは aria-labelledby、説明は aria-describedby
  - 状態はつまみの位置と色の両方で示す。「コントラストを上げる」ではオンに「I」、オフに「O」の印を出す
  - 切り替えはすぐ反映する。保存ボタンが要る設定ならスイッチではなくチェックボックスにする
- 確かめること：
  - [ ] 白黒でオン・オフが分かる
  - [ ] 読み上げで「オン」「オフ」と言う
  - [ ] 行のどこを押しても切り替わる

```ts
type SwitchProps = {
  id: string;
  label: string /* 機能の名前：「位置情報サービス」*/;
  description?: string /* 何が変わるか */;
  checked: boolean;
  onCheckedChange: (v: boolean) => void
}
```

Tailwind の class：

```text
relative inline-flex h-[31px] w-[51px] shrink-0 rounded-full border-2 border-transparent bg-[var(--ja-border-control)] aria-checked:bg-[var(--ja-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ja-focus)]
```

### InlineAlert｜画面の中で、読み手に知っておいてほしいことを伝える

- shadcn：Alert
- 文言の規則：JW-03・JW-10
- 大きさと色：左に4pxの帯＋アイコン。地は種類ごとの -surface、文字は --ja-ink（色の付いた文字にしない）
- キーボード：なし（中のリンクだけ）
- 状態：info／warning／error／success
- アクセシビリティ：
  - 最初から画面にあるお知らせは、ただの要素（role を付けない）。あとから出るものだけ role="status" か role="alert"
  - 種類はアイコンと文字（「注意」「エラー」など、見えない文字でもよい）でも示す（AX-03）
- 確かめること：
  - [ ] 白黒で種類が分かる
  - [ ] 文字のコントラストが4.5:1以上

```ts
type InlineAlertProps = {
  tone: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  children: ReactNode
}
```

Tailwind の class：

```text
flex gap-3 rounded-lg border-l-4 p-4 text-[var(--ja-ink)]
```

### EmptyState｜まだ中身がない画面で、次にできることを示す

- shadcn：なし（Card と Button で組む）
- 文言の規則：JW-03・JW-06・JW-25
- 大きさと色：中央寄せ。絵は 96px まで。説明は2行まで
- キーボード：なし（中のボタンだけ）
- 状態：初めて（何もない）／検索で0件（条件を変える案内）
- アクセシビリティ：
  - 見出しの階層を守る（AX-17）
  - 飾りの絵は alt=""（AX-16）
- 確かめること：
  - [ ] 次の一手が1つのボタンで分かる

```ts
type EmptyStateProps = {
  title: string /* 「まだ下書きがありません」*/;
  description?: string /* できること */;
  action?: {
  label: string /* 動詞：「新しい記事を書く」*/;
  onClick: () => void
}
}
```

Tailwind の class：

```text
grid place-items-center gap-3 py-12 text-center
```

### TextLink｜別のページや場所へ移る

- shadcn：なし（a 要素）
- 文言の規則：JW-26
- 大きさと色：色 --ja-accent、下線の太さ 1px、位置 0.2em 下
- キーボード：Enter で移る
- 状態：通常／訪問済み（区別するなら）／フォーカス
- アクセシビリティ：
  - 本文の中のリンクは下線を付ける（色だけにしない、AX-03）
  - 別タブで開くなら、文字かアイコン＋見えない文字で「新しいタブで開きます」と伝える
- 確かめること：
  - [ ] リンクの一覧だけで行き先が分かる

```ts
type TextLinkProps = {
  href: string;
  children: string /* 行き先が分かる語（JW-26）*/;
  external?: boolean
}
```

Tailwind の class：

```text
text-[var(--ja-accent)] underline underline-offset-[0.2em] decoration-1 hover:decoration-2
```

### SkipLink｜キーボードで、繰り返しのナビを飛ばして本文へ移る

- shadcn：なし
- 文言の規則：JW-06
- 大きさと色：左上に固定。地 --ja-bg、枠 --ja-focus
- キーボード：Tab 1回で出る。Enter で本文へ
- 状態：隠れている／フォーカスで見える
- アクセシビリティ：
  - ページの最初のフォーカス先にする
  - フォーカスしたときだけ見せる（sr-only → focus で表示）
- 確かめること：
  - [ ] Tab 1回で見える

```ts
type SkipLinkProps = {
  targetId: string /* 'main' */;
  label?: string /* 既定「本文へ移動」*/
}
```

Tailwind の class：

```text
sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--ja-bg)] focus:px-4 focus:py-2 focus:outline-2 focus:outline-[var(--ja-focus)]
```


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

| ID | 項目 | 既定（クラやんの案） | 理由 | 関係する規則 |
|---|---|---|---|---|
| D1 | カタカナ語の語末の長音 | 付ける（ユーザー、フォルダー） | 公用文と「外来語の表記」に合う。Apple のサポート文書は省く例（ユーザガイド）があるが、製品ページは付ける例もありゆれている | JW-14 |
| D2 | 「障害」と「障がい」 | 「障害」 | 常用漢字で、公用文の書き方に合う。Apple の日本語の製品ページは「障がい」 | IN-08 |
| D3 | 「サインイン」と「ログイン」 | アカウントは「サインイン」 | Apple の英語の使い分け（アカウントは sign in、サーバーは log in）に合わせる。Noe Shiftica の既存の画面に合わせるなら変えてよい | JW-13 |
| D4 | ボタンの語の形 | サ変名詞で止める（保存、削除、送信） | Apple の日本語 UI のボタン（完了、キャンセル、削除）に近く、短い。文に近い「保存する」は使わない | JW-06 |
| D5 | 本文の文字の大きさ | 16px | DADS の下限。あずまの好み（14〜16px で詰めた表示）の上端。15px にするなら補助の文字を14pxより下げない | JT-02 |
| D6 | 本文の詰め（palt） | 本文はベタ組み、見出しだけ palt | JLReq の既定。あずまの今の CSS は全体に palt を当てているので、本文にも当てたいなら言ってもらう | JT-05 |


## 13｜出典

「一次」は規則や仕様を出している本人の資料、「二次」はそれ以外。取得ツールの要約を通して読んだ資料は、語の細部を原文で確かめる余地がある。

| ID | 資料 | 種類 | 読んだ範囲・メモ |
|---|---|---|---|
| H1 | [Apple HIG「Accessibility」](https://developer.apple.com/design/human-interface-guidelines/accessibility) | 一次 | 全文を読んだ（2026-12-06 時点、更新履歴 2025-06-09） |
| H2 | [Apple HIG「VoiceOver」](https://developer.apple.com/design/human-interface-guidelines/voiceover) | 一次 | 全文を読んだ（2025-03-07 新設のページ） |
| H3 | [Apple HIG「Inclusion」](https://developer.apple.com/design/human-interface-guidelines/inclusion) | 一次 | 全文を読んだ |
| H4 | [Apple HIG「Writing」](https://developer.apple.com/design/human-interface-guidelines/writing) | 一次 | 親資料（../ai.md）の調査で読んだ |
| S1 | [Apple Style Guide（英語 PDF、2026 年版、文書番号 028-00839）](https://help.apple.com/pdf/applestyleguide/en_US/apple-style-guide.pdf) | 一次 | 全体（約48.6万字）を5区間に分けて読んだ。読み取りは取得ツールの要約を通しているので、語の細部は原文で確かめる余地がある |
| J1 | [Apple サポート「iPhone ユーザガイド」日本語版](https://support.apple.com/ja-jp/guide/iphone/iph3e2e415f/iOS) | 一次（実例） | 日本語の書き方の実例として観察した。規則として書かれた文書ではない |
| J2 | [Apple（日本）「アクセシビリティ ─ 視覚」](https://www.apple.com/jp/accessibility/vision/) | 一次（実例） | 製品紹介ページの日本語の実例 |
| J3 | [Apple Developer Forums スレッド 109260](https://developer.apple.com/forums/thread/109260) | 二次（開発者の書き込み） | iOS の日本語スタイルガイドは公開されていない、という回答 |
| J4 | [Apple の翻訳用語集（Glossaries）](https://developer.apple.com/download/all/?q=glossaries) | 一次 | Apple の Developer アカウントでのログインが要るので未読 |
| K1 | [文化審議会「公用文作成の考え方」（建議、2022-01-07）](https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/93731901_01.pdf) | 一次 | 表記・数字・記号・用語・文体・読み手への配慮を読んだ |
| K2 | [W3C「日本語組版処理の要件」JLReq（Note、2020-08-11）](https://www.w3.org/TR/jlreq/) | 一次 | 行長・行間・禁則・約物・ルビ。印刷が前提の要件で、CSS の規則ではない |
| K3 | [デジタル庁デザインシステム（公式の案内ページ）](https://www.digital.go.jp/policies/servicedesign/designsystem) | 一次 | 準拠する基準は JIS X 8341-3:2016 と WCAG 2.2（概要資料 2026-08-06） |
| K3b | [デジタル庁「DADS の使い方」説明資料（2026-08-06）](https://www.digital.go.jp/assets/contents/node/basic_page/field_ref_resources/79b783f4-5265-4044-a374-f8f6ccd6e5da/d3abed7f/20260806_meeting_How-to-use-DADS_outline_04.pdf) | 一次 | 本文の行の高さは150%以上、押せる大きさの下限、影ではなく枠線でコントラストを取る |
| K4 | [open-design.ai による DADS beta v2.18.0 の要約](https://open-design.ai/design-system-assets/locales/ja/DESIGN-japan-dads.md) | 二次 | 本文16px以上・14pxは補助だけ・入力欄の高さ。DADS の専用サイト本文は今回読めていない |
| K5 | [issoh.co.jp「デジタル庁デザインシステムとは」](https://www.issoh.co.jp/column/details/16618/) | 二次 | ライセンス：Figma は CC BY 4.0、コードは MIT、ガイドライン本体の引用は出典が要る |
| W1 | [W3C「Understanding SC 2.5.8 Target Size (Minimum)」](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | 一次 | 24×24 CSS px と、24px の円による間隔の例外 |
| W2 | [W3C「WCAG 2.2」勧告](https://www.w3.org/TR/WCAG22/) | 一次 | 2.2 で増えた9項目と、本文で使う達成基準の要件を読んだ。1.1.1・1.4.1・2.1.1・2.2.2・2.4.1・2.4.4 は取得範囲から外れたので、規格の周知の内容で書いた |
| C1 | [Chrome for Developers「Introducing four new international features in CSS」](https://developer.chrome.com/blog/css-i18n-features) | 一次（ブラウザの開発元） | word-break: auto-phrase は Chrome 119 から（lang="ja" が要る） |
| C2 | [MDN「text-autospace」](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/text-autospace) | 二次（定番の資料） | Baseline 2025（2025-11 から主要ブラウザの最新版で動く。ただし値によって差がある） |
| C3 | [caniuse「text-autospace」](https://caniuse.com/mdn-css_properties_text-autospace) | 二次 | Safari 18.4 から対応 |


## AI 向け申し送り

- 親資料（`../ai.md`）の L4（パターン・規則）と L5（具体表現・仕様）を、日本語と Web の実装で埋める資料。統合案（`../../integrated/claude/`）のチェックリストと重なる項目は、こちらの ID を優先して参照してよい
- 規則を足すときは、ID を続き番号で振り、根拠の種類（src／adapt／judge）と出典 ID を必ず付ける。judge を src と書かない
- Apple 日本語版の「長押し」の訳語（touch and hold）は確かめられていない（不明）。Apple の翻訳用語集（J4）を、あずまのアカウントで開けるなら確かめる
- DADS の専用サイトの本文（コンポーネントごとの文言の決まり）は今回読めていない。DADS の値は、公式の説明資料（K3・K3b）で確かめた分と、二次情報（K4）の分を分けて書いた
- 実装に移るときは、`components.html` の素の JavaScript を React に移す。挙動（フォーカスの移動、読み上げ、消えない通知）は見本のとおりにする
