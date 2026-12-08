# table-fit / TableLayout

レスポンシブ Table のカラム幅を自動計算する、依存ライブラリなしのブラウザ用 JavaScript。

- 設計ルール：design-systems/information-design/components/table/README.md
- AI 用仕様：design-systems/information-design/components/table/spec.md
- 実装の正本：このディレクトリの table-fit.js

## 使い方

    <div class="table-scroll" style="overflow-x:auto">
      <table>
        <thead><tr><th>ID</th><th>名前</th><th>説明</th></tr></thead>
        <tbody><!-- rows --></tbody>
      </table>
    </div>
    <script src="./table-fit.js"></script>
    <script>
      TableLayout.auto(document, {
        selector: ".table-scroll table",
        columns: [
          { type: "id" },
          { type: "text", wrap: false },
          { type: "longText", wrap: true }
        ]
      });
    </script>

## 方針

- Mobile：短い列は詰め、短文と長文の混在列は5文字幅で長文を折り返す。横スクロール可。
- Tablet / Desktop：列の性質・実測幅・平均・90パーセンタイルを考慮し、余剰幅を長文列へ優先配分。
- 表の意味構造は維持し、JS はレイアウトだけを補助する。

既存コードとの互換性のため TableFit.auto() / TableFit.fit() も利用できる。
