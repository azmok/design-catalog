# Image generation & visual research workflow

Purpose: establish art direction, not substitute screenshots for a working website. Generate three original concept boards if an image tool is available. Use the prompts individually, compare with coded prototypes, get owner approval. Store PNG/WebP with manifest. No actual images are included in this planning kit. If CLI cannot generate images, ask owner to run prompts in a connected image tool or use original procedural placeholders and continue prototype work.

## A — Editorial Museum (recommended starting direction)
Generate a high-fidelity desktop website design concept, 1440:1000 composition, straight-on flat interface, for FORM / ARCHIVE., a curated digital craftsmanship library. Swiss International Typographic Style meets contemporary art museum. Warm off-white paper canvas, near-black ink, extremely precise asymmetric 12-column grid, huge editorial headline 'Design, in its element.', restrained indigo accent, generous negative space, small collection indices 01–05, sophisticated typography specimen and original abstract prismatic sculpture as a hero exhibit. Header: wordmark, Archive, Labs, About, search, theme. Below hero: staggered gallery of interactive UI, typography, color swatches, scroll-motion exhibits. Realistic legible hierarchy, no generic SaaS bento dashboard, no fake browser/device frame, no external logos, no copied website. Design must be credible to implement with React/CSS. One distinct concept only.

## B — Digital Laboratory
Create an original premium desktop website concept for FORM / ARCHIVE., 1440:1000 composition. Near-black matte background, exquisite restrained typography, precise technical metadata, thin rules, luminous physically inspired glass/shader artwork in one featured exhibit, generous breathing room, asymmetric editorial composition. Show five disciplines GenUI, Components, Typography, Color Palettes, Animation. High-end design engineering studio, not neon cyberpunk, not a dashboard of repetitive cards. Clear navigation and functional browsing. No copied logos, mockup frames or illegible filler.

## C — Quiet Modernism
Create a refined digital design museum website, FORM / ARCHIVE., desktop 1440:1000. Warm ivory canvas, natural graphite text, museum wall-like layout, oversized type paired with quiet captions, tactile geometric artworks, dramatic whitespace, subtle monochrome rhythm, small functional navigation. Distinct collection index and real-looking exhibit tiles. Quiet Japanese modernist influence without cliché. Original and buildable; no device mockup, no imitation of existing sites.

## Editorial hero artwork (after approved direction)
Original abstract sculpture expressing the transformation of information into form: folded translucent optical material, delicate dispersion and precise geometric planes, gallery-quality studio lighting, restrained neutral background matching approved palette, intentional negative space, no lettering or logo, landscape 16:9. Produce 2 variants separately; use one only if it improves layout. Prefer CSS/SVG/GLSL for interactive exhibits.

## Mobile companion
Using approved desktop concept as reference, create a 390:844 mobile layout, preserving type identity, palette, hierarchy and visual rhythm. Navigation collapses accessibly, one main exhibit, compact category index. Do not squeeze desktop into a phone. Actual responsive implementation is authoritative.

## Asset production steps
1. Save generated concept images to `art/concepts/{a,b,c}.png`; record model/date/prompt and provenance. Never label them real screenshots.
2. Review concepts using typography, whitespace, originality, navigation, legibility and feasibility rubric (1–5 each), owner selects direction.
3. Implement tokens/layout with real HTML. Generate hero art only if needed; export AVIF/WebP with fallback and useful alt or empty alt if decorative. Avoid baking readable text into images.
4. Capture actual lab thumbnails using Playwright at consistent viewport/device scale; use static frame for motion and optional short muted loop with reduced-motion fallback. No fake interaction shown as implemented.
5. Maintain manifest with file path, purpose, source, license, dimensions, alt, review status. Compress, check crop and contrast, remove rejected unused assets.
