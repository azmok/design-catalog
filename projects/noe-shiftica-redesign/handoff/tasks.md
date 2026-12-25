# 引き継ぎタスク — 2026-12-12

## 済
- [x] 公開LP・ブログ一覧および既存 HeroSection / PastelTopology / package.json の調査（前回会話）。
- [x] Editorial Studio / Article Editor / Color Studio の仕様確認。
- [x] Raindrop の通常コレクション取得（54件確認、セマンティック検索はPro限定）。
- [x] 4案の比較、Modular Wave の採用決定。
- [x] モーション試作の作成（Canvas版操作・390px幅・JS構文は前回確認、WebGL実描画/Safariは未確認）。
- [x] 会話の ZIP を `handoff/conversations/2026-12-12-swiss-design-in-motion.zip` に登録（あずまが上げた一番上の noe-redesign-chat.zip を移した。IMG_0362.jpeg / IMG_0364.png / IMG_0366.png を含むのを確認。クラやん 2026-12-12）。
- [x] 配色5案を提案し、あずまが 03 Théâtre Duo の方向を選んだ（クラやん 2026-12-12）。
- [x] バリエーションからサイトの配色 01 Riso Federal を決定。01・02・04・05・06 を Form Kit の配色と Color Studio のプリセット JSON に保存（クラやん 2026-12-12）。
- [x] 閲覧用 HTML の画像欠落を解消（ZIP の画像3枚を `conversations/2026-12-12/assets/` に置き、暫定の注記を正式アーカイブへのリンクに変えた。デモは ZIP の中身と同じ（末尾の改行1つだけ違う）。クラやん 2026-12-12）。

- [x] Journal の造形 09 A〜G を HTML で1ページずつ再現し、配色・文字・動きを切り替えられるようにした（[Website Studio](../../../apps/website-studio/index.html)・[Motif Kit](../../../plugins/motif-kit/README.md)、クラやん 2026-12-26）。

## 次の作業
- [ ] Website Studio を iPhone・iPad で触り、残す造形を選ぶ（担当：あずま）。
- [ ] 選んだ造形で記事ページを足し、一覧→記事のつながりを作る（担当：クラやん。造形が決まってから）。
- [ ] Layout Kit を作るか決める（担当：あずま。今は未作成で、値はアプリに直書き）。
- [ ] Color Studio に Noe の配色プリセット5つを読み込む：Color Studio の「JSON読込」で `specs/palettes/noe-duo.sgcs-presets.json` を選ぶ（担当：あずま。プリセットは端末ごとの保存なので、使う端末ごとに1回）。
- [ ] Modular Wave の実WebGL・iPhone/iPad Safari検証、負荷・タッチ操作・静的フォールバック確認。
- [ ] Plastic Human の個々のシーンの実ブラウザ分析（本体直接アクセスは前回失敗）。
- [ ] LP 全体と Journal の独立HTML試作。Editorial Studio の現行設定をエクスポートして反映。Journal（ブログ一覧）は実データで作り、検索・カテゴリ・タグ・レスポンシブを残す（PR #44 から）。
- [ ] スクロール演出を少数のセクションに絞って比較・レビュー。
- [ ] あずま承認後に本番 Next.js へ移植する。先に Next.js・Payload CMS への移植範囲・技術選択・受入条件を決め、本番は別作業として実装する（PR #44 から）。

## 更新規約
決定は decisions.md、未完了作業はこのファイル、会話資料は conversations、試作は prototypes、確定前の仕様は specs に保存。研究・提案・承認済み・実装済みを混同しない。
