# FORM / ARCHIVE. — Conversation Journal / reference update

作成: Gやん / 2026-11-30 JST

## 閲覧

ZIPを解凍し、`index.html` をTextastic、Safari、Chromeなどで開く。既存の文章・図解・インタラクティブUIは変更していない。画像枠だけに再検索した参照元リンクとオンライン画像のフォールバックを追加した。

- 全55箇所に参照元を設定。49箇所には画像検索で確認した直接画像URL（重複テーマでの再利用を含む）、残り6箇所には参照サイトを設定。
- **元画像と同一ではない。今回の環境は外部画像のダウンロードに失敗したため、実画像ファイルは同梱していない。** オンライン表示も接続・配信元の制限に依存する。
- `preview_manifest.csv` / `preview_sources.json` に画像URL、出典、保存位置、再利用元と取得状態を記録。画像は私的なデザイン研究の参考用。公開・再配布前に権利を確認すること。
- `transcript.md` は以前の手作業による転記。公式原本との一字一句の照合は未実施。元の会話と図解の正確な再現は保証しない。
- `attachments/` には既存の仕様書を保持。`build_archive.py` は旧版生成スクリプトなので、通常は再実行しない（画像参照更新が失われる）。

## 画像をローカル保存（Windows / PowerShell 7、uv利用）

展開先のフォルダで次を実行する。取得した画像は既存の `assets/preview-NNN.png` に保存され、HTMLを再度開くとローカル画像が優先される。既存の有効な画像は上書きしない。

```powershell
uv run --with pillow python fetch_previews.py
```

直接画像がない・ダウンロードできない枠も、参照サイトのスクリーンショットで埋めることを試す場合：

```powershell
uv run --with playwright python -m playwright install chromium
uv run --with pillow --with playwright python fetch_previews.py --capture-pages
```

キャプチャは元画像ではなくWebページの代替スクリーンショット。認証、サイト側の制限、リンク切れなどで失敗する場合がある。取得件数を表示し、未取得が残れば終了コード1で終了する。取得した画像を目視確認し、必要なら個別に差し替える。スクリプトを実行せずに閲覧する場合はオンライン画像表示または参照リンクを利用できる。

## 検証
`verification/RESULTS.md` に実施した検証と未確認事項を記録。スクリーンショットはテスト専用画像であり、外部の参照画像の代わりではない。
