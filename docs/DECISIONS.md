# Decisions
- Product concept and five categories: owner-directed.
- FORM / ARCHIVE name, EN default, proposed palette, stack, 5→15→25 rollout: provisional recommendations, not owner-approved final decisions.
- PRISM is a GenUI subsystem; previous specification retained, parent core takes precedence.
- Separate design approval gates; no live payment or production deployment in MVP.

## Owner approval — v2 / 2026-11-29
- Approved: Pinterest discovery + museum presentation + shadcn practical utility; interactive experiences across all categories; each component treated as an artwork; canonical bilingual manifesto.
- Approved: A foundation + B/C fusion + D typographic accent. This supersedes earlier A/B/C selection language. Concrete layouts, exact typography, colors and logo remain pending.
- Confirmed preference: shadcn/ui, React Bits, Motion Primitives. Rights review still required.
- Proposed by assistant: V1/V2/V3 layout variants, not new brand directions; all other unapproved business/technology choices remain provisional.

## Phase 0–1 implementation — 2026-11-29

- Start from `main` at `4faa0b8`. The clone had documentation only. Place the prototype on the local `phase-0-1/design-review` branch.
- Use static HTML, ES modules and CSS for the layout review. The alternative was to initialize Next.js, Tailwind, shadcn/ui and Motion now. Native controls and CSS cover the current interactions, load locally without a service, and give all three alternatives the same fixture and rendering behavior. The production stack and design system are separate approval decisions.
- Use the first free study from each discipline plus Prismatic Surface as the featured premium candidate. Access details explain the current preview and availability. Export and acquisition are scoped to later phases.
- Preserve the approved hybrid in all variants. V1 uses a split lead and side index, V2 uses a wide stage and horizontal directory, V3 uses a large masthead and marginal notes alongside the exhibit. Treat palette, wordmark, spacing, and type sizes as review values.
- Default to EN and Light for comparison. Encode language and theme in the review query to preserve the chosen combination between routes. Inter Latin comes from `@fontsource-variable/inter@5.2.8`. Japanese uses an available system font, Noto Sans CJK JP in the capture environment.
- Generate the three supplied desktop briefs separately and keep them in `art/concepts/`. The production image tool did not expose an exact model identifier. Use an original SVG for the interactive optical study. The public-facing effect is SVG rotation and color filtering.
- Add only Playwright `1.65.1` and its locked `playwright-core@1.65.1` for QA. Verify against system Chromium `156.0.8078.79`. Node `24.22.3`, npm `11.19.1`, pnpm `11.25.0`, Python `3.12.14` and Git `2.56.1` were observed on Debian 13. See [license matrix](LICENSES.md).
- Build a portable HTML file in addition to the three HTTP routes because the managed preview relay did not start and this environment exposes no HTTP portal. The approval gate is unchanged.

## Phase 2 — V1 design system

- Owner selected V1 Editorial Index. The work was first saved on `phase-0-1/design-review`, then moved into the dedicated `phase-2/v1-design-system` branch from the merged Phase 0–1 snapshot. Start future phases on their own branches. Keep the V1–V3 comparison routes and original captures available.
- Share one light/dark button and one first-paint theme initialization across the site and review surfaces. Initial preference follows the device. An explicit choice is stored in the browser. Explicit review URL parameters support reproducing screenshot states.
- Keep the typography studio at `/design-system/`, outside the ordinary navigation. Use the rendered V1 home as a same-origin preview, preserving the real grid, breakpoints, and content. Scope text adjustments to display, heading, body and label roles, with shell-level margin and padding controls.
- The owner chose browser-loaded Google Fonts and CSS export. The six designer-selected font families load through the official CSS2 service on selection, and the export includes CSS2 imports and custom-property overrides. Keep the default locally bundled Inter and platform Japanese fallback. Exported settings remain an explicit adoption step.
