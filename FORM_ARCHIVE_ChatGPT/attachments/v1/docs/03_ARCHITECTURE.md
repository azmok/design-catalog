# Technical architecture

## Stack and discovery
Next.js App Router, TypeScript strict, Tailwind, shadcn/ui, Motion, selected Motion Primitives, original CSS/SVG/GLSL, GSAP ScrollTrigger only where needed, Recharts for basic charts, json-render for GenUI, Zod, pnpm, Vitest, Playwright. Inspect official docs, verify licenses and compatible versions before install; pin lockfile. No mandatory database or API keys for MVP. Next.js server components by default, client islands for demos. Avoid unnecessary global state or heavy libraries. Future options (not initial requirements): Neon Postgres, Payload CMS if justified, Firebase App Hosting/Storage, Stripe, auth provider. Validate deployment compatibility before adoption.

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
public/{art,thumbnails,registry/free}/
private-assets/  # ignored or separate private storage/repo; never public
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
Zod runtime validation: unique slug/id, valid enum, bounded ranges/defaults, finite numbers, options membership, valid paths, safe text length. Public metadata excludes paid source or secret locations. Map preview key to lazy import using explicit allowlist, not dynamic arbitrary paths. Separate public manifests from server-only acquisition data. Per-work state initialized from validated defaults; reset deterministic; share URL only non-sensitive bounded parameters.

## Renderer / GenUI
Use json-render official catalog/registry API verified for installed release. Allowlist initial nodes Text, Heading, Stack, Grid, Card, Metric, Table, BarChart, Slider, Select, Button, Notice. Use stable IDs, bounded spec depth/node count/data sizes, schema validate complete spec and each stream patch before applying, typed action dispatcher; no eval, raw HTML, arbitrary JS or external URLs. Render invalid/incomplete specs with previous valid state and accessible error. Mock fixtures first; optional server-side AI provider later, streaming abort, rate limit, timeouts, usage caps. Secrets server-only. AI-generated claims are not verified facts; examples explicitly sample data.

## Registry and distribution
Use shadcn-compatible registry for original/free approved works, built JSON checked in tests; official docs https://ui.shadcn.com/docs/registry and https://ui.shadcn.com/docs/registry/authentication . Verify actual install in fresh temporary Next project, dependencies and styles included. Show actual working command, not fictional CLI. Free items public immutable versioned artifacts. Premium items server-side entitlement check before response, no shared cache (`private, no-store`), no paid files in public static output, source maps, client bundle or repo. Future short-lived/revocable scoped token for CLI auth; never embed permanent tokens in URLs or logs. Public demos can be inspected/recreated; sell full source, docs, variations and support, not secrecy.

## Quality/performance
Lazy load one heavy demo on demand; no GPU shader per thumbnail; use captured thumbnail and optional hover only for capable devices. Pause offscreen animation and dispose renderer/listeners. Reduced motion and WebGL fallback. Target LCP <=2.5s, INP <=200ms, CLS <=0.1 at 75th percentile when real field data exists; local Lighthouse mobile as proxy, record conditions. Keyboard/touch/focus/contrast tests. Use safe text rendering, CSP appropriate to dependencies, no arbitrary code preview; if untrusted code is ever introduced, design separate-origin sandbox later.

## Commands / CI
Document actual commands for install, dev, lint, typecheck, unit, e2e, build, registry validation and preview capture. CI runs frozen lockfile install and all relevant tests. Use fixture data for deterministic tests. Validate no private artifacts or secrets in output. Record exact environment and results, no fabricated passes.
