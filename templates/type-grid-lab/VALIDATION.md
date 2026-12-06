# Type / Grid — validation

2026-12-06 / 07 JST. The lab is an independent specimen, not a pixel-identical Article Editor clone.

- 66 pure formula checks: 11 viewport widths × 2 measures × 3 calculation modes; 6 anchor assertions passed.
- JavaScript syntax: standalone article, embedded article, outer Color Studio, lab all parsed successfully.
- Chromium: exact staged lab HTML blob `4b46d3cd4155c025a8c498a3d6d3ced2312a30b9`, loaded using set_content because this environment blocks file: URLs. 390/820/1440px × Balanced 35/Wide 40: expected computed font/line/measure, column count, visible half-line overlay and no horizontal overflow in specimen. Also 5-size comparison, Readable, grid off/on, native-width, focus entry/exit. No page errors during these checks. Screenshots inspected at 390 and 820px. External fonts not requested by lab; local fallback used.

| Viewport | Profile | Font | Line | Measure |
|---:|---|---:|---:|---:|
|390|Balanced 35|14.5|24|350|
|390|Wide 40|14.5|24|350|
|820|Balanced 35|16|28|560|
|820|Wide 40|16|30|640|
|1440|Balanced 35|18|32|630|
|1440|Wide 40|18|34|720|

Not verified: full interactive Article Editor / Color Studio in Chromium after merge, actual iPhone/iPad Safari, Pages deployment, user-installed fonts, physical reading distance, all manual CSS overrides. The grid refers to line-box geometry rather than guaranteed glyph baseline alignment. Existing custom CSS is not removed. Concurrent code commits merged via disjoint line hunks, README additions preserved.

## 2026-12-07 follow-up

- Fixed media/text measure to use the first visible normal paragraph, not the oversized lead. Status panel now reads the normal paragraph's computed style and refreshes after manual CSS edits.
- Fixed H2/H3 minimum line heights so they remain exact multiples of the half-line module; at desktop Wide 40, H2 was 36px against a 17px module (2px remainder), now 51px (3 modules). Heading font sizes unchanged.
- 2568 formula checks for 320–1920px, 30/35/40/45em, balanced/readable passed; standalone/embedded/lab formulas identical; all scripts parsed.
- Chromium layout fixture: prior extracted publication CSS updated to current typography rules, the shared formula, media layout and snapping algorithms; 6 widths (320, 390, 430, 820, 1180, 1440) × 2 measures. Actual normal paragraph font/line/width matched expected in all 12 cases, document horizontal overflow 0, sample heading/paragraph top alignment residual ≤0.5 CSS px. At 820 and 1180px the widths were 560/640px; at 1440px 630/720px. Before fixing, media reference measured lead width (e.g. 787px instead of 630px) and desktop Wide 40 had 2px snap residual. This is a reconstructed article fixture, NOT the complete interactive editor or real Safari.
- Full-app regression script: `tests/verify_editors.py`, runnable in a local checkout with Python Playwright and Chromium. Not executed here: the runtime cannot fetch the complete GitHub source directly (network DNS unavailable); GitHub Pages URL also could not be verified from this environment. iPhone/iPad actual-device tests remain pending.
