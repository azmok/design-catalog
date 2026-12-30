# Flow Studio / v0.4

> **2026-12-30（クラやん claude-chat）**：「俺のデフォルト」を当てた。道具の面は Design Library の柔らかいニューモーフィズム（`data-neu="soft"`）、設定は調整パネル1つに集め、タブで分ける（動き・罫線・部品・保存。作品の画面そのものは変えていない）。罫線は初めはオフ。状態は端末に残り、「保存」タブからまるごと JSON で書き出す・読み込む。決まりは [あずまの既定](../../spec/ai/azuma-defaults.json)。

[6章版](index.html) を単体で開いてスクロールすると、B・Density の文字と流体背景が同時に変わる。下のスライダーでも移動できる。PAUSE で表示を止め、PLAY で現在位置に合流。RESET で先頭に戻る。「静止画」は動きを固定し、章ごとの文字と色だけを切り替える。省モーション時は最初のスクロールまで静止。WebGL2が使えない端末は静止表示を維持する。

共通描画部の編集元は gpu.html。リポジトリ直下で `node apps/flow-studio/sync-story.mjs` を実行して index.html に反映する。同期確認は同じコマンドに `--check` を付ける。テストは `node --test apps/flow-studio/test-*.mjs`。

## GPU実験版

[GPU実験版](gpu.html) は B・Density で開始。下へスクロールすると文字が集まり、背景が白→黒→朱赤→深紫→白と進む。上へ戻すと目標が戻る。先頭で初期化。省モーション中は最初のスクロールまで静止し、上部で「静止画に固定」も選べる。WebGL2 が使えない場合は STATIC の理由を表示する。

「調整・計測」から文字や方式を変更。A は終盤の補正、B は連続補正、C は輪郭も補助。A+ は色素を字形へ集める比較実験。方式ボタンと「再生し直す」で時間再生、スライダーで手動操作、「↓ スクロール連動」で先頭に戻る。背景の自動再生は2秒後から3秒ずつ進む。

「比較計測」で形状と負荷を別々に実行。同じ文字・端末・解像度・背景設定で比較する。240ステップ後の重なりと、処理中の補正割合は別の指標。詳細は [検証記録](projects/noe-shiftica/reviews/2026-12-13-scroll.md)。

CPU 版は従来通り省モーション中に「▶ 液体を再生」で開始する。INK はアルファ64超のセルの割合。

進捗は [plan.json](plan.json) を更新し、リポジトリ直下で python scripts/build_apps.py を実行。詳細は [再利用の手順](../../templates/development-plan/README.md)。

## v0.1（比較用）

Gやん・2026-12-12. Generative Motion Design Lab.
ブラウザで cpu.html を開く（ビルド・外部依存なし）。スクロール、下部スライダー、ポインター、停止・リセットで検証する。
Noe Shiftica の本番は変更しない。汎用エンジンは将来 plugins/fluid-kit へ分離する。
- [開発仕様](projects/noe-shiftica/SPEC.md)
- [決定事項](projects/noe-shiftica/DECISIONS.md)
- [引き継ぎ](projects/noe-shiftica/HANDOFF.md)
- [会話・絵コンテ記録](projects/noe-shiftica/conversations/index.html)
- [レビュー](projects/noe-shiftica/reviews/2026-12-12-gpt.md)
初版は CPU 112×72 の速度場・圧力投影・色素移流と文字マスクへの密度補正。WebGL 版でも完成画質でもない。背景は独立した波形ワイプ、図形・粒子・リングは概念描画。

- [開発進捗・AI共同作業](plan.html)
