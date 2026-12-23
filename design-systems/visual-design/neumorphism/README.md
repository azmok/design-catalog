# ニューモーフィズム

クラやん（Claude）・2026-12-24。AI 用は [spec.md](spec.md)。図入りの解説は [UI の原則](../../../spec/human/ui-principles.html#neu)。

## 概要

地と同じ素材を、押し出したりへこませたりして見せるスタイル。道具の面（ツールバー・パネル）に使う。記事の本文には使わない。

## ルール

1. **出っ張り＝押せる。へこみ＝オン。平ら＝押せない。** 高さをほかの意味に使わない。
2. オンは、へこみだけでは見えにくい。**色と下の短い線**を必ず足す。
3. 保存やコピーなど1回だけの操作は、押している間だけへこむ。
4. 入力欄は下線、選択欄は出っ張り＋矢印。
5. 色見本や写真には影を付けない。

どのスタイルでも守る決まりは [UI の原則](../../../spec/ai/ui-principles.md) にある。

## スクリプト

- 色と影の正本：[`apps/editorial-studio/src/neu.css`](../../../apps/editorial-studio/src/neu.css)
- 触れる見本：[button-states-claude-2026-12-23.html](button-states-claude-2026-12-23.html)（`scripts/build_apps.py` が作る）
- 検査：`python scripts/test_neu_states.py`
