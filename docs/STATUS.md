# Status

## 2026-12-01 — Spec updated for the platform decisions

- The docs now include the owner's decisions of 2026-11-29 to 2026-12-01 (see [DECISIONS](DECISIONS.md)): Payload CMS + Neon, admin two-factor sign-in, Firebase App Hosting and Firebase Storage, shadcn/ui with UI SDK, the shared UI standard, and the new Phase 2.5.
- Phase 2 (V1 design system) is on `phase-2/v1-design-system` and waits for the owner's visual approval. Its `netlify.toml` must be removed when it is merged.
- Next: after Phase 2 is approved, Claude starts Phase 2.5. Open questions to settle first are listed in `03_ARCHITECTURE.md` under Platform and environments.

## Phase 0–1 — 2026-11-29

2026-11-29 · Implemented and locally reviewed. The owner has yet to select a concrete layout. **Phase 2 is gated on that approval.** (Later the same day the owner selected V1 Editorial Index.)

## Deliverables

- Base checkout `4faa0b8`, review branch `phase-0-1/design-review`. Read START_HERE, START_CLI, all canonical and referenced docs, README and CLI phase prompts. The checkout had no app, dependency lockfile, or repository agent instructions.
- Three routes under `/design-review/v1/`, `/design-review/v2/`, and `/design-review/v3/`. The same 6 works cover all 5 disciplines and include a dedicated scroll study, typography and swatches. All 6 previews can be operated. Free and premium-candidate details state present availability.
- Build output `dist/form-archive-review.html` opens as a portable single-file review. The URL-based routes are also available in the static build.
- 39 actual browser screenshots in [art/review](../art/review/README.md) and 3 generated concept studies in `art/concepts/`. Provenance and exact dimensions are in `art/manifest.json`.
- Reviewed references, dependency versions and licenses are in [DECISIONS.md](DECISIONS.md) and [LICENSES.md](LICENSES.md). The owner authorized saving the review branch to GitHub for comparison and local cloning. No deployment, payment service, or API credentials.

## Commands and observations

| Command | Observed result |
| --- | --- |
| `pnpm install --store-dir /tmp/form-archive-pnpm` | Installed and locked Playwright plus playwright-core 1.65.1. The initial default store failed because the home directory is not writable in this environment. |
| `npm run check` | Both runtime JavaScript files passed Node syntax checks. |
| `npm run build` | Wrote all three static layouts and the portable HTML. |
| `REVIEW_CHROMIUM=/usr/bin/chromium npm run review` | 496 assertions passed in Chromium 156.0.8078.79. 60 states covered all variants, EN/JA, Light/Dark and 320/390/768/1024/1440 px. Checked title and page widths, six preview interactions per layout, filtering, search, navigation, Escape and focus return, keyboard sliders, and emulated touch. Also checked the portable build over local HTTP with no extra HTTP requests and zero uncaught page errors. |
| `magick identify -ping -format '%f %wx%h\\n' art/review/*.png` | All 39 PNG dimensions match the requested viewports. |
| `sites-preview start /workspace/work/design-catalog` | Managed browser relay timed out waiting for port 4173, including after the desktop initialized. Environment had no HTTP preview portal. Shared Chrome rejected `file:` navigation. The Playwright runner verified the build against a temporary loopback HTTP server. |

For local reproduction on a developer machine, run `pnpm install --frozen-lockfile`, `npm run check`, and `npm run build`. Install Chromium for Playwright with `pnpm exec playwright install chromium` and run `npm run review`, or set `REVIEW_CHROMIUM` to a compatible existing Chromium binary. Use the README command to serve the built routes. Tests used Chromium and touch emulation. Safari, Firefox and physical touch devices were outside this run.

Primary text contrast, in sRGB WCAG ratios, was 16.29:1 (light canvas), 16.99:1 (dark canvas), at least 5.57:1 for muted body text, and at least 9.24:1 for accent text. The measurement covers the main token pairs.

The project's designated output directory under `/codex/browser/projectless/` was unavailable on the Cloud machine. The portable file and review bundle were copied to `/workspace/shared/` for access through this Cloud workspace.
