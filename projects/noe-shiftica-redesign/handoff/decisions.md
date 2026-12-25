# 決定事項 — 2026-12-12

## あずまの決定
- LP とブログ一覧をリデザイン。旧パレットは破棄し、Editorial Studio の現在好んでいる配色・文字組み・余白を継承。
- Hero は A案 Modular Wave（Three.js）を採用。
- パララックスと Plastic Human のようなスクロールで大きく変化する演出を一部のセクションに導入。全セクションに強い演出を入れない。
- 共同作業拠点は design-catalog の projects/noe-shiftica-redesign。会話は ZIP で保存する方針。
- 本番コードへの反映はこの段階では行わない。
- 配色は 03 Théâtre Duo の方向（黒を使わない2色刷り）で進める（2026-12-12 18:58「めちゃいい感じ」）。そのバリエーション6案を `specs/palettes/duo.html` で比較中。旧パレット（#37308E / #F7D700 の案を含む）は使わない（同 18:26）。
- サイトの配色は Théâtre Duo のバリエーション 01 Riso Federal（紙 #F4F1EA・墨 #2F4472・主色 #F15060・副色 #3D5588）（2026-12-12 23:05）。02 Teal Fluoro・04 Emerald Coral・05 Bordeaux Cornflower・06 Mono Bleu もプリセットとして保存する（同 23:06）。
- **2026-12-20 置き換え**：/blog・/dev（一覧と記事）の配色は、あずまの Color Studio のプリセット **indigo-yellow-duo**（Primary #37308E・Secondary #F7D700・Neutral Pure・Avant-garde 79%）。Riso Federal と「旧パレット（紫×黄）は使わない」は、ここで置き換え。プリセットは [`specs/palettes/indigo-yellow-duo.sgcs-presets.json`](../specs/palettes/indigo-yellow-duo.sgcs-presets.json)。LP など他のページは順に変える（あずま 2026-12-20）。
- 2026-12-25 欧文は Helvetica 系を優先し、モノスペースも候補に残す。[用途別の候補と比較手順](../specs/README.md#typography)を参照。具体的な書体と配分は未確定。
- 2026-12-26 リデザインと統合アプリの進行役を Gやん からクラやんへ交代（あずま。費用のため「一旦」）。Kit とリデザインは1つのアプリ [Website Studio](../../../apps/website-studio/README.md) にまとめる。最初に再現する造形は 09 の A〜G。採用案は未決定。

## 設計案（未確定の詳細）
- Paper #FFFFFF / Ink #000000 / Primary #37308E / Secondary #F7D700 / Tertiary #FCEDA5 / Fourth #888CEB（添付スクショ由来。ローカル個別設定の完全復元は未確認）。
- 12/4カラム、本文35em、行送り基準の余白。Editorial Studio の現行トークンを優先。
  - 既存の設計トークン：Noto Sans JP / Inter Tight、本文16px・行送り28px（基準）、半行14px、Desktop 12列・Mobile 4列、最大幅1200px。LPへの適用と端末別の値はプロトタイプで調整する（Gやん 2026-12-12。PR #44 の context.md から移した）。
- LP は白地・紫の造形・黄色の視線誘導。Journal は軽量な編集レイアウト。
- Hero → Philosophy → Works → Services → Process → Pricing → Journal → FAQ → Contact は提案構成。Pricing/FAQ は静的優先。
- Three.js/R3F 継続、GSAP ScrollTrigger・Lenis は追加候補、Framer Motion は局所UI。モバイル負荷と reduced motion を考慮。

## 本番の現状（Gやん 2026-12-12 の調べ。PR #44 の context.md から移した）
- HeroSection.tsx が PastelTopology.tsx を動的読み込みしている。PastelTopology は Three.js を直接使い、IcosahedronGeometry・GLSL ノイズ・ワイヤーフレームを組み合わせる。
- package.json には three・React Three Fiber・Drei・Framer Motion がある。GSAP・Lenis は追加候補。

## 参照
- [Editorial Studio](../../../apps/editorial-studio/)
- [Article Editor](../../../apps/article-editor/)
- [Color Studio](../../../apps/color-studio/)
- [Codrops Wave Grid](https://tympanus.net/codrops/2026/07/09/building-an-interactive-wave-propagation-cube-grid-with-three-js/)
- [Wave Grid オリジナルデモ](https://projects.arkon.digital/threejs/wavy-cubes/)
- [Plastic Human](https://plastichuman.org/)
- [Autopilot](https://launch.joinautopilot.com/)
- [Lenis](https://lenis.dev/)
- [GSAP](https://gsap.com/)
