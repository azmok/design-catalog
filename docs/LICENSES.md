# License inventory — Phase 0–1

## Used for this review

| Dependency or asset | Version / origin | License and redistribution |
| --- | --- | --- |
| Playwright, playwright-core | 1.65.1, [Playwright](https://github.com/microsoft/playwright) | Apache-2.0. Test tooling only. The package lock pins both releases. Preserve upstream license and notices if redistributing the package. |
| Inter Latin variable WOFF2 | 5.2.8, [Fontsource package](https://www.npmjs.com/package/@fontsource-variable/inter/v/5.2.8) | OFL-1.1. Bundled font, used unmodified. Exact package notice in `prototype/assets/OFL-Inter.txt` and in the portable HTML. |
| Japanese fallback | System Noto Sans CJK JP / platform fonts | Provided by the review system. This project bundles no Japanese font file. |
| Prismatic Surface and thumbnails | Project SVG and HTML/CSS, 2026-11-29 | Original review assets. Repository-wide license and commercial rights decision pending owner. |
| Concept boards | OpenAI image generation, 2026-11-29 | Internal review references. Model ID unavailable. Prompt and file provenance recorded in `art/manifest.json`. External publication and commercial use pending owner review. |
| Screenshots | Playwright 1.65.1 and Chromium 156.0.8078.79 | Captures of the prototype and its original assets with Inter. Browser executable is system supplied and excluded from artifacts. |

## Evaluated for later implementation

The versions below were observed through the npm registry on 2026-11-29. None was installed by the Phase 1 application. Compatibility of the eventual combined stack still needs a fresh install and build.

| Candidate | Observed release | Upstream license and compatibility notes |
| --- | --- | --- |
| [Next.js](https://nextjs.org/docs/app/getting-started/installation) | 16.4.6 | MIT. Node ≥20.9. React 18.2 or React 19 ranges in package metadata. |
| [React](https://react.dev/) | 19.3.1 | MIT. Within the metadata ranges for Next, Motion and json-render/react. |
| [TypeScript](https://www.typescriptlang.org/docs/) | 7.0.2 | Apache-2.0. Node ≥16.20. |
| [Tailwind CSS](https://tailwindcss.com/docs) | 4.3.5 | MIT. |
| [shadcn](https://ui.shadcn.com/docs/registry) | 4.23.1 | MIT. CLI metadata requires Node ≥20.18.1. Review the [registry authentication contract](https://ui.shadcn.com/docs/registry/authentication) when designing distribution. |
| [Motion](https://motion.dev/docs/react-installation) | 14.14.0 | MIT. React / React DOM ^18 or ^19. |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | Source components | Upstream README states MIT. The linked LICENSE.md returned HTTP 404 and the docs endpoint returned 403 in this environment. Verify file-level provenance before copying. |
| [React Bits](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) | Source components | Upstream MIT + Commons Clause 1.0. Review the restriction before commercial redistribution. No code adopted. |
| [GSAP](https://gsap.com/community/standard-license/) | 3.15.1 | Standard no-charge license, with its terms kept distinct from MIT/Apache. |
| [Recharts](https://recharts.org/) | 3.11.2 | MIT. React 16.8 through 19 per package metadata. |
| [json-render](https://json-render.dev/docs/ai-sdk) | 0.23.2 for core/react | Apache-2.0. Core peers Zod ^4, React package peers React ^19.2.3. Consult official catalog and integration contracts when adopting. |
| [Zod](https://zod.dev/) | 4.6.7 | MIT. |
| [Vitest](https://vitest.dev/) | 5.1.2 | MIT. Node ^22.12, ^24 or ≥26, with Vite ^6.4, ^7 or ^8. |

## Phase 2 typography studio

DM Sans, Manrope, Space Grotesk, Playfair Display, Noto Sans JP and Noto Serif JP were checked against the [Google Fonts upstream OFL directories](https://github.com/google/fonts/tree/main/ofl). Each declares SIL OFL 1.1. The studio loads selected families from the [Google Fonts CSS2 API](https://developers.google.com/fonts/docs/css2). The build bundles the same Inter Latin WOFF2 as Phase 1. The CSS export references the selected Google Fonts and leaves their binaries on the serving host.
