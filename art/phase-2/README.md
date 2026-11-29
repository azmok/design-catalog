# Phase 2 · V1 タイポグラフィ・スタジオ

| 状態 | 実ブラウザのスクリーンショット |
| --- | --- |
| デスクトップ・ライト | [1440 × 1000](studio-1440x1000-light.png) |
| デスクトップ・ダーク | [1440 × 1000](studio-1440x1000-dark.png) |
| モバイル・プレビュー | [390 × 844](studio-390x844-preview.png) |
| モバイル・スライダー操作中 | [390 × 844](studio-390x844-controls.png) |

デスクトップはヒーロー見出しの外側と内側の余白を図示。モバイルでは、操作欄をスクロールしてもプレビューが画面上部に残る。オレンジはマージン、緑はパディング。

## 検証

- `npm run check` と `npm run build`。構文検査と静的ビルドに成功。
- `REVIEW_CHROMIUM=/usr/bin/chromium REVIEW_CAPTURE=0 npm run review`。Phase 1 の496件・60表示状態に合格。Phase 1の画像は再生成せず保存。
- `REVIEW_CHROMIUM=/usr/bin/chromium REVIEW_FONT_TRANSPORT=system npm run review:design-system`。システムテーマ、ページ間とフレーム間の同期、再読み込み、キーボード、動きの抑制、主要テキスト色のコントラスト、320/390/768pxの表示、スライダーの適用範囲、実測オーバーレイ、CSSの保存と別ページでの再適用を確認。DM SansとNoto Serif JPの適用、および読み込み失敗時の復帰を確認。
- この環境のChromiumはGoogle Fontsへの直接接続で証明書エラーを返したため、フォント検証ではシステムの証明書ストアで接続した実ファイルをChromiumに渡した。通常のブラウザでは外部フォントへの接続が可能なときに読み込む。Safari・Firefoxと実機タッチは今回の検証範囲外。
