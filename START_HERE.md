# FORM / ARCHIVE — CLI agent entry point

Status: v2 — owner-approved creative direction / implementation brief / 2026-11-29. Name provisional.

## Mission
Build a personal, curated, interactive digital design archive that can evolve into a commercial design asset platform. The website itself must demonstrate the quality of its collection. Do not build a generic SaaS dashboard or clone 21st.dev.

## Agents and working environment (2026-12-01)
From Phase 2.5 Claude (Claude Code) leads the phases. Start in the Claude Code cloud environment `ai-brains`, with the repositories `azmok/ai-brains` and `azmok/design-catalog` attached. Read `CLAUDE.md` (or `AGENTS.md`) first: it points to the shared ai-brains rules and to `projects/design-catalog/` there. Ask the owner about anything undecided before designing or building it. Deploy only to the project's own Firebase App Hosting backend; never to another project's infrastructure.

## Reading order
1. `docs/00_PRODUCT_CORE.md` (canonical product intent)
2. `docs/01_ART_DIRECTION.md` and `prompts/IMAGE_GENERATION.md` (visual approval)
3. `docs/02_EXPERIENCE_AND_CONTENT.md` (routes, labs, initial collection)
4. `docs/03_ARCHITECTURE.md` (implementation contracts)
5. `docs/04_BUILD_PLAYBOOK.md` (phase gates and acceptance)
6. `docs/05_BUSINESS_AND_RIGHTS.md` (commercial constraints)
7. ai-brains `common/ui-standards.md` and `tools/ui-kit/README.md` (language, theme and GUI edit mode)
8. `references/PRISM_IMPLEMENTATION_SPEC.md` (subsystem reference only; parent requirements override conflicts)

## First instruction to CLI agent
Read all files, inspect the current repository, then execute Phase 0 and Phase 1 of the playbook. Produce three working variations within the owner-approved hybrid direction (A editorial museum as base + B digital laboratory + C quiet modernism + D typographic accents). Use the same fixture content and capture screenshots and rationale. Do not implement payment or production infrastructure yet. Stop at the design approval gate. Ask the owner to select or revise the concrete layout variation, not to reselect the already approved creative direction; do not silently freeze a final layout. If image generation is unavailable, use original CSS/SVG/GLSL placeholders and provide the supplied prompts for external generation; never pretend images were generated. Record all decisions and exact verified dependency versions in `docs/DECISIONS.md` and progress in `docs/STATUS.md`.

After each approved phase, use the next prompt in `prompts/CLI_PHASES.md`. Implement, test, capture screenshots, update documentation, and commit. No changes to other projects or production deployments. Merge to `main` through pull requests; the owner allows Claude to merge its own pull requests at any time (2026-12-01); follow existing AI Brains rules where applicable. Never push secrets or proprietary source to public repositories.

## v2 entry prompt
Copy `prompts/START_CLI.md` into the CLI agent. `README.md` preserves the approved manifesto. Earlier PRISM reference remains unchanged and subordinate to the parent project.
