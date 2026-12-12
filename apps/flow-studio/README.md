# Flow Studio / v0.2 lab

[文字流体の実験版](gpu.html) は単体で開ける。初期値 B。A（流れだけ）、B（密度も補正）、C（収束90%以降に輪郭補助）を押すと同じ初期状態から再生。スライダーで手動に切り替え、「再生し直す」で自動に戻る。入力・リサイズは再初期化。停止中のスライダーは1ステップずつ反映。WebGL2・浮動小数点描画が使えないときや省モーション時は STATIC と理由を表示する。

進捗は [plan.json](plan.json) を更新し、リポジトリ直下で python scripts/build_apps.py を実行。詳細は [再利用の手順](../../templates/development-plan/README.md)。

## v0.1（比較用）

Gやん・2026-12-12. Generative Motion Design Lab.
ブラウザで index.html を開く（ビルド・外部依存なし）。スクロール、下部スライダー、ポインター、停止・リセットで検証する。
Noe Shiftica の本番は変更しない。汎用エンジンは将来 plugins/fluid-kit へ分離する。
- [開発仕様](projects/noe-shiftica/SPEC.md)
- [決定事項](projects/noe-shiftica/DECISIONS.md)
- [引き継ぎ](projects/noe-shiftica/HANDOFF.md)
- [会話・絵コンテ記録](projects/noe-shiftica/conversations/index.html)
- [レビュー](projects/noe-shiftica/reviews/2026-12-12-gpt.md)
初版は CPU 112×72 の速度場・圧力投影・色素移流と文字マスクへの密度補正。WebGL 版でも完成画質でもない。背景は独立した波形ワイプ、図形・粒子・リングは概念描画。

- [開発進捗・AI共同作業](plan.html)
