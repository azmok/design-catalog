# FORM / MOTION Library

Swiss Design × Computational Design × Contemporary Avant-garde.

## 概要
幾何学、線、色面、文字、材質、動きを独立した造形要素として再利用する。既存Editorial Studioのデザイントークンを既定値にする。

## ルール
- Separate geometry from color and material
- Use the existing editorial tokens by default; yellow only as focal accent
- Use semantic HTML for meaningful text, decorative visuals aria-hidden
- Respect prefers-reduced-motion and native touch scroll
- Use dramatic scroll scenes selectively; avoid obscuring information
- Store third-party images privately unless rights-cleared

## コンポーネント
- Modular Arc — SVG / R02
- Offset Color Fields — SVG / R01/R03
- Line Field — SVG / R03
- Hatched Fragments — SVG / R07
- Cropped Type — SVG / R06
- Extruded Type — SVG/CSS/Three.js / R08
- Luminous Tile Field — SVG/WebGL / R04/R05
- Modular Wave — Three.js InstancedMesh / wave
- Shape Morph — SVG/GSAP / R02
- Orbital Lines — SVG/Three.js / circle-text
- Kinetic Ghost — Canvas/GSAP / ghost
- Parallax Planes — CSS/GSAP / parallax

## LPへの適用
Hero: Modular Wave (R3F/InstancedMesh). Philosophy: SVG Shape Morph and scroll-linked typography. Selected Works: Parallax Planes + image masks. Pricing/FAQ: restrained motion. Plastic Human implementation is unverified; treat it as a visual target, not a verified SVG implementation.

## リファレンスと実装の状態
8枚の提供画像は権利未確認のため公開repoへ含めず、ローカルのZIPに原本を保存。12種SVG試作とPlaywright収集スクリプトもZIPに同梱。このコミットは設計仕様と公開URL索引のみ。外部スクリーンショット未取得（実行環境のネットワーク制限）。

- [AI-readable spec](spec.json)
- [Web reference queue](sources.json)
