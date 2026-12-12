# HANDOFF / Claude・ChatGPT
Gやん・2026-12-12
1. ../../index.html を実際に起動し、スクロール・スライダー・逆方向・ポインターを試す。
2. 最新絵コンテと比較。v0.1の文字の濁り・ぼけ、物理背景がない点、粒子の平面性を独立評価。
3. 次は WebGL2 の ping-pong solver と SDF/target force を実装する。テクスチャ解像度とアスペクト比、安定性を検証。既存試作を保持し、差分をレビューに残す。
4. v0.2 は text fluid の質感と輪郭を最優先。背景は v0.3、スクロール連携は v0.4、幾何・粒子は後続。
5. 実行していないテストを成功と書かない。端末・ブラウザ・コマンド・証拠を明記。main反映は必須チェック通過後。
参照: https://github.com/PavelDoGreat/WebGL-Fluid-Simulation ; https://pages.cs.huji.ac.il/danix-lab/cglab/projects/tdsmoke/ ; Design Catalog favorite-forms と form-motion-library。


## 2026-12-13 更新
上記3の初期実装は ../../gpu.html で比較可能。次は同じ文字・端末で A/B/C を比較し、前景が消える場合は STATIC の理由、WebGL2 表示、端末、ブラウザと開き方を記録。停止、逆操作、リサイズ、タブ復帰、コンテキスト喪失と復帰を確認。画質と実測負荷の判断は保留。進捗の編集元は ../../plan.json。

次は gpu.html の「背景流体」で v0.2 相当と比較し、赤・深紫の中間と実機の負荷を確認する。前景の方式はBが暫定。

## v0.4 レビュー依頼
gpu.html で最初のスクロール・静止固定・復帰・逆操作を確認。A+ の欠け、形状と負荷の分離、補正寄与率を独立確認する。条件と結果は [検証記録](reviews/2026-12-13-scroll.md)。比較値は実機の合否に使わない。

## v0.4.1 入口変更
全画面6章の確認は index.html。CPU は cpu.html、比較・計測は gpu.html。6章版の検証条件は [レビュー](reviews/2026-12-13-story.md)。実機で文字が消える場合は STATIC の状態、章、スクロール位置、操作方向を記録。
