---
author: Claude (クラやん)
created: 2026-12-06
status: implementation-prep-candidate
version: 0.3.0（2026-12-06 16:07 あずまの指示で、6つのパレットを色のプリセットにした。v0.2：スイスデザインの文字組みと報告書 HTML の情報・見た目を上書き）
language: ja
parent: ../ai.md
human_companion: human.html
files:
  - spec.json（規則・言い換え・部品の仕様。機械が読む正本）
  - tokens.json（色・文字・大きさ・動きのトークンの正本）
  - tokens.css（トークンを CSS 変数にしたもの。4つのモード）
  - base.css（日本語の文字組みとアクセシビリティの土台の CSS）
  - tailwind-theme.css（Tailwind v4 の @theme。shadcn と一緒に使う）
  - palettes.json（色のプリセット6つ × 4モードの計算結果）
  - components.html（部品の見本。そのまま開いて触れる）
origin: クラやん版（../ai.md）の弱点3つを補う追加調査。親ファイルは書き換えない
---

# 日本語の UI 文 × アクセシビリティ｜実装の準備仕様
作成：クラやん（Claude）｜2026-12-06 JST｜状態：実装準備の候補・未採用｜v0.3：色のプリセット6つ

## 00｜この資料の位置づけ

結論：親資料（`../ai.md`）で足りなかった3つ ── 日本語の UI 文の書き方、Apple Style Guide の中身、HIG のアクセシビリティ ── を一次情報で読み直し、そのまま実装に使える形（規則 ID、値、言い換え辞書、部品の仕様、トークン、見本の画面）にした。

- 補った弱点
  1. 日本語の UI 文の書き方：Apple は日本語のスタイルガイドを公開していない（J3）。そこで、Apple の日本語版の実例（J1・J2）、文化審議会「公用文作成の考え方」（K1）、W3C の日本語組版の要件（K2）、デジタル庁デザインシステム（K3）を組み合わせた
  2. Apple Style Guide：英語の PDF（S1）を最初から最後まで読み、UI の言葉・誰も置いていかない書き方・国際的な表記を、日本語の UI に置き換えた
  3. HIG のアクセシビリティ：Accessibility・VoiceOver・Inclusion（H1〜H3）の全文を読み、WCAG 2.2（W1・W2）の数値と合わせた
- 実装の前提はあずまと決めた「Web（HTML/CSS ＋ React・Tailwind 向けの仕様）」。Noe Shiftica の構成（Next.js・Tailwind・shadcn）に合わせて、shadcn の部品ごとに上書きする点を書いた
- 規則の根拠は3種類に分けて書く：**src**＝出典どおり、**adapt**＝英語や他の媒体の規則を日本語の UI に置き換えた（置き換えはクラやんの解釈）、**judge**＝出典がなく、クラやんが判断した
- 規則・言い換え・部品の表は `spec.json` と同じデータ（`_src/data.py`）から作っている。この資料と `spec.json` は直接直さず、`_src/` を直して作り直す
- v0.2 の重ね方（あずまの方針、2026-12-06）：Norman × Apple の考えを土台にし、その上に、文字組みはスイスデザイン（スキル `swiss-design` と、それで組んだ型「ブログ記事エディタ」の値）、情報と見た目は報告書 HTML（Intelligent Report v1 と answer-style）を上書きした。色はスイスデザインのパレット「Primary Base」。詳しくは「01 重ね方」
- 既存カタログの正式な仕様・タグ・データ（`schema/`・`spec/`・`data/`）は変えない
- この見本の画面（`components.html`）には、ai-brains の共通 UI のうち「ライト／ダークの切り替え」を入れた。「言語の切り替え」は入れていない：見本の中身が日本語の書き方そのもので、英語版を作る意味がないため。「GUI 編集モード」は、サイトではなく見本なので入れていない

## 01｜重ね方：Norman × Apple の上に、スイスデザインと報告書を上書きする

結論：言葉とアクセシビリティの「なぜ」と下限は Norman × Apple（と日本の公的資料・WCAG）が受け持つ。見た目のうち、文字の大きさ・行送り・書体・揃え方・簡潔さはスイスデザイン、ページの組み立て・区切り方・箱の使い方・色の役割は報告書 HTML が受け持つ。上の層が下の層の見た目を上書きするが、アクセシビリティの下限はどの層も破らない。

### 図：3つの層（VIS-jaa-layers）
- 表現型: layers（下から積む）
- 意図・視覚的な意味: 下ほど理由と約束、上ほど見た目。右の赤い枠は、どの層でも守る下限

**再現用 SVG（VIS-jaa-layers）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 318" role="img" aria-label="重ね方の図：土台の Norman と Apple、その上にスイスデザインの文字組み、その上に報告書の情報と見た目" width="800" height="318" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">重ね方：下の層が「なぜ」と下限、上の層が見た目を上書きする</text><rect x="24" y="56" width="600" height="62" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="40" y="82" font-size="13.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">3  情報と見た目：報告書 HTML</text><text x="40" y="103" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">1列（744px）・番号つきの見出し・区切り線・カードは意味のある所だけ・色の役割</text><rect x="24" y="134" width="600" height="62" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="40" y="160" font-size="13.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">2  文字組み：スイスデザイン</text><text x="40" y="181" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">5段階（13/16/20/30/題）・行送り14pxの倍数・左揃え・1系統の書体・Primary Base の色</text><rect x="24" y="212" width="600" height="62" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="40" y="238" font-size="13.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">1  土台：Norman × Apple の考え</text><text x="40" y="259" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">伝わる言葉（JW・IN）・アクセシビリティの下限（AX）・日本語の組版の要件（JLReq・公用文）</text><rect x="640" y="56" width="136" height="218" rx="8" style="fill:none;stroke:var(--danger,#c4161c);stroke-width:1.25"/><text x="652" y="82" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">破らない下限</text><text x="652" y="106" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">コントラスト</text><text x="652" y="126" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">4.5:1・3:1</text><text x="652" y="154" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">押せる範囲</text><text x="652" y="174" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">24px・指は44px</text><text x="652" y="202" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">フォーカス・拡大</text><text x="652" y="222" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">200%・320px</text><text x="652" y="250" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--danger,#c4161c)">どの層も守る</text><text x="24" y="302" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">ぶつかったら：上の層の見た目を使い、下限は両方満たす形にする（例：ボタンは見た目42px＋押せる範囲44px）</text></svg>
```

```json
{
  "id": "VIS-jaa-layers",
  "layers": [
    {"order": 1, "name": "土台：Norman × Apple", "owns": ["言葉（JW・IN）", "アクセシビリティ（AX）", "日本語の組版の要件（JLReq・公用文）"], "sources": ["H1〜H4", "S1", "J1", "K1〜K3", "W1", "W2"]},
    {"order": 2, "name": "文字組み：スイスデザイン", "owns": ["文字の5段階", "行送り14pxの倍数", "1系統の書体", "左揃え", "簡潔さ", "色のパレット"], "sources": ["SW1", "SW2"]},
    {"order": 3, "name": "情報と見た目：報告書 HTML", "owns": ["1列・744px", "番号つきの見出し", "区切り線でまとめる", "カードは意味のある所だけ", "色の役割", "角の丸み"], "sources": ["RP1", "RP2"]}
  ],
  "never_override": ["コントラスト 4.5:1・3:1", "押せる範囲 24px（指は44px）", "フォーカスが見える", "200%拡大・幅320pxで崩れない", "色だけに頼らない"],
  "conflict_rule": "上の層の見た目を使い、下限は両方を満たす形で実現する"
}
```

### v0.1 から変えたこと（ぶつかった所と決め方）

| 項目 | v0.1（Norman × Apple 側） | v0.2（上書き後） | 上書きした層 | 下限との両立 |
|---|---|---|---|---|
| 文字の大きさ | 12・14・16・17・20・24・32px | 13・16・20・30・題（40〜84px）の5段階 | スイス | 本文16px は DADS の下限と同じ。注の13px は補足だけに使う |
| 行送り | 本文1.7・見出し1.4（倍率） | 本文28px・見出し42px・注21px（14pxの倍数） | スイス | 本文1.75倍で DADS の150%以上、WCAG 1.4.12 の上書きにも耐える |
| 本文の行長 | 40em | 35em | スイス | JLReq の上限40字の内側 |
| 本文の字間 | 0（ベタ組み） | 0.01em、palt なし | スイス | — |
| 書体 | 端末の書体を優先 | Noto Sans JP（欧文の題だけ Inter Tight） | スイス | Web フォントは swap とサブセット |
| 揃え | 空の状態は中央 | すべて左揃え | スイス | — |
| ボタン・入力欄の高さ | 44px・48px | 見た目42px（14×3） | スイス | ボタンは押せる範囲を上下1pxずつ広げて44px |
| ページの組み立て | 2段（見本と決まりを横に） | 1列（最大744px）・番号つきの見出し | 報告書 | 狭い画面で読む順番が変わらない |
| 箱の使い方 | 見本も決まりも箱 | 見本・ダイアログ・状態・コードだけ箱、決まりは区切り線 | 報告書 | — |
| 角の丸み・ボタンの形 | 6・8・12px | カード20px・中の箱12px・ボタンは丸 | 報告書 | — |
| 色 | 青（#0a66d8）を主 | Primary Base：Mirage・Wild Sand・Deep Sea Green（主）・Blaze Orange（印） | スイス（パレット）＋報告書（役割） | 橙は白地で3.1:1なので文字・面・フォーカスに使わない。フォーカスは主の色 |
| 決める項目 | D5 本文の大きさ・D6 本文の palt | 方針で決まった（16px、本文は palt なし） | スイス | — |

### 色：パレット「Primary Base」（VIS-jaa-palette）
- 表現型: swatch（色見本と役割）
- 意図・視覚的な意味: 4色に役割を1つずつ。橙は面積を最小にして、1画面に1か所だけ

**再現用 SVG（VIS-jaa-palette）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 312" role="img" aria-label="色のパレット Primary Base の4色と、状態の色" width="800" height="312" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">色：パレット「Primary Base」と役割</text><rect x="24" y="52" width="176" height="84" rx="12" style="fill:#16232A;stroke:var(--edge,#c7c7cc);stroke-width:1"/><text x="24" y="160" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Mirage</text><text x="24" y="178" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">#16232A</text><text x="24" y="196" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">文字（ライト）／地（ダーク）</text><rect x="214" y="52" width="176" height="84" rx="12" style="fill:#E4EEF0;stroke:var(--edge,#c7c7cc);stroke-width:1"/><text x="214" y="160" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Wild Sand</text><text x="214" y="178" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">#E4EEF0</text><text x="214" y="196" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">面（ライト）／文字（ダーク）</text><rect x="404" y="52" width="176" height="84" rx="12" style="fill:#075056;stroke:var(--edge,#c7c7cc);stroke-width:1"/><text x="404" y="160" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Deep Sea Green</text><text x="404" y="178" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">#075056</text><text x="404" y="196" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">主：リンク・主ボタン・フォーカス</text><rect x="594" y="52" width="176" height="84" rx="12" style="fill:#FF5B04;stroke:var(--edge,#c7c7cc);stroke-width:1"/><text x="594" y="160" font-size="12.5" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Blaze Orange</text><text x="594" y="178" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">#FF5B04</text><text x="594" y="196" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">印：1画面に1か所だけ</text><text x="24" y="232" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">状態の色（文字と形と組で使う）</text><rect x="24" y="244" width="20" height="20" rx="6" style="fill:#2F7D3A"/><text x="52" y="259" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">完了 #2F7D3A</text><rect x="174" y="244" width="20" height="20" rx="6" style="fill:#8A5A00"/><text x="202" y="259" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">注意 #8A5A00</text><rect x="324" y="244" width="20" height="20" rx="6" style="fill:#B3261E"/><text x="352" y="259" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--ink,#1d1d1f)">失敗・削除 #B3261E</text><text x="24" y="296" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">橙は白地で3.1:1。文字・面の上・フォーカスには使わず、地の上の小さな印にだけ使う</text></svg>
```

```json
{
  "id": "VIS-jaa-palette",
  "palette": "Primary Base（design-catalog templates/blog-article-editor）",
  "colors": [
    {"name": "Mirage", "hex": "#16232A", "role": "文字（ライト）・地（ダーク）"},
    {"name": "Wild Sand", "hex": "#E4EEF0", "role": "面（ライト）・文字（ダーク）"},
    {"name": "Deep Sea Green", "hex": "#075056", "role": "主：リンク・主ボタン・スイッチのオン・フォーカス・案内", "dark": "#5FB3AE"},
    {"name": "Blaze Orange", "hex": "#FF5B04", "role": "印：見出しの番号の印など1画面に1か所。白地で3.1:1なので文字には使わない"}
  ],
  "status": {"success": "#2F7D3A", "warning": "#8A5A00", "danger": "#B3261E", "info": "主の色を使う（青を足さない）"}
}
```

### 色のプリセット：6つのパレット（VIS-jaa-presets）

結論：ブログ記事エディタに入っている6つのパレットを、そのまま切り替えて使えるプリセットにした（あずまの指示 2026-12-06 16:07）。どのパレットも「白3・黒3・その他2〜4色」の形にそろえてある。

- 白：白・弱い白1・弱い白2。弱い白2はパレットの白っぽい色（無いパレットは黒を7%だけ混ぜた色）、弱い白1は白とその間
- 黒：黒・弱い黒1・弱い黒2。黒はパレットの黒っぽい色、弱い黒は白を7%・14%混ぜた色
- その他：2色＝主＋印、3色＝＋副、4色＝＋第4。2色の組に白と黒は入れない。3色・4色は2色の組に足していく形にした（色の数を変えても、主と印の色は変わらない）
- 足りない色：パレットのその他の色が2つしかない所は、主（または印）を白と半々に混ぜた淡色で埋めた（表の※）
- 使い方：`<html data-palette="kate-safonova-1" data-chroma="3">`。data-palette で色が変わる。data-chroma は使う役割の数を決めるだけ（副・第4を出すかどうか）
- 4つのモードの色は、パレットごとにスクリプトで計算する。文字に使う色が基準に届かないときは、色相と彩度を保ったまま明るさだけを動かす。印（Blaze Orange など）が白地で3:1に届かないときも同じ

**再現用 SVG（VIS-jaa-presets）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 466" role="img" aria-label="6つのパレットのプリセット。白3段階、黒3段階、その他の色4つ" width="800" height="466" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">6つのパレット：白3・黒3・その他2〜4色</text><text x="24" y="82" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Primary Base</text><text x="24" y="98" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">既定</text><rect x="190" y="64" width="34" height="34" rx="6" style="fill:#FFFFFF;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="228" y="64" width="34" height="34" rx="6" style="fill:#F2F6F8;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="266" y="64" width="34" height="34" rx="6" style="fill:#E4EEF0;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="314" y="64" width="34" height="34" rx="6" style="fill:#16232A"/><rect x="352" y="64" width="34" height="34" rx="6" style="fill:#263239"/><rect x="390" y="64" width="34" height="34" rx="6" style="fill:#374248"/><rect x="446" y="64" width="56" height="34" rx="6" style="fill:#075056"/><text x="446" y="112" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">1 主</text><rect x="508" y="64" width="56" height="34" rx="6" style="fill:#FF5B04"/><text x="508" y="112" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">2 印</text><rect x="570" y="64" width="56" height="34" rx="6" style="fill:#83A8AA;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="570" y="112" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">3 副</text><rect x="632" y="64" width="56" height="34" rx="6" style="fill:#FFAD82;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="632" y="112" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">4 第4</text><text x="24" y="146" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Kate Safonova 1</text><text x="24" y="162" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)"></text><rect x="190" y="128" width="34" height="34" rx="6" style="fill:#FFFFFF;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="228" y="128" width="34" height="34" rx="6" style="fill:#F7F7F8;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="266" y="128" width="34" height="34" rx="6" style="fill:#EFEFF0;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="314" y="128" width="34" height="34" rx="6" style="fill:#1A1A2E"/><rect x="352" y="128" width="34" height="34" rx="6" style="fill:#2A2A3D"/><rect x="390" y="128" width="34" height="34" rx="6" style="fill:#3A3A4B"/><rect x="446" y="128" width="56" height="34" rx="6" style="fill:#5B2C8E"/><text x="446" y="176" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">1 主</text><rect x="508" y="128" width="56" height="34" rx="6" style="fill:#FF6B35"/><text x="508" y="176" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">2 印</text><rect x="570" y="128" width="56" height="34" rx="6" style="fill:#A8F0D4"/><text x="570" y="176" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">3 副</text><rect x="632" y="128" width="56" height="34" rx="6" style="fill:#FFB59A;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="632" y="176" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">4 第4</text><text x="24" y="210" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Kate Safonova 2</text><text x="24" y="226" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)"></text><rect x="190" y="192" width="34" height="34" rx="6" style="fill:#FFFFFF;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="228" y="192" width="34" height="34" rx="6" style="fill:#F6F6F6;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="266" y="192" width="34" height="34" rx="6" style="fill:#EEEEEE;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="314" y="192" width="34" height="34" rx="6" style="fill:#0D0D0D"/><rect x="352" y="192" width="34" height="34" rx="6" style="fill:#1E1E1E"/><rect x="390" y="192" width="34" height="34" rx="6" style="fill:#2F2F2F"/><rect x="446" y="192" width="56" height="34" rx="6" style="fill:#2979FF"/><text x="446" y="240" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">1 主</text><rect x="508" y="192" width="56" height="34" rx="6" style="fill:#FFAB00"/><text x="508" y="240" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">2 印</text><rect x="570" y="192" width="56" height="34" rx="6" style="fill:#FF1744"/><text x="570" y="240" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">3 副</text><rect x="632" y="192" width="56" height="34" rx="6" style="fill:#FFD580;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="632" y="240" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">4 第4</text><text x="24" y="274" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Blue · Green</text><text x="24" y="290" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)"></text><rect x="190" y="256" width="34" height="34" rx="6" style="fill:#FFFFFF;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="228" y="256" width="34" height="34" rx="6" style="fill:#F4FAFE;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="266" y="256" width="34" height="34" rx="6" style="fill:#E8F4FC;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="314" y="256" width="34" height="34" rx="6" style="fill:#152641"/><rect x="352" y="256" width="34" height="34" rx="6" style="fill:#25354E"/><rect x="390" y="256" width="34" height="34" rx="6" style="fill:#36445C"/><rect x="446" y="256" width="56" height="34" rx="6" style="fill:#136CFC"/><text x="446" y="304" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">1 主</text><rect x="508" y="256" width="56" height="34" rx="6" style="fill:#C3F84A"/><text x="508" y="304" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">2 印</text><rect x="570" y="256" width="56" height="34" rx="6" style="fill:#89B6FE;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="570" y="304" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">3 副</text><rect x="632" y="256" width="56" height="34" rx="6" style="fill:#E1FCA4;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="632" y="304" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">4 第4</text><text x="24" y="338" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Mehdi Graphicus</text><text x="24" y="354" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)"></text><rect x="190" y="320" width="34" height="34" rx="6" style="fill:#FFFFFF;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="228" y="320" width="34" height="34" rx="6" style="fill:#EBF4FC;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="266" y="320" width="34" height="34" rx="6" style="fill:#D7E8FA;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="314" y="320" width="34" height="34" rx="6" style="fill:#292B3A"/><rect x="352" y="320" width="34" height="34" rx="6" style="fill:#383A48"/><rect x="390" y="320" width="34" height="34" rx="6" style="fill:#474956"/><rect x="446" y="320" width="56" height="34" rx="6" style="fill:#3B1EFF"/><text x="446" y="368" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">1 主</text><rect x="508" y="320" width="56" height="34" rx="6" style="fill:#5DF9C0"/><text x="508" y="368" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">2 印</text><rect x="570" y="320" width="56" height="34" rx="6" style="fill:#9D8EFF;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="570" y="368" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">3 副</text><rect x="632" y="320" width="56" height="34" rx="6" style="fill:#AEFCE0;stroke-dasharray:3 3;stroke:var(--edge,#c7c7cc);stroke-width:1.5"/><text x="632" y="368" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">4 第4</text><text x="24" y="402" font-size="12" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">MP088 · Alex Cristache</text><text x="24" y="418" font-size="10.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)"></text><rect x="190" y="384" width="34" height="34" rx="6" style="fill:#FFFFFF;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="228" y="384" width="34" height="34" rx="6" style="fill:#F4ECE4;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="266" y="384" width="34" height="34" rx="6" style="fill:#E9D8C8;stroke:var(--edge,#c7c7cc);stroke-width:1"/><rect x="314" y="384" width="34" height="34" rx="6" style="fill:#142030"/><rect x="352" y="384" width="34" height="34" rx="6" style="fill:#24303E"/><rect x="390" y="384" width="34" height="34" rx="6" style="fill:#353F4D"/><rect x="446" y="384" width="56" height="34" rx="6" style="fill:#732553"/><text x="446" y="432" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">1 主</text><rect x="508" y="384" width="56" height="34" rx="6" style="fill:#FF5C8D"/><text x="508" y="432" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">2 印</text><rect x="570" y="384" width="56" height="34" rx="6" style="fill:#85A3B2"/><text x="570" y="432" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">3 副</text><rect x="632" y="384" width="56" height="34" rx="6" style="fill:#1E3442"/><text x="632" y="432" font-size="10" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">4 第4</text><text x="190" y="452" font-size="11" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">白 3</text><text x="314" y="452" font-size="11" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">黒 3</text><text x="456" y="452" font-size="11" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">その他：1〜2＝2色、〜3＝3色、〜4＝4色（点線の枠は作った淡色）</text></svg>
```

| パレット | 白（白・弱い白1・弱い白2） | 黒（黒・弱い黒1・弱い黒2） | 2色（主＋印） | 3色 | 4色 | 組み合わせの理由 |
|---|---|---|---|---|---|---|
| **Primary Base**（既定） | `#FFFFFF`／`#F2F6F8`／`#E4EEF0` | `#16232A`／`#263239`／`#374248` | Deep Sea Green＋Blaze Orange | ＋Deep Sea Green（淡色）※ | ＋Blaze Orange（淡色）※ | 緑を主（文字にも使える 9.2:1）、橙を印。色が2つなので、3色・4色は緑と橙の淡色で足す |
| **Kate Safonova 1** | `#FFFFFF`／`#F7F7F8`／`#EFEFF0` | `#1A1A2E`／`#2A2A3D`／`#3A3A4B` | Ultra Violet＋Hot Tangerine | ＋Electric Mint | ＋Hot Tangerine（淡色）※ | 紫を主（9.6:1）、橙を印、ミントを副。ミントは白地で1.3:1なので面の色にだけ使う。白っぽい色が無いので、弱い白は Carbon を薄めて作る |
| **Kate Safonova 2** | `#FFFFFF`／`#F6F6F6`／`#EEEEEE` | `#0D0D0D`／`#1E1E1E`／`#2F2F2F` | Electric Blue＋Mango Flash | ＋Strawberry Shock | ＋Mango Flash（淡色）※ | 青を主（白地で4.0:1なので文字用に少し濃くする）、マンゴーを印。赤はエラーの赤と取り違えやすいので印にせず副に回した |
| **Blue · Green** | `#FFFFFF`／`#F4FAFE`／`#E8F4FC` | `#152641`／`#25354E`／`#36445C` | Blue＋Green | ＋Blue（淡色）※ | ＋Green（淡色）※ | 青を主（4.6:1）、黄緑を印。黄緑は白地で1.3:1なので、ライトでは印を濃くし、面の色として使う |
| **Mehdi Graphicus** | `#FFFFFF`／`#EBF4FC`／`#D7E8FA` | `#292B3A`／`#383A48`／`#474956` | Ocean Blue＋Lime Green | ＋Ocean Blue（淡色）※ | ＋Lime Green（淡色）※ | 青を主（7.5:1）、ライムを印。ライムは白地で1.3:1なので、ライトでは印を濃くする |
| **MP088 · Alex Cristache** | `#FFFFFF`／`#F4ECE4`／`#E9D8C8` | `#142030`／`#24303E`／`#353F4D` | Pico Eggplant＋Stellar Strawberry | ＋Grauzone | ＋Blue Whale | 茄子色を主（9.9:1）、ピンクを印、グラウツォーネを副、ブルーホエールを第4。6色そろっているので淡色は作らない |

※＝パレットに色が足りないので、前の色を白と半々に混ぜて作った淡色。


役割ごとの、文字にも使える色（基準に合わせて明るさを直したもの）：

| パレット | 主（ライト / ダーク） | 印 | 副 | 第4 | 全モードの最小比 |
|---|---|---|---|---|---|
| Primary Base | `#075056` / `#2DC2CE` | `#FF5B04` / `#FF5B04` | `#4D6E70` / `#96B4B6` | `#BA4000` / `#FFAD82` | 3.11 |
| Kate Safonova 1 | `#5B2C8E` / `#B89ED3` | `#FF581B` / `#FF6B35` | `#157A53` / `#A8F0D4` | `#C83500` / `#FFB59A` | 3.15 |
| Kate Safonova 2 | `#005CF5` / `#5D97F9` | `#C28200` / `#FFAB00` | `#D40029` / `#F66D87` | `#8F6000` / `#FFD580` | 3.14 |
| Blue · Green | `#0360F7` / `#8DB4F3` | `#709E06` / `#C3F84A` | `#0260F6` / `#89B6FE` | `#527404` / `#E1FCA4` | 3.12 |
| Mehdi Graphicus | `#3B1EFF` / `#BEB6F6` | `#06A76D` / `#5DF9C0` | `#563CFF` / `#BEB4FD` | `#04744C` / `#AEFCE0` | 3.11 |
| MP088 · Alex Cristache | `#732553` / `#D09FBB` | `#FF4D82` / `#FF5C8D` | `#476370` / `#95AFBB` | `#1E3442` / `#97AFBE` | 3.16 |


## 02｜全体像：元資料 → 5つの規則の群れ → 実装の部品

### 図：資料から実装までのつながり（VIS-jaa-map）
- 表現型: flow（左から右へ、根拠 → 規則 → 実装）
- 意図・視覚的な意味: どの規則も元資料までたどれ、どの部品も規則の ID で説明できる。真ん中の5つの規則の群れが、この資料の本体

```mermaid
flowchart LR
  subgraph SRC[元資料]
    A1[Apple：HIG 3ページ・Style Guide・日本語版の実例]
    A2[日本の公的資料：公用文作成の考え方・JLReq・デジタル庁]
    A3[W3C：WCAG 2.2]
    A4[あずまの基準：スイスデザイン・報告書 HTML]
  end
  subgraph RULE[規則の群れ]
    JW[JW 日本語の UI 文 30]
    IN[IN 誰も置いていかない言葉 8]
    JT[JT 文字組み（スイス）16]
    AX[AX アクセシビリティ 27]
    IR[IR 情報と見た目（報告書）8]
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
  A4 --> JT & IR
  IR --> T & C
  JW & IN --> C
  JT --> B & T
  AX --> T & B & C
  RULE --> S
```

**再現用 SVG（VIS-jaa-map）：**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" role="img" aria-label="元資料から規則の群れ、実装の部品へのつながり" width="780" height="390" style="font-family:inherit;width:100%;height:auto"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted,#6e6e73)"/></marker></defs><text x="24" y="32" font-size="15" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">元資料 → 規則の群れ → 実装の部品</text><text x="24" y="62" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">元資料</text><text x="290" y="62" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">規則の群れ</text><text x="556" y="62" font-size="11.5" font-weight="600" text-anchor="start" style="fill:var(--muted,#6e6e73)">実装</text><rect x="24" y="76" width="230" height="64" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="102" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">Apple</text><text x="36" y="122" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">HIG 3ページ・Style Guide・日本語版の実例</text><rect x="24" y="148" width="230" height="64" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="174" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">日本の公的資料</text><text x="36" y="194" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">公用文作成の考え方・JLReq・デジタル庁</text><rect x="24" y="220" width="230" height="64" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="246" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">W3C</text><text x="36" y="266" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">WCAG 2.2（2.5.8 ほか）</text><rect x="24" y="292" width="230" height="64" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="36" y="318" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">あずまの基準</text><text x="36" y="338" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">スイスデザイン・報告書 HTML</text><rect x="290" y="76" width="230" height="46" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="96" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">JW｜日本語の UI 文</text><text x="302" y="113" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">30 個の規則</text><rect x="290" y="132" width="230" height="46" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="152" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">IN｜誰も置いていかない言葉</text><text x="302" y="169" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">8 個の規則</text><rect x="290" y="188" width="230" height="46" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="208" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">JT｜文字組み（スイス）</text><text x="302" y="225" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">16 個の規則</text><rect x="290" y="244" width="230" height="46" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="264" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">AX｜アクセシビリティ</text><text x="302" y="281" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">27 個の規則</text><rect x="290" y="300" width="230" height="46" rx="8" style="fill:var(--accent,#0a66d8);fill-opacity:.10;stroke:var(--accent,#0a66d8);stroke-width:2"/><text x="302" y="320" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">IR｜情報と見た目（報告書）</text><text x="302" y="337" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">8 個の規則</text><rect x="556" y="76" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="98" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">tokens.json / .css</text><text x="568" y="116" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">色・文字・大きさ・動き</text><rect x="556" y="140" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="162" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">base.css</text><text x="568" y="180" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">文字組みとフォーカスの土台</text><rect x="556" y="204" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="226" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">部品の仕様 10</text><text x="568" y="244" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">React ＋ Tailwind ＋ shadcn</text><rect x="556" y="268" width="200" height="50" rx="8" style="fill:none;stroke:var(--edge,#c7c7cc);stroke-width:1.25"/><text x="568" y="290" font-size="13" font-weight="600" text-anchor="start" style="fill:var(--ink,#1d1d1f)">components.html</text><text x="568" y="308" font-size="11" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">触れる見本</text><line x1="254" y1="108" x2="288" y2="99" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="108" x2="288" y2="155" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="108" x2="288" y2="267" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="180" x2="288" y2="99" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="180" x2="288" y2="211" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="180" x2="288" y2="267" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="252" x2="288" y2="211" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="252" x2="288" y2="267" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="324" x2="288" y2="211" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="254" y1="324" x2="288" y2="323" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="99" x2="554" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="155" x2="554" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="211" x2="554" y2="101" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="211" x2="554" y2="165" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="267" x2="554" y2="101" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="267" x2="554" y2="165" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="267" x2="554" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="323" x2="554" y2="101" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="323" x2="554" y2="229" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><line x1="520" y1="323" x2="554" y2="293" style="stroke:var(--muted,#6e6e73);stroke-width:1.25" marker-end="url(#ah)"/><text x="24" y="372" font-size="11.5" font-weight="400" text-anchor="start" style="fill:var(--muted,#6e6e73)">線＝その元資料・規則が、どの部品の根拠になっているか。spec.json は4つの群れをすべて持つ</text></svg>
```

**構造化データ（JSON）：**

```json
{
  "id": "VIS-jaa-map",
  "sources": ["Apple（H1〜H4・S1・J1・J2）", "日本の公的資料（K1〜K3）", "W3C（W1・W2）", "あずまの基準（SW1・SW2・RP1・RP2）"],
  "rule_families": {"JW": 30, "IN": 8, "JT": 16, "AX": 27, "IR": 8},
  "outputs": ["tokens.json", "tokens.css", "tailwind-theme.css", "base.css", "spec.json", "components.html"],
  "reading_order_for_implementers": ["12 チェックリスト", "09 トークン", "10 base.css", "11 部品"]
}
```

### 実装する人の読む順番

1. 「12 チェックリスト」で、守ることの全体を見る
2. `tokens.css`・`base.css`・`tailwind-theme.css` を入れる（09・10）
3. 部品を作るときは「11 部品の仕様」の該当の節と、`components.html` の見本を見る
4. 文言を書くときは「03 日本語の UI 文」と「08 言い換え辞書」を見る

## 03｜日本語の UI 文（JW）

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


読み取れること：Apple の日本語版は、要素名を「」で囲む・和欧間に空白を入れない・手順は「〜します」で書く、という点で一貫している。一方、語末の長音（ユーザガイド／ジェスチャー）と「障害／障がい」は、同じ会社の中でもゆれている。この2つはあずまが決める項目にした（14）。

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

## 04｜誰も置いていかない言葉（IN）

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


## 05｜日本語の文字組み（JT）：スイスデザインで上書き

v0.2 では、文字の大きさ・行送り・字間・行長・書体・揃え方を、スイスデザインの型「ブログ記事エディタ」（SW2）の値に置き換えた。行送り28pxを B、その半分の14pxを縦の寸法の単位にする（SW1 の「縦の寸法はすべて行送りの倍数」）。その値が日本語の組版の要件と WCAG の下限に収まることを、下の規則ごとに確かめてある。

もとにした考え：W3C の JLReq（K2）は印刷の要件で、CSS の規則ではないと自分で断っている。そこで、JLReq の数値（横組みの1行は最大40字、35字を超える行は行間を全角1つ近く、本文はベタ組み、閉じ括弧と句読点は行頭に置かない）を、CSS で実現できる形に置き換えた。デジタル庁の決まり（本文の行の高さ150%以上）と WCAG 1.4.12（行の高さ1.5倍などに広げても崩れない）を下限にした。

| ID | 強さ | 規則 | 根拠 | 出典 | 確かめ方 |
|---|---|---|---|---|---|
| **JT-01** | 必ず | `<html lang="ja">`を必ず付ける。英語だけの段落・語句には lang="en" を付ける（固有名詞と技術用語は要らない） | src | W2・C1 | html 要素の lang 属性 |
| **JT-02** | 必ず | 文字の大きさは5段階だけ：注13px・本文16px・リードと小見出し20px・見出し30px・題40〜84px（画面の幅で変わる）。13pxより小さくしない。入力欄とエラー文は本文と同じ16px | src | SW2・SW1・K4・H1 | 計算後の font-size が5つの値以外の要素を探す |
| **JT-03** | 必ず | 行送りは14pxの倍数で決める：本文16/28px（1.75倍）、小見出し20/28px、見出し30/42px、注13/21px、題は文字の1.08倍を14pxの倍数に切り上げ。行送りを1.5倍、段落の間を2倍、字間を0.12倍に広げても崩れない | src | SW2・SW1・K3b・W2 | 行送りが14の倍数（注は7の倍数）か。WCAG 1.4.12 の値を当てて確かめる |
| **JT-04** | 基本 | 本文の1行は35字くらい（max-inline-size: 35em）。JLReq の上限40字の内側 | src | SW2・K2 | 本文の幅を em で測る |
| **JT-05** | 必ず | 本文は palt なしで字間0.01em。見出しは palt と −0.01em（題は −0.02em）。太さは400と700の2つ（リードだけ500、題だけ900） | src | SW2・SW1・K2 | 本文に palt が当たっていないか、太さの種類 |
| **JT-06** | 必ず | 禁則を厳しめにする（line-break: strict）。閉じ括弧・句読点・小さい仮名・長音を行頭に置かない | src | K2 | 狭い幅で行頭を見る |
| **JT-07** | 基本 | 見出し・ボタン・短い文は、文節で折り返す（word-break: auto-phrase、lang="ja" が要る）。見出しは text-wrap: balance も使う | src | C1 | 狭い幅で見出しが単語の途中で切れないか |
| **JT-08** | 必ず | URL と長い英数字は overflow-wrap: anywhere で折り返す（横にはみ出さない） | judge | — | 幅320pxで横スクロールが出ないか |
| **JT-09** | 基本 | 和文と英数字の間は text-autospace: normal に任せる（Safari 18.4 から。ブラウザによって効き方が違うので、効かなくても困らない作りにする） | src | C2・C3 | Safari と Chrome で並べて見る |
| **JT-10** | 必ず | 日本語の強調に斜体を使わない（日本語の書体には斜体がなく、機械的に傾けた形になる）。強調は太字（600〜700） | judge | — | em・i 要素の font-style を確かめる |
| **JT-11** | 基本 | 数字を縦にそろえたい所（表・金額・時刻）は font-variant-numeric: tabular-nums | judge | — | 表の数字の桁がそろうか |
| **JT-12** | 基本 | 読みにくい漢字・固有名詞には `<ruby>` で読みを付けてよい（案内の文脈で） | src | K1・K2 | — |
| **JT-13** | 必ず | 文字の大きさは rem で指定し、200%に拡大しても切れない・重ならないようにする（高さを固定しない）。幅320pxで横スクロールを出さない | src | W2・H1 | ブラウザで200%表示と幅320pxを試す |
| **JT-14** | 必ず | 書体は1つの系統：和文は Noto Sans JP（無ければヒラギノ角ゴ・游ゴシック UI）、欧文の大きな題だけ Inter Tight。違いは大きさ・太さ・位置で出す。Web フォントを読むなら font-display: swap とサブセットにする | src | SW1・SW2 | 使っている font-family の数 |
| **JT-15** | 必ず | 縦の寸法（行送り・margin・padding・gap・部品の高さ）は14pxの倍数にする。注とキャプションのまわりだけ7pxの倍数 | src | SW1・SW2 | 開発者ツールで縦の寸法を測る |
| **JT-16** | 必ず | 文章は左揃え・右なりゆき。中央揃えと両端揃えの文章を作らない（空の状態の案内も左揃え） | src | SW1 | text-align: center／justify を検索する |


## 06｜アクセシビリティ（AX）

HIG の Accessibility（H1）は、良い設計の性質として「直感的」「知覚できる」「合わせられる」の3つを挙げ、文字の拡大（200%、watchOS は140%）、コントラスト（Accessibility Inspector で WCAG AA を確かめる）、色だけに頼らない、押せる大きさ（iOS 44×44pt、最小28×28pt）、ジェスチャの代わりを画面に用意する、時間で消える UI を減らす、「視差効果を減らす」への対応、を求めている。VoiceOver（H2）は、重要な要素にラベル、意味のある画像だけに説明、飾りは読ませない、見出しを中身どおりに、配置が変わったら知らせる、を求めている。これらを、Web で測れる WCAG 2.2 の達成基準（W1・W2）と組み合わせた。WCAG 2.2 で増えた項目（フォーカスを隠さない、ドラッグの代わり、押せる大きさ、ヘルプの位置をそろえる、同じ入力を繰り返させない、ログインで記憶を強制しない）も入れてある。

| ID | 強さ | 規則 | 根拠 | 出典 | 確かめ方 |
|---|---|---|---|---|---|
| **AX-01** | 必ず | 文字のコントラストは4.5:1以上。大きい文字（24px以上、または18.66px以上の太字）は3:1以上。ライトとダークの両方で測る | src | W2・H1 | tokens の組み合わせを計算する（下の表） |
| **AX-02** | 必ず | 部品の輪郭・状態・フォーカスの印は、隣の色と3:1以上。影だけで区切らず、枠線を引く | src | W2・K3b | 入力欄の枠とスイッチの地の色を測る |
| **AX-03** | 必ず | 色だけで意味を伝えない。エラー・必須・状態は、文字とアイコン（形）でも示す | src | W2・H1 | 画面を白黒にして意味が残るか |
| **AX-04** | 必ず | 押せる大きさは最小24×24px（WCAG 2.5.8、AA）。主に指で使う部品は44×44px（HIG の iOS の既定）。縦を14pxの倍数にそろえるため、ボタンの見た目は42pxにし、押せる範囲を上下1pxずつ広げて44pxにする（JT-15 と両立させる）。24pxより小さくするなら、中心に置いた直径24pxの円がほかの部品と重ならない間隔を空ける | src | W1・H1 | 開発者ツールで部品の大きさを測る |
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


## 07｜情報と見た目（IR）：報告書 HTML で上書き

ページの組み立てと見た目は、あずまが承認した報告書の設計（RP1）と、その見た目の正本（RP2）に合わせた。報告書の文字の大きさ（17/22/28px）は使わず、文字組みはスイスデザインの5段階にした（あずまの方針：文字組みと簡潔さはスイスデザインを優先）。余白の値は、報告書の値を14pxの倍数に丸めた。

| ID | 強さ | 規則 | 根拠 | 出典 | 確かめ方 |
|---|---|---|---|---|---|
| **IR-01** | 必ず | 1列で組む。中身の幅は最大744px、外の余白は PC 24px・スマホ 16px（最も近い14の倍数ではなく、報告書の値をそのまま使う）。上から読むだけで全部分かる | src | RP1・RP2 | 横に並んだ箱の山がないか |
| **IR-02** | 必ず | 見出しは番号つき（「1. 〜」）。見出しのすぐ後に一言の前置き、そのあと中身 | src | RP1・RP2 | h2 に番号があるか |
| **IR-03** | 必ず | まとまりは余白と区切り線で示す。カード（箱）は、見本・ダイアログ・コード・状態・確認欄のような意味のあるひとまとまりにだけ使う。件数のカードを並べない | src | RP1・RP2・SW1 | 全部が箱に入っていないか |
| **IR-04** | 基本 | 1項目の形をそろえる：太字の名前 → 薄い色の一言 → 本文1〜3行 → リンク | src | RP2 | 一覧の項目の形が同じか |
| **IR-05** | 必ず | 表は横線だけで組む（縦線と塗りの縞を使わない）。比べる表は「前」の列を控えめにする | src | RP2・RP1 | 表の罫線 |
| **IR-06** | 必ず | 色は6つのパレットのプリセットから選ぶ（既定は Primary Base）。形は白3・黒3・その他2〜4色。役割は：地と文字（白と黒の3段階）、主（リンク・主ボタン・フォーカス）、印（1画面に1か所）、副と第4（区分・グラフ。3色・4色のときだけ）、状態（緑＝完了、黄＝注意、赤＝失敗・削除。案内は主の色）。状態の色は必ず文字と形と組にする | adapt | SW2・SW1・RP1 | 色の使い道を一覧にする |
| **IR-07** | 必ず | 強い影・グラデーション・広い色の塗りを使わない。角の丸みはカード20px・中の箱と入力欄12px・ボタンは丸（999px）の3つだけ | src | RP2・RP1・SW1 | box-shadow と border-radius の値を一覧にする |
| **IR-08** | 基本 | 余白の段階：見出し→前置き 14px、前置き→中身 14〜28px、一覧の1項目は上下 14px＋区切り線、セクションの間 56px | adapt | RP2・SW2 | 縦の余白を測る |


## 08｜言い換え辞書（避ける → 使う）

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


## 09｜トークン（色・文字・大きさ・動き）

正本は `tokens.json`。CSS 変数は `tokens.css`（`--ja-` で始まる名前）、Tailwind v4 は `tailwind-theme.css`。色は4つのモードを持つ：ライト、ダーク、それぞれの「コントラストを上げる」（`prefers-contrast: more`）。

### コントラストの計算結果（AX-01・AX-02・AX-22・AX-25）

WCAG の相対輝度の式で計算した（作成スクリプトの中で毎回計算し直す）。文字は4.5:1、部品の輪郭とアイコンは3:1を基準にした。

既定のパレット（Primary Base）の結果：

| 前景 | 背景 | 種類 | 使う所 | ライト | ダーク | ライト＋濃く | ダーク＋濃く |
|---|---|---|---|---|---|---|---|
| `ink` | `bg` | 文字 4.5 | 本文 | 16.06 | 14.77 | 18.89 | 18.45 |
| `ink` | `surface` | 文字 4.5 | 面の上の本文 | 13.60 | 9.49 | 16.00 | 13.14 |
| `ink-muted` | `bg` | 文字 4.5 | 補足の文字 | 5.59 | 7.49 | 8.85 | 10.19 |
| `ink-muted` | `surface` | 文字 4.5 | 面の上の補足 | 4.74 | 4.81 | 7.49 | 7.26 |
| `primary` | `bg` | 文字 4.5 | リンク・主 | 9.17 | 7.43 | 9.17 | 9.84 |
| `primary` | `surface` | 文字 4.5 | 面の上のリンク | 7.76 | 4.78 | 7.76 | 7.01 |
| `on-primary` | `primary` | 文字 4.5 | 主ボタンの文字 | 9.17 | 9.72 | 9.17 | 11.20 |
| `secondary` | `surface` | 文字 4.5 | 副（文字に使うとき） | 4.71 | 4.67 | 7.30 | 7.05 |
| `tertiary` | `surface` | 文字 4.5 | 第4（文字に使うとき） | 4.65 | 5.68 | 7.01 | 7.23 |
| `on-danger` | `danger` | 文字 4.5 | 削除ボタンの文字 | 6.54 | 9.20 | 9.12 | 12.29 |
| `ink` | `danger-surface` | 文字 4.5 | 失敗の面の文字 | 13.69 | 13.21 | 14.84 | 17.57 |
| `ink` | `warning-surface` | 文字 4.5 | 注意の面の文字 | 14.52 | 11.66 | 16.20 | 15.46 |
| `ink` | `success-surface` | 文字 4.5 | 完了の面の文字 | 14.00 | 11.38 | 15.38 | 16.01 |
| `ink` | `info-surface` | 文字 4.5 | 案内の面の文字 | 13.63 | 9.90 | 16.04 | 12.10 |
| `border-control` | `bg` | 部品 3.0 | 入力欄の枠 | 3.80 | 4.99 | 5.71 | 6.47 |
| `border-control` | `surface` | 部品 3.0 | 面の上の入力欄の枠 | 3.22 | 3.21 | 4.84 | 4.61 |
| `focus` | `surface` | 部品 3.0 | 面の上のフォーカス | 7.76 | 4.78 | 7.76 | 7.01 |
| `accent` | `bg` | 部品 3.0 | 印（地の上） | 3.11 | 5.16 | 4.56 | 5.93 |
| `danger` | `surface` | 部品 3.0 | 失敗のアイコン | 5.54 | 4.52 | 7.72 | 7.69 |
| `warning` | `surface` | 部品 3.0 | 注意のアイコン | 5.02 | 5.76 | 7.18 | 9.23 |
| `success` | `surface` | 部品 3.0 | 完了のアイコン | 4.32 | 4.98 | 6.61 | 8.53 |
| `on-accent` | `accent-fill` | 文字 4.5 | 印の面の文字 | 6.75 | 6.75 | 6.75 | 6.75 |
| `on-secondary` | `secondary-fill` | 文字 4.5 | 副の面の文字 | 8.15 | 8.15 | 8.15 | 8.15 |
| `on-tertiary` | `tertiary-fill` | 文字 4.5 | 第4の面の文字 | 11.55 | 11.55 | 11.55 | 11.55 |

6つのパレットすべて：24 組 × 4 モード × 6 ＝ 576 通りのうち、基準に届かないものは 0 通り。


### 文字（スイスデザインの5段階）

| トークン | 大きさ / 行送り | 使う所 | 根拠 |
|---|---|---|---|
| `--ja-text-note` / `--ja-leading-note` | 13px / 21px | 注・キャプション・補足・札 | JT-02・JT-03 |
| `--ja-text-body` / `--ja-leading-body` | 16px / 28px（字間0.01em） | 本文・入力欄・ボタン・エラー文 | JT-02・JT-03・JT-05 |
| `--ja-text-lead` / `--ja-leading-lead` | 20px / 28px | リード（500）・小見出し h3（700） | JT-02 |
| `--ja-text-heading` / `--ja-leading-heading` | 30px / 42px（palt・−0.01em） | 見出し h2 | JT-02・JT-05 |
| `--ja-text-display` | 40〜84px / 1.08em を14pxの倍数に切り上げ（palt・−0.02em・900） | 題 h1 | JT-02 |
| `--ja-measure-body` | 35em | 本文の1行の長さ | JT-04 |
| `--ja-font-sans` / `--ja-font-display` | Noto Sans JP ／ Inter Tight（欧文の題だけ） | 書体 | JT-14 |

### 大きさと余白（縦は14pxの倍数）

| トークン | 値 | 根拠 |
|---|---|---|
| `--ja-B` / `--ja-b` | 28px / 14px | JT-15（行送りの単位とその半分） |
| `--ja-control` | 42px（ボタンは押せる範囲44px） | JT-15・AX-04 |
| `--ja-control-sm` | 28px（押せる範囲24px以上） | AX-04 |
| `--ja-target-min` / `--ja-target-touch` | 24px / 44px | AX-04（WCAG 2.5.8・HIG） |
| `--ja-gap-bezel` / `--ja-gap-plain` | 14px / 28px | AX-05（HIG の約12px・約24px を14の倍数に） |
| `--ja-section-gap` | 56px | IR-08 |
| `--ja-page-max` / `--ja-page-pad` | 744px / 24px（スマホ16px） | IR-01 |
| `--ja-radius-card` / `--ja-radius-inner` / `--ja-radius-pill` | 20px / 12px / 999px | IR-07 |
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
    {"name": "指で使う既定", "size_px": 44, "source": "HIG iOS 44×44pt（最小 28×28pt）／WCAG 2.5.5 は 44×44 CSS px", "visual_px": 42, "note": "見た目は14×3の42px、押せる範囲を上下1pxずつ広げる"},
    {"name": "下限", "size_px": 24, "source": "WCAG 2.5.8（AA）"},
    {"name": "小さい部品の例外", "size_px": 16, "rule": "中心に直径24pxの円を置き、ほかの部品と重ならない"}
  ],
  "spacing": {"bezel_px": 14, "plain_px": 28, "source": "HIG の約12px・約24px を14pxの倍数に丸めた"}
}
```

## 10｜base.css：日本語の文字組みとアクセシビリティの土台

`base.css` の中身。`tokens.css` のあとに読み込む。

```css
/* ja-a11y base.css v0.2 — 文字組みはスイスデザイン、ページの組み立ては報告書 HTML、下限はアクセシビリティ。
   tokens.css のあとに読み込む。規則 ID は ja-a11y/ai.md を参照。 */

*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }

/* JT-13：ルートの文字の大きさは指定しない（利用者の設定を尊重）。寸法は rem なので拡大しても縦のリズムが保たれる */
html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  color-scheme: light dark;
  scroll-padding-block-start: var(--ja-space-4); /* AX-06：固定ヘッダーの下にフォーカスが隠れないように */
}

body {
  margin: 0;
  background: var(--ja-bg);
  color: var(--ja-ink);
  font-family: var(--ja-font-sans);           /* JT-14 */
  font-size: var(--ja-text-body);              /* JT-02：16px */
  line-height: var(--ja-leading-body);         /* JT-03：28px */
  letter-spacing: var(--ja-tracking-body);     /* JT-05：0.01em、palt なし */
  font-weight: var(--ja-weight-regular);
  text-align: start;                           /* JT-16 */
  line-break: strict;                          /* JT-06 */
  overflow-wrap: anywhere;                     /* JT-08 */
  text-autospace: normal;                      /* JT-09 */
  -webkit-font-smoothing: antialiased;
}

/* IR-01：1列（最大744px、外の余白 24px・スマホ 16px） */
.ja-page { max-inline-size: calc(var(--ja-page-max) + 2 * var(--ja-page-pad)); margin-inline: auto; padding-inline: var(--ja-page-pad); }
@media (max-width: 600px) { .ja-page { padding-inline: 16px; } }

/* JT-04 */
.ja-prose { max-inline-size: var(--ja-measure-body); }

/* JT-15：縦の寸法は14pxの倍数。段落の間は1行（28px） */
h1, h2, h3, h4, h5, h6, p, ul, ol, dl, figure, blockquote, pre, table { margin-block: 0; }
p + p { margin-block-start: var(--ja-B); }

/* JT-02・JT-03・JT-05：5段階だけ */
h1 {
  font-family: var(--ja-font-display);
  font-size: var(--ja-text-display);
  line-height: round(up, 1.08em, var(--ja-b));
  font-weight: var(--ja-weight-display);
  letter-spacing: var(--ja-tracking-display);
}
h2 { font-size: var(--ja-text-heading); line-height: var(--ja-leading-heading); font-weight: var(--ja-weight-bold); letter-spacing: var(--ja-tracking-heading); }
h3 { font-size: var(--ja-text-lead); line-height: var(--ja-leading-lead); font-weight: var(--ja-weight-bold); letter-spacing: var(--ja-tracking-heading); }
h4, h5, h6 { font-size: var(--ja-text-body); line-height: var(--ja-leading-body); font-weight: var(--ja-weight-bold); }
h1, h2, h3, h4, h5, h6 {
  font-feature-settings: "palt";
  word-break: auto-phrase;                     /* JT-07：Chrome 119+、lang="ja" が要る */
  text-wrap: balance;
}
.ja-lead { font-size: var(--ja-text-lead); line-height: var(--ja-leading-lead); font-weight: var(--ja-weight-lead); }
small, figcaption, .ja-note { font-size: var(--ja-text-note); line-height: var(--ja-leading-note); }
button, .ja-label { word-break: auto-phrase; }

/* JT-10：日本語の強調に斜体を使わない */
em, i, cite, var, dfn { font-style: normal; }
em, strong, b { font-weight: var(--ja-weight-bold); }

/* JT-11 */
.ja-num, td.num { font-variant-numeric: tabular-nums; }

/* JT-12 */
ruby rt { font-size: 0.5em; }

/* IR-05：表は横線だけ */
table { border-collapse: collapse; inline-size: 100%; }
th, td { padding-block: var(--ja-space-half); padding-inline: 0 var(--ja-space-1); text-align: start; vertical-align: top; border-block-end: 1px solid var(--ja-border-subtle); }
th { font-weight: var(--ja-weight-bold); border-block-end-color: var(--ja-ink); }

/* AX-06：フォーカスの印（2px の線と 2px のすき間、主の色） */
:focus { outline: none; }
:focus-visible { outline: var(--ja-focus-width) solid var(--ja-focus); outline-offset: var(--ja-focus-offset); }

/* AX-26 */
.ja-skip {
  position: absolute; inset-inline-start: 16px; inset-block-start: -10rem; z-index: 100;
  padding: var(--ja-space-half) var(--ja-space-1); background: var(--ja-bg); color: var(--ja-ink);
  border: 2px solid var(--ja-focus); border-radius: var(--ja-radius-inner);
}
.ja-skip:focus { inset-block-start: 16px; }

.ja-sr-only {
  position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

/* JW-26・AX-03：本文の中のリンクは主の色＋下線 */
a { color: var(--ja-primary); text-underline-offset: .2em; text-decoration-thickness: 1px; }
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

/* AX-22：コントラストを上げる設定。色は tokens.css で差し替え、ここでは線を太くする */
@media (prefers-contrast: more) { :focus-visible { outline-width: 3px; } }

/* Windows のハイコントラスト（forced-colors）：枠を残す */
@media (forced-colors: active) {
  button, input, select, textarea, [role="switch"] { border: 1px solid ButtonText; }
}
```

## 11｜部品の仕様（React ＋ Tailwind ＋ shadcn）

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
- 大きさと色：見た目の高さ md=42px（押せる範囲は44px）、sm=28px（押せる範囲は24px以上）。丸いボタン（999px）。文字 16px／700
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
relative inline-flex items-center justify-center gap-2 h-[42px] min-w-[42px] px-5 rounded-full font-bold text-base leading-7 before:absolute before:-inset-y-px before:inset-x-0 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ja-focus)] aria-disabled:opacity-60 aria-disabled:cursor-not-allowed
```

### TextField｜1行の文字を入れる欄。ラベル・補足・エラーを1つの部品にまとめる

- shadcn：Label ＋ Input（＋ react-hook-form を使うなら Form）。補足とエラーの id を自分でつなぐ
- 文言の規則：JW-10・JW-02・AX-10・JW-15
- 大きさと色：高さ 42px（14の3倍）、枠 1px（地と3:1以上の --ja-border-control）、角丸 12px、文字 16px（iOS で入力時に拡大されない）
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
block w-full h-[42px] px-3.5 rounded-xl border border-[var(--ja-border-control)] bg-[var(--ja-bg)] text-base aria-invalid:border-[var(--ja-danger)] aria-invalid:border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ja-focus)]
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
rounded-xl border-l-4 border-[var(--ja-danger)] bg-[var(--ja-danger-surface)] px-4 py-3.5
```

### ConfirmDialog｜取り消せない操作の前に、何が起きるかを確かめる

- shadcn：AlertDialog（Radix）。ネイティブで作るなら `<dialog>` と showModal()
- 文言の規則：JW-06・JW-03・JW-19
- 大きさと色：幅は最大 28rem、角丸 20px、影は使わず枠線。ボタンは右寄せで「キャンセル」「削除」の順（削除は赤）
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
rounded-[20px] bg-[var(--ja-bg)] p-7 border border-[var(--ja-border-subtle)] max-w-md w-[calc(100%-2rem)] backdrop:bg-black/40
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
fixed inset-x-0 bottom-4 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-full px-5 py-2 bg-[var(--ja-ink)] text-[var(--ja-bg)] motion-safe:animate-[toast-in_200ms_ease-out] motion-reduce:animate-[fade-in_150ms]
```

### Switch｜設定をすぐにオンかオフにする

- shadcn：Switch（Radix、role=switch を出す）
- 文言の規則：JW-09
- 大きさと色：つまみの部品は 51×31px（iOS 相当）、押せる範囲は行全体で 44px 以上。地の色はオン＝--ja-primary、オフ＝--ja-border-control（地と3:1以上）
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
relative inline-flex h-[31px] w-[51px] shrink-0 rounded-full border-2 border-transparent bg-[var(--ja-border-control)] aria-checked:bg-[var(--ja-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ja-focus)]
```

### InlineAlert｜画面の中で、読み手に知っておいてほしいことを伝える

- shadcn：Alert
- 文言の規則：JW-03・JW-10
- 大きさと色：左に4pxの帯＋アイコン。地は種類ごとの -surface、文字は --ja-ink（色の付いた文字にしない）。案内（info）の帯は主の色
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
flex gap-3 rounded-xl border-l-4 px-4 py-3.5 text-[var(--ja-ink)]
```

### EmptyState｜まだ中身がない画面で、次にできることを示す

- shadcn：なし（Card と Button で組む）
- 文言の規則：JW-03・JW-06・JW-25
- 大きさと色：左揃え（JT-16）。絵は 56px まで。説明は2行まで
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
grid justify-items-start gap-3.5 py-14 text-left
```

### TextLink｜別のページや場所へ移る

- shadcn：なし（a 要素）
- 文言の規則：JW-26
- 大きさと色：色 --ja-primary、下線の太さ 1px、位置 0.2em 下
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
text-[var(--ja-primary)] underline underline-offset-[0.2em] decoration-1 hover:decoration-2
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


## 12｜チェックリスト（実装と確認のとき）

必ず守る（must）の規則を、確かめる場面ごとにまとめた。ID から上の表に戻れる。

### 文言を書いたとき
- [ ] 語尾が「です・ます」で、過剰な敬語がない（JW-01）
- [ ] ボタンとメニューが動詞（サ変名詞）で、取り消せない操作に「OK」「はい」がない（JW-06）
- [ ] エラーの文に「どうすればよいか」がある（JW-10）
- [ ] 読み手を「ユーザー」と呼んでいない、製品を「私たち」と呼んでいない（JW-04・JW-05）
- [ ] 同じものを同じ語で書いている（JW-13）。決めた表記（14）に合っている
- [ ] 数字・日付・金額の表記（JW-15〜17）
- [ ] 手で入れた和欧間の空白がない（JW-21）
- [ ] リンクの文字だけで行き先が分かる（JW-26）
- [ ] 見える・聞こえることを前提にした指示がない（IN-03）

### 画面を作ったとき
- [ ] `<html lang="ja">`、ページごとの `<title>`、見出しの階層（JT-01・AX-17）
- [ ] 文字の大きさが5段階だけ、縦の寸法が14pxの倍数、文章が左揃え（JT-02・JT-15・JT-16）
- [ ] 1列・番号つきの見出し・箱は意味のある所だけ・色の役割どおり（IR-01〜IR-07）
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

## 13｜作り方の決まり（ファイルの関係）

- 手で直すファイル：`tokens.json`（色と大きさの正本）、`base.css`、`_src/data.py`（規則・言い換え・操作の言葉・部品の仕様・決める項目・出典の正本）、`_src/ai.src.md`（この資料の地の文）、`_src/components.src.html`（見本の画面）、`_src/page.css`（人間用 HTML の見た目）
- 作られるファイル（直さない）：`ai.md`、`human.html`、`components.html`、`spec.json`、`tokens.css`、`tailwind-theme.css`
- 作り直す：`python3 research/information-design/claude/ja-a11y/_src/build.py`（要 `markdown`）。コントラストの表は毎回計算し直す
- `components.html` は `tokens.css` と `base.css` の中身を取り込んだ1ファイルなので、そのまま開ける
- Next.js に入れるときは、`tokens.css` と `base.css` を `app/globals.css` の先頭で読み込み、`tailwind-theme.css` の中身を同じファイルの `@import "tailwindcss";` のあとに置く

## 14｜あずまが決める項目

既定の値を入れて作ってあるので、決めなくても実装は進められる。v0.1 の D5（本文の大きさ）と D6（本文の palt）は、あずまの方針（文字組みはスイスデザインを優先）で決まったので外した。変えるときは `_src/data.py`（と必要なら `tokens.json`）を直して作り直す。

| ID | 項目 | 既定（クラやんの案） | 理由 | 関係する規則 |
|---|---|---|---|---|
| D1 | カタカナ語の語末の長音 | 付ける（ユーザー、フォルダー） | 公用文と「外来語の表記」に合う。Apple のサポート文書は省く例（ユーザガイド）があるが、製品ページは付ける例もありゆれている | JW-14 |
| D2 | 「障害」と「障がい」 | 「障害」 | 常用漢字で、公用文の書き方に合う。Apple の日本語の製品ページは「障がい」 | IN-08 |
| D3 | 「サインイン」と「ログイン」 | アカウントは「サインイン」 | Apple の英語の使い分け（アカウントは sign in、サーバーは log in）に合わせる。Noe Shiftica の既存の画面に合わせるなら変えてよい | JW-13 |
| D4 | ボタンの語の形 | サ変名詞で止める（保存、削除、送信） | Apple の日本語 UI のボタン（完了、キャンセル、削除）に近く、短い。文に近い「保存する」は使わない | JW-06 |


## 15｜出典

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
| SW1 | [スキル swiss-design（あずまの claude.ai スキル、2026-12-06）](https://claude.ai/customize/skills) | あずまの基準 | 15原則・グリッドと行送りの決め方・抑えた色。原則の出典は Müller-Brockmann・Ruder・Hofmann など（スキルの references/principles.md） |
| SW2 | [design-catalog「ブログ記事エディタ」（スイスデザインで組んだ型、2026-12-06）](https://github.com/azmok/design-catalog/blob/main/templates/blog-article-editor/spec.json) | あずまの基準 | 文字の5段階（13/16/20/30/題）、本文16px・行送り28px、縦は14pxの倍数、本文の行長35em、色のパレット「Primary Base」 |
| RP1 | [ai-brains「Intelligent Report v1」（共通の報告書の設計、あずま承認、2026-12-06）](https://github.com/azmok/ai-brains/blob/main/skills/report-html/intelligent-report.md) | あずまの基準 | 1列（最大744px）、番号つきの見出し、区切り線でまとめる、カードは意味のある所だけ、色の役割 |
| RP2 | [ai-brains「answer-style」（報告の見た目の正本、answer.css）](https://github.com/azmok/ai-brains/blob/main/skills/answer-style/SKILL.md) | あずまの基準 | 見出し→前置き→中身の形、1項目の形、表は線だけ、ボタンは丸、カードの角丸 |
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
