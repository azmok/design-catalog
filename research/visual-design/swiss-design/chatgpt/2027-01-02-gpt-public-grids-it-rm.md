# DC#027 · Public grids, Italian archives and Romansh evidence
GPT · 2027-01-02 JST · Track A and C-IT/RM · Research only · [Shared handoff](../HANDOFF.md)

## Decision for synthesis

Keep usable width, content fit and alignment as independent design inputs. Record column count, gutter, padding and maximum measure separately. The three implementations below make different choices. Preserve the multilingual stress test. Leave the origin story unverified.

## 1 · [Primary] Implementation ledger

Pinned source snapshots. Values are CSS px unless a unit is shown. These are source defaults, not observations of every deployed service.

| System | Width thresholds | Layout mechanism | Spacing and type |
|---|---|---|---|
| Federal | xs 480, sm 640, md 768, lg 1024, xl 1280, 2xl 1544, 3xl 1920 | Responsive 1–4 column presets plus asymmetric and custom grids. Container keys 2xl 1544 and 3xl 1676 differ from the screen map. | Vertical stack mt-12 → mt-14 at 2xl, first child reset. Base 1rem, regular face Noto Sans. |
| SBB Lyne 2.1.3 tokens | zero 0, small 600, large 1024, ultra 1440 | In that order 4/8/12/16 equal tracks, gaps 16/24/32/32, inline offsets 20/48/64/120. Standard page at ultra caps inner width at 1200 by default. Expanded variant differs. | 4px fixed spacing unit, 16px type scale base. SBB then Inter. Heading/text line heights 1.4/1.75, tracking 0/0.03em. |
| Swiss Post | xs 0, sm 600, md 780, lg 1024, xl 1280 | 12 columns. Normal container padding 12/16/32/32/40, horizontal gutters 12/16/16/16/16. xl max 1280. Fluid xl uses lg padding. | Spacer 1rem. Body family comes from body-font-family. The old 30px gutter is deprecated. |

- Bund — [tailwind.config.js](https://github.com/swiss/designsystem/blob/f1f2963e335bef72b3d29adc637a65c3f050bd56/app/tailwind.config.js), [Grids.mdx](https://github.com/swiss/designsystem/blob/f1f2963e335bef72b3d29adc637a65c3f050bd56/app/components/stories/layout/Grids.mdx), [spacings.postcss](https://github.com/swiss/designsystem/blob/f1f2963e335bef72b3d29adc637a65c3f050bd56/css/foundations/spacings.postcss), [font-face.postcss](https://github.com/swiss/designsystem/blob/f1f2963e335bef72b3d29adc637a65c3f050bd56/css/foundations/font-face.postcss). The [LanguageSwitcher.vue](https://github.com/swiss/designsystem/blob/f1f2963e335bef72b3d29adc637a65c3f050bd56/app/components/ch/components/LanguageSwitcher.vue) example includes a disabled RM option. This is a component example, no inference about national service availability follows.
- SBB — [Lyne dependency](https://github.com/sbb-design-systems/lyne-components/blob/2d32fdbf9bfb3f3f5d2e8ae04e9fb4f9232394b7/package.json) and [token version](https://github.com/sbb-design-systems/lyne-design-tokens/blob/ff35fe346480cab1620ea2c1d0ac27f4da2b84c1/package.json), [breakpoint.ts](https://github.com/sbb-design-systems/lyne-design-tokens/blob/ff35fe346480cab1620ea2c1d0ac27f4da2b84c1/designTokens/breakpoint.ts), [layout.ts](https://github.com/sbb-design-systems/lyne-design-tokens/blob/ff35fe346480cab1620ea2c1d0ac27f4da2b84c1/designTokens/layout.ts), [spacing.ts](https://github.com/sbb-design-systems/lyne-design-tokens/blob/ff35fe346480cab1620ea2c1d0ac27f4da2b84c1/designTokens/spacing.ts), [typo.ts](https://github.com/sbb-design-systems/lyne-design-tokens/blob/ff35fe346480cab1620ea2c1d0ac27f4da2b84c1/designTokens/typo.ts), [_layout.scss](https://github.com/sbb-design-systems/lyne-components/blob/2d32fdbf9bfb3f3f5d2e8ae04e9fb4f9232394b7/src/elements/core/styles/mixins/_layout.scss). CSS repeat() consumes --sbb-grid-base-columns and gap uses --sbb-grid-base-gutter-responsive. [i18n.ts](https://github.com/sbb-design-systems/lyne-components/blob/2d32fdbf9bfb3f3f5d2e8ae04e9fb4f9232394b7/src/elements/core/i18n/i18n.ts) has DE/EN/FR/IT for arrival and direction. Four keys alone cannot establish Romansh parity.
- Post — [_breakpoints.scss](https://github.com/swisspost/design-system/blob/710a20e831be4afd339e61564a2ba0beed9d84f1/packages/styles/src/variables/_breakpoints.scss), [_grid.scss](https://github.com/swisspost/design-system/blob/710a20e831be4afd339e61564a2ba0beed9d84f1/packages/styles/src/variables/_grid.scss), [_spacing.scss](https://github.com/swisspost/design-system/blob/710a20e831be4afd339e61564a2ba0beed9d84f1/packages/styles/src/variables/_spacing.scss), [_type.scss](https://github.com/swisspost/design-system/blob/710a20e831be4afd339e61564a2ba0beed9d84f1/packages/styles/src/variables/_type.scss). [Header CSS](https://github.com/swisspost/design-system/blob/710a20e831be4afd339e61564a2ba0beed9d84f1/packages/styles/src/components/header/_custom-properties.scss) sets --post-global-header-expanded-height to 64px with a 72px override. [Menu](https://github.com/swisspost/design-system/blob/710a20e831be4afd339e61564a2ba0beed9d84f1/packages/components/src/components/post-language-menu/post-language-menu.tsx) labels the control and hides the decorative chevron from assistive technology. [Items](https://github.com/swisspost/design-system/blob/710a20e831be4afd339e61564a2ba0beed9d84f1/packages/components/src/components/post-language-menu-item/post-language-menu-item.tsx) set lang, hreflang on links and aria-current for selection. [UNVERIFIED] Keyboard, focus return, contrast, zoom and screen-reader behavior require runtime testing before a WCAG claim.

[Primary] [Museum für Gestaltung Zürich](https://eshop.museum-gestaltung.ch/?id=9177&lang=en&op=product) dates Müller-Brockmann’s station information manual to 1980. Use this date for that publication. A 1970s edition or a direct transfer of its geometry into Lyne is unverified. [Lyne icon guidance](https://digital.sbb.ch/en/design-system/lyne/components/icon/) addresses textual alternatives for meaningful or interactive icons. Test whether a traveler can identify an action without the symbol. Do not infer a digital icon size from a station sign.

## 2 · [Primary] Federal identity has a specific scope

[CD-Bund-Handbuch 9.0, DE](https://www.bk.admin.ch/dam/de/sd-web/eKVJwRo-kF-Q/CD-Bund-Manual_DE_2026.pdf) — logo specifications at 100% (p. 18), §§1.9–1.10. All four national language names remain in the mark. Up to two more versions may follow a blank line. Standard Frutiger Light 7.5pt on 10.35pt with +78 thousandths of an em. Emphasized identification uses Frutiger Bold +15. Web uses Noto Sans, with transition by 31 July 2027. Correspondence and presentation guidance specifies Arial. The screen breakpoints above come from source code. No general four-column article requirement follows from this stacked mark.

## 3 · IT evidence and its limits

- [Primary] [m.a.x. museo](https://www.centroculturalechiasso.ch/m-a-x-museo/chi-siamo/max-huber/) connects Huber’s Zurich training and postwar Milan with European rationalism and the avant-garde. [Primary] [AIAP, Gran premio dell’Autodromo Monza](https://aiap.it/2000-2020/cdpg/index%EF%B9%96ID%3D9700%26IDsubarea%3D169%26IDsez%3D174.html) records a 1948 four-colour poster, 49 × 69.5cm. [Academic] [SUPSI](https://www2.supsi.ch/cms/deass-progetti-azienda/2020/10/13/centro-culturale-di-chiasso/) documents the museum context. [Hypothesis] Compare directional artwork against stable text anchors on a measured reproduction before calling the underlying grid dynamic.
- [Primary] [Archivio Bruno Monguzzi](https://www.centroculturalechiasso.ch/archivio-bruno-monguzzi/) describes interplay between writing, typography and photography. No invariant photo-to-white ratio was established. For a follow-up, mark image bounds, text bounds and overlap separately on a defined poster series. White inside a photograph is not automatically an empty margin.
- [Primary] [Vignelli, The Vignelli Canon, RIT](https://www.rit.edu/vignellicenter/sites/rit.edu.vignellicenter/files/documents/The%20Vignelli%20Canon.pdf#page=6) (English original consulted, Italian edition wording unverified). Semantica asks what must be conveyed, sintattica how elements relate, pragmatica whether people understand. A grid supports the second test. Apply all three to a language switcher by identifying the current language, keeping equivalent control hierarchy and checking that a reader can switch and return.

## 4 · RM evidence and causal audit

[Primary] [Uffizi federal da cultura](https://www.bak.admin.ch/rm/linguas) distinguishes national languages (Art. 4) from official language arrangements (Art. 70). [Chanzlia federala, p. 16](https://www.bk.admin.ch/dam/bk/rm/dokumente/sprachdienste/flyer_sprachdienstebverw.pdf.download.pdf/flyer_servetschslinguisticsadmfed.pdf#page=16) dates Romansh national recognition to 1938 and official use in contact with Romansh speakers to 1996. A [Romansh text hosted by Pro Helvetia](https://prohelvetia.ch/app/uploads/2023/12/fedlex-data-admin-ch-eli-cc-2011-854-20220101-rm-pdf-a.pdf#page=1) explicitly marks its translation as informational. Equal identity prominence alone cannot establish identical publication duties.

[Primary] [Lia Rumantscha](https://www.liarumantscha.ch/de/raetoromanisch/rumantsch-grischun) dates the standard language project to 1982. [RTR](https://www.rtr.ch/uffants/lexicon/lexicon-r/lexicon-r-rumantsch-grischun) distinguishes idioms from the standard in a listening exercise. [Chasa Editura Rumantscha, Cunterfem](https://chasaeditura.ch/cunterfem/) provides a concrete publishing example. These sources support testing actual editorial variants, without treating RM as one fixed length.

[Academic] [SGDTR](https://sgdtr.ch/about/) places the emergence of the international style in the 1950s. [Hypothesis] Earlier multilingual practice could have influenced layout. The later standard, official-use milestone and current logo rules cannot establish that four parallel versions caused or accelerated flush-left composition or modular grids. No contemporaneous design brief establishing that link was found here. Seek dated multilingual proofs with revisions and designer correspondence, including a comparable monolingual control.

### Measured fit probe · reproducible, illustrative

Used the four name strings from the manual as ordinary text. This is not a reproduction of the logo. Pillow 13.0.0, ImageFont.truetype("NotoSans-Regular.ttf", 16).getlength(s), NFC, no extra tracking. Font SHA-256 89c3c497f618fdaa0b2d1e98fef93582f28c71debd2c4a8cdf41f190ced2909d.

| Language | String | Advance (px) | Fits 200px on one line |
|---|---|---:|---|
| DE | Schweizerische Eidgenossenschaft | 258.83 | No |
| FR | Confédération suisse | 158.02 | Yes |
| IT | Confederazione Svizzera | 183.13 | Yes |
| RM | Confederaziun svizra | 156.63 | Yes |

The widest is 1.65× the narrowest in this sample. A size chosen from three passing languages can still clip the fourth. The result is specific to font and strings, not a translation multiplier or a browser test.

## 5 · Proposed checks before adoption

At 599/600, 767/768, 779/780, 1023/1024 and 1439/1440px, log both viewport and available container width. Repeat with a side panel and at 200% zoom. For equal tracks, compute (inner width − (columns − 1) × gap) / columns after padding and max-width. Test each real locale, long unbroken words, keyboard navigation, accessible current-language state and source order. Permit wrapping or a wider span before reducing type. Record clipping and task failures independently of visual alignment. These are proposed checks only. Existing defaults and implementation remain unchanged.
