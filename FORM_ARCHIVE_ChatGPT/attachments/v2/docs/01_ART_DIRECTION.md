# Art direction & design system

## Creative brief
Quiet editorial museum × contemporary digital laboratory. Swiss International Typographic Style, Apple-like care for whitespace and motion, Linear/Vercel functional precision, occasional avant-garde type. shadcn/ui foundation, Motion Primitives interaction, React Bits inspiration/approved usage. The frame is quiet, the exhibited work is expressive. Avoid copied layouts, excessive cards, gradients on every element, pill overload, generic glass dashboards, illegible tiny labels and decorative motion with no purpose.

## Phase 1 visual exploration
The owner has approved A as the foundation, B and C as complementary qualities, and D as a restrained typographic accent. Do not treat these as competing brand directions. Create three original variations with identical content: V1 Editorial Index (strong index and asymmetric grid); V2 Featured Exhibition (large interactive exhibit, quieter museum frame); V3 Atelier Journal (editorial narrative and generous whitespace). All three share the approved hybrid direction and support both themes. Produce screenshots at 1440×1000, 768×1024 and 390×844; optional generated moodboards are references only. Implement prototypes at `/design-review/v1`, `/design-review/v2`, `/design-review/v3`; no external paid services needed. Owner approves one concrete variation before expanding pages. Record screenshots and reasoned comparison (readability, distinctiveness, discovery, responsiveness, feasibility).

## Proposed baseline tokens (adjust after approval)
- Light: canvas #F5F4F0, surface #FFFFFF, ink #171717, muted #62625E, border #D8D7D2, accent #37308E. Dark: canvas #111113, surface #1B1B1E, ink #F4F3EF, muted #AAA9A5, border #39393D, accent #B7ABFF. Verify contrast, do not assume colors pass.
- Fonts: locally hosted licensed variable sans (e.g. Inter or Geist) + Noto Sans JP fallback; optional editorial serif for specimens only. Verify redistribution/font licenses. Use tabular numerals for indices and metrics. Body 16px/1.6; labels 12–13px/1.5; H1 clamp(44px, 7vw, 112px), H2 clamp(28px, 4vw, 56px); avoid compressed Japanese tracking. Use optical adjustment per locale.
- Space tokens 4,8,12,16,24,32,48,64,96,128px. Desktop 12 columns, 24px gutters, outer 48–72px, max 1440–1600px; tablet 8 cols; mobile 4 cols, 20px outer. Deliberately vary exhibit density; do not box every section.
- Radius 4/8/12px primarily, pill only for filter/control when justified. Borders 1px; shadows subtle. Motion 120–180ms controls, 220–350ms transitions, 500–900ms deliberate reveals; respect prefers-reduced-motion. No scroll hijacking. Use transform/opacity where practical.

## Homepage composition (approved direction; layout provisional)
Header: wordmark FORM / ARCHIVE., collection navigation, search, locale, theme. No fake account CTA during local phase.
Hero: enormous editorial title 'Design, in its element.' / subtitle 'An archive of digital craftsmanship.'; 1 striking original exhibit in a neighboring or lower grid region, not a generic gradient. Primary Explore the archive, secondary Open a live demo. Compact metadata (five disciplines, actual item count).
Collection index: 01–05 with typographic labels and varied live/still exhibit previews. Featured works: 2 large + 3 smaller, not uniform endless cards. A dedicated scroll animation feature, typography specimen and palette strip. Footer: project philosophy, license, contact placeholder clearly marked, locale.

## Catalog / detail
Catalog: sidebar or horizontal filters, search, sorting, curated grid with aspect ratios 4:3 or 16:10; clear free/premium text, no unnecessary badges. Hover preview is optional, touch opens normally. Detail: breadcrumb/index, title/summary, live stage, responsive preview width switch, customization panel, implementation/notes, related works. Mobile stack stage then controls then implementation; avoid nested page scroll traps. Sticky controls only if viewport permits. Lock only acquisition, not explanation or safe preview.

## Design quality gates
Capture screenshots for all routes in both themes and locales; review optical alignment, line wrapping, visual hierarchy, actual whitespace, focus states, no overflow at 320px, keyboard and touch. Use real content rather than lorem ipsum. Check reduced motion and WCAG AA contrast (normal text 4.5:1, large text 3:1). Use Lighthouse as a diagnostic, not a substitute for manual visual review. Reject a generic SaaS layout even if tests pass.

## Approved direction hierarchy
A: structure and visual hierarchy; B: interactive exhibit stages and technical detail; C: whitespace, restrained surfaces and materiality; D: occasional bold type and asymmetry. Never make every section experimental. Use shadcn for functional primitives, Motion Primitives for state transitions, React Bits only when rights permit and an effect serves the exhibit. No generic SaaS bento, gratuitous blur, decorative badges or copied branding.

## Review rubric (1–5 each)
Typography and optical alignment; whitespace and rhythm; distinctiveness; functional clarity; exhibit-first composition; mobile quality; implementation feasibility. Require at least 4/5 on each as an internal target and owner signoff. Review actual browser screenshots, not just generated mockups. Compare identical content, including a featured live exhibit, category index, and free/premium detail CTA. All scores are judgments, not automated proof.
