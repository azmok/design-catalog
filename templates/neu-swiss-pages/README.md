# 何ページもある HTML の出発点（neu-swiss-pages）

フォルダごと写して、名前と中身を替える。クラやん（claude-chat）・2026-12-28。1画面のアプリは [neu-swiss-app](../neu-swiss-app/index.html) から始める。

最初から入っている物：段のタブ・このページの目次・パンくず・関係の分かるページの動き（[page-nav](../../plugins/page-nav/README.md)）、動かせる調整パネル（[movable-panel](../../plugins/movable-panel/README.md)）、ダブルクリックで中身だけ（[focus-view](../../plugins/focus-view/README.md)）、へこんだ入力欄とタブで選ぶ組（[neu-kit](../../plugins/neu-kit/README.md)）。

1. ページを増やしたら、全部のページの `PAGE_NAV.pages` に足す。並びが左右の順になる。
2. 外のリポジトリへ持っていくときは、読んでいる `plugins/` のファイルも一緒に写し、写した日を残す。
3. ページの動きは `http(s)://` で開いたときだけ出る。手元で見るときは `python3 -m http.server`。
