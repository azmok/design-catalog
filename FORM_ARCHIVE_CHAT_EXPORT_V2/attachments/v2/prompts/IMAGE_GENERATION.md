# Image generation & visual research workflow

Purpose: establish art direction, not substitute screenshots for a working website. Generate three original concept boards within the approved hybrid direction if an image tool is available. Use the prompts individually, compare with coded prototypes, get owner approval. Store PNG/WebP with manifest. No actual images are included in this planning kit. If CLI cannot generate images, ask owner to run prompts in a connected image tool or use original procedural placeholders and continue prototype work.

## V1 — Editorial Index (approved hybrid direction)
Generate a high-fidelity desktop website design concept, 1440:1000 composition, straight-on flat interface, for FORM / ARCHIVE., a curated digital craftsmanship library. Swiss International Typographic Style meets contemporary art museum. Warm off-white paper canvas, near-black ink, extremely precise asymmetric 12-column grid, huge editorial headline 'Design, in its element.', restrained indigo accent, generous negative space, small collection indices 01–05, sophisticated typography specimen and original abstract prismatic sculpture as a hero exhibit. Header: wordmark, Archive, Labs, About, search, theme. Below hero: staggered gallery of interactive UI, typography, color swatches, scroll-motion exhibits. Realistic legible hierarchy, no generic SaaS bento dashboard, no fake browser/device frame, no external logos, no copied website. Design must be credible to implement with React/CSS. One distinct concept only.

## V2 — Featured Exhibition (approved hybrid direction)
Create an original premium desktop website concept for FORM / ARCHIVE., 1440:1000 composition. Warm off-white editorial museum shell with a near-black matte featured exhibit stage, exquisite restrained typography, precise technical metadata, thin rules, luminous physically inspired glass/shader artwork in one featured exhibit, generous breathing room, asymmetric editorial composition. Show five disciplines GenUI, Components, Typography, Color Palettes, Animation. High-end design engineering studio, not neon cyberpunk, not a dashboard of repetitive cards. Clear navigation and functional browsing. No copied logos, mockup frames or illegible filler.

## V3 — Atelier Journal (approved hybrid direction)
Create a refined digital design museum website, FORM / ARCHIVE., desktop 1440:1000. Warm ivory canvas, natural graphite text, museum wall-like layout, oversized type paired with quiet captions, tactile geometric artworks, dramatic whitespace, subtle monochrome rhythm, small functional navigation. Distinct collection index and real-looking exhibit tiles. Quiet Japanese modernist influence without cliché. Original and buildable; no device mockup, no imitation of existing sites.

## Editorial hero artwork (after approved direction)
Original abstract sculpture expressing the transformation of information into form: folded translucent optical material, delicate dispersion and precise geometric planes, gallery-quality studio lighting, restrained neutral background matching approved palette, intentional negative space, no lettering or logo, landscape 16:9. Produce 2 variants separately; use one only if it improves layout. Prefer CSS/SVG/GLSL for interactive exhibits.

## Mobile companion
Using approved desktop concept as reference, create a 390:844 mobile layout, preserving type identity, palette, hierarchy and visual rhythm. Navigation collapses accessibly, one main exhibit, compact category index. Do not squeeze desktop into a phone. Actual responsive implementation is authoritative.

## Asset production steps
1. Save generated concept images to `art/concepts/{v1,v2,v3}.png`; record model/date/prompt and provenance. Never label them real screenshots.
2. Review concepts using typography, whitespace, originality, navigation, legibility and feasibility rubric (1–5 each), owner selects concrete layout variation.
3. Implement tokens/layout with real HTML. Generate hero art only if needed; export AVIF/WebP with fallback and useful alt or empty alt if decorative. Avoid baking readable text into images.
4. Capture actual lab thumbnails using Playwright at consistent viewport/device scale; use static frame for motion and optional short muted loop with reduced-motion fallback. No fake interaction shown as implemented.
5. Maintain manifest with file path, purpose, source, license, dimensions, alt, review status. Compress, check crop and contrast, remove rejected unused assets.

## Mandatory shared instruction for V1–V3
Append to each prompt: A Swiss editorial museum is the structural base; integrate B digital laboratory through one expressive functional exhibit, C quiet modernism through disciplined whitespace and tactile neutrals, D avant-garde through selective oversized type. Same content across variants: FORM / ARCHIVE., Design, in its element., all five collection categories, one featured work, Explore the archive. Avoid generic SaaS cards, copied layouts, gratuitous gradients and excessive rounded rectangles. Distinct layout, consistent brand.

## Detail page — interactive specimen (after homepage selection)
Create a high-fidelity flat desktop website mockup for FORM / ARCHIVE. Typography exhibit Swiss Scale. Warm paper-white museum shell, precision Swiss grid, oversized editable specimen “Form follows function.”, understated technical metadata, live controls for size, weight, tracking and line height, Preview / Customize / Source Code, Copy CSS, concise design notes. Functional shadcn-like controls, elegant Motion Primitives-inspired transitions implied through state, no decorative controls. Show a readable mobile adaptation separately. No fake device frame.

## Catalog page
Create a high-fidelity archive listing with a quiet editorial frame, category index 01–05, compact search and filters, asymmetric but navigable exhibit grid, varying image proportions, free/premium text, actual-looking UI specimen, swatches and shader art. Strong typography and ample whitespace. No external branding. Use the approved hybrid design and consistent header.

## Premium detail / CTA
Create a premium Prismatic Surface exhibit detail with full visible original optical shader artwork, meaningful preview controls, a separate clearly labeled acquisition panel for complete source, integration instructions and license. Elegant restrained CTA “Unlock full access”; do not obscure the whole preview, invent prices or use manipulative urgency. Show actual text hierarchy and accessible control contrast.

## Scroll animation storyboard
Create three sequential frames of the same original sticky gallery scene, preserving spatial alignment and typography; demonstrate native scroll progression from introduction to exhibit to conclusion. This is a reference storyboard, not a working animation. Implement actual native scrolling and reduced-motion fallback in code.
