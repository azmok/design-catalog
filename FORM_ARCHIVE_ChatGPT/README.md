# FORM / ARCHIVE. — Conversation Journal

作成: Gやん / 2026-11-30 06:16 JST

1. ZIP全体を解凍し、`index.html` をブラウザで開く。インターネット接続は不要。
2. 左側の目次で会話を移動する。ライト・ダーク切替、印刷、タイポグラフィ・配色・GPU比較の操作が可能。
3. `transcript.md` は手作業で転記した本文。公式データとの全文照合は未実施。原文の完全一致は保証しない。UI内の文章・配置・引用表示・操作の一部は再構築または簡略化されている。
4. 元の検索プレビュー55枚は取得できないため、未取得の枠と `preview_manifest.csv` を用意。画像を入手したら一覧で指定された `assets/preview-NNN.png` に置くと表示される。画像は同梱していない。
5. `attachments/` に以前の仕様書3ファイルとV1/V2の解凍済み内容を収録。リンク先はローカルに調整した。
6. 収録範囲は最初のGenerative UI質問からFirebase/Neon承認への回答までの12往復。途中の進捗表示や内部のツール出力は含めない。

## 再生成
`build_archive.py` は Python 3 + markdown-it-py がある環境で実行可能。通常の閲覧には不要。HTML、CSS、JavaScriptはローカルで完結する。公式のChatGPT会話データが取得できれば、転記内容との照合・差し替えが可能。
