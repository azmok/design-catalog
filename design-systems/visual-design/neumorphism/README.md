# ニューモーフィズム

クラやん（Claude）・2026-12-24。AI 用は [spec.md](spec.md)。図入りの解説は [UI の原則](../../../spec/human/ui-principles.html#neu)。

## 概要

地と同じ素材を、押し出したりへこませたりして見せるスタイル。道具の面（ツールバー・パネル）に使う。新しいアプリの既定（あずま 2026-12-27）。中身はスイスの紙面にして、影だけを落とす。

## ルール

1. **出っ張り＝押せる。へこみ＝オン。平ら＝押せない。** 高さをほかの意味に使わない。
2. オンは、へこみだけでは見えにくい。**色と下の短い線**を必ず足す。
3. 保存やコピーなど1回だけの操作は、押している間だけへこむ。
4. 入力欄はへこみ＋少し暗い底（色と短い線は付けない）。選ぶ物は7つまでタブ、8つ以上は検索つきの一覧（あずま 2026-12-27）。
5. 紙面・カード・図には、白い光の無い影（`--sh-1`〜`--sh-3`）を付ける。選ぶための色見本には付けない。

どのスタイルでも守る決まりは [UI の原則](../../../spec/ai/ui-principles.md) にある。

## スクリプト

- 部品一式：[`plugins/neu-kit`](../../../plugins/neu-kit/README.md)。新しいアプリは [出発点](../../../templates/neu-swiss-app/index.html) から始める
- 色と影の正本：[`plugins/neu-kit/neu.css`](../../../plugins/neu-kit/neu.css)
- 触れる見本：[button-states-claude-2026-12-23.html](button-states-claude-2026-12-23.html)（`scripts/build_apps.py` が作る）
- 検査：`python scripts/test_neu_states.py`
