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

Build the three review routes and a portable single HTML file with Node.js 20 or newer.

```sh
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:4173/design-review/v1/`. The review navigation also opens `v2/` and `v3/`. The portable version is `dist/form-archive-review.html` and can be opened directly in a browser. The full evaluation and screenshot index are in [art/review/README.md](art/review/README.md). Test commands and the approval gate are in [docs/STATUS.md](docs/STATUS.md).
