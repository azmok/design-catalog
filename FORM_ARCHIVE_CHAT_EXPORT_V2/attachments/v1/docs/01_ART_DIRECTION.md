# Art direction & design system

## Creative brief
Quiet editorial museum × contemporary digital laboratory. Swiss International Typographic Style, Apple-like care for whitespace and motion, Linear/Vercel functional precision, occasional avant-garde type. shadcn/ui foundation, Motion Primitives interaction, React Bits inspiration/approved usage. The frame is quiet, the exhibited work is expressive. Avoid copied layouts, excessive cards, gradients on every element, pill overload, generic glass dashboards, illegible tiny labels and decorative motion with no purpose.

## Phase 1 visual exploration
Create three original desktop/mobile concepts with identical content: A Editorial Museum (warm off-white, left-aligned oversized title, rigorous grid); B Digital Laboratory (near-black, restrained electric accent, shader exhibit); C Quiet Modernism (paper-like neutral, gallery wall, strong whitespace). D avant-garde is a typography accent, not a fourth required implementation. Produce screenshots at 1440×1000, 768×1024 and 390×844; optional generated moodboards are references only. Implement prototypes at `/design-review/a`, `/b`, `/c`; no external paid services needed. Owner approves one direction before expanding pages. Record screenshots and reasoned comparison (readability, distinctiveness, discovery, responsiveness, feasibility).

## Proposed baseline tokens (adjust after approval)
- Light: canvas #F5F4F0, surface #FFFFFF, ink #171717, muted #62625E, border #D8D7D2, accent #37308E. Dark: canvas #111113, surface #1B1B1E, ink #F4F3EF, muted #AAA9A5, border #39393D, accent #B7ABFF. Verify contrast, do not assume colors pass.
- Fonts: locally hosted licensed variable sans (e.g. Inter or Geist) + Noto Sans JP fallback; optional editorial serif for specimens only. Verify redistribution/font licenses. Use tabular numerals for indices and metrics. Body 16px/1.6; labels 12–13px/1.5; H1 clamp(44px, 7vw, 112px), H2 clamp(28px, 4vw, 56px); avoid compressed Japanese tracking. Use optical adjustment per locale.
- Space tokens 4,8,12,16,24,32,48,64,96,128px. Desktop 12 columns, 24px gutters, outer 48–72px, max 1440–1600px; tablet 8 cols; mobile 4 cols, 20px outer. Deliberately vary exhibit density; do not box every section.
- Radius 4/8/12px primarily, pill only for filter/control when justified. Borders 1px; shadows subtle. Motion 120–180ms controls, 220–350ms transitions, 500–900ms deliberate reveals; respect prefers-reduced-motion. No scroll hijacking. Use transform/opacity where practical.

## Homepage composition (candidate A)
Header: wordmark FORM / ARCHIVE., collection navigation, search, locale, theme. No fake account CTA during local phase.
Hero: enormous editorial title 'Design, in its element.' / subtitle 'An archive of digital craftsmanship.'; 1 striking original exhibit in a neighboring or lower grid region, not a generic gradient. Primary Explore the archive, secondary Open a live demo. Compact metadata (five disciplines, actual item count).
Collection index: 01–05 with typographic labels and varied live/still exhibit previews. Featured works: 2 large + 3 smaller, not uniform endless cards. A dedicated scroll animation feature, typography specimen and palette strip. Footer: project philosophy, license, contact placeholder clearly marked, locale.

## Catalog / detail
Catalog: sidebar or horizontal filters, search, sorting, curated grid with aspect ratios 4:3 or 16:10; clear free/premium text, no unnecessary badges. Hover preview is optional, touch opens normally. Detail: breadcrumb/index, title/summary, live stage, responsive preview width switch, customization panel, implementation/notes, related works. Mobile stack stage then controls then implementation; avoid nested page scroll traps. Sticky controls only if viewport permits. Lock only acquisition, not explanation or safe preview.

## Design quality gates
Capture screenshots for all routes in both themes and locales; review optical alignment, line wrapping, visual hierarchy, actual whitespace, focus states, no overflow at 320px, keyboard and touch. Use real content rather than lorem ipsum. Check reduced motion and WCAG AA contrast (normal text 4.5:1, large text 3:1). Use Lighthouse as a diagnostic, not a substitute for manual visual review. Reject a generic SaaS layout even if tests pass.
