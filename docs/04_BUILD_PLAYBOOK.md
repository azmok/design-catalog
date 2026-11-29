# Build playbook — gated implementation

Each phase: read core and decisions -> inspect repo -> plan small changes -> implement -> run checks -> capture evidence -> update STATUS/DECISIONS -> commit if authorized -> report. Do not skip design gates. Use git branches or commits following repo rules; never deploy or push to unrelated production. If blocked, implement safe independent work and report exact blocker. Screenshots are from real running UI, not image-generated mockups.

Start each phase on its own `phase-N/<short-name>` branch from the prior approved snapshot. Keep reviewed phase branches available for comparison and recovery. The initial Phase 0–1 review was collected in `phase-0-1/design-review`. Phase 2 uses `phase-2/v1-design-system`.

| Phase | Deliverable | Acceptance / gate |
|---|---|---|
| 0 Discovery | repo audit, version/license matrix, environment, setup | install/build baseline; no secrets; report constraints |
| 1 Art direction | V1/V2/V3 coded variations of approved A+B+C+D hybrid + images if available | screenshot desktop/tablet/mobile, owner approval of concrete layout mandatory |
| 2 Design system | approved tokens, typography, layout, primitives, theme | responsive demo, EN/JA, focus/contrast/reduced-motion, owner approval |
| 3 Website foundation | home, archive/category, detail, search, filters, favorites | actual navigation, URL filters, 404, keyboard/mobile, no fake controls |
| 4 Vertical slice | 5 live labs, one per category, free export | every control works, reset, install/copy verified, tests and screenshots |
| 5 Collection | expand to 15 works, preview images, editorial notes | each unique, actual demos, license review; no placeholder marketed as finished |
| 6 Distribution | free registry, agent-ready prompts, private entitlement boundary | fresh install, no paid artifact exposure; owner approves commercial scope |
| 7 Public beta | SEO, metadata, sitemap, accessibility, performance, deployment plan | owner authorizes public deployment; no payment yet |
| 8 Commerce | auth, Stripe test checkout, entitlement, purchase library | signed idempotent webhooks, access tests, legal/pricing review, owner approves live mode |
| 9 Expansion | optional live GenUI, MCP, CLI, collections/membership | separate design and business approval; demand-driven |

## Acceptance test matrix
- 320/390/768/1024/1440 widths; no overflow; Japanese text wraps gracefully.
- Browse categories, filter/search, refresh and back navigation, invalid routes, favorites persistence.
- Each lab: defaults, extremes, keyboard, touch, reset, copy/export, reduced motion, unsupported WebGL.
- GenUI malformed spec, unknown component/action, excessive depth/size, stream cancellation; fallback valid state.
- Free registry item install in clean project; compare demo and installed output.
- Premium anonymous/non-entitled requests rejected; entitled request succeeds only in commerce phase; inspect build/static files and client chunks for paid source.
- Commerce later: duplicate/out-of-order webhook, failed payment, refund/revocation, expired token, unauthorized account.

## Review artifacts
`docs/STATUS.md`: phase, completed, pending, exact commands/results, screenshot paths, next step. `docs/DECISIONS.md`: date, decision, alternatives, rationale, approval. `docs/LICENSES.md`: package/file/font/art rights, upstream URL, license version, attribution, commercialization status. `art/manifest.json`: prompt, model if known, date, intended use, dimensions, generated vs actual screenshot, rights review. `art/review/`: screenshots and visual comparisons. Do not falsely claim successful tests, generated artwork or deployment.
