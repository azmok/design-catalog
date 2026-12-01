# Experience, routes and collection

## Routes
`/[locale]` home; `/[locale]/archive` all items; `/[locale]/archive/[category]` category; `/[locale]/work/[slug]` item; `/[locale]/lab/[slug]` optional focused preview; `/[locale]/about`; later `/library`, `/pricing`, `/account`. `/admin` is the Payload admin (owner only, two-factor sign-in) and is not linked from the public site. Search/filter query params persist; deep links work; category slugs genui, components, typography, color-palettes, animation. Invalid slugs 404. No dead links. Local favorites use versioned localStorage; no account required initially.

## Common item experience
Preview -> Customize -> Implementation -> Design Notes. Controls update real output, reset defaults, copy/export only supported formats; copy button reports success/failure. Stage offers light/dark, narrow/wide, replay where relevant. Use a safe typed configuration, not arbitrary scripts or CSS injection. The only runtime style change is the admin GUI edit mode (03), which accepts allow-listed properties, validated values and simple selectors only. Free export delivers working files with dependency and install instructions. Premium preview offers fixed demo or limited controls with clear entitlement CTA; no fake checkout. Include source attribution and license, version, browser support, performance notes, known limitations. Public demo code is inspectable; keep paid implementation distinct and do not ship the paid source in preview bundles.

## Initial collection — 15 original works (vertical slice: first item in each category)
| Category | Slug / title | Experience & export | Access |
|---|---|---|---|
| GenUI | metric-comparison / Metric Comparison | choose sample data; cards+chart; JSON fixture + React renderer | Free |
| GenUI | cost-lab / Cost Lab | sliders, derived totals, typed actions | Free |
| GenUI | narrative-dashboard / Narrative Dashboard | mixed prose, chart, selector, stream mock | Premium candidate |
| Components | editorial-card / Editorial Card | density, image ratio, theme; TSX | Free |
| Components | morphing-toolbar / Morphing Toolbar | select actions, keyboard navigation, motion toggle | Free |
| Components | prismatic-surface / Prismatic Surface | original shader, speed, color, static fallback | Premium candidate |
| Typography | swiss-scale / Swiss Scale | editable specimen, size/weight/tracking/leading; CSS | Free |
| Typography | editorial-pairing / Editorial Pairing | font pairing, EN/JA text, responsive specimen | Free |
| Typography | kinetic-type / Kinetic Type | variable type and motion, accessible static mode | Premium candidate |
| Color | editorial-neutral / Editorial Neutral | swatches, live UI, contrast checker; CSS/JSON | Free |
| Color | electric-modernism / Electric Modernism | light/dark semantic mapping, OKLCH | Free |
| Color | adaptive-spectrum / Adaptive Spectrum | semantic theme generator and export | Premium candidate |
| Animation | scroll-reveal / Scroll Reveal | isolated scroll stage, replay, distance/easing; TSX | Free |
| Animation | sticky-chapters / Sticky Chapters | scroll-linked scene progression, reduced motion | Free |
| Animation | kinetic-gallery / Kinetic Gallery | original multi-scene scroll experience | Premium candidate |

Premium candidate means a demo and entitlement metadata only until rights and production purchase flow are approved. Do not invent a price or claim availability. First ship five high-quality free works, expand to 15 after review, then 25+ when quality allows.

## Lab requirements per category
- GenUI: deterministic fixture and optional live provider later; inspect validated JSON, component tree, events; reject invalid specs gracefully. No fabricated current data. PRISM reference is subordinate.
- Components: interactive props, keyboard focus, responsive preview; copy installation and source for free items.
- Typography: editable sample text, font family/size/weight/line-height/tracking, responsive sample, CSS export; available weights only; no user text sent to server.
- Color: clickable swatches, semantic roles, light/dark live application; CSS/JSON export; contrast ratio using sRGB relative luminance, label pass/fail for normal/large text. Gamut-map OKLCH if out of range.
- Animation: isolated scroll container or dedicated lab route, start/replay, reduced motion, distance/duration/easing, native scroll by default. Do not intercept global scrolling. Show fallback for unsupported WebGL.

## Editorial metadata
Every work is managed in the CMS (Payload) and has bilingual title/summary/design notes; category, tags, level, access, version, dates, preview kind, controls schema, attribution, license, dependency list, performance and accessibility notes. Use actual screenshots from demos as thumbnails; generated art is only editorial artwork, clearly distinguished from functional previews.

## Owner-approved experience reference (sections 01, 04, 05)
Discovery: editorial museum browsing, not uniform shopping tiles. Every category has at least one functional lab before the MVP is accepted. Every detail is a curated exhibit: index, title, descriptive metadata, live stage, Preview / Customize / Source Code, design principle, implementation and related works. Typography lab has editable specimen plus size, weight and tracking; palette lab has clickable HEX swatches, live sample UI and copy tokens; scroll lab has actual scroll-linked behavior and replay; GenUI uses validated fixtures first. Use truthful preview and copy states. Premium visitors can experience the finished demo; gate the distinct downloadable implementation and documentation, not the entire visual experience. During MVP show premium candidate status and no real checkout. Preserve the five-step experience cycle in the information architecture without forcing five clicks.
