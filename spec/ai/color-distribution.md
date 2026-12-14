# Color Kit の面積と検証

Gやん（Codex CLI） 2026-12-13　[比較画像と結果](../human/color-distribution.html)

## 生成式の監査

- 正本は `plugins/color-kit/_src/build.py`。画像を長辺200に縮小し、OKLabで8群に分類。距離0.05未満を統合し、地、墨、強い色の家族を決める。色地なら紙は0。家族の先頭2群が主副、残りが other。長辺400の太さ判定は主色の用途の参考値。面積計算とは別。
- usage のある108件を対象に各参考の w で重み付けし、全体の平均・標準偏差と強い色の数別の平均を保存。強い色1色の38件は紙35.24、墨6.25、主41.83、副0、他16.68%。2色の18件は27.80、12.88、28.25、12.53、18.55%。件数は重みを掛ける前の値。
- `engine.js` の generate は色を作り、score で紙・墨・強い色の明度彩度、色相差、読める対比を幾何平均。採用後の area は独立乱数 seed×7+3 で、各役割に群平均＋正規乱数×全体標準偏差×0.35、負値は0。other 平均を紙へ加え、墨0.04、主0.05を下限にし、1色なら副＝主/8。最後に合計で割る。下限は正規化前。固定色と崩し幅は色の生成・順位に作用し、面積の直接の変数ではない。
- 0.35、下限、残りを紙へ回す処理、1/8 は実装上の仮定。写真を紙と同一視する統計的根拠はなく、1色の観測副色は0。色のない領域の用途と補助色の適正量を推定できる教師データが足りず、互換性のため生成式を維持。参考そのものを選ぶ場合は従来どおり4色の部分だけを正規化。
- areaPercent は表示用の最大剰余法。旧 mapping と coverage は百分率の互換API。新しい描画経路では使わない。articleColors は丸め前の大小で帯を選択。textColors は原色を変えず、文字を4.5以上に調整。toFormKit は従来の色トークンだけを返す。

## API と判定

`core/distribution.js` はブラウザの ColorDistribution と CommonJS。plan(p) は4色、正規化した target、広い色 lead、swap、constraints、未測定の actual=null を返す。負数・非有限・合計0は目標なし。measure(rgba,colors,CSCore,derived) は全画素分母の actual、4色内の internal、派生色に近い未分類分と透明分を返す。同一HEXは測定不能。α250未満、等距離、OKLab距離0.055以上は other。既知の淡色も近い原色の判定を優先する。画像や合成色が原色と近ければ区別できない。完全な役割マスクはない。記事の design は帯の矩形比。全型の役割別設計面積は未実装。

metrics は4色の差、絶対値平均、最大、その他の目標0を含む絶対値合計の半分（TV）、同じ5分類の二乗和を返す。optimize は幅108の画像で二乗和を比較し、勝者だけ幅300で再計測。探索倍率1、0.7、1.35、ポスターは原画像を除き反転も試す。型の上下限を適用。直接求まる2種は1案。生成のたびに前の描画世代を無効化。タブ外の描画や画像キャッシュなし。

validate は未測定、参考値なし、紙と墨7未満、other が5%超を合格にしない。幾何は紙墨主3pt、副2pt、ポスター・素材・記事・UIは各5pt。最大8pt以内は近似。Matched は面積の評価。通常文字4.5、大きい文字3、必要なUI境界3は別途確認する。ポスターの画像上の字、参考作品の低対比、フィルターとアンチエイリアスは自動保証外。

## Swiss の調整箇所

- 10組の個別範囲は swiss/sets/sets.json の area。縦横で文字の領域を残す。線画や文字に余分な面を重ねない。
- PosterKit.render の amount は0〜0.65。swiss-grid は下端の面、swiss-arcs は間隔、swiss-photo は写真横の幅、tiles は塗り境界、glass と reeded は光の半径、collage は札の高さ、duotone は肖像幅、hero-photo は画像高、plain-photo は原画像の倍率0.66〜1。最後は既存の Editorial Studio の見本写真を埋め込み、original を明示した場合だけ変色なし。写真の内容は制御外。
- FormKit.render の area は配置順に並べた正規化済み4色比。未指定なら従来経路。各範囲は form-kit.js の options。arc-module は空きと間隔、color-field は100マスの累積境界、blob と overlap は面積の平方根で半径、hatch と marks は線幅、module-grid は幅から高さを逆算、dot-matrix は162個の円の合計と色別個数、tile-outline は枠の密度。glass-tiles と pixel-figure は光の広がり、reeded は縞、extruded は密度と奥行、duotone と shape-mask は画像やマスクの寸法、type-interleave と giant-type と edge-text は字の寸法・太さ。文字の意図的な裁ち落としは維持。
- 記事は本文高B、帯の比rを最大0.48として B×r/(1−r)。不足分を一度だけ補正。本文と題の内容を監視。UIは通知とカードの塗り、カード幅・高さを変更。どちらもCSS計算値を複製し foreignObject を画像化して推定する。フォント、疑似要素や入力欄が変わる可能性がある。画像取得制限時は Unmeasured。独立試験は locator.screenshot の画素をNumPyで変換。アプリと同じ閾値で比較し、撮影条件とエラーをJSONに残す。
