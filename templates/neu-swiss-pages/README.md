# 何ページもある HTML の出発点（neu-swiss-pages）

フォルダごと写して、名前と中身を替える。クラやん（claude-chat）・2026-12-28。1画面のアプリは [neu-swiss-app](../neu-swiss-app/index.html) から始める。

最初から入っている物：段のタブ・このページの目次・パンくず・関係の分かるページの動き（[page-nav](../../plugins/page-nav/README.md)）、動かせる調整パネル1つ（中はタブ：見た目・罫線・部品・保存。罫線は初めはオフ。状態は端末に残り、JSON で書き出す・読み込む。[editorial-controls](../../plugins/editorial-controls/README.md)・[state-json](../../plugins/state-json/README.md)。[movable-panel](../../plugins/movable-panel/README.md)）、ダブルクリックで中身だけ（[focus-view](../../plugins/focus-view/README.md)）、へこんだ入力欄とタブで選ぶ組（[neu-kit](../../plugins/neu-kit/README.md)）。

1. ページを増やしたら、全部のページの `PAGE_NAV.pages` に足す。並びが左右の順になる。
2. 外のリポジトリへ持っていくときは、読んでいる `plugins/` のファイルも一緒に写し、写した日を残す。
3. ページの動きは最初から付いている（外さない）。端末の「動きを減らす」設定に関係なく、最初から動く（あずま 2026-12-28。あずま用のアプリと HTML）。お客さん向けのサイトには `<html data-motion="device">` を付け、端末の設定を守る。
