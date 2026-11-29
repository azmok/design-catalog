# FORM / ARCHIVE.

## Owner-approved design manifesto — canonical
**Beauty is not decoration.**  
**Function is not a compromise.**

美しさは装飾ではない。  
機能性は美しさを犠牲にする理由ではない。  
デザインと技術の両方を追求し、触れることそのものが喜びになるデジタル体験を作る。

DISCOVER / EXPERIENCE / UNDERSTAND / CUSTOMIZE / IMPLEMENT

Pinterestのように眺めるだけでも楽しく、shadcn/uiのように実務でも使える。そして、美術館のように一つひとつの作品が丁寧に展示されている。
静止画だけでなく全5カテゴリにインタラクティブな体験を用意する。見るためのカタログではなく、触って研究して持ち帰れるカタログ。各コンポーネントを一つの作品として扱う。

Quality principles: Visual Excellence / Functional Elegance / Engineering Craftsmanship. The manifesto must appear verbatim in README and in the About page (localized presentation, original English and Japanese preserved).

Start with `START_HERE.md`; copy the first prompt from `prompts/START_CLI.md`.

## Phase 1 prototype review

Clone this review branch and build it with Node.js 20 or newer.

```sh
git clone --branch phase-0-1/design-review --single-branch https://github.com/azmok/design-catalog.git
cd design-catalog
npm run build
```

Open `dist/form-archive-review.html` in a browser and switch between the three layouts using the review navigation. To preview the separate routes over HTTP, run the following from the checkout with Python 3.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:4173/design-review/v1/`. The review navigation also opens `v2/` and `v3/`. The full evaluation and screenshot index are in [art/review/README.md](art/review/README.md). Test commands and the approval gate are in [docs/STATUS.md](docs/STATUS.md).

## Phase 2 — V1 design system

Check out `phase-2/v1-design-system`, run `npm run build`, and start the local HTTP server above. Open [the V1 site](http://127.0.0.1:4173/) or the [typography studio](http://127.0.0.1:4173/design-system/) directly. The studio is for production and review work and has a separate entry point.

Use the theme button on either page to switch between light and dark. It follows the device preference on the first visit and remembers an explicit choice in the browser. The studio shows the actual V1 site, with adjustable viewport widths, EN/JA, and a margin and padding overlay.

Select the entire site or a typography role before editing. The site-wide spacing controls adjust the page shell. Role-specific controls apply to the supported text elements of that role. Google Fonts load on selection and are used in the preview. **CSSを保存** downloads the current overrides as `form-archive-typography.css`. To adopt a set of overrides, load the saved stylesheet after `assets/style.css`. The studio draft is held in the current session until exported.

[Phase 2 screenshots and validation](art/phase-2/README.md)

Netlify builds this branch with `npm run build` and serves `dist/`. The preview includes the same home and studio paths.
