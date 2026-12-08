# Table コンポーネント

## 概要

Table は、データの意味と文字量を読み取り、端末幅に応じてカラム幅を自動調整するレスポンシブな表コンポーネント。

スマートフォンでもカード形式に変換せず、表の行と列を保つ。横スクロールを許可し、短い値は詰め、文章列には必要な幅を与える。タブレット・PCでは内容に応じた基準幅を計算し、余った幅を文章列へ優先配分する。

設計原則：
- 表の意味構造（table / thead / tbody / th / td）を維持する
- レイアウトのためにデータや列順を変更しない
- 文字数だけでなく、実際の文字幅を測る
- 短い列を不必要に広げず、長文の外れ値で全体を壊さない
- 自動判定を既定とし、列単位の設定で上書きできる

## ルール

### 1. 端末区分

| 区分 | viewport | 方針 |
| --- | ---: | --- |
| Mobile | 640px 未満 | コンパクト。横スクロール可。余白の再分配なし |
| Tablet | 640–1023px | 内容幅を確保し、余剰幅を再分配 |
| Desktop | 1024px 以上 | ゆったりした基準幅。余剰幅を文章列へ優先配分 |

### 2. Mobile のカラム幅

セルの文字数は Unicode の書記素単位で数える。絵文字や結合文字を可能な範囲で1文字として扱う。実幅の測定は Canvas の font metrics を使う。

| 条件（本文セル） | 幅・表示 |
| --- | --- |
| 全セルが5文字以内 | 最長セルの実測幅＋セル余白。折り返さない |
| 5文字以下のセルと長いセルが混在 | 5文字相当幅＋セル余白。長いセルは折り返す |
| 全セルが6文字以上 | 内容幅を基準にし、既定で最大280pxまで。長文は折り返し可能 |

ヘッダーは本文セルの文字数判定に含めない。ヘッダーは折り返し可能とし、短いデータ列の幅を不必要に押し広げない。colspan を持つセルは列幅計算から除外する。

混在列は短い値のコンパクトさを優先して5文字相当幅にする。文章・長い値は折り返す。名前など折り返したくない列は wrap: false または mobileWidth で明示する。

### 3. Tablet / Desktop の幅

- 列タイプごとの min/max 幅を初期値として使う（id / number / date / status / text / longText）。
- 見出し幅、平均文字幅、90パーセンタイルの文字幅を組み合わせて理想幅を算出する。
- 最大値1件だけで列幅を決めない。長い外れ値は折り返して扱う。
- 画面に余裕がある場合、maxWidth に達するまで余剰幅を分配する。
- 分配ウェイトは longText を大きくし、id / number / date / status は小さくする。
- 表全体が画面に収まらない場合は縮小しすぎず、親要素の横スクロールに任せる。

### 4. HTML / CSS の前提

- 表は overflow-x: auto を持つラッパー要素に入れる。
- 列見出しには th を使い、表の構造を正しく記述する。
- JS が無効でも表の内容は読める。JS は幅調整の拡張機能。
- colspan を持つセルは列幅計算から除外する。複雑な rowspan / colspan 混在表は列定義で補助する。
- 横スクロール位置やキーボード操作を妨げない。

### 5. カスタマイズ

    const columns = [
      { key: "id", type: "id" },
      { key: "date", type: "date" },
      { key: "status", type: "status" },
      { key: "name", type: "text", wrap: false },
      { key: "description", type: "longText", wrap: true }
    ];

    TableLayout.auto(document, {
      selector: ".table-scroll table",
      columns
    });

列オプション：
- type: id / number / date / status / text / longText
- minWidth, maxWidth: px 指定の幅制約
- width: 固定幅（px）
- mobileWidth: Mobile での固定幅
- wrap: セルの折り返し可否
- weight: 余剰幅の配分比
- shortChars: 短い列の文字数境界

全体オプション：
- mobileBreakpoint / tabletBreakpoint
- mobileShortChars / mobileMixedChars
- mobileMaxWidth / tabletMaxWidth / desktopMaxWidth
- cellPadding / extraWidth

## スクリプト

実装の正本は templates/table-fit/table-fit.js。ブラウザで読み込むと window.TableLayout が利用できる。

- TableLayout.calculate(table, options): 幅計算結果を返す
- TableLayout.apply(table, layout): 計算結果を table に適用
- TableLayout.fit(table, options): 1つの table を計算・適用
- TableLayout.auto(scope, options): 初期化・画面幅変更・表の内容変更を監視。戻り値の destroy() で監視解除

既存の TableFit.fit() / TableFit.auto() も互換エイリアスとして利用できる。

## 使用例

    <div class="table-scroll" style="overflow-x:auto">
      <table>
        <thead>
          <tr><th>ID</th><th>日付</th><th>状態</th><th>名前</th><th>説明</th></tr>
        </thead>
        <tbody><!-- rows --></tbody>
      </table>
    </div>
    <script src="./table-fit.js"></script>
    <script>
      TableLayout.auto(document, {
        selector: ".table-scroll table",
        columns: [
          { type: "id" },
          { type: "date" },
          { type: "status" },
          { type: "text", wrap: false },
          { type: "longText", wrap: true }
        ]
      });
    </script>

## 制約・注意

- Canvas が測る文字幅はフォント読み込み前後で変わる場合がある。Web フォントを使う場合はフォント読込後に refit() を呼ぶ。
- 初期化時点で存在する表を対象にする。あとから表そのものを追加した場合は、再度 auto() を呼ぶ。
- 大規模な仮想スクロール表や複雑な結合セル表は対象外。必要なら専用実装を使う。
