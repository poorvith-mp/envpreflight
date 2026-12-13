# Decisions

One line each, newest first.

- **2026-12-13** · Home visuals are product demos (60 fps WebP loops, no 30 fps): the orbit ring stays, with the CLI demo in its centre instead of the drawn laptop and phone, and demos join the checks, surfaces and CI sections. Loops (about 0.6 MB each, 9 MB in all) are committed and served as static files from this site, so the CSP gains no origin. Stills stay in the repo and are the fallback for slow connections, data saver and reduced motion.
- **2026-12-13** · VS Code extension removed (`packages/vscode`, its site tab, docs section and structured data). It was never published, so the site showed an install command that failed. The surfaces are now the CLI and the MCP server. Entries below that mention the extension are history.
- **2026-12-12** · Search and AI discovery: one `seo.ts` for page metadata and schema.org entities; every fact in structured data is also visible on a page. FAQ answers come from one JSON file so the page, FAQPage data and `llms-full.txt` match. robots.txt allows every crawler (search, AI search and training) with one wildcard rule. Share cards are per platform; only Open Graph and X can be chosen per platform by meta tags, the rest are for posting by hand from `/press`. The VS Code extension is left out of structured data until it is on the Marketplace.
- **2026-12-12** · Site redesign on branch `feat/site-redesign`: Tailwind v4 + shadcn/ui primitives (written into `docs/src/components/ui`) + Hugeicons replace plain CSS and lucide. Theme follows the OS; a manual pick lives in the visitor's localStorage only (`envpreflight-theme`). Browser scrollbar hidden (a scroll-progress line replaces it) and a custom right-click menu replaces the browser one. Orbit hero rebuilt in CSS from the 21st.dev "Orbit Hero" idea (no 21st install). Site commands corrected to `npx @envpreflight/cli` and `poorvith.envpreflight-vscode`. Fonts (Geist, Geist Mono, Instrument Serif) are self-hosted with `next/font`, so the CSP no longer allows Google Fonts; one type scale (`t-display`, `t-h2`, `t-h3`, `t-lede`, `t-body` in `globals.css`) is used on every page.

- **2026-12-05** · Repo adopts the workspace repo standard: `AGENTS.md` is the single source of rules; `CLAUDE.md` and `GEMINI.md` point to it.
- **2026-11-29** · Planned (not built): a closed-source "pre-push secret firewall" with a free tier and a Pro subscription. Today's code is local-only with no accounts; see `backlog/`.
- **Standing** · Keys only: secret values are never read out.
- **Standing** · Zero network calls and zero telemetry.
- **Standing** · One pure core, two surfaces (CLI, MCP).
- **Standing** · Fixes are previewed and confirmed; killing a process always needs a human yes; reversible ones can be undone.
