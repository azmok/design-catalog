# 前提・参照元

## デザインの基盤

- 本番：https://noe-shiftica.com/
- 実装リポジトリ：https://github.com/azmok/noe-shiftica
- [Editorial Studio](../../../apps/editorial-studio/)（統合版）
- [Article Editor](../../../apps/article-editor/)（記事文字組みの正本）
- [Color Studio](../../../apps/color-studio/)（配色）
- [Swiss Editorial blog tokens](../../../design-systems/visual-design/swiss-design/applications/editorial/blog/tokens.json)

スクショの色：Paper #FFFFFF / Ink #000000 / Primary #37308E / Secondary #F7D700 / Tertiary #FCEDA5 / Fourth #888CEB。スクショにある40:14:26:20はColor Studioの参考配分でありページ実測ではない。LPの65:12:18:5、一覧の80:10:8:2はGやんの仮提案。現行エディターでの個人的な編集値はlocalStorageに保存される場合がある。

既存の設計トークン：Noto Sans JP / Inter Tight、本文16px・行送り28px（基準）、半行14px、Desktop 12列、Mobile 4列、最大幅1200px。LPへの適用と端末別の値はプロトタイプで調整する。

## モーション

Noe ShifticaのHeroSection.tsxからPastelTopology.tsxを動的読み込みしている。現行PastelTopologyはThree.jsを直接使用し、IcosahedronGeometry・GLSLノイズ・ワイヤーフレームを組み合わせる。package.jsonにはthree、React Three Fiber、Drei、Framer Motionが存在。GSAPとLenisは追加候補。

[Motion Study 01](archive/2026-12-12-chatgpt/assets/noe-motion-study.html) は本番実装ではない。Canvasフォールバックとスクロール連動の簡易検証は前の会話で報告済み。Three.jsの実描画とSafariは未検証。

参照（Raindrop.ioの取得済みブックマークから）：

- [Codrops: Wave Propagation Cube Grid](https://tympanus.net/codrops/2026/07/09/building-an-interactive-wave-propagation-cube-grid-with-three-js/)
- [Wave Grid オリジナルデモ](https://projects.arkon.digital/threejs/wavy-cubes/)
- [Plastic Human](https://plastichuman.org/)（個別シーンの実装技術は未特定）
- [Autopilot](https://launch.joinautopilot.com/)
- [Vaonis Atlas](https://vaonis.com/pages/product/atlas)
- [Horeca](https://www.horeca-social.com/en)
- [GSAP](https://gsap.com/)
- [Lenis](https://lenis.dev/)
- [Animmaster](https://animmasterlib.dev/scroll)

## 演出案（未確定）

Hero：Modular Wave。Philosophy：粒子・図形再構成。Works：パララックス・マスク。Services：Sticky・図形変形。Process：SVGライン。Pricing/FAQ：静的。Journal：軽い演出。Contact：Cinematic Zoom。

強い演出は限定する。操作・読みやすさ、SEO、prefers-reduced-motion、画面外レンダリング停止、WebGL非対応時のフォールバックを考慮する。
