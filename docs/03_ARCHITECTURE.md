# Technical architecture

## Stack and discovery
Next.js App Router (React 19+), TypeScript strict, Tailwind, shadcn/ui, UI SDK, Motion, selected Motion Primitives, original CSS/SVG/GLSL, GSAP ScrollTrigger only where needed, Recharts for basic charts, json-render for GenUI, Zod, Payload CMS 3 with Neon Postgres, Firebase App Hosting, Firebase Storage, pnpm, Vitest, Playwright. Inspect official docs, verify licenses and compatible versions before install; pin lockfile. Next.js server components by default, client islands for demos. Avoid unnecessary global state or heavy libraries. Stripe and buyer accounts come in Phase 8.

- **Components (owner decision 2026-12-01):** shadcn/ui is the base for site components (buttons, dialogs, forms, menus). UI SDK (`@ui-sdk/react` + `@ui-sdk/core`, https://ui-sdk.dev, Vercel Labs, Apache-2.0) is used only for behaviors shadcn/ui does not provide, such as reordering, resizing, canvas pan/zoom and virtualized lists. UI SDK is in beta (0.1.0-beta.23 on 2026-11-30): pin the exact version and re-check its changelog before upgrading.
- **Shared UI (owner decision 2026-11-29):** language toggle, light/dark toggle and the admin GUI edit mode come from ai-brains `tools/ui-kit`; the rules are in ai-brains `common/ui-standards.md`.

## Platform and environments (owner decisions 2026-11-29 to 2026-12-01)
- **Hosting:** Firebase App Hosting for every environment (staging and production), from prototype review to production. Netlify is not used; remove `netlify.toml` from the Phase 2 branch when it is merged.
- **Media:** Firebase Storage for images and video.
- **Database and CMS:** Payload CMS 3 running inside the Next.js app, on Neon Postgres.
- **Dedicated projects:** the Firebase project (`design-catalog-2e526`) and the Neon project belong to design-catalog only. Nothing is shared with other projects. The App Hosting backend is connected to the GitHub repository `azmok/design-catalog`.
- **Secrets:** register with `firebase apphosting:secrets:set` and confirm with `firebase apphosting:secrets:describe`. A secret read during the build needs `BUILD` in its `availability` in `apphosting.yaml`. A new secret version needs a new rollout.
- **Fonts:** bundle with `next/font/local`. Do not use `next/font/google` (build failures seen in another project).
- **Agent workspace:** Claude Code in the cloud, environment `ai-brains`, with `azmok/ai-brains` and `azmok/design-catalog` attached. Its network is limited and Postgres port 5432 is not reachable, so run migrations through Neon's HTTPS driver. Run a migration before deploying the code that needs it, and create a Neon backup branch before running it.
- **Environments (owner decision 2026-12-01):** two App Hosting backends in `design-catalog-2e526`. *Production* rolls out from `main`; *staging* rolls out from the `staging` branch and is for the owner and Claude to try changes on the real platform before production. The Neon project has a production branch and a staging branch, so staging data never touches production. No per-pull-request environments.
- **Not decided yet (ask the owner before building):** where paid source files are stored; the domain; how staging is kept private (sign-in or not linked publicly).

## Admin and GUI edit mode
- Only admins sign in, at `/admin`, with two-factor authentication (authenticator app, 6-digit code). Verify whether Payload provides this natively or needs a plugin before building it. Buyer accounts in Phase 8 are a separate role.
- The GUI edit mode is loaded only for a signed-in admin who has passed two-factor authentication. It edits margin, padding and typography for one element (`data-edit-id`) or for a tag, class or id, per breakpoint. Drafts, publishing and revision history are stored through Payload. The server validates every save with `ai-brains-ui-kit/server` and checks admin + two-factor on every request.

## Suggested tree
```text
src/app/[locale]/(site)/page.tsx
src/app/[locale]/archive/[category]/page.tsx
src/app/[locale]/work/[slug]/page.tsx
src/app/[locale]/lab/[slug]/page.tsx
src/components/{ui,layout,archive,lab}/
src/design/{tokens.css,typography.css,motion.ts}
src/catalog/{schema.ts,items.ts,search.ts,locales/}
src/exhibits/{genui,components,typography,color-palettes,animation}/
src/engine/{catalog,renderer,validation,actions}/
src/server/{registry,entitlements}/
src/payload/{collections,access,hooks}/   # Payload config: Works, Media, Users, StyleRevisions …
src/app/(payload)/admin/                  # Payload admin, owner only
public/{art,thumbnails,registry/free}/
private-assets/  # never public; final location to be decided (see Platform)
apphosting.yaml  # Firebase App Hosting config and secret references
scripts/{validate-catalog,capture-previews,build-registry}/
tests/{unit,e2e}/
```

## Data contracts
```ts
type Category = 'genui'|'components'|'typography'|'color-palettes'|'animation';
type Access = 'free'|'premium-candidate'|'premium';
type Localized = {en:string; ja:string};
type Work = {
 id:string; slug:string; category:Category; title:Localized; summary:Localized;
 notes:Localized; tags:string[]; version:string; access:Access;
 preview:{kind:'live'|'video'|'image'; key:string; thumbnail:string};
 controls:ControlSpec[]; dependencies:string[];
 license:{id:string; attribution?:string; source?:string; commercialApproved:boolean};
 createdAt:string; updatedAt:string; published:boolean;
};
type ControlSpec =
 | {kind:'range'; key:string; label:Localized; min:number; max:number; step:number; default:number}
 | {kind:'select'; key:string; label:Localized; options:{value:string;label:Localized}[]; default:string}
 | {kind:'toggle';key:string;label:Localized;default:boolean}
 | {kind:'text';key:string;label:Localized;default:string;maxLength:number};
```
**One data model (owner decision 2026-12-01).** A *Work* is an exhibited piece (what the archive shows; the type below). A *WorkVersion* is a released version of a Work's implementation. A *Product* is what is sold: one Work or a bundle of Works. Purchases and entitlements point to Products and WorkVersions. Do not introduce a separate "Asset" entity.

Works are stored in Payload (Neon) with these fields; the TypeScript type is generated from the Payload config. Zod runtime validation: unique slug/id, valid enum, bounded ranges/defaults, finite numbers, options membership, valid paths, safe text length. Public metadata excludes paid source or secret locations. Map preview key to lazy import using explicit allowlist, not dynamic arbitrary paths. Separate public manifests from server-only acquisition data. Per-work state initialized from validated defaults; reset deterministic; share URL only non-sensitive bounded parameters.

## Renderer / GenUI
Use json-render official catalog/registry API verified for installed release. Allowlist initial nodes Text, Heading, Stack, Grid, Card, Metric, Table, BarChart, Slider, Select, Button, Notice. Use stable IDs, bounded spec depth/node count/data sizes, schema validate complete spec and each stream patch before applying, typed action dispatcher; no eval, raw HTML, arbitrary JS or external URLs. Render invalid/incomplete specs with previous valid state and accessible error. Mock fixtures first; optional server-side AI provider later, streaming abort, rate limit, timeouts, usage caps. Secrets server-only. AI-generated claims are not verified facts; examples explicitly sample data.

## Registry and distribution
Use shadcn-compatible registry for original/free approved works, built JSON checked in tests; official docs https://ui.shadcn.com/docs/registry and https://ui.shadcn.com/docs/registry/authentication . Verify actual install in fresh temporary Next project, dependencies and styles included. Show actual working command, not fictional CLI. Free items public immutable versioned artifacts. Premium items server-side entitlement check before response, no shared cache (`private, no-store`), no paid files in public static output, source maps, client bundle or repo. Future short-lived/revocable scoped token for CLI auth; never embed permanent tokens in URLs or logs. Public demos can be inspected/recreated; sell full source, docs, variations and support, not secrecy.

## Quality/performance
Lazy load one heavy demo on demand; no GPU shader per thumbnail; use captured thumbnail and optional hover only for capable devices. Pause offscreen animation and dispose renderer/listeners. Reduced motion and WebGL fallback. Target LCP <=2.5s, INP <=200ms, CLS <=0.1 at 75th percentile when real field data exists; local Lighthouse mobile as proxy, record conditions. Keyboard/touch/focus/contrast tests. Use safe text rendering, CSP appropriate to dependencies, no arbitrary code preview; if untrusted code is ever introduced, design separate-origin sandbox later.

## Commands / CI
Document actual commands for install, dev, lint, typecheck, unit, e2e, build, registry validation and preview capture. CI runs frozen lockfile install and all relevant tests. Production deploys come from Firebase App Hosting rollouts of `main`. Use fixture data for deterministic tests. Validate no private artifacts or secrets in output. Record exact environment and results, no fabricated passes.
