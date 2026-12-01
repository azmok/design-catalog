# Copy-ready CLI prompts (execute one gate at a time)

## 0–1 — Discovery and visual prototype
Read START_HERE and all referenced files. Inspect repo and existing agent instructions. Verify current official package docs, compatibility and license. Create a separate project if empty; never modify other apps. Implement V1/V2/V3 variations within the approved hybrid direction (not three competing directions) with real HTML/CSS and shared fixture content. If image generation is available use IMAGE_GENERATION prompts; otherwise original procedural art and disclose limitation. Run locally, capture screenshots at specified widths, compare layout variations, report exact commands and findings. Update STATUS/DECISIONS. Stop for my design approval; no payment or production deployment.

## 2 — Approved design system
Use the approved hybrid direction, selected concrete layout and recorded changes. Preserve the manifesto verbatim in README and About. Implement design tokens, responsive grid, type, themes, locale, focus and motion primitives. Build a specimen route for review. Verify contrast, reduced motion, mobile and keyboard. Capture screenshots, record actual test results. Stop for visual approval before site expansion.

## 2.5 — Platform foundation
Read `CLAUDE.md`, the ai-brains rules it points to, and `docs/03_ARCHITECTURE.md`. Before building, list what is still undecided (paid file storage, domain, how staging is kept private, two-factor support in Payload) and ask the owner; build nothing that depends on an open answer. Replace the static prototype with a Next.js App Router app that renders the approved V1 design. Add Payload CMS 3 on the dedicated Neon project, with admin-only sign-in and two-factor authentication. Connect the dedicated Firebase project: App Hosting from `azmok/design-catalog` (staging from `staging`, production from `main`, each with its own Neon branch), Firebase Storage for media, secrets only in App Hosting. Add the language toggle, theme toggle and admin GUI edit mode from ai-brains `tools/ui-kit`, with a Payload store and Route Handlers. Use shadcn/ui for components and UI SDK only for behaviors shadcn/ui lacks. Remove `netlify.toml`. Test sign-in, two-factor, a GUI edit save/publish/revert, and a rollout on staging before production. Report in HTML and stop for owner approval.

## 3 — Website foundation
Implement home, archive, five category routes, work detail, filters/search, local favorites and navigation from approved design. Read works from Payload; use typed fixtures only in tests. Make all controls functional; mark unavailable features honestly. Test responsive layout and accessibility. Capture actual screenshots and update docs.

## 4 — Interactive vertical slice
Implement first free work per category from 02_EXPERIENCE_AND_CONTENT. Provide meaningful live controls, reset, copy/export, design notes, responsive fallback. Implement bounded GenUI renderer using verified json-render APIs and deterministic mock data. Test actual exports and behavior. Do not use arbitrary generated code. Report five completed works and limitations; request approval to expand.

## 5–6 — Collection and distribution
Expand to 15 works only after approval. Original works, rights metadata, actual thumbnails, clear access statuses. Implement free shadcn registry and verify install into clean project. Premium candidate demos only; separate source from public output. Test entitlement boundary without presenting mock checkout as real. Report rights issues and actual test evidence.

## 7 — Public beta
Review performance, accessibility, SEO, locale metadata, licensing, deployment readiness and privacy. Prepare the public launch on Firebase App Hosting, but do not make the site public without explicit authorization. Record operational costs and environment requirements.

## 8 — Commerce (only after explicit approval)
Implement authenticated purchase library and Stripe test-mode Checkout, signed/idempotent webhooks, server-side entitlement and secure registry access. Verify failed payments, refunds, duplicates and unauthorized requests. Present legal/price decisions for review. No live charges or production secrets until authorized.

## 9 — Future extensions
Propose live GenUI, MCP or CLI as separately scoped increments using observed demand and original asset quality. Do not automatically expand scope.
