# Product Core — canonical brief

## Purpose
「見るためのカタログではなく、触って研究して持ち帰れるカタログ。」
An archive of digital craftsmanship. Design and functional beauty are equally important. Build what the owner genuinely wants to use, then monetize original assets when the collection earns trust. This is a product, not a hobby archive: a database-backed CMS, owner/admin sign-in and managed content are required from the foundation phase onward (owner decision 2026-11-29). The interface is a design museum and a working laboratory, not a marketplace of random snippets.

## Product pillars
- Discover: browse a deliberately curated collection, discover by category, technique and visual mood.
- Experience: a live, responsive preview with keyboard/touch support; avoid requiring login just to browse.
- Understand: explain the visual principle, tradeoffs, dependencies, implementation and accessibility.
- Customize: meaningful controls, instant feedback, reset, shareable safe configuration where useful.
- Implement: copy code/CSS/tokens, install via registry, or copy an agent-ready prompt; include version, license and requirements.

## Scope
Five first-class categories: GenUI, Components, Typography, Color Palettes, Animation (scroll-driven priority). PRISM is a subsystem for GenUI, not the parent product. Personal-first, editorially curated, no third-party submissions initially. Bilingual EN/JA with stable locale routes (`/ja`, `/en`). The first visit follows the browser language (Japanese for `ja`, otherwise English); an always-visible header button switches language and the choice is remembered in a cookie. Desktop, tablet and mobile first-class. Light and dark themes follow the OS on the first visit; an always-visible icon button switches and remembers the choice. An admin-only GUI edit mode for spacing and typography is required. These three follow the shared standard in ai-brains `common/ui-standards.md` and use its `tools/ui-kit`.

## Business progression
Personal archive -> public free gallery -> individually purchased premium assets -> optional memberships -> agent integration. Monetization never compromises preview quality. Free items provide genuine usable assets. Paid items demonstrate their value, then gate downloadable source, complete packages and documentation. Do not claim full client-side source secrecy. No artificial scarcity or deceptive CTA.

## Non-goals for MVP
No public marketplace, social feed, multi-author or public CMS, production billing, AI chat platform, custom CLI, MCP server, user-generated arbitrary code execution or massive 3D landing page. No need for paid API keys to explore MVP. The owner-only CMS (Payload) is in scope; visitors never need an account to browse. No cloning of external sites.

## Success criteria
Owner uses archive to build a real project; every category has a working lab; five free assets install/copy cleanly; visual quality approved at desktop/mobile; meaningful controls work; premium previews clearly labeled; no hidden paid payload in public build; visitors browse without an account; local development runs against a local or branched Neon database. Later measure preview-to-copy, repeat visits, free-to-paid conversion with privacy-aware analytics, not vanity counts.

## Source of truth
Product core governs purpose; approved art direction governs visuals; architecture governs implementation. Record contradictions and resolve explicitly. Never overwrite owner-approved design without approval. Maintain STATUS, DECISIONS, LICENSES and asset manifest in repository.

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
