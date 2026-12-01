# Build playbook — gated implementation

Each phase: read core and decisions -> inspect repo -> plan small changes -> implement -> run checks -> capture evidence -> update STATUS/DECISIONS -> commit if authorized -> report. Do not skip design gates. Use git branches or commits following repo rules; never deploy or push to unrelated production. If blocked, implement safe independent work and report exact blocker. Screenshots are from real running UI, not image-generated mockups.

From Phase 2.5 the phases are led by Claude (Claude Code), working in the cloud environment described in `03_ARCHITECTURE.md`. Claude follows the ai-brains rules: ask the owner about anything undecided before designing or building it, report each phase as an HTML report, and record decisions in `docs/DECISIONS.md` and in ai-brains `projects/design-catalog/handoff/`.

| Phase | Deliverable | Acceptance / gate |
|---|---|---|
| 0 Discovery | repo audit, version/license matrix, environment, setup | install/build baseline; no secrets; report constraints |
| 1 Art direction | V1/V2/V3 coded variations of approved A+B+C+D hybrid + images if available | screenshot desktop/tablet/mobile, owner approval of concrete layout mandatory |
| 2 Design system | approved tokens, typography, layout, primitives, theme | responsive demo, EN/JA, focus/contrast/reduced-motion, owner approval |
| 2.5 Platform foundation | Next.js app replaces the static prototype; Payload CMS + Neon; admin sign-in with two-factor; Firebase App Hosting backends from `azmok/design-catalog` (production from `main`, staging from `staging`) with matching Neon branches; Firebase Storage for media; locale and theme toggles and the GUI edit mode from ai-brains `tools/ui-kit` | the approved V1 design renders from the Next.js app on the staging backend, then on production; admin sign-in requires two-factor; a GUI edit is saved, published and reverted; secrets only in App Hosting; owner approves |
| 3 Website foundation | home, archive/category, detail, search, filters, favorites, with content read from Payload | actual navigation, URL filters, 404, keyboard/mobile, no fake controls |
| 4 Vertical slice | 5 live labs, one per category, free export; work metadata entered in the CMS | every control works, reset, install/copy verified, tests and screenshots |
| 5 Collection | expand to 15 works, preview images, editorial notes | each unique, actual demos, license review; no placeholder marketed as finished |
| 6 Distribution | free registry, agent-ready prompts, private entitlement boundary | fresh install, no paid artifact exposure; owner approves commercial scope |
| 7 Public beta | SEO, metadata, sitemap, accessibility, performance, public launch on Firebase App Hosting | owner authorizes going public; no payment yet |
| 8 Commerce | buyer accounts (a separate role from admin), Stripe test checkout, entitlement, purchase library | signed idempotent webhooks, access tests, legal/pricing review, owner approves live mode |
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
