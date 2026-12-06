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
