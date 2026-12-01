# Decisions
- Product concept and five categories: owner-directed.
- FORM / ARCHIVE name, proposed palette, 5→15→25 rollout: provisional recommendations, not owner-approved final decisions. The stack and the default language were later settled by the owner (see 2026-11-29 to 2026-12-01).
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

## Owner decisions — 2026-11-29 to 2026-12-01

Recorded by Claude (Claude Code, cloud) on 2026-12-01. These supersede earlier text in the docs where they conflict.

- 2026-11-29 The site is a product, not a hobby archive. A database and CMS are required.
- 2026-11-29 Database and CMS: Payload CMS + Neon (Postgres).
- 2026-11-29 Admins sign in with two-factor authentication (authenticator app, 6-digit code). The GUI edit mode is available only while an admin is signed in.
- 2026-11-29 Add Phase 2.5 (platform foundation) before Phase 3 to bring in the database, CMS and admin sign-in.
- 2026-11-29 Every web project of the owner has a language toggle (first visit follows the browser language), a light/dark toggle and an admin-only GUI edit mode (ai-brains `common/ui-standards.md`, `tools/ui-kit`). This replaces the earlier EN default.
- 2026-12-01 Hosting is Firebase App Hosting for every environment, from prototype review to production. Netlify is not used.
- 2026-12-01 Images and video are stored in Firebase Storage.
- 2026-12-01 The Firebase project and the Neon project are dedicated to design-catalog. App Hosting is connected to `azmok/design-catalog`.
- 2026-12-01 shadcn/ui is the base for components. UI SDK is used only for behaviors shadcn/ui lacks.
- 2026-12-01 The Firebase project ID is `design-catalog-2e526`.
- 2026-12-01 There is a staging environment: a second App Hosting backend from the `staging` branch with its own Neon branch. Production rolls out from `main`.
- 2026-12-01 One data model: Work (exhibited piece), WorkVersion (released version), Product (what is sold: one Work or a bundle). The earlier Asset / AssetVersion names are replaced.
- 2026-12-01 Claude may merge its own pull requests into `main` at any time, without asking first.
- 2026-12-01 From now on Claude (Claude Code) leads the phases and keeps these docs up to date. The working environment is the Claude Code cloud environment `ai-brains` with `azmok/ai-brains` and `azmok/design-catalog` attached.
